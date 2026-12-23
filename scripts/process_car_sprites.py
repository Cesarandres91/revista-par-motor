"""Extrae, limpia chroma #00FF00, rota a +X (trompa a la derecha) y calibra la relación
carrocería vs. espejos de los 12 sprites cenitales realistas del juego PAR MOTOR.
"""
from __future__ import annotations

import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = Path(r"C:\Users\cesar\.gemini\antigravity\brain\a1d6fcbc-b10c-4fab-b92e-37ed4f645a75")
OUT_CARS = ROOT / "public" / "anime" / "cars"

CAR_SHEETS_2X2 = [
    (
        "cars_sheet_flagship_1797980087058.jpg",
        ["mazda3_sedan", "mazda3_hb", "volvo_245", "ae86_trueno"],
    ),
    (
        "cars_sheet_street_touge_1797980125152.jpg",
        ["miata_na", "pickup_4x4", "corolla_sedan", "corsa_hb"],
    ),
    (
        "cars_sheet_icons_v2_1797980109727.jpg",
        ["porsche_944", "subaru_wrx", "golf_gti", "prius_hybrid"],
    ),
]


def find_grid_cuts(img: Image.Image, n_cols: int = 2, n_rows: int = 2) -> tuple[list[int], list[int]]:
    a = np.asarray(img.convert("RGB")).astype(np.int32)
    dom = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    fg = dom < 120
    h, w = fg.shape

    x_cuts = [0]
    for k in range(1, n_cols):
        nom = round(w * k / n_cols)
        win = round(w * 0.1)
        lo, hi = max(1, nom - win), min(w - 1, nom + win)
        col_counts = fg[:, lo:hi].sum(axis=0)
        empty = np.where(col_counts == 0)[0]
        best_x = lo + (int(np.median(empty)) if len(empty) > 0 else int(np.argmin(col_counts)))
        x_cuts.append(best_x)
    x_cuts.append(w)

    y_cuts = [0]
    for k in range(1, n_rows):
        nom = round(h * k / n_rows)
        win = round(h * 0.1)
        lo, hi = max(1, nom - win), min(h - 1, nom + win)
        row_counts = fg[lo:hi, :].sum(axis=1)
        empty = np.where(row_counts == 0)[0]
        best_y = lo + (int(np.median(empty)) if len(empty) > 0 else int(np.argmin(row_counts)))
        y_cuts.append(best_y)
    y_cuts.append(h)

    return x_cuts, y_cuts


def chroma_key_car(cell: Image.Image) -> Image.Image:
    """Elimina el fondo #00FF00 por flood-fill perimetral y despill limpio sin agujerear el interior."""
    rgba = cell.convert("RGBA")
    a = np.asarray(rgba).astype(np.float32)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    mx = np.maximum(r, b)
    dom = g - mx
    h, w = dom.shape

    border_mask = np.zeros((h, w), dtype=bool)
    border_mask[:4, :] = True
    border_mask[-4:, :] = True
    border_mask[:, :4] = True
    border_mask[:, -4:] = True
    green_border = border_mask & (dom > 140)
    if green_border.sum() >= 10:
        bg_r = float(np.median(r[green_border]))
        bg_g = float(np.median(g[green_border]))
        bg_b = float(np.median(b[green_border]))
    else:
        bg_r, bg_g, bg_b = 12.0, 248.0, 10.0
    bg_dom = max(175.0, bg_g - max(bg_r, bg_b))

    rel_k = np.where(dom > 0.0, dom / np.maximum(g, 1.0), 0.0)
    seed_cond = (dom > 32.0) & (rel_k > 0.32)

    mask_img = Image.fromarray((seed_cond.astype(np.uint8) * 255), "L").copy()
    perimeter = (
        [(x, 0) for x in range(0, w, 2)]
        + [(x, h - 1) for x in range(0, w, 2)]
        + [(0, y) for y in range(0, h, 2)]
        + [(w - 1, y) for y in range(0, h, 2)]
    )
    for xy in perimeter:
        if mask_img.getpixel(xy) == 255:
            ImageDraw.floodfill(mask_img, xy, 128)

    bg = np.asarray(mask_img) == 128
    near = np.asarray(Image.fromarray(bg.astype(np.uint8) * 255).filter(ImageFilter.MaxFilter(7))) > 0

    alpha_abs = np.clip(1.0 - (dom - 14.0) / max(1.0, bg_dom - 24.0), 0.0, 1.0)
    alpha_rel = np.clip(1.0 - (rel_k - 0.16) / 0.25, 0.0, 1.0)
    raw_alpha = np.minimum(alpha_abs, np.where(dom > 20.0, alpha_rel, 1.0))
    alpha = np.where(bg, 0.0, np.where(near, raw_alpha, 1.0))
    alpha = np.where(alpha < 0.04, 0.0, alpha)

    semi = (alpha > 0.0) & (alpha < 0.995) & near
    inv = 1.0 - alpha
    denom = np.maximum(alpha, 0.08)

    rf = np.where(semi, np.clip((r - inv * bg_r) / denom, 0.0, 255.0), r)
    bf = np.where(semi, np.clip((b - inv * bg_b) / denom, 0.0, 255.0), b)
    gf_unmixed = np.clip((g - inv * bg_g) / denom, 0.0, 255.0)
    mx_f = np.maximum(rf, bf)
    gf = np.where(semi, np.minimum(gf_unmixed, mx_f), g)

    # Despill cualquier filo verde residual en el contorno exterior
    residual_spill = near & (dom > 16.0) & (gf > mx_f)
    gf = np.where(residual_spill, mx_f, gf)

    out = np.stack([rf, gf, bf, alpha * 255.0], axis=-1)
    return Image.fromarray(out.clip(0, 255).astype(np.uint8), "RGBA")


def crop_tight_and_center(img_east: Image.Image) -> tuple[Image.Image, float]:
    """Recorta exactamente al parachoques trasero/delantero (eje X) y centra el eje de simetría Y,
    midiendo cuánto sobresalen los espejos laterales respecto a los guardabarros de la carrocería.
    """
    alpha = np.asarray(img_east.getchannel("A"))
    fg = alpha > 28
    ys, xs = np.where(fg)
    if len(xs) < 100:
        raise RuntimeError("Sprite vacío tras chroma key")

    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    cropped = img_east.crop((x0, y0, x1, y1))

    # Medir ancho real de guardabarros (excluyendo la zona central de espejos ~52%..74% del largo)
    ca = np.asarray(cropped.getchannel("A")) > 40
    ch, cw = ca.shape
    fender_spans = []
    fender_centers = []
    for col in range(int(cw * 0.14), int(cw * 0.88)):
        u = col / max(1, cw)
        if 0.50 <= u <= 0.76:
            continue  # saltar espejos retrovisores
        col_ys = np.where(ca[:, col])[0]
        if len(col_ys) > 10:
            span = int(col_ys.max() - col_ys.min() + 1)
            center = 0.5 * (float(col_ys.min()) + float(col_ys.max()))
            fender_spans.append(span)
            fender_centers.append(center)

    fender_h = float(np.percentile(fender_spans, 92)) if fender_spans else float(ch * 0.88)
    body_cy = float(np.median(fender_centers)) if fender_centers else (ch - 1) * 0.5

    # Construir lienzo simétrico en Y respecto a body_cy para que y=0 coincida 100% con el eje central del chasis!
    half_span = int(np.ceil(max(body_cy, (ch - 1) - body_cy)))
    sym_h = half_span * 2
    sym_canvas = Image.new("RGBA", (cw, sym_h), (0, 0, 0, 0))
    paste_y = int(round(half_span - body_cy))
    sym_canvas.paste(cropped, (0, paste_y))

    mirror_ratio = round(float(sym_h) / max(1.0, fender_h), 4)
    # Acotar a rango físico razonable (1.03 .. 1.24)
    mirror_ratio = max(1.02, min(1.24, mirror_ratio))
    return sym_canvas, mirror_ratio


def main() -> None:
    OUT_CARS.mkdir(parents=True, exist_ok=True)
    metrics: dict[str, dict] = {}
    previews: list[tuple[str, Image.Image, float]] = []

    for filename, car_ids in CAR_SHEETS_2X2:
        src_path = RAW_DIR / filename
        if not src_path.exists():
            raise FileNotFoundError(f"No existe {src_path}")
        sheet = Image.open(src_path)
        x_cuts, y_cuts = find_grid_cuts(sheet, 2, 2)
        print(f"[SHEET] {filename} -> X={x_cuts}, Y={y_cuts}")

        for idx, car_id in enumerate(car_ids):
            col, row = idx % 2, idx // 2
            cell = sheet.crop((x_cuts[col], y_cuts[row], x_cuts[col + 1], y_cuts[row + 1]))
            keyed = chroma_key_car(cell)
            # Rotar 90° horario (ROTATE_270): trompa que apuntaba ARRIBA pasa a apuntar a la DERECHA (+X)
            east = keyed.transpose(Image.ROTATE_270)
            calibrated, mirror_ratio = crop_tight_and_center(east)

            # Redimensionar a 560 px de largo manteniendo proporción exacta (nítido hasta en zoom 2x Retina)
            target_w = 560
            scale = target_w / calibrated.width
            target_h = max(1, round(calibrated.height * scale))
            final_img = calibrated.resize((target_w, target_h), Image.LANCZOS)

            dst = OUT_CARS / f"{car_id}.webp"
            final_img.save(dst, "WEBP", quality=90, method=6)
            kb = round(dst.stat().st_size / 1024, 1)
            metrics[car_id] = {
                "src": f"/anime/cars/{car_id}.webp",
                "w": target_w,
                "h": target_h,
                "mirrorRatio": mirror_ratio,
                "kb": kb,
            }
            previews.append((car_id, final_img, mirror_ratio))
            print(f"  [OK] {car_id}.webp -> {target_w}x{target_h} | mirrorRatio={mirror_ratio} ({kb} KB)")

    # Guardar hoja de contacto sobre asfalto oscuro #1E2430 con caja roja de colisión física SAT para verificar 1:1
    preview_sheet = Image.new("RGBA", (1240, 760), (30, 36, 48, 255))
    draw = ImageDraw.Draw(preview_sheet)
    for i, (car_id, sp_img, m_ratio) in enumerate(previews):
        c_col = i % 3
        c_row = i // 3
        ox = 36 + c_col * 404
        oy = 26 + c_row * 182
        pw = 320
        ph = round(sp_img.height * (pw / sp_img.width))
        thumb = sp_img.resize((pw, ph), Image.LANCZOS)
        cy = oy + 76
        preview_sheet.alpha_composite(thumb, (ox, cy - ph // 2))
        # Dibujar borde punteado cian de la caja física de guardabarros (sin espejos)
        body_half_h = round((ph / m_ratio) * 0.5)
        draw.rectangle([ox, cy - body_half_h, ox + pw, cy + body_half_h], outline=(79, 209, 255, 200), width=1)
        draw.text((ox + 4, oy + 4), f"{car_id} (m={m_ratio})", fill=(242, 184, 36, 255))

    contact_path = RAW_DIR / "scratch" / "cars_calibrated_contact.png"
    contact_path.parent.mkdir(parents=True, exist_ok=True)
    preview_sheet.save(contact_path, "PNG")
    metrics_path = RAW_DIR / "scratch" / "car_sprites_metrics.json"
    metrics_path.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"Contact sheet guardada en {contact_path}")


if __name__ == "__main__":
    main()
