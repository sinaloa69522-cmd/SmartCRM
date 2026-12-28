// Documento de estimado o factura. Lo usan la app y la página que abre el cliente (estimado.html).
const P = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), r2 = n => Math.round(n * 100) / 100;
  const TX = { English: { Estimado: 'Estimate', Factura: 'Invoice', para: 'Prepared for', fecha: 'Date', val: 'Valid until', pag: 'Due date', d: 'Description', c: 'Qty', p: 'Price', t: 'Amount', sub: 'Subtotal', desc: 'Discount', imp: 'Tax', tot: 'Total', pagado: 'Paid', saldo: 'Balance due', notas: 'Notes and terms', firma: 'Accepted by', lic: 'License', claim: 'Claim', fotos: 'Photo report', aseg: 'Insurance company', perd: 'Date of loss', como: 'How to pay', linea: 'Pay online' }, Español: { Estimado: 'Estimado', Factura: 'Factura', para: 'Preparado para', fecha: 'Fecha', val: 'Válido hasta', pag: 'Pagar antes de', d: 'Descripción', c: 'Cant.', p: 'Precio', t: 'Importe', sub: 'Subtotal', desc: 'Descuento', imp: 'Impuesto', tot: 'Total', pagado: 'Pagado', saldo: 'Saldo', notas: 'Notas y condiciones', firma: 'Aceptado por', lic: 'Licencia', claim: 'Claim', fotos: 'Reporte de fotos', aseg: 'Aseguradora', perd: 'Fecha del daño', como: 'Cómo pagar', linea: 'Pagar en línea' } };
  const totEst = e => { const sub = r2((e.items || []).reduce((s, i) => s + (+i.c || 0) * (+i.p || 0), 0)), desc = Math.min(sub, r2(+e.descuento || 0)), imp = r2((sub - desc) * (+e.impuesto || 0) / 100); return { sub, desc, imp, tot: r2(sub - desc + imp) }; };
  const larga = (s, i) => /^\d{4}-\d\d-\d\d/.test(s || '') ? new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).toLocaleDateString(i === 'Español' ? 'es-US' : 'en-US', { dateStyle: 'long' }) : '';
  const imgOk = s => /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s || '') ? s : '';
  const dinero = m => n => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: m || 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: Number.isInteger(+n || 0) ? 0 : 2, maximumFractionDigits: 2 }).format(+n || 0); } catch { return '$' + n; } };
  const cabeza = n => `<div>${imgOk(n?.logo) ? `<img src="${n.logo}" alt="" style="max-height:130px;max-width:min(240px,100%);display:block;margin-bottom:8px">` : ''}<h3>${esc(n?.nombre)}</h3>${(n?.lineas || []).map(esc).join('<br>')}</div>`;
  const agua = n => n?.agua !== 'No' && imgOk(n?.logo) ? `<div class="agua" aria-hidden="true"><img src="${n.logo}" alt=""></div>` : '';
  // d: { e: estimado, neg: {nombre, logo, lineas}, cli: [líneas], moneda, pagado, pago: {link, texto} }
  const html = d => {
    const e = d.e || {}, I = TX[e.idioma] ? e.idioma : 'English', T = TX[I], $$ = dinero(d.moneda), t = totEst(e), fac = e.tipo === 'Factura', pg = fac ? Math.min(t.tot, +d.pagado || 0) : 0, link = /^https:\/\//.test(d.pago?.link || '') ? d.pago.link : '';
    return `${agua(d.neg)}<div class="dos">${cabeza(d.neg)}<div class="d" style="white-space:normal"><h2>${T[fac ? 'Factura' : 'Estimado']}</h2>${fac ? 'F-' : 'E-'}${esc(e.num)}<br>${T.fecha}: ${esc(larga(e.fecha, I))}${e.vence ? `<br>${fac ? T.pag : T.val}: ${esc(larga(e.vence, I))}` : ''}</div></div>
<div><h3>${T.para}</h3>${(d.cli || []).map(esc).join('<br>')}</div>
<table><thead><tr><th>${T.d}</th><th class="d">${T.c}</th><th class="d">${T.p}</th><th class="d">${T.t}</th></tr></thead><tbody>${(e.items || []).map(i => `<tr><td>${esc(i.d)}</td><td class="d">${esc(i.c)}</td><td class="d">${$$(i.p)}</td><td class="d">${$$(r2(i.c * i.p))}</td></tr>`).join('')}</tbody></table>
<div class="tt"><div><span>${T.sub}</span><span>${$$(t.sub)}</span></div>${t.desc ? `<div><span>${T.desc}</span><span>-${$$(t.desc)}</span></div>` : ''}${t.imp ? `<div><span>${T.imp} (${esc(e.impuesto)}%)</span><span>${$$(t.imp)}</span></div>` : ''}<div class="g"><span>${T.tot}</span><span>${$$(t.tot)}</span></div>${pg ? `<div><span>${T.pagado}</span><span>-${$$(pg)}</span></div><div class="g"><span>${T.saldo}</span><span>${$$(r2(t.tot - pg))}</span></div>` : ''}</div>
${fac && (link || d.pago?.texto) && t.tot > pg ? `<h3 style="margin-top:20px">${T.como}</h3>${d.pago.texto ? `<p style="white-space:pre-wrap">${esc(d.pago.texto)}</p>` : ''}${link ? `<p><a href="${esc(link)}" target="_blank" rel="noopener" style="color:var(--marca);font-weight:600">${T.linea}</a></p>` : ''}` : ''}${e.notas ? `<h3 style="margin-top:20px">${T.notas}</h3><p style="white-space:pre-wrap">${esc(e.notas)}</p>` : ''}${imgOk(e.firma) ? `<div style="margin-top:26px;break-inside:avoid"><img class="fi" src="${e.firma}" alt="" style="height:90px;max-width:100%;display:block"><div style="border-top:1px solid #111;padding-top:4px;max-width:340px">${T.firma} ${esc(e.firmadoPor)}, ${esc(larga(e.firmadoEl, I))}</div></div>` : ''}`;
  };
  // Colores de la marca. Se oscurecen o aclaran lo necesario para que el texto siempre se lea.
  const BASE = ['#00463c', '#e6f5c8'], hexOk = s => /^#[0-9a-f]{6}$/i.test(s || '');
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), aHex = c => '#' + c.map(x => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, '0')).join('');
  const luz = c => { const [r, g, b] = c.map(x => (x /= 255) <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
  const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? 60 * (M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
  const deHsl = (h, s, l) => [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); });
  const VARS = ['marca', 'tinta', 'barra', 'head', 'lime', 'bg', 'ink', 'mut', 'line', 'soft', 'btn', 'btnink', 'franja'];
  function tema(a, b) {
    const R = document.documentElement.style; if (!hexOk(a) || (a.toLowerCase() === BASE[0] && (b || '').toLowerCase() === BASE[1])) { VARS.forEach(v => R.removeProperty('--' + v)); return; }
    const [h, s, l0] = hsl(rgb(a)), [h2, s2] = hsl(rgb(hexOk(b) ? b : a)), H = (x, y, z) => aHex(deHsl(x, y, z)), g = Math.min(s, .25);
    let l = l0; while (l > .04 && 1.05 / (luz(deHsl(h, s, l)) + .05) < 7) l -= .01; // texto blanco encima: contraste de 7 a 1
    const V = { marca: H(h, s, l), tinta: H(h, Math.min(s, .7), .11), barra: `light-dark(${H(h, s, l)},${H(h, Math.min(s, .6), .7)})`, head: `light-dark(${H(h, s, l)},${H(h, g, .06)})`, lime: H(h2, Math.min(s2, .75), .9), bg: `light-dark(#fff,${H(h, g, .085)})`, ink: `light-dark(${H(h, g, .1)},${H(h, g, .95)})`, mut: `light-dark(${H(h, g / 2, .36)},${H(h, g / 2, .7)})`, line: `light-dark(${H(h, g / 1.5, .85)},${H(h, g, .22)})`, soft: `light-dark(${H(h, g, .955)},${H(h, g, .14)})` };
    // Botones y franja con el color de acento tal cual; el texto va en blanco o en oscuro, según se lea mejor.
    let c = rgb(hexOk(b) ? b : a); if (luz(c) > .75) c = rgb(V.marca); const cl = 1.05 / (luz(c) + .05) >= 4.5 ? '#ffffff' : (luz(c) + .05) / (luz(rgb(V.tinta)) + .05) >= 4.5 ? V.tinta : '#000000';
    let o = c; if (luz(c) < .09) o = rgb(V.lime); const ol = o === c ? cl : V.tinta; // en modo oscuro un acento oscuro no se vería
    Object.assign(V, { btn: `light-dark(${aHex(c)},${aHex(o)})`, btnink: `light-dark(${cl},${ol})`, franja: aHex(c) });
    for (const v of VARS) R.setProperty('--' + v, V[v]);
  }
  // Los dos colores que más pesan en el logo, sin contar el fondo blanco.
  async function delLogo(src) {
    const im = new Image(); im.src = src; await im.decode(); const k = Math.min(1, 320 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(im.naturalWidth * k)); c.height = Math.max(1, Math.round(im.naturalHeight * k));
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); const D = x.getImageData(0, 0, c.width, c.height).data, G = new Map(); let n = 0;
    // Solo cuentan bloques parejos de 2x2: los bordes suavizados crean tonos que no son del logo.
    const w4 = c.width * 4, igual = (i, j) => j < D.length && [0, 1, 2, 3].every(q => Math.abs(D[i + q] - D[j + q]) < 22);
    for (const estricto of [true, false]) { if (n > 60) break; n = 0; G.clear();
    for (let i = 0; i < D.length; i += 4) { if (estricto && !(igual(i, i + 4) && igual(i, i + w4) && igual(i, i + w4 + 4))) continue; const p = [D[i], D[i + 1], D[i + 2]]; if (D[i + 3] < 160 || Math.min(...p) > 228) continue; n++; const q = p.map(v => v >> 5).join(), o = G.get(q) || [0, 0, 0, 0]; o[0]++; p.forEach((v, j) => { o[j + 1] += v; }); G.set(q, o); } }
    if (!n) return null;
    // Tonos realmente distintos entre sí, de más a menos peso. Cuentan también negro, gris y dos tonos del mismo color.
    const L = [...G.values()].map(o => { const p = [o[1] / o[0], o[2] / o[0], o[3] / o[0]]; return { p, n: o[0], w: o[0] * (.2 + (Math.max(...p) - Math.min(...p)) / 255) }; }).sort((a, b) => b.w - a.w), S = [];
    const lejos = (a, b) => Math.hypot((a[0] - b[0]) * .8, a[1] - b[1], (a[2] - b[2]) * .7) > 62;
    for (const y of L) { if (S.length === 5) break; if ((!S.length || y.n > n * .012) && S.every(z => lejos(z.p, y.p))) S.push(y); }
    // De segundo va el que tenga otro color de verdad (azul con naranja), no otro tono del mismo.
    const vivo = y => (Math.max(...y.p) - Math.min(...y.p)) / 255 > .25, giro = (a, b) => { const g = Math.abs(hsl(a.p)[0] - hsl(b.p)[0]); return Math.min(g, 360 - g); }, seg = S.find(y => vivo(S[0]) && vivo(y) && giro(S[0], y) > 40) || S[1];
    const T = S.map(y => aHex(y.p)), dos = [S[0], seg].filter(Boolean).sort((a, b) => luz(a.p) - luz(b.p)).map(y => aHex(y.p)); // el más oscuro va en el encabezado
    return { dos: [dos[0], dos[1] || dos[0]], todos: T };
  }
  const lienzo = L => {
    const x = L.getContext('2d'); let d = false; const p = e => { const r = L.getBoundingClientRect(); return [(e.clientX - r.left) * L.width / r.width, (e.clientY - r.top) * L.height / r.height]; };
    L.limpia = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, L.width, L.height); x.strokeStyle = '#111'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; L.usado = false; };
    L.addEventListener('pointerdown', e => { d = true; try { L.setPointerCapture(e.pointerId); } catch {} x.beginPath(); x.moveTo(...p(e)); });
    L.addEventListener('pointermove', e => { if (d) { x.lineTo(...p(e)); x.stroke(); L.usado = true; } });
    for (const t of ['pointerup', 'pointercancel']) L.addEventListener(t, () => { d = false; });
    L.limpia();
  };
  return { TX, dinero, totEst, larga, imgOk, cabeza, agua, html, lienzo, tema, delLogo, hexOk, BASE };
})();
