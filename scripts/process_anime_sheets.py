"""Procesa las ilustraciones 2D estilo Anime Initial D y recorta las hojas de sprites sobre #00FF00.

Uso:
    python scripts/process_anime_sheets.py [carpeta_con_las_imagenes_raw]

Convierte:
- Vanos mecánicos 16:9 -> public/anime/bays/*.webp (1280x720)
- Escenarios 16:9 -> public/anime/scenes/*.webp (1280x720)
- Hoja 3x3 de herramientas sobre #00FF00 -> public/anime/tools/*.webp (512px lado mayor, RGBA)
- Hojas 2x2 de Maestro Kenji y Clientes sobre #00FF00 -> public/anime/chars/*.webp (512px alto, RGBA)
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
DEFAULT_RAW_DIR = Path(r"C:\Users\cesar\.gemini\antigravity\brain\f5dd9098-b108-4ae2-bcae-dc1eb382bcaf")

OUT_BAYS = ROOT / "public" / "anime" / "bays"
OUT_SCENES = ROOT / "public" / "anime" / "scenes"
OUT_TOOLS = ROOT / "public" / "anime" / "tools"
OUT_CHARS = ROOT / "public" / "anime" / "chars"

BAYS = {
    "volvo_245_bay_raw": "volvo_245_bay",
    "mazda_3_bay_raw": "mazda_3_bay",
    "chassis_bay_raw": "chassis_bay",
}

SCENES = {
    "title_hero_raw": "title_hero",
    "workshop_desk_raw": "workshop_desk",
}

TOOL_SHEET_3X3 = (
    "tools_sheet_3x3_raw",
    [
        "flashlight",
        "dipstick_fluids",
        "multimeter",
        "obd_basic",
        "obd_pro",
        "smoke_machine",
        "co2_tester",
        "lift_stands",
        "torque_micrometer",
    ],
)

CHAR_SHEETS_2X2 = {
    "mentor_kenji_2x2_raw": [
        "mentor_idle",
        "mentor_point",
        "mentor_warn",
        "mentor_proud",
    ],
    "clients_sheet1_2x2_raw": [
        "client_martin",
        "client_lucas",
        "client_camila",
        "client_diego",
    ],
    "clients_sheet2_2x2_raw": [
        "client_hector",
        "client_elena",
        "client_sofia",
        "client_ramiro",
    ],
}

# Herramientas con haces de luz o humo translúcido sobre el fondo verde #00FF00
TRANSLUCENT_FX_ITEMS = {"flashlight", "smoke_machine"}


def find_raw(src_dir: Path, stem: str) -> Path | None:
    for ext in (".png", ".jpg", ".jpeg", ".webp"):
        hits = sorted(src_dir.glob(f"{stem}*{ext}"), key=lambda p: p.stat().st_mtime, reverse=True)
        if hits:
            return hits[0]
    return None


def find_grid_cuts(img: Image.Image, n_cols: int, n_rows: int) -> tuple[list[int], list[int]]:
    """Encuentra las líneas de corte óptimas en el centro de los márgenes verdes #00FF00."""
    a = np.asarray(img.convert("RGB")).astype(np.int32)
    dom = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    fg = dom < 130
    h, w = fg.shape

    x_cuts = [0]
    for k in range(1, n_cols):
        nom = round(w * k / n_cols)
        win = round(w * 0.08)
        lo, hi = max(1, nom - win), min(w - 1, nom + win)
        col_counts = fg[:, lo:hi].sum(axis=0)
        empty = np.where(col_counts == 0)[0]
        if len(empty) > 0:
            # Elegir el punto medio del tramo vacío más largo o cercano al nominal
            best_x = lo + int(np.median(empty))
        else:
            best_x = lo + int(np.argmin(col_counts))
        x_cuts.append(best_x)
    x_cuts.append(w)

    y_cuts = [0]
    for k in range(1, n_rows):
        nom = round(h * k / n_rows)
        win = round(h * 0.08)
        lo, hi = max(1, nom - win), min(h - 1, nom + win)
        row_counts = fg[lo:hi, :].sum(axis=1)
        empty = np.where(row_counts == 0)[0]
        if len(empty) > 0:
            # Buscar la corrida continua vacía más larga para cortar justo a la mitad del margen verde
            splits = np.where(np.diff(empty) > 1)[0] + 1
            runs = np.split(empty, splits)
            longest_run = max(runs, key=len)
            best_y = lo + int(longest_run[len(longest_run) // 2])
        else:
            best_y = lo + int(np.argmin(row_counts))
        y_cuts.append(best_y)
    y_cuts.append(h)

    return x_cuts, y_cuts


def chroma_flood_despill(cell: Image.Image, preserve_translucent_fx: bool = False) -> Image.Image:
    """Elimina fondo #00FF00 combinando flood-fill exterior, huecos verdes encerrados y despill."""
    rgba = cell.convert("RGBA")
    a = np.asarray(rgba).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(r, b)
    dom = g - mx
    h, w = dom.shape

    # Medir el color exacto del verde chroma en los bordes de la celda (compensa compresión JPEG)
    border_mask = np.zeros((h, w), dtype=bool)
    border_mask[:4, :] = True
    border_mask[-4:, :] = True
    border_mask[:, :4] = True
    border_mask[:, -4:] = True
    green_border = border_mask & (dom > 150)
    if green_border.sum() >= 10:
        bg_r = float(np.median(r[green_border]))
        bg_g = float(np.median(g[green_border]))
        bg_b = float(np.median(b[green_border]))
    else:
        bg_r, bg_g, bg_b = 16.0, 246.0, 12.0
    bg_dom = max(180.0, bg_g - max(bg_r, bg_b))

    # 1) Flood-fill desde todo el perímetro de la celda sobre píxeles claramente verdes
    rel_k = np.where(dom > 0.0, dom / np.maximum(g, 1.0), 0.0)
    if preserve_translucent_fx:
        # No inundar el interior de haces de luz/humo blanco sobre verde (donde mx sube > 38)
        seed_cond = (dom > bg_dom - 24.0) & (mx < max(bg_r, bg_b) + 18.0)
    else:
        seed_cond = (dom > 34.0) & (rel_k > 0.34)

    mask_img = Image.fromarray((seed_cond.astype(np.uint8) * 255), "L").copy()
    step = 2
    perimeter = (
        [(x, 0) for x in range(0, w, step)]
        + [(x, h - 1) for x in range(0, w, step)]
        + [(0, y) for y in range(0, h, step)]
        + [(w - 1, y) for y in range(0, h, step)]
    )
    for xy in perimeter:
        if mask_img.getpixel(xy) == 255:
            ImageDraw.floodfill(mask_img, xy, 128)

    ext_bg = np.asarray(mask_img) == 128

    # 2) Huecos internos y rendijas estrechas de chroma #00FF00 (ej. entre mechones, cables o caballetes)
    #    Usamos saturación verde relativa (g - max(r,b))/g para atrapar grietas oscurecidas por JPEG
    #    sin tocar pantallas LCD gris-salvia (rel_k ~ 0.07).
    if preserve_translucent_fx:
        enclosed_pure_green = (dom > 38.0) & (rel_k > 0.45) & (mx < 95.0)
    else:
        enclosed_pure_green = (dom > 34.0) & (rel_k > 0.38)
    bg = ext_bg | enclosed_pure_green

    # 3) Zona de transición para antialiasing y efectos translúcidos (luz/humo)
    near = np.asarray(Image.fromarray(bg.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(9))) > 0
    if preserve_translucent_fx:
        near = near | (dom > 20.0)
    else:
        near = near | ((dom > 20.0) & (rel_k > 0.22))

    # 4) Cálculo suave de alpha desacoplando el fondo verde medido
    if preserve_translucent_fx:
        raw_alpha = np.clip(1.0 - (dom - 16.0) / max(1.0, bg_dom - 26.0), 0.0, 1.0)
    else:
        alpha_abs = np.clip(1.0 - (dom - 16.0) / max(1.0, bg_dom - 26.0), 0.0, 1.0)
        alpha_rel = np.clip(1.0 - (rel_k - 0.18) / 0.26, 0.0, 1.0)
        raw_alpha = np.minimum(alpha_abs, np.where(dom > 22.0, alpha_rel, 1.0))
    alpha = np.where(bg, 0.0, np.where(near, raw_alpha, 1.0))
    alpha = np.where(alpha < 0.03, 0.0, alpha)

    # 5) Despill por des-premultiplicación limpia en bordes semitransparentes + clamp total de reflejos verdes
    semi = (alpha > 0.0) & (alpha < 0.995) & near
    inv = 1.0 - alpha
    denom = np.maximum(alpha, 0.08)

    rf = np.where(semi, np.clip((r - inv * bg_r) / denom, 0.0, 255.0), r)
    bf = np.where(semi, np.clip((b - inv * bg_b) / denom, 0.0, 255.0), b)
    gf_unmixed = np.clip((g - inv * bg_g) / denom, 0.0, 255.0)
    mx_f = np.maximum(rf, bf)
    gf = np.where(semi, np.minimum(gf_unmixed, mx_f), g)

    # Eliminar cualquier reflejo verdoso residual en bordes o micro-rendijas de 1px
    residual_spill = (near & (gf > mx_f)) | ((dom > 18.0) & (rel_k > 0.20) & (gf > mx_f))
    gf = np.where(residual_spill, mx_f, gf)

    out = np.stack([rf, gf, bf, alpha * 255.0], axis=-1)
    return Image.fromarray(out.clip(0, 255).astype(np.uint8), "RGBA")


def trim_sprite(img: Image.Image, pad: int = 8, flush_bottom: bool = False) -> Image.Image | None:
    alpha = np.asarray(img.getchannel("A"))
    ys, xs = np.where(alpha > 16)
    if len(xs) < 40:
        return None
    x0 = max(0, int(xs.min()) - pad)
    y0 = max(0, int(ys.min()) - pad)
    x1 = min(img.width, int(xs.max()) + 1 + pad)
    # Para personajes de cintura hacia arriba, dejar la base al ras (sin aire transparente abajo)
    y1 = min(img.height, int(ys.max()) + 1 if flush_bottom else int(ys.max()) + 1 + pad)
    return img.crop((x0, y0, x1, y1))


def save_landscape_16x9(src_path: Path, dst_path: Path, width: int = 1280) -> dict:
    img = Image.open(src_path).convert("RGB")
    height = round(width * 9 / 16)
    # Ajuste exacto 16:9 si hiciera falta
    target_ratio = width / height
    cur_ratio = img.width / img.height
    if abs(cur_ratio - target_ratio) > 0.01:
        if cur_ratio > target_ratio:
            new_w = round(img.height * target_ratio)
            x0 = (img.width - new_w) // 2
            img = img.crop((x0, 0, x0 + new_w, img.height))
        else:
            new_h = round(img.width / target_ratio)
            y0 = (img.height - new_h) // 2
            img = img.crop((0, y0, img.width, y0 + new_h))
    img = img.resize((width, height), Image.LANCZOS)
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst_path, "WEBP", quality=85, method=4)
    kb = round(dst_path.stat().st_size / 1024, 1)
    print(f"[16:9] {dst_path.relative_to(ROOT)} -> {img.size[0]}x{img.size[1]} ({kb} KB)")
    return {"width": img.size[0], "height": img.size[1], "kb": kb}


def save_sprite_webp(img: Image.Image, dst_path: Path, target_size: int = 512, mode: str = "longest") -> dict:
    if mode == "height":
        scale = target_size / img.height
    else:
        scale = target_size / max(img.size)
    new_w = max(1, round(img.width * scale))
    new_h = max(1, round(img.height * scale))
    if (new_w, new_h) != img.size:
        img = img.resize((new_w, new_h), Image.LANCZOS)
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    img.save(dst_path, "WEBP", quality=86, method=4)
    kb = round(dst_path.stat().st_size / 1024, 1)
    print(f"[SPRITE] {dst_path.relative_to(ROOT)} -> {img.size[0]}x{img.size[1]} ({kb} KB)")
    return {"width": img.size[0], "height": img.size[1], "kb": kb}


def process_all(raw_dir: Path) -> dict:
    manifest: dict[str, dict] = {"bays": {}, "scenes": {}, "tools": {}, "chars": {}}

    # 1. Vanos mecánicos 16:9
    for raw_stem, out_name in BAYS.items():
        src = find_raw(raw_dir, raw_stem)
        if not src:
            raise FileNotFoundError(f"No se encontró {raw_stem} en {raw_dir}")
        manifest["bays"][out_name] = save_landscape_16x9(src, OUT_BAYS / f"{out_name}.webp", 1280)

    # 2. Escenarios 16:9
    for raw_stem, out_name in SCENES.items():
        src = find_raw(raw_dir, raw_stem)
        if not src:
            raise FileNotFoundError(f"No se encontró {raw_stem} en {raw_dir}")
        manifest["scenes"][out_name] = save_landscape_16x9(src, OUT_SCENES / f"{out_name}.webp", 1280)

    # 3. Hoja 3x3 de herramientas
    tool_stem, tool_ids = TOOL_SHEET_3X3
    tool_src = find_raw(raw_dir, tool_stem)
    if not tool_src:
        raise FileNotFoundError(f"No se encontró {tool_stem} en {raw_dir}")
    tool_sheet = Image.open(tool_src)
    tx, ty = find_grid_cuts(tool_sheet, 3, 3)
    print(f"[GRID 3x3] {tool_src.name} cortes X={tx}, Y={ty}")
    for idx, tool_id in enumerate(tool_ids):
        col, row = idx % 3, idx // 3
        cell = tool_sheet.crop((tx[col], ty[row], tx[col + 1], ty[row + 1]))
        keyed = chroma_flood_despill(cell, preserve_translucent_fx=(tool_id in TRANSLUCENT_FX_ITEMS))
        trimmed = trim_sprite(keyed, pad=8, flush_bottom=False)
        if trimmed is None:
            raise RuntimeError(f"Celda vacía para herramienta: {tool_id}")
        manifest["tools"][tool_id] = save_sprite_webp(trimmed, OUT_TOOLS / f"{tool_id}.webp", 512, mode="longest")

    # 4. Hojas 2x2 de personajes (Maestro Kenji + 8 Clientes)
    for char_stem, char_ids in CHAR_SHEETS_2X2.items():
        char_src = find_raw(raw_dir, char_stem)
        if not char_src:
            raise FileNotFoundError(f"No se encontró {char_stem} en {raw_dir}")
        char_sheet = Image.open(char_src)
        cx, cy = find_grid_cuts(char_sheet, 2, 2)
        print(f"[GRID 2x2] {char_src.name} cortes X={cx}, Y={cy}")
        for idx, char_id in enumerate(char_ids):
            col, row = idx % 2, idx // 2
            cell = char_sheet.crop((cx[col], cy[row], cx[col + 1], cy[row + 1]))
            keyed = chroma_flood_despill(cell, preserve_translucent_fx=False)
            trimmed = trim_sprite(keyed, pad=6, flush_bottom=True)
            if trimmed is None:
                raise RuntimeError(f"Celda vacía para personaje: {char_id}")
            manifest["chars"][char_id] = save_sprite_webp(trimmed, OUT_CHARS / f"{char_id}.webp", 512, mode="height")

    return manifest


if __name__ == "__main__":
    src_folder = Path(sys.argv[1]) if len(sys.argv) > 1 else DEFAULT_RAW_DIR
    report = process_all(src_folder)
    summary_path = src_folder / "scratch" / "anime_assets_report.json"
    summary_path.parent.mkdir(parents=True, exist_ok=True)
    summary_path.write_text(json.dumps(report, indent=2), encoding="utf-8")
    print("Procesamiento completado con éxito. Total archivos:", sum(len(v) for v in report.values()))
