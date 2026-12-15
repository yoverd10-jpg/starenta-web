{
  const WA = '51991991047';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const store = {
    get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  window.ST = { WA, $, $$, store, waLink: t => 'https://wa.me/' + WA + '?text=' + encodeURIComponent(t) };

  // Menú móvil
  const top = $('.top'), btn = $('.menu');
  if (btn) btn.addEventListener('click', () => {
    const open = top.classList.toggle('abierto');
    btn.setAttribute('aria-expanded', open);
  });
  $$('.nav a').forEach(a => a.addEventListener('click', () => { top.classList.remove('abierto'); btn && btn.setAttribute('aria-expanded', false); }));

  // Configurador: dibuja la elevación de un andamio multidireccional
  const cfg = $('#config');
  if (cfg) {
    const NIVEL = 2.0, TRAMO = 2.57;
    const f = n => n.toFixed(2).replace('.', ',');
    const svg = $('#elev', cfg), alto = $('#c-alto', cfg), largo = $('#c-largo', cfg);
    const out = { alto: $('#o-alto', cfg), largo: $('#o-largo', cfg), niveles: $('#r-niveles', cfg), tramos: $('#r-tramos', cfg), area: $('#r-area', cfg), lmod: $('#r-lmod', cfg) };
    const tipoInputs = $$('input[name=c-tipo]', cfg);
    const filaLargo = $('#fila-largo', cfg);
    let primera = true;

    function draw() {
      const tipo = tipoInputs.find(i => i.checked).value;
      const H = +alto.value, L = tipo === 'torre' ? TRAMO : +largo.value;
      const niveles = Math.ceil(H / NIVEL), tramos = tipo === 'torre' ? 1 : Math.ceil(L / TRAMO);
      const Hm = niveles * NIVEL, Lm = tramos * TRAMO;
      filaLargo.hidden = tipo === 'torre';
      out.alto.textContent = f(H) + ' m';
      out.largo.textContent = f(+largo.value) + ' m';
      out.niveles.textContent = niveles;
      out.tramos.textContent = tramos;
      out.lmod.textContent = f(Lm) + ' m';
      out.area.textContent = tipo === 'torre' ? '—' : Math.round(H * +largo.value).toLocaleString('es-PE').replace(/,/g, ' ') + ' m²';
      $('#r-area-l', cfg).textContent = tipo === 'torre' ? 'Torre de un tramo' : 'Superficie de fachada';

      const W = 1000, Hh = 620, padL = 60, padR = 240, padT = 40, padB = 90;
      const s = Math.min((W - padL - padR) / Lm, (Hh - padT - padB) / (Hm + 1.2));
      const x0 = padL + ((W - padL - padR) - Lm * s) / 2, yb = Hh - padB;
      const X = m => (x0 + m * s).toFixed(1), Y = m => (yb - m * s).toFixed(1);
      const p = [];
      // terreno
      p.push(`<line class="suelo" x1="20" y1="${yb + 14}" x2="${W - 20}" y2="${yb + 14}"/>`);
      // husillos
      for (let i = 0; i <= tramos; i++) p.push(`<line class="hus" x1="${X(i * TRAMO)}" y1="${yb + 14}" x2="${X(i * TRAMO)}" y2="${yb}"/><line class="hus" x1="${+X(i * TRAMO) - 7}" y1="${yb + 14}" x2="${+X(i * TRAMO) + 7}" y2="${yb + 14}"/>`);
      // verticales (con baranda de 1 m sobre la última plataforma)
      for (let i = 0; i <= tramos; i++) p.push(`<line class="vert" x1="${X(i * TRAMO)}" y1="${Y(0)}" x2="${X(i * TRAMO)}" y2="${Y(Hm + 1)}"/>`);
      // horizontales y plataformas por nivel
      for (let n = 0; n <= niveles; n++) {
        p.push(`<line class="hor" x1="${X(0)}" y1="${Y(n * NIVEL)}" x2="${X(Lm)}" y2="${Y(n * NIVEL)}"/>`);
        if (n > 0) p.push(`<line class="plat" x1="${X(0)}" y1="${Y(n * NIVEL)}" x2="${X(Lm)}" y2="${Y(n * NIVEL)}"/>`);
        if (n > 0) p.push(`<line class="hor" x1="${X(0)}" y1="${Y(n * NIVEL - 1)}" x2="${X(Lm)}" y2="${Y(n * NIVEL - 1)}"/>`);
      }
      p.push(`<line class="hor" x1="${X(0)}" y1="${Y(Hm + .5)}" x2="${X(Lm)}" y2="${Y(Hm + .5)}"/><line class="hor" x1="${X(0)}" y1="${Y(Hm + 1)}" x2="${X(Lm)}" y2="${Y(Hm + 1)}"/>`);
      // rosetas cada 0,5 m en cada vertical (solo si la escala lo permite)
      if (s * .5 > 7) for (let i = 0; i <= tramos; i++) for (let m = .5; m <= Hm + .5; m += .5) p.push(`<circle class="ros" cx="${X(i * TRAMO)}" cy="${Y(m)}" r="2.2"/>`);
      // diagonales: primer y último tramo y cada cuarto tramo
      for (let i = 0; i < tramos; i++) if (i === 0 || i === tramos - 1 || i % 4 === 0)
        for (let n = 0; n < niveles; n++) {
          const a = n % 2 ? [i * TRAMO, (i + 1) * TRAMO] : [(i + 1) * TRAMO, i * TRAMO];
          p.push(`<line class="diag" x1="${X(a[0])}" y1="${Y(n * NIVEL)}" x2="${X(a[1])}" y2="${Y((n + 1) * NIVEL)}"/>`);
        }
      // persona de referencia (1,75 m)
      const px = +X(Lm) + 34, ps = 1.75 * s;
      if (ps > 18) p.push(`<g class="pers"><circle cx="${px}" cy="${yb + 14 - ps + ps * .09}" r="${ps * .09}"/><line x1="${px}" y1="${yb + 14 - ps * .82}" x2="${px}" y2="${yb + 14 - ps * .42}"/><line x1="${px}" y1="${yb + 14 - ps * .42}" x2="${px - ps * .1}" y2="${yb + 14}"/><line x1="${px}" y1="${yb + 14 - ps * .42}" x2="${px + ps * .1}" y2="${yb + 14}"/><line x1="${px - ps * .14}" y1="${yb + 14 - ps * .68}" x2="${px + ps * .14}" y2="${yb + 14 - ps * .68}"/></g>`);
      // cotas
      const cx = +X(Lm) + 90;
      p.push(`<g class="cota-svg"><line x1="${cx}" y1="${Y(0)}" x2="${cx}" y2="${Y(Hm)}"/><line x1="${cx - 8}" y1="${Y(0)}" x2="${cx + 8}" y2="${Y(0)}"/><line x1="${cx - 8}" y1="${Y(Hm)}" x2="${cx + 8}" y2="${Y(Hm)}"/><text x="${cx + 14}" y="${(+Y(Hm / 2)) + 6}">H ${f(Hm)} m</text></g>`);
      const cy = yb + 52;
      p.push(`<g class="cota-svg"><line x1="${X(0)}" y1="${cy}" x2="${X(Lm)}" y2="${cy}"/><line x1="${X(0)}" y1="${cy - 8}" x2="${X(0)}" y2="${cy + 8}"/><line x1="${X(Lm)}" y1="${cy - 8}" x2="${X(Lm)}" y2="${cy + 8}"/><text text-anchor="middle" x="${(+X(0) + +X(Lm)) / 2}" y="${cy + 26}">L ${f(Lm)} m · ${tramos} ${tramos === 1 ? 'tramo' : 'tramos'} de 2,57 m</text></g>`);
      const fs = Math.max(19, Math.round(13 * W / (svg.clientWidth || W)));
      svg.innerHTML = p.join('').replaceAll('<text ', `<text font-size="${fs}" `);
      svg.setAttribute('aria-label', `Esquema de andamio de ${f(Hm)} m de alto y ${f(Lm)} m de largo, ${niveles} niveles y ${tramos} tramos`);
      if (primera && !matchMedia('(prefers-reduced-motion: reduce)').matches) { svg.classList.add('anim'); primera = false; setTimeout(() => svg.classList.remove('anim'), 2200); }
      store.set('st-config', { tipo, alto: H, largo: tipo === 'torre' ? null : +largo.value });
    }
    [alto, largo, ...tipoInputs].forEach(i => i.addEventListener('input', draw));
    const rest = $('#restablecer', cfg);
    if (rest) rest.addEventListener('click', () => { alto.value = 12; largo.value = 20; tipoInputs.forEach(i => i.checked = i.value === 'fachada'); draw(); alto.focus(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
    const prev = store.get('st-config');
    if (prev) { alto.value = prev.alto; if (prev.largo) largo.value = prev.largo; tipoInputs.forEach(i => i.checked = i.value === prev.tipo); }
    draw();
  }

  // Filtro del catálogo de equipos
  const filtros = $('#filtros');
  if (filtros) {
    const items = $$('[data-cat]', $('#equipos-lista'));
    filtros.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', filtros).forEach(x => x.setAttribute('aria-pressed', x === b));
      items.forEach(it => it.hidden = b.dataset.f !== 'todo' && it.dataset.cat !== b.dataset.f);
      $('#conteo').textContent = items.filter(i => !i.hidden).length + ' equipos';
    });
    const h = location.hash.slice(1), b = $(`button[data-f="${h}"]`, filtros);
    if (b) b.click();
  }
}
