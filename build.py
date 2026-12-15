"""Arma las páginas: inserta cabecera y pie comunes en src/*.html y deja el sitio en dist/."""
import pathlib, re, shutil

ROOT = pathlib.Path(__file__).parent
SRC, DIST = ROOT / "src", ROOT / "dist"
WA = "https://wa.me/51991991047?text=" + "Hola%20Starenta%2C%20quiero%20cotizar%20para%20una%20obra."
ICON_WA = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2c-1.6 0-3.1-.4-4.4-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.1-.7.3-.2.3-.9.9-.9 2.2s.9 2.5 1.1 2.7c.1.2 1.8 2.8 4.4 3.9 1.6.7 2.3.8 3.1.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3Z"/></svg>'

def header(page):
    links = [("andamios.html", "Andamios", "andamios"), ("equipos.html", "Equipos", "equipos"),
             ("index.html#proceso", "Cómo trabajamos", ""), ("index.html#documentos", "Constancias", ""), ("index.html#contacto", "Contacto", "")]
    nav = "".join(f'<a href="{h}"{" aria-current=page" if k and k == page else ""}>{t}</a>' for h, t, k in links)
    return f'''<a class="skip" href="#contenido">Saltar al contenido</a>
<header class="top"><div class="wrap">
  <a class="marca" href="index.html" aria-label="Starenta, inicio"><img src="assets/img/logo-starenta-520.webp" width="132" height="71" alt="Starenta, tu aliado en construcción"></a>
  <nav class="nav" id="nav" aria-label="Principal">{nav}</nav>
  <a class="tel num" href="tel:+51991991047">991 991 047</a>
  <a class="btn cta" href="cotizar.html">Cotizar</a>
  <button class="menu" aria-label="Abrir menú" aria-expanded="false" aria-controls="nav"><span></span><span></span><span></span></button>
</div></header>'''

FOOTER = f'''<a class="wa" href="{WA}" rel="noopener" aria-label="Escribir a Starenta por WhatsApp">{ICON_WA}<span>WhatsApp</span></a>
<footer class="pie"><div class="wrap">
  <div class="grid">
    <div><span class="logo-pie"><img src="assets/img/logo-starenta-520.webp" width="150" height="81" alt="Starenta"></span>
      <p style="margin-top:16px;max-width:30ch">Alquiler de andamios y equipos para construcción, desde Los Olivos para Lima Norte.</p></div>
    <div><h2 class="h-pie">Andamios</h2><ul><li><a href="andamios.html#sistemas">Sistemas</a></li><li><a href="andamios.html#piezas">Piezas del multidireccional</a></li><li><a href="index.html#config">Dibuja tu andamio</a></li></ul></div>
    <div><h2 class="h-pie">Equipos y servicios</h2><ul><li><a href="equipos.html">Catálogo de equipos</a></li><li><a href="index.html#proceso">Cómo trabajamos</a></li><li><a href="index.html#preguntas">Preguntas frecuentes</a></li><li><a href="index.html#documentos">Constancias</a></li></ul></div>
    <div><h2 class="h-pie">Contacto</h2><ul class="num"><li><a href="tel:+51991991047">991 991 047</a></li><li><a href="tel:+51963982529">963 982 529</a></li><li><a href="mailto:lchumbiauca@starenta.pe">lchumbiauca@starenta.pe</a></li><li>Av. Río Marañón 738, Los Olivos</li><li>Lunes a sábado, 8:00 a 18:00</li></ul></div>
  </div>
  <div class="legal"><span>Starenta Servicios Generales E.I.R.L., RUC 20609332086</span><span>Prototipo de diseño. Fotografías referenciales de Unsplash: Anthony Gomez, Karen Barrett, Mathias Reding, Hafsa LR, Chandler Cruttenden, Collab Media, Fons Heijnsbroek, Nguyen Phan Nam Anh y Cool Photos. Andamio 3D modelado en código para este prototipo.</span></div>
</div></footer>
<script src="assets/site.js" defer></script>'''

if DIST.exists(): shutil.rmtree(DIST)
DIST.mkdir()
shutil.copytree(ROOT / "assets", DIST / "assets", ignore=shutil.ignore_patterns("logo-starenta.png", "archivo-*"))
for f in SRC.glob("*.html"):
    html = f.read_text(encoding="utf-8")
    html = re.sub(r"\{\{HEADER:(\w*)\}\}", lambda m: header(m.group(1)), html)
    html = html.replace("</title>", "</title>\n<link rel=\"icon\" href=\"assets/img/favicon.png\">", 1)
    html = html.replace("{{FOOTER}}", FOOTER).replace("{{WA}}", WA).replace("{{ICON_WA}}", ICON_WA)
    (DIST / f.name).write_text(html, encoding="utf-8")
    print("ok", f.name)

# ---- Catálogo de equipos (solo datos publicados por Starenta; sin inventar especificaciones) ----
EQ = [
  ("plataformas", "Plataformas y elevación", "Genie Z-34/22N", "Plataforma articulada eléctrica para trabajos en altura.", [("Altura de trabajo", "12,52 m"), ("Capacidad de plataforma", "227 kg"), ("Energía", "Eléctrica")], "articulada", "genie-z-34-22n"),
  ("plataformas", "Plataformas y elevación", "Plataforma articulada JLG", "Plataforma elevadora de brazo articulado.", [], None, "jlg-articulada"),
  ("plataformas", "Plataformas y elevación", "Plataforma de tijera", "Elevación vertical para trabajos en altura.", [], None, "tijera"),
  ("minicargador", "Minicargador", "Bobcat S530", "Minicargador compacto para carga y movimiento de material en espacios reducidos.", [("Implementos", "Cuchara, horquillas, martillo y otros"), ("Uso", "Construcción y mantenimiento")], "minicargador", "bobcat-s530"),
  ("compactacion", "Compactación", "Weber HPR 65", "Equipo de compactación con motor diésel.", [("Motor", "Diésel"), ("Potencia referencial", "10,2 HP"), ("Fuerza referencial", "30,2 kN")], None, "weber-hpr-65"),
  ("compactacion", "Compactación", "Rodillo compactador", "Compactación de suelo y pavimentación.", [], "rodillo", "rodillo"),
  ("compactacion", "Compactación", "Plancha compactadora", "Para asfalto, pavimentos, suelos y adoquinados.", [], "plancha", "plancha"),
  ("compactacion", "Compactación", "Apisonadora", "Compactación de suelos, asfaltos y gravas.", [], None, "apisonadora"),
  ("corte", "Corte y demolición", "Cortadora de asfalto y concreto", "Cortes precisos en pisos, concreto y pavimentos.", [], None, "cortadora"),
  ("herramientas", "Escaleras y herramientas", "Escalera telescópica de fibra de vidrio", "Para trabajos en altura.", [], None, "escalera-telescopica"),
  ("herramientas", "Escaleras y herramientas", "Escalera tipo tijera de fibra de vidrio", "Para construcción y mantenimiento.", [], None, "escalera-tijera"),
  ("energia", "Energía e iluminación", "Torre de iluminación", "Iluminación portátil para obras y operaciones nocturnas.", [], None, "torre-iluminacion"),
  ("energia", "Energía e iluminación", "Generador", "Energía para la obra donde no llega la red.", [], None, "generador"),
]
CATS = [("todo", "Todos")] + list(dict.fromkeys((c, n) for c, n, *_ in EQ))

DIM = {'articulada': (1000, 506), 'minicargador': (1000, 667), 'rodillo': (1000, 1017), 'plancha': (1000, 750)}

def equipos_html():
    btns = "".join(f'<button type="button" data-f="{c}" aria-pressed="{"true" if c == "todo" else "false"}">{n}</button>' for c, n in CATS)
    items = []
    for cat, catn, nom, desc, specs, img, slug in EQ:
        ph = (f'<img src="assets/img/v2/{img}-1000.webp" width="{DIM[img][0]}" height="{DIM[img][1]}" loading="lazy" alt="{nom}, foto referencial">' if img
              else f'<div class="sin-foto-eq" role="img" aria-label="{nom}, foto propia pendiente"><b>{nom}</b><span>Foto propia pendiente</span></div>')
        sp = "".join(f"<div><dt>{a}</dt><dd>{b}</dd></div>" for a, b in specs) or '<div><dt>Ficha técnica</dt><dd>A pedido</dd></div>'
        items.append(f'''<article data-cat="{cat}" id="{slug}"><div class="ph">{ph}</div><p class="cat">{catn}</p><h3>{nom}</h3><p class="desc">{desc}</p><dl>{sp}</dl><a class="btn sec" href="cotizar.html#equipo-{slug}">Cotizar este equipo</a></article>''')
    return btns, "".join(items), len(EQ)

btns, items, n = equipos_html()
p = DIST / "equipos.html"
p.write_text(p.read_text(encoding="utf-8").replace("{{FILTROS}}", btns).replace("{{EQUIPOS}}", items).replace("{{N}}", str(n)), encoding="utf-8")
opts = "".join(f'<option value="{e[6]}">{e[2]}</option>' for e in EQ)
p = DIST / "cotizar.html"
if p.exists(): p.write_text(p.read_text(encoding="utf-8").replace("{{OPCIONES_EQ}}", opts), encoding="utf-8")
print("catálogo", n, "equipos")
