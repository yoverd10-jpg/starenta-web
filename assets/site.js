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

  // Configurador: dibuja frente y costado de un andamio multidireccional
  const cfg = $('#config');
  if (cfg) {
    const NIVEL = 2.0, TRAMO = 2.57, MAXT = 3.07;
    const f = n => n.toFixed(2).replace('.', ',');
    const svg = $('#elev', cfg), alto = $('#c-alto', cfg), largo = $('#c-largo', cfg), ancho = $('#c-ancho', cfg), aviso = $('#e-medidas', cfg);
    const out = { niveles: $('#r-niveles', cfg), tramos: $('#r-tramos', cfg), area: $('#r-area', cfg), lmod: $('#r-lmod', cfg), desc: $('#r-desc', cfg) };
    const tipoInputs = $$('input[name=c-tipo]', cfg);
    let primera = true;
    const num = el => parseFloat(String(el.value).replace(',', '.'));

    function draw() {
      const tipo = tipoInputs.find(i => i.checked).value;
      let H = num(alto), L = num(largo), W = num(ancho);
      const fallas = [];
      if (!(H >= 2 && H <= 60)) fallas.push('la altura entre 2 y 60 m');
      if (!(L >= 0.5 && L <= 100)) fallas.push('el largo entre 0,50 y 100 m');
      if (!(W >= 0.5 && W <= MAXT)) fallas.push('el ancho entre 0,50 y 3,07 m');
      [alto, largo, ancho].forEach(i => i.setAttribute('aria-invalid', false));
      if (fallas.length) {
        aviso.textContent = 'Revisa ' + fallas.join(', ') + '. El dibujo muestra el último valor válido.';
        aviso.hidden = false;
        if (!(H >= 2 && H <= 60)) alto.setAttribute('aria-invalid', true);
        if (!(L >= 0.5 && L <= 100)) largo.setAttribute('aria-invalid', true);
        if (!(W >= 0.5 && W <= MAXT)) ancho.setAttribute('aria-invalid', true);
        return;
      }
      aviso.hidden = true;
      const niveles = Math.ceil(H / NIVEL - 1e-9), Hm = niveles * NIVEL;
      // tramos de largo: la torre usa la medida escrita si entra en un tramo; la fachada modula a 2,57 m
      const tramos = tipo === 'torre' && L <= MAXT ? 1 : Math.ceil(L / TRAMO - 1e-9);
      const tr = tramos === 1 && tipo === 'torre' ? L : TRAMO;
      const Lm = tramos * tr;
      out.niveles.textContent = niveles;
      out.tramos.textContent = tramos;
      $('#r-tramos-l', cfg).textContent = tramos === 1 && tipo === 'torre' ? 'Tramo de ' + f(tr) + ' m' : 'Tramos de 2,57 m';
      out.lmod.textContent = f(Lm) + ' m';
      out.area.textContent = tipo === 'torre' ? f(Lm) + ' × ' + f(W) + ' m' : Math.round(H * L).toLocaleString('es-PE').replace(/,/g, ' ') + ' m²';
      $('#r-area-l', cfg).textContent = tipo === 'torre' ? 'Planta de la torre' : 'Superficie de fachada';
      out.desc.textContent = (tipo === 'torre' ? 'Torre ' : 'Andamio de fachada ') + f(Lm) + ' × ' + f(W) + ' m · H = ' + f(Hm) + ' m + 1 m de baranda';

      // escala común para frente y costado
      const VW = 1000, VH = 620, padL = 40, padT = 56, padB = 96, gap = 120, derecha = 210;
      const s = Math.min((VW - padL - gap - derecha) / (Lm + W), (VH - padT - padB) / (Hm + 1.3));
      const yb = VH - padB, Y = m => (yb - m * s).toFixed(1);
      const xF = padL + Math.max(0, (VW - padL - gap - derecha - (Lm + W) * s) / 2), xS = xF + Lm * s + gap;
      const p = [];
      const acceso = tramos >= 2 ? 1 : 0;
      const arriostrado = i => tipo === 'torre' || i === 0 || i === tramos - 1 || i % 4 === 0;
      function vista(x0, anchos, cruz, escalera, rotulo) {
        const xs = [x0]; anchos.forEach(a => xs.push(xs[xs.length - 1] + a * s));
        const x1 = xs[xs.length - 1];
        p.push(`<text class="vista" x="${x0}" y="${padT - 22}">${rotulo}</text>`);
        xs.forEach(x => p.push(`<line class="hus" x1="${x}" y1="${yb + 14}" x2="${x}" y2="${yb}"/><line class="hus" x1="${x - 7}" y1="${yb + 14}" x2="${x + 7}" y2="${yb + 14}"/><line class="vert" x1="${x}" y1="${Y(0)}" x2="${x}" y2="${Y(Hm + 1)}"/>`));
        for (let n = 0; n <= niveles; n++) {
          p.push(`<line class="hor" x1="${x0}" y1="${Y(n * NIVEL)}" x2="${x1}" y2="${Y(n * NIVEL)}"/>`);
          if (n > 0) p.push(`<line class="plat" x1="${x0}" y1="${Y(n * NIVEL)}" x2="${x1}" y2="${Y(n * NIVEL)}"/>`);
        }
        p.push(`<line class="hor" x1="${x0}" y1="${Y(Hm + .5)}" x2="${x1}" y2="${Y(Hm + .5)}"/><line class="hor" x1="${x0}" y1="${Y(Hm + 1)}" x2="${x1}" y2="${Y(Hm + 1)}"/>`);
        if (s * .5 > 7) xs.forEach(x => { for (let m = .5; m <= Hm + .5; m += .5) p.push(`<circle class="ros" cx="${x}" cy="${Y(m)}" r="2.2"/>`); });
        anchos.forEach((a, i) => {
          if (cruz(i)) for (let n = 0; n < niveles; n++) p.push(`<line class="diag" x1="${xs[i]}" y1="${Y(n * NIVEL)}" x2="${xs[i + 1]}" y2="${Y((n + 1) * NIVEL)}"/><line class="diag" x1="${xs[i + 1]}" y1="${Y(n * NIVEL)}" x2="${xs[i]}" y2="${Y((n + 1) * NIVEL)}"/>`);
          if (i === escalera) for (let n = 0; n < niveles; n++) {
            const w = xs[i + 1] - xs[i], izq = n % 2 === 0, xa = xs[i] + w * (izq ? .22 : .78), xb = xs[i] + w * (izq ? .78 : .22);
            p.push(`<line class="esc" x1="${xa}" y1="${Y(n * NIVEL)}" x2="${xb}" y2="${Y((n + 1) * NIVEL)}"/>`);
            const tx = Math.min(xa, xb) === xa ? xb : xb; p.push(`<line class="tram" x1="${tx - w * .18}" y1="${Y((n + 1) * NIVEL)}" x2="${tx + w * .18}" y2="${Y((n + 1) * NIVEL)}"/>`);
          }
        });
        return x1;
      }
      const xFin = vista(xF, Array(tramos).fill(tr), arriostrado, acceso, 'Frente');
      const xSin = vista(xS, [W], () => true, tipo === 'torre' ? -1 : -1, 'Costado');
      p.push(`<line class="suelo" x1="20" y1="${yb + 14}" x2="${VW - 20}" y2="${yb + 14}"/>`);
      // persona de referencia (1,75 m)
      const px = xSin + 36, ps = 1.75 * s;
      if (ps > 18) p.push(`<g class="pers"><circle cx="${px}" cy="${yb + 14 - ps + ps * .09}" r="${ps * .09}"/><line x1="${px}" y1="${yb + 14 - ps * .82}" x2="${px}" y2="${yb + 14 - ps * .42}"/><line x1="${px}" y1="${yb + 14 - ps * .42}" x2="${px - ps * .1}" y2="${yb + 14}"/><line x1="${px}" y1="${yb + 14 - ps * .42}" x2="${px + ps * .1}" y2="${yb + 14}"/><line x1="${px - ps * .14}" y1="${yb + 14 - ps * .68}" x2="${px + ps * .14}" y2="${yb + 14 - ps * .68}"/></g>`);
      // cotas
      const cx = xSin + 86;
      p.push(`<g class="cota-svg"><line x1="${cx}" y1="${Y(0)}" x2="${cx}" y2="${Y(Hm)}"/><line x1="${cx - 8}" y1="${Y(0)}" x2="${cx + 8}" y2="${Y(0)}"/><line x1="${cx - 8}" y1="${Y(Hm)}" x2="${cx + 8}" y2="${Y(Hm)}"/><text x="${cx + 12}" y="${(+Y(Hm / 2)) + 6}">H ${f(Hm)}</text></g>`);
      const cy = yb + 50;
      const cotaH = (a, b, txt) => p.push(`<g class="cota-svg"><line x1="${a}" y1="${cy}" x2="${b}" y2="${cy}"/><line x1="${a}" y1="${cy - 8}" x2="${a}" y2="${cy + 8}"/><line x1="${b}" y1="${cy - 8}" x2="${b}" y2="${cy + 8}"/><text text-anchor="middle" x="${(a + b) / 2}" y="${cy + 26}">${txt}</text></g>`);
      cotaH(xF, xFin, 'L ' + f(Lm) + ' m' + (tramos > 1 ? ' · ' + tramos + ' tramos' : ''));
      cotaH(xS, xSin, 'A ' + f(W));
      const fs = Math.max(19, Math.round(13 * VW / (svg.clientWidth || VW)));
      svg.innerHTML = p.join('').replaceAll('<text ', `<text font-size="${fs}" `);
      svg.setAttribute('aria-label', `Esquema de ${tipo === 'torre' ? 'torre' : 'andamio de fachada'} de ${f(Lm)} m de largo, ${f(W)} m de ancho y ${f(Hm)} m de alto: ${niveles} niveles y ${tramos} ${tramos === 1 ? 'tramo' : 'tramos'}, con diagonales en cruz y tramo de acceso con trampillas`);
      if (primera && !matchMedia('(prefers-reduced-motion: reduce)').matches) { svg.classList.add('anim'); primera = false; setTimeout(() => svg.classList.remove('anim'), 2200); }
      store.set('st-config', { tipo, alto: H, largo: L, ancho: W });
    }
    [alto, largo, ancho, ...tipoInputs].forEach(i => i.addEventListener('input', draw));
    tipoInputs.forEach(i => i.addEventListener('change', () => {
      // valores de partida razonables al cambiar de forma
      if (i.checked && i.value === 'torre' && num(largo) > MAXT) { largo.value = 2.57; ancho.value = 1.09; }
      if (i.checked && i.value === 'fachada' && num(largo) <= MAXT) { largo.value = 20; }
      draw();
    }));
    const rest = $('#restablecer', cfg);
    if (rest) rest.addEventListener('click', () => { alto.value = 12; largo.value = 20; ancho.value = 1.09; tipoInputs.forEach(i => i.checked = i.value === 'fachada'); draw(); largo.focus(); });
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(draw, 150); });
    const prev = store.get('st-config');
    if (prev) { alto.value = prev.alto; if (prev.largo) largo.value = prev.largo; if (prev.ancho) ancho.value = prev.ancho; tipoInputs.forEach(i => i.checked = i.value === prev.tipo); }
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
