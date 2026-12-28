// Documento de estimado o factura. Lo usan la app y la página que abre el cliente (estimado.html).
const P = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';'), r2 = n => Math.round(n * 100) / 100;
  const TX = { English: { Estimado: 'Estimate', Factura: 'Invoice', para: 'Prepared for', fecha: 'Date', val: 'Valid until', pag: 'Due date', d: 'Description', c: 'Qty', p: 'Price', t: 'Amount', sub: 'Subtotal', desc: 'Discount', imp: 'Tax', tot: 'Total', pagado: 'Paid', saldo: 'Balance due', notas: 'Notes and terms', firma: 'Accepted by', lic: 'License', claim: 'Claim', fotos: 'Photo report', aseg: 'Insurance company', perd: 'Date of loss', como: 'How to pay', linea: 'Pay online' }, Español: { Estimado: 'Estimado', Factura: 'Factura', para: 'Preparado para', fecha: 'Fecha', val: 'Válido hasta', pag: 'Pagar antes de', d: 'Descripción', c: 'Cant.', p: 'Precio', t: 'Importe', sub: 'Subtotal', desc: 'Descuento', imp: 'Impuesto', tot: 'Total', pagado: 'Pagado', saldo: 'Saldo', notas: 'Notas y condiciones', firma: 'Aceptado por', lic: 'Licencia', claim: 'Claim', fotos: 'Reporte de fotos', aseg: 'Aseguradora', perd: 'Fecha del daño', como: 'Cómo pagar', linea: 'Pagar en línea' } };
  const totEst = e => { const sub = r2((e.items || []).reduce((s, i) => s + (+i.c || 0) * (+i.p || 0), 0)), desc = Math.min(sub, r2(+e.descuento || 0)), imp = r2((sub - desc) * (+e.impuesto || 0) / 100); return { sub, desc, imp, tot: r2(sub - desc + imp) }; };
  const larga = (s, i) => /^\d{4}-\d\d-\d\d/.test(s || '') ? new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).toLocaleDateString(i === 'Español' ? 'es-US' : 'en-US', { dateStyle: 'long' }) : '';
  const imgOk = s => /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s || '') ? s : '';
  const dinero = m => n => { try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: m || 'USD', currencyDisplay: 'narrowSymbol', minimumFractionDigits: Number.isInteger(+n || 0) ? 0 : 2, maximumFractionDigits: 2 }).format(+n || 0); } catch { return '$' + n; } };
  const cabeza = n => `<div>${imgOk(n?.logo) ? `<img src="${n.logo}" alt="" style="max-height:72px;max-width:200px;display:block;margin-bottom:8px">` : ''}<h3>${esc(n?.nombre)}</h3>${(n?.lineas || []).map(esc).join('<br>')}</div>`;
  // d: { e: estimado, neg: {nombre, logo, lineas}, cli: [líneas], moneda, pagado, pago: {link, texto} }
  const html = d => {
    const e = d.e || {}, I = TX[e.idioma] ? e.idioma : 'English', T = TX[I], $$ = dinero(d.moneda), t = totEst(e), fac = e.tipo === 'Factura', pg = fac ? Math.min(t.tot, +d.pagado || 0) : 0, link = /^https:\/\//.test(d.pago?.link || '') ? d.pago.link : '';
    return `<div class="dos">${cabeza(d.neg)}<div class="d" style="white-space:normal"><h2>${T[fac ? 'Factura' : 'Estimado']}</h2>${fac ? 'F-' : 'E-'}${esc(e.num)}<br>${T.fecha}: ${esc(larga(e.fecha, I))}${e.vence ? `<br>${fac ? T.pag : T.val}: ${esc(larga(e.vence, I))}` : ''}</div></div>
<div><h3>${T.para}</h3>${(d.cli || []).map(esc).join('<br>')}</div>
<table><thead><tr><th>${T.d}</th><th class="d">${T.c}</th><th class="d">${T.p}</th><th class="d">${T.t}</th></tr></thead><tbody>${(e.items || []).map(i => `<tr><td>${esc(i.d)}</td><td class="d">${esc(i.c)}</td><td class="d">${$$(i.p)}</td><td class="d">${$$(r2(i.c * i.p))}</td></tr>`).join('')}</tbody></table>
<div class="tt"><div><span>${T.sub}</span><span>${$$(t.sub)}</span></div>${t.desc ? `<div><span>${T.desc}</span><span>-${$$(t.desc)}</span></div>` : ''}${t.imp ? `<div><span>${T.imp} (${esc(e.impuesto)}%)</span><span>${$$(t.imp)}</span></div>` : ''}<div class="g"><span>${T.tot}</span><span>${$$(t.tot)}</span></div>${pg ? `<div><span>${T.pagado}</span><span>-${$$(pg)}</span></div><div class="g"><span>${T.saldo}</span><span>${$$(r2(t.tot - pg))}</span></div>` : ''}</div>
${fac && (link || d.pago?.texto) && t.tot > pg ? `<h3 style="margin-top:20px">${T.como}</h3>${d.pago.texto ? `<p style="white-space:pre-wrap">${esc(d.pago.texto)}</p>` : ''}${link ? `<p><a href="${esc(link)}" target="_blank" rel="noopener" style="color:#00463c;font-weight:600">${T.linea}</a></p>` : ''}` : ''}${e.notas ? `<h3 style="margin-top:20px">${T.notas}</h3><p style="white-space:pre-wrap">${esc(e.notas)}</p>` : ''}${imgOk(e.firma) ? `<div style="margin-top:26px;break-inside:avoid"><img src="${e.firma}" alt="" style="height:90px;max-width:100%;display:block"><div style="border-top:1px solid #111;padding-top:4px;max-width:340px">${T.firma} ${esc(e.firmadoPor)}, ${esc(larga(e.firmadoEl, I))}</div></div>` : ''}`;
  };
  const lienzo = L => {
    const x = L.getContext('2d'); let d = false; const p = e => { const r = L.getBoundingClientRect(); return [(e.clientX - r.left) * L.width / r.width, (e.clientY - r.top) * L.height / r.height]; };
    L.limpia = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, L.width, L.height); x.strokeStyle = '#111'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; L.usado = false; };
    L.addEventListener('pointerdown', e => { d = true; try { L.setPointerCapture(e.pointerId); } catch {} x.beginPath(); x.moveTo(...p(e)); });
    L.addEventListener('pointermove', e => { if (d) { x.lineTo(...p(e)); x.stroke(); L.usado = true; } });
    for (const t of ['pointerup', 'pointercancel']) L.addEventListener(t, () => { d = false; });
    L.limpia();
  };
  return { TX, dinero, totEst, larga, imgOk, cabeza, html, lienzo };
})();
