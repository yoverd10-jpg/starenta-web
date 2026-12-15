# Web Starenta · prototipo

Sitio estático (HTML, CSS y JavaScript, sin dependencias en el navegador).

- `src/` páginas: inicio, andamios, equipos y cotizar
- `assets/` estilos, script, fuente Archivo autoalojada e imágenes WebP
- `build.py` inserta cabecera, pie y catálogo de equipos y deja el sitio en `dist/`

Para verlo en local: `python3 build.py && cd dist && python3 -m http.server 8000` y abre http://localhost:8000

Para publicar en Vercel: sube este proyecto a un repositorio de GitHub e impórtalo en Vercel; `vercel.json` ya indica el build y la carpeta `dist`.

Pendiente antes de producción: fotos propias, correo oficial de contacto, datos técnicos confirmados de cada equipo y un servicio de formularios para recibir cotizaciones por correo.
