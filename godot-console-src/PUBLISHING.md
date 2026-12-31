# PAR MOTOR: Taller & Touge — Guía de Publicación (Godot 4.8)

Este proyecto vive en `par-motor-godot/` y reutiliza el 100% de los **33 casos mecánicos**, **12 autos cenitales**, **12 desafíos de estacionamiento Ackermann 1:1**, **8 pistas Touge + 3 de Drift**, **5 jefes nocturnos 1v1**, fotos reales de repuestos, arte anime y música de `revista-par-motor/`.

---

## 1. Abrir y jugar ahora mismo

1. Abre **Godot 4.8** (ya instalado en tu PC).
2. Haz clic en **Importar** y selecciona `par-motor-godot/project.godot`.
3. Presiona **F5** para jugar desde el menú principal.

### Controles
- **WASD / Flechas / Stick Izquierdo / Gatillos**: Acelerar, frenar/reversa y doblar.
- **Espacio / B (Círculo)**: Freno de mano / Iniciar Drift.
- **E / Shift / RB** y **Q / Ctrl / LB**: Subir y bajar marcha (en modo Manual).
- **1–9** (en Diagnóstico): Cambiar herramienta del carro.
- **R** (en Touge): Reiniciar pista al instante.
- **Táctil Android**: Se activa automáticamente en pantallas táctiles (o desde *Audio & Controles*).

---

## 2. Instalar plantillas de exportación (una sola vez)

Dentro de Godot: **Editor → Administrar plantillas de exportación → Descargar e instalar**.

Los 4 presets ya están preconfigurados en `export_presets.cfg`:
1. **Windows Desktop** (`.exe` con PCK embebido — Steam / itch.io)
2. **Linux** (`.x86_64` — Steam Deck / itch.io)
3. **Web** (`index.html` HTML5 sin hilos para máxima compatibilidad en itch.io)
4. **Android** (`.apk` / `.aab` en modo horizontal `arm64-v8a`)

---

## 3. Publicar en cada tienda

### itch.io (Web y PC)
- **Web (jugable en navegador)**: Exporta el preset `Web` a `builds/web/index.html`, comprime el contenido en `.zip` y súbelo marcando *This file will be played in the browser*. Como `variant/thread_support=false`, funciona en cualquier navegador **sin requerir** `SharedArrayBuffer`.
- **Windows / Linux**: Exporta los presets `Windows Desktop` y `Linux`, comprime cada carpeta en `.zip` y súbelos como ejecutables descargables (o usa `butler push`).

### Steam / Steam Deck
1. Crea tu app en Steamworks (Steam Direct).
2. Exporta `Windows Desktop` y `Linux` (x86_64).
3. Sube ambas carpetas con **SteamPipe** (`steamcmd`) y configura el lanzamiento de cada sistema operativo.
4. Opcional: integra **GodotSteam** (GDExtension) para logros Steam (ej. *Maestro Anti-Estafas*, *Vencer a los 5 Jefes Nocturnos*) y Steam Cloud apuntando a `user://par_motor_save.json`.

### Android (Google Play / APK directo)
1. Instala OpenJDK 17 y Android SDK (Godot muestra el enlace en *Configuración del Editor → Exportar → Android*).
2. Crea tu keystore de release:
   ```bash
   keytool -keyalg RSA -genkeypair -alias parmotor -keysize 2048 -validity 10000 -keystore release.keystore
   ```
3. Configura el keystore en el preset `Android` y exporta APK (para pruebas / itch.io) o AAB (para Google Play).

---

## 4. Actualizar datos desde la revista web

Si editas casos, pistas o autos en `revista-par-motor/src/data/`, sincroniza todo al proyecto Godot en un solo comando:

```bash
node par-motor-godot/tools/export_data.mjs
```
