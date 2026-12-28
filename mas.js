// Estimados, fotos, mensajes, seguimientos automáticos, equipo, reportes y leads. Usa lo que define app.js.
const uno = (id, n) => S()[id].get(n), equipoN = id => S().equipo.get(id)?.nombre || '';
const SEC = [
  ['estimados', 'Estimados y facturas', 'Hazlos, fírmalos y guárdalos en PDF'], ['cobros', 'Cobros', 'Quién te debe y pagos recibidos'],
  ['reportes', 'Reportes', 'Ventas, ganancia, cierres y comisiones'], ['subs', 'Subcontratistas', 'Seguro, W-9, licencia y trabajos'],
  ['equipo', 'Equipo de ventas', 'Vendedores y comisiones'], ['mensajes', 'Mensajes', 'Plantillas y mensajes a un grupo'],
  ['automatico', 'Seguimientos automáticos', 'Pendientes que se crean solos'], ['formulario', 'Formulario para tu web', 'Recibe leads directo en el CRM'],
  ['ajustes', 'Ajustes', 'Tu negocio, etapas y copias de tus datos'],
];
function marcaNav() {
  const L = [...document.querySelectorAll('nav a')], hay = L.find(a => a.hash === '#' + vista && getComputedStyle(a).display !== 'none') || L.find(a => a.hash === '#mas');
  L.forEach(a => a === hay ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
}
const fila = (k, o, t, sub, der = '') => `<div class="row"><div class="g"><button class="n" data-a="editar" data-k="${k}" data-id="${esc(o.id)}">${esc(t)}</button><small>${esc(sub)}</small></div>${der}</div>`;

// ---------- formularios nuevos
const EV = () => [...CIAS.flatMap(c => ETA[c].map(([e]) => [e, cfg()[c] + ': ' + etN(e)])), ['perdida', 'Perdido']];
const fVentas = F.ventas, fClientes = F.clientes, fPend = F.pendientes;
const quien = () => [['', 'Sin asignar'], ...all('equipo').sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')).map(e => [e.id, e.nombre])];
F.ventas = d => { const l = fVentas(d); l.splice(-1, 0, ['vendedorId', 'Vendedor', quien()], ['motivo', 'Motivo, si se perdió', ['', 'Precio', 'Eligió a otro', 'Claim negado', 'No contesta', 'Ya no lo hará', 'Otro']]); return l; };
F.clientes = () => { const l = fClientes(); l.splice(-1, 0, ['etiquetas', 'Etiquetas (separadas por comas)', 'text'], ['noMolestar', 'Acepta mensajes de grupo', [['', 'Sí'], ['Sí', 'No']]]); return l; };
F.pendientes = () => [...fPend(), ['asignado', 'Responsable', quien()]];
F.equipo = () => [['nombre', 'Nombre', 'text', 1, 1], ['telefono', 'Teléfono', 'tel'], ['correo', 'Correo', 'email'], ['comision', 'Comisión (%)', 'num'], ['base', 'Se calcula sobre', ['Venta', 'Ganancia']]];
F.plantillas = () => [['nombre', 'Nombre de la plantilla', 'text', 1, 1], ['texto', 'Mensaje. Puedes usar: {nombre} {negocio} {compania} {trabajo} {direccion} {saldo} {visita} {vendedor} {resena}', 'area', 1, 1]];
F.reglas = () => [['etapa', 'Cuando un trabajo llegue a', EV()], ['titulo', 'Crear este pendiente', 'text', 1], ['tipo', 'Tipo', ['Llamada', 'Inspección', 'Cita', 'Ajustador', 'Obra', 'Cobro', 'Otro']], ['dias', 'Días después', 'num'], ['activa', 'Activo', ['Sí', 'No']]];
Object.assign(NOM, { equipo: 'persona', plantillas: 'plantilla', reglas: 'seguimiento' });

// ---------- seguimientos automáticos
const RECO_R = [['r0', 'Llamar al lead', 'Llamada', 0], ['r2', 'Preguntar por el estimado', 'Llamada', 2], ['r2', 'Segundo seguimiento del estimado', 'Llamada', 7], ['r3', 'Pedir materiales y confirmar subs', 'Obra', 1], ['r5', 'Pedir reseña', 'Llamada', 2],
  ['s0', 'Llamar al lead', 'Llamada', 0], ['s2', 'Confirmar fecha del ajustador', 'Ajustador', 3], ['s3', 'Dar seguimiento a la aseguradora', 'Llamada', 5], ['s4', 'Confirmar que llegó el primer cheque', 'Cobro', 7], ['s6', 'Mandar documentos para liberar la depreciación', 'Cobro', 1], ['s6', 'Pedir reseña', 'Llamada', 5]];
async function seguimientos(v) {
  const cr = [], ya = new Set(all('pendientes').filter(p => !p.hecho).map(p => p.clienteId + '|' + p.titulo));
  for (const r of all('reglas')) {
    if (r.etapa !== v.etapa || r.activa === 'No') continue;
    const titulo = r.titulo + (v.titulo ? ': ' + v.titulo : '');
    if (ya.has((v.clienteId || '') + '|' + titulo)) continue;
    const id = nid();
    await put('pendientes', id, { titulo, tipo: r.tipo || 'Otro', cia: v.cia, clienteId: v.clienteId || '', fecha: mas(+r.dias || 0), hora: '', asignado: v.vendedorId || '', hecho: false, creado: hoy() }, true);
    cr.push(id);
  }
  return cr;
}
V.automatico = () => {
  const L = all('reglas').sort((a, b) => (a.etapa || '').localeCompare(b.etapa || '') || a.dias - b.dias), N = Object.fromEntries(EV());
  pon('lre', L.map(r => fila('reglas', r, r.titulo, `${N[r.etapa] || ''}, ${+r.dias ? pl(+r.dias, 'día después', 'días después') : 'el mismo día'}`, r.activa === 'No' ? '<span class="tag">Apagado</span>' : '')).join('') || `<div class="hola"><h2>Empieza con los recomendados</h2><p>Son ${RECO_R.length} seguimientos para retail e insurance: llamar al lead, preguntar por el estimado, confirmar al ajustador, pedir la depreciación y más.</p><button class="pri" data-a="recoR">Agregar los recomendados</button></div>`);
};

// ---------- mensajes
const PL = [
  ['Primer contacto', 'Hola {nombre}, soy de {compania}. Gracias por comunicarte. ¿Qué día te queda bien para la inspección?'],
  ['First contact (English)', 'Hi {nombre}, this is {compania}. Thanks for reaching out. What day works best for your inspection?'],
  ['Seguimiento de estimado', 'Hola {nombre}, ¿pudiste revisar el estimado de {trabajo}? Con gusto resuelvo tus dudas.'],
  ['Estimate follow-up (English)', 'Hi {nombre}, did you get a chance to review the estimate for {trabajo}? Happy to answer any questions.'],
  ['Adjuster visit (English)', 'Hi {nombre}, your adjuster visit is scheduled for {visita}. We will be there with you.'],
  ['Payment reminder (English)', 'Hi {nombre}, this is a friendly reminder that the balance for {trabajo} is {saldo}. Thank you!'],
  ['Pedir reseña', 'Hola {nombre}, gracias por confiar en {compania}. ¿Nos ayudas con una reseña? {resena}'],
  ['Review request (English)', 'Hi {nombre}, thank you for choosing {compania}. Would you leave us a quick review? {resena}'],
];
const marca = c => { const k = CIAS.includes(c) && dat()[c]; return k || cfg().nombre; };
const rellena = (t, c, v) => String(t || '').replace(/\{(\w+)\}/g, (m, k) => ({
  nombre: (c?.nombre || '').split(' ')[0], negocio: cfg().nombre, compania: marca(v?.cia), trabajo: v?.titulo || '', direccion: v?.direccion || c?.direccion || '',
  saldo: v ? $$(saldo(v)) : '', visita: v ? fecha(v.visita) : '', vendedor: v ? equipoN(v.vendedorId) : '', resena: dat().resena || '',
}[k] ?? m));
const tel = r => { r = String(r || '').trim(); const t = r.replace(/\D/g, ''); return t.length < 8 ? '' : r.startsWith('+') || t.length > 10 ? t : cfg().pais + t; };
let msj = null;
function pintaMsj() {
  const c = cli(msj.c), v = msj.v && getV(msj.v), G = msj.grupo;
  $('dm-t').textContent = G ? `${c?.nombre} (${msj.i + 1} de ${G.length})` : 'Mensaje para ' + (c?.nombre || '');
  $('dm-pl').hidden = !!G;
  const T = all('plantillas').sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')); msj.T = T.length ? T.map(t => [t.nombre, t.texto]) : PL;
  $('dm-s').innerHTML = '<option value="">Escribir desde cero</option>' + msj.T.map(([n], i) => `<option value="${i}">${esc(n)}</option>`).join('');
  $('dm-x').value = G ? rellena(msj.texto, c, null) : msj.texto || '';
  botMsj(); if (!$('dmsg').open) $('dmsg').showModal(); return v;
}
function botMsj() {
  const c = cli(msj.c), t = tel(c?.telefono), x = encodeURIComponent($('dm-x').value), b = (h, n) => `<a class="btn" data-canal="${n}" target="_blank" rel="noopener" href="${esc(h)}">${n}</a>`;
  $('dm-b').innerHTML = (t ? b(`https://wa.me/${t}?text=${x}`, 'WhatsApp') + b(`sms:+${t}?&body=${x}`, 'SMS') : '') + (c?.correo ? b(`mailto:${encodeURIComponent(c.correo)}?subject=${encodeURIComponent(marca(msj.v && getV(msj.v)?.cia))}&body=${x}`, 'Correo') : '') +
    (!t && !c?.correo ? '<span>Este cliente no tiene teléfono ni correo.</span>' : '') + (msj.grupo ? `<button class="pri" data-a="sigmsj">${msj.i + 1 < msj.grupo.length ? 'Siguiente' : 'Terminar'}</button>` : '');
}
$('dm-s').addEventListener('change', e => { const t = msj.T[e.target.value]; $('dm-x').value = t ? rellena(t[1], cli(msj.c), msj.v && getV(msj.v)) : ''; botMsj(); });
$('dm-x').addEventListener('input', botMsj);
$('dm-b').addEventListener('click', e => { const a = e.target.closest('[data-canal]'); if (a && $('dm-x').value.trim()) haz(() => put('notas', nid(), { clienteId: msj.c, texto: `${a.dataset.canal}: ${$('dm-x').value.trim()}`, fecha: new Date().toISOString() }, true)); });
const grupo = () => { const g = $('cg').value, e = norm($('ce').value).trim(); return all('clientes').filter(c => c.noMolestar !== 'Sí' && (tel(c.telefono) || c.correo) && (g === 'todos' ? c.estado !== 'Inactivo' : g === 'frio' ? c.estado !== 'Inactivo' && (ult.get(c.id) || '') < mas(-30) : c.estado === g) && (!e || norm(c.etiquetas).split(',').some(x => x.trim() === e))).sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')); };
V.mensajes = () => {
  const L = all('plantillas').sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));
  pon('lpl', L.map(p => fila('plantillas', p, p.nombre, p.texto)).join('') || `<p class="empty">Ya puedes usar ${PL.length} plantillas básicas en español e inglés desde cada cliente. Para cambiarlas, agrégalas a tu lista.</p><button data-a="recoP">Agregar y editar las básicas</button>`);
  $('cn').textContent = pl(grupo().length, 'persona recibirá el mensaje.', 'personas recibirán el mensaje.');
};
for (const i of ['cg', 'ce']) $(i).addEventListener('input', V.mensajes);
$('fcam').addEventListener('submit', e => { e.preventDefault(); const G = grupo().map(c => c.id); if (!G.length) { toast('Nadie coincide con ese grupo.'); return; } msj = { grupo: G, i: 0, c: G[0], texto: $('ct').value }; pintaMsj(); });

// ---------- equipo y comisiones
const comision = v => { const e = S().equipo.get(v.vendedorId); return e ? r2(Math.max(0, e.base === 'Ganancia' ? total(v) - costo(v) : total(v)) * (+e.comision || 0) / 100) : 0; };
V.equipo = () => {
  const m = hoy().slice(0, 7), VV = ventas().filter(vend);
  pon('leq', all('equipo').sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')).map(e => { const s = VV.filter(v => v.vendedorId === e.id && (v.ganadaEl || '').startsWith(m)); return fila('equipo', e, e.nombre, `${+e.comision || 0}% sobre ${e.base === 'Ganancia' ? 'la ganancia' : 'la venta'}`, `<div class="num">${$$(sum(s, total))}<br><small>Comisión del mes: ${$$(sum(s, comision))}</small></div>`); }).join('') || vacio('Agrega a tus vendedores para asignarles trabajos y calcular su comisión.'));
};

// ---------- estimados y facturas
const totEst = e => { const sub = r2((e.items || []).reduce((s, i) => s + (+i.c || 0) * (+i.p || 0), 0)), desc = Math.min(sub, r2(+e.descuento || 0)), imp = r2((sub - desc) * (+e.impuesto || 0) / 100); return { sub, desc, imp, tot: r2(sub - desc + imp) }; };
const numDe = e => (e.tipo === 'Factura' ? 'F-' : 'E-') + e.num;
const filaE = e => `<div class="row"><div class="g"><button class="n" data-a="papel" data-id="${esc(e.id)}">${esc(cn(e.clienteId))}</button><small>${esc([numDe(e), e.ventaId && getV(e.ventaId)?.titulo, fecha(e.fecha)].filter(Boolean).join(', '))}</small></div><span class="num">${$$(totEst(e).tot)}</span><span class="tag ${e.estado === 'Aceptado' ? 'c' : ''}">${esc(e.estado || 'Borrador')}</span></div>`;
V.estimados = () => { const q = norm($('qe').value).trim(); pon('le', all('estimados').filter(e => (!cia || e.cia === cia) && (!q || norm(cn(e.clienteId) + ' ' + numDe(e)).includes(q))).sort((a, b) => (b.creado || '').localeCompare(a.creado || '') || b.num - a.num).slice(0, 200).map(filaE).join('') || vacio('Aún no hay documentos aquí. Haz un estimado, muéstralo en tu pantalla y que el cliente lo firme.')); };
$('qe').addEventListener('input', V.estimados);
let est = null;
const filaI = (i = {}) => `<div class="it"><input aria-label="Descripción" placeholder="Descripción" maxlength="400" value="${esc(i.d)}"><input type="number" min="0" step="0.01" inputmode="decimal" aria-label="Cantidad" value="${esc(i.c ?? 1)}"><input type="number" min="0" step="0.01" inputmode="decimal" aria-label="Precio" placeholder="Precio" value="${esc(i.p)}"><button type="button" class="del" data-a="quitaitem">Quitar</button></div>`;
const leeE = () => ({ ...Object.fromEntries([...$('fes').querySelectorAll('[id^=e-]')].map(x => [x.id.slice(2), x.value.trim()])), items: [...$('fes').querySelectorAll('.it')].map(r => { const [d, c, p] = r.children; return { d: d.value.trim(), c: +c.value || 0, p: r2(+p.value || 0) }; }) });
const sumaE = () => { const t = totEst(leeE()); $('etot').innerHTML = `<span>Subtotal <b>${$$(t.sub)}</b></span>${t.imp ? `<span>Impuesto <b>${$$(t.imp)}</b></span>` : ''}<span>Total <b>${$$(t.tot)}</b></span>`; };
function abreEst(id, pre = {}) {
  const o = id && uno('estimados', id), v = pre.ventaId && getV(pre.ventaId); est = { id: id || null, firma: !!o?.firma };
  const d = o || { tipo: 'Estimado', cia: v?.cia || cia || 'retail', clienteId: v?.clienteId || '', fecha: hoy(), vence: mas(30), impuesto: dat().impuesto || '', idioma: 'English', estado: 'Borrador', notas: dat().condiciones || '', items: v ? (v.oficios?.length ? v.oficios.map((x, i, l) => ({ d: x.t, c: 1, p: l.length === 1 ? total(v) : '' })) : [{ d: v.titulo, c: 1, p: total(v) || '' }]) : [{}], ...pre };
  const op = (l, s) => l.map(([a, b]) => `<option value="${esc(a)}" ${String(a) === String(s ?? '') ? 'selected' : ''}>${esc(b)}</option>`).join(''), sel = (n, l, h, x = '') => `<label class="l">${l}<select id="e-${n}" ${x}>${h}</select></label>`, inp = (n, l, t, x = '') => `<label class="l">${l}<input id="e-${n}" type="${t}" value="${esc(d[n])}" ${x}></label>`, num = 'min="0" step="0.01" inputmode="decimal"';
  $('de-t').textContent = (id ? 'Editar ' : d.tipo === 'Factura' ? 'Nueva ' : 'Nuevo ') + d.tipo.toLowerCase();
  $('fes').innerHTML = sel('ventaId', 'Trabajo', '<option value="">Sin trabajo</option>' + op(ventasT().filter(x => x.etapa !== 'perdida' || x.id === d.ventaId).map(x => [x.id, cn(x.clienteId) + ': ' + x.titulo]).sort((a, b) => a[1].localeCompare(b[1], 'es')), d.ventaId)) +
    sel('clienteId', 'Cliente', '<option value="">Elige un cliente</option>' + op(all('clientes').map(c => [c.id, c.nombre]).sort((a, b) => (a[1] || '').localeCompare(b[1] || '', 'es')), d.clienteId), 'required') +
    sel('tipo', 'Documento', op([['Estimado', 'Estimado'], ['Factura', 'Factura']], d.tipo)) + sel('cia', 'Compañía', op(CIAS.map(c => [c, cfg()[c]]), d.cia)) + inp('fecha', 'Fecha', 'date', 'required') + inp('vence', 'Válido o por pagar hasta', 'date') +
    sel('estado', 'Estado', op(['Borrador', 'Enviado', 'Aceptado', 'Rechazado'].map(x => [x, x]), d.estado)) + sel('idioma', 'Idioma del documento', op([['English', 'English'], ['Español', 'Español']], d.idioma)) +
    `<div class="full"><h3 style="margin-bottom:10px">Conceptos</h3><div id="its">${d.items.map(filaI).join('')}</div><button type="button" data-a="item">Agregar concepto</button></div>` + inp('descuento', 'Descuento', 'number', num) + inp('impuesto', 'Impuesto (%)', 'number', num) +
    `<label class="l full">Notas y condiciones<textarea id="e-notas" maxlength="4000">${esc(d.notas)}</textarea></label><div class="full sum" id="etot"></div>${est.firma ? '<p class="full bad">Este documento ya está firmado. Si guardas cambios, se borra la firma.</p>' : ''}<div class="full acts"><button class="pri" id="e_ok">Guardar y ver</button>${id ? '<button type="button" class="del" data-a="borraest">Borrar</button>' : ''}</div>`;
  sumaE(); if (!$('dest').open) $('dest').showModal(); $('dest').scrollTop = 0;
}
$('fes').addEventListener('input', sumaE);
$('fes').addEventListener('change', e => { if (e.target.id === 'e-ventaId') { const v = getV(e.target.value); if (v) { $('e-clienteId').value = v.clienteId; $('e-cia').value = v.cia; } } });
$('fes').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('e_ok'); if (b.disabled) return; const d = leeE(); d.items = d.items.filter(i => i.d || i.p); d.descuento = r2(+d.descuento || 0); d.impuesto = +d.impuesto || 0;
  if (!d.items.length) { toast('Agrega al menos un concepto.'); return; } b.disabled = true;
  const id = est.id || nid(), an = est.id && uno('estimados', id);
  const num = an && an.tipo === d.tipo ? an.num : Math.max(1000, ...all('estimados').filter(x => x.tipo === d.tipo).map(x => +x.num || 0)) + 1;
  if (est.firma) Object.assign(d, { firma: '', firmadoPor: '', firmadoEl: '', estado: d.estado === 'Aceptado' ? 'Enviado' : d.estado });
  const ok = await haz(() => put('estimados', id, { ...d, num, ...(!an && { creado: new Date().toISOString() }) }, !an)); b.disabled = false;
  if (ok) { $('dest').close(); verPapel(id); }
});
async function acepta(id, extra = {}) {
  const e = uno('estimados', id), v = e?.ventaId && getV(e.ventaId), sube = v && v.cia === 'retail' && abierta(v), c = v && cli(v.clienteId); if (!e) return false;
  return haz(async () => {
    await put('estimados', id, { estado: 'Aceptado', ...extra }); if (!sube || e.tipo !== 'Estimado') return;
    await put('ventas', e.ventaId, { cia: v.cia, etapa: 'r3', monto: totEst(e).tot, ganadaEl: hoy(), perdidaEl: '' }); if (c?.estado === 'Prospecto') await put('clientes', v.clienteId, { estado: 'Cliente' });
    await seguimientos({ ...v, etapa: 'r3' });
  });
}
const TX = { English: { Estimado: 'Estimate', Factura: 'Invoice', para: 'Prepared for', fecha: 'Date', val: 'Valid until', pag: 'Due date', d: 'Description', c: 'Qty', p: 'Price', t: 'Amount', sub: 'Subtotal', desc: 'Discount', imp: 'Tax', tot: 'Total', pagado: 'Paid', saldo: 'Balance due', notas: 'Notes and terms', firma: 'Accepted by', lic: 'License', claim: 'Claim', fotos: 'Photo report', aseg: 'Insurance company', perd: 'Date of loss' }, Español: { Estimado: 'Estimado', Factura: 'Factura', para: 'Preparado para', fecha: 'Fecha', val: 'Válido hasta', pag: 'Pagar antes de', d: 'Descripción', c: 'Cant.', p: 'Precio', t: 'Importe', sub: 'Subtotal', desc: 'Descuento', imp: 'Impuesto', tot: 'Total', pagado: 'Pagado', saldo: 'Saldo', notas: 'Notas y condiciones', firma: 'Aceptado por', lic: 'Licencia', claim: 'Claim', fotos: 'Reporte de fotos', aseg: 'Aseguradora', perd: 'Fecha del daño' } };
const larga = (s, i) => /^\d{4}-\d\d-\d\d/.test(s || '') ? new Date(+s.slice(0, 4), s.slice(5, 7) - 1, +s.slice(8, 10)).toLocaleDateString(i === 'Español' ? 'es-US' : 'en-US', { dateStyle: 'long' }) : '';
const imgOk = s => /^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(s || '') ? s : '';
const cabeza = (c, T) => { const D = dat(); return `<div><h3>${esc(marca(c))}</h3>${[D.direccion, D.telefono, D.correo, D.licencia && T.lic + ': ' + D.licencia].filter(Boolean).map(esc).join('<br>')}</div>`; };
let papel = null;
function verPapel(id) {
  const e = uno('estimados', id); if (!e) return; const I = TX[e.idioma] ? e.idioma : 'English', T = TX[I], c = cli(e.clienteId), v = e.ventaId && getV(e.ventaId), t = totEst(e), fac = e.tipo === 'Factura', pg = fac && v ? Math.min(t.tot, pagado(v)) : 0;
  papel = { id, titulo: `${T[e.tipo]} ${numDe(e)} ${c?.nombre || ''}` };
  $('pbar').innerHTML = `<button class="pri" data-a="imprime">Imprimir o guardar PDF</button>${!fac && !e.firma ? '<button data-a="firma">Firmar aquí</button>' : ''}${!fac && e.estado !== 'Aceptado' ? '<button data-a="acepta">Marcar aceptado</button>' : ''}${!fac ? '<button data-a="afactura">Convertir en factura</button>' : ''}<button data-a="msjest">Enviar resumen</button><button data-a="editaest">Editar</button><button data-a="cerrar">Cerrar</button>`;
  $('papel').innerHTML = `<div class="dos">${cabeza(e.cia, T)}<div class="d" style="white-space:normal"><h2>${T[e.tipo]}</h2>${esc(numDe(e))}<br>${T.fecha}: ${esc(larga(e.fecha, I))}${e.vence ? `<br>${fac ? T.pag : T.val}: ${esc(larga(e.vence, I))}` : ''}</div></div>
<div><h3>${T.para}</h3>${[c?.nombre, v?.direccion || c?.direccion, c?.telefono, c?.correo, v && esSeg(v) && v.claim && T.claim + ': ' + v.claim].filter(Boolean).map(esc).join('<br>')}</div>
<table><thead><tr><th>${T.d}</th><th class="d">${T.c}</th><th class="d">${T.p}</th><th class="d">${T.t}</th></tr></thead><tbody>${(e.items || []).map(i => `<tr><td>${esc(i.d)}</td><td class="d">${esc(i.c)}</td><td class="d">${$$(i.p)}</td><td class="d">${$$(r2(i.c * i.p))}</td></tr>`).join('')}</tbody></table>
<div class="tt"><div><span>${T.sub}</span><span>${$$(t.sub)}</span></div>${t.desc ? `<div><span>${T.desc}</span><span>-${$$(t.desc)}</span></div>` : ''}${t.imp ? `<div><span>${T.imp} (${esc(e.impuesto)}%)</span><span>${$$(t.imp)}</span></div>` : ''}<div class="g"><span>${T.tot}</span><span>${$$(t.tot)}</span></div>${pg ? `<div><span>${T.pagado}</span><span>-${$$(pg)}</span></div><div class="g"><span>${T.saldo}</span><span>${$$(t.tot - pg)}</span></div>` : ''}</div>
${e.notas ? `<h3 style="margin-top:20px">${T.notas}</h3><p style="white-space:pre-wrap">${esc(e.notas)}</p>` : ''}${imgOk(e.firma) ? `<div style="margin-top:26px;break-inside:avoid"><img src="${e.firma}" alt="" style="height:90px;max-width:100%;display:block"><div style="border-top:1px solid #111;padding-top:4px;max-width:340px">${T.firma} ${esc(e.firmadoPor)}, ${esc(larga(e.firmadoEl, I))}</div></div>` : ''}`;
  if (!$('dpap').open) $('dpap').showModal(); $('dpap').scrollTop = 0;
}
// firma
{ const L = $('lienzo'), x = L.getContext('2d'); let d = false; const p = e => { const r = L.getBoundingClientRect(); return [(e.clientX - r.left) * L.width / r.width, (e.clientY - r.top) * L.height / r.height]; };
  L.limpia = () => { x.fillStyle = '#fff'; x.fillRect(0, 0, L.width, L.height); x.strokeStyle = '#111'; x.lineWidth = 5; x.lineCap = x.lineJoin = 'round'; L.usado = false; };
  L.addEventListener('pointerdown', e => { d = true; try { L.setPointerCapture(e.pointerId); } catch {} x.beginPath(); x.moveTo(...p(e)); });
  L.addEventListener('pointermove', e => { if (d) { x.lineTo(...p(e)); x.stroke(); L.usado = true; } });
  for (const t of ['pointerup', 'pointercancel']) L.addEventListener(t, () => { d = false; }); }

// ---------- fotos (una por documento; se leen solo al abrir el trabajo)
const demoFotos = new Map(); let fotos = [], fotoId = null;
async function fotosDe(v) { if (demo) return [...demoFotos].filter(([, f]) => f.ventaId === v).map(([id, f]) => ({ ...f, id })); if (!nube?.fotos) return []; try { return (await nube.fotos(v)).docs.map(d => ({ ...d.data(), id: d.id })); } catch (e) { toast('No se pudieron leer las fotos. Revisa tu conexión.'); throw e; } }
async function achica(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); let m = 1280, q = .72, s; do { const k = Math.min(1, m / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); s = c.toDataURL('image/jpeg', q); m *= .8; q -= .08; } while (s.length > 600000 && q > .3); return s; }
const ETF = ['Daño', 'Antes', 'Durante', 'Después'];
async function pintaFotos(v) { const e = $('gal'); if (!e) return; let l; try { l = await fotosDe(v); } catch { return; } if (form?.id !== v || !$('gal')) return; fotos = l.sort((a, b) => (a.fecha || '').localeCompare(b.fecha || '')); $('gal').innerHTML = fotos.map(f => `<button type="button" data-a="foto" data-id="${esc(f.id)}"><img src="${imgOk(f.datos)}" alt="Foto: ${esc(f.etiqueta)}"><small>${esc(f.etiqueta)}, ${esc(fecha(f.fecha))}</small></button>`).join(''); $('brep').hidden = !fotos.length; }
function trasForm(k, id) {
  if (k !== 'ventas' || !id) return; const E = all('estimados').filter(e => e.ventaId === id);
  $('fo-x').insertAdjacentHTML('beforeend', `<div class="acts" style="margin:18px 0"><button data-a="estimado" data-v="${esc(id)}">Hacer estimado</button><button data-a="mensaje" data-c="${esc(getV(id).clienteId)}" data-v="${esc(id)}">Enviar mensaje</button></div>${E.length ? `<h3>Estimados y facturas</h3>${E.map(filaE).join('')}<br>` : ''}<h3>Fotos</h3><div class="fotos" id="gal"></div><div class="acts"><select id="fo-e" aria-label="Tipo de foto" style="width:auto">${ETF.map(x => `<option>${x}</option>`).join('')}</select><button data-a="subefoto">Agregar fotos</button><button data-a="repfotos" id="brep" hidden>Reporte de fotos en PDF</button></div><input type="file" id="fo-a" accept="image/*" multiple hidden>`);
  $('fo-a').addEventListener('change', async e => { const L = [...e.target.files], et = $('fo-e').value; e.target.value = ''; let n = 0, mal = 0; if (!puede()) return; for (const f of L) { toast(`Guardando foto ${n + mal + 1} de ${L.length}.`); let s; try { s = await achica(f); } catch { mal++; continue; } const d = { ventaId: id, etiqueta: et, datos: s, fecha: new Date().toISOString() }, i = nid(); if (demo) demoFotos.set(i, d); else if (!await haz(() => db.doc('fotos/' + i).set(d))) return pintaFotos(id); n++; } toast((n ? pl(n, 'foto guardada.', 'fotos guardadas.') : '') + (mal ? ' ' + pl(mal, 'archivo no se pudo leer. Usa JPG o PNG.', 'archivos no se pudieron leer. Usa JPG o PNG.') : '')); pintaFotos(id); });
  pintaFotos(id);
}

// ---------- calendario
let modo = 'lista', mesC = hoy().slice(0, 7), diaC = hoy(); try { if (localStorage.getItem('agenda') === 'cal') modo = 'cal'; } catch {}
const eventos = () => [...agenda().filter(t => !t.hecho && t.fecha).map(t => ({ f: t.fecha, h: t.hora || '', t: t.titulo, s: [t.tipo, t.clienteId && cn(t.clienteId), equipoN(t.asignado)], k: 'pendientes', id: t.id, l: cli(t.clienteId)?.direccion })), ...ventas().filter(v => v.etapa !== 'perdida').flatMap(v => [[v.visita, 'Ajustador'], [v.inicio, 'Inicio de obra'], [vend(v) && saldo(v) ? v.vence : '', 'Cobro']].filter(x => x[0]).map(([f, n]) => ({ f, h: '', t: n + ': ' + cn(v.clienteId), s: [v.titulo, v.direccion], k: 'ventas', id: v.id, l: v.direccion })))].sort((a, b) => (a.f + (a.h || '99')).localeCompare(b.f + (b.h || '99')));
const gcal = e => { const d = e.f.replace(/-/g, ''), m = new Date(+e.f.slice(0, 4), e.f.slice(5, 7) - 1, +e.f.slice(8, 10) + 1); let r = d + '/' + iso(m).replace(/-/g, ''); if (/^\d\d:\d\d$/.test(e.h)) { const f = new Date(+e.f.slice(0, 4), e.f.slice(5, 7) - 1, +e.f.slice(8, 10), +e.h.slice(0, 2) + 1, +e.h.slice(3)); r = `${d}T${e.h.replace(':', '')}00/${iso(f).replace(/-/g, '')}T${pad(f.getHours())}${pad(f.getMinutes())}00`; } return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.t)}&dates=${r}&details=${encodeURIComponent(e.s.filter(Boolean).join(', '))}&location=${encodeURIComponent(e.l || '')}`; };
const lpBase = V.pendientes;
V.pendientes = () => {
  document.querySelectorAll('[data-a=modo]').forEach(b => b.classList.toggle('pri', b.dataset.m === modo)); $('lp').hidden = modo === 'cal'; $('cal').hidden = modo !== 'cal'; if (modo !== 'cal') return lpBase();
  const [a, m] = mesC.split('-').map(Number), D = new Date(a, m - 1, 1 - new Date(a, m - 1, 1).getDay()), E = eventos(), P = new Map(); for (const e of E) P.set(e.f, [...(P.get(e.f) || []), e]);
  const n = Math.ceil((new Date(a, m - 1, 1).getDay() + new Date(a, m, 0).getDate()) / 7) * 7, C = Array.from({ length: n }, (_, i) => iso(new Date(D.getFullYear(), D.getMonth(), D.getDate() + i))), h = P.get(diaC) || [];
  pon('cal', `<div class="bar"><h3 style="flex:1;font-size:20px">${esc(new Date(a, m - 1, 1).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }))}</h3><button data-a="mes" data-n="-1">Anterior</button><button data-a="mes" data-n="0">Hoy</button><button data-a="mes" data-n="1">Siguiente</button></div><div class="cal">${['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(x => `<b>${x}</b>`).join('')}${C.map(f => { const l = P.get(f) || []; return `<button data-a="dia" data-id="${f}" class="${f.startsWith(mesC) ? '' : 'fu'} ${f === hoy() ? 'hy' : ''} ${f === diaC ? 'sel' : ''}" aria-label="${esc(larga(f, 'Español'))}, ${pl(l.length, 'evento', 'eventos')}">${+f.slice(8)}${l.slice(0, 2).map(e => `<span>${esc((e.h ? e.h + ' ' : '') + e.t)}</span>`).join('')}${l.length ? `<em>${l.length > 2 ? '+' + (l.length - 2) : '•'}</em>` : ''}</button>`; }).join('')}</div>
<div class="bar" style="margin:24px 0 6px"><h3 style="flex:1">${esc(larga(diaC, 'Español'))}</h3><button data-a="enDia">Agregar pendiente</button></div>${h.map(e => `<div class="row"><div class="g"><button class="n" data-a="editar" data-k="${e.k}" data-id="${esc(e.id)}">${esc(e.t)}</button><small>${esc([e.h, ...e.s].filter(Boolean).join(', '))}</small></div><a class="btn" target="_blank" rel="noopener" href="${esc(gcal(e))}">A Google Calendar</a></div>`).join('') || vacio('No hay nada este día.')}`);
};

// ---------- reportes
const barra = (n, m, mx, t) => `<div class="emb"><span>${esc(n)}</span><i style="width:${mx > 0 ? Math.max(0, m) / mx * 100 : 0}%"></i><small>${t}</small></div>`;
const grupos = (L, k, f) => { const m = new Map(); for (const x of L) for (const c of [].concat(k(x))) m.set(c, (m.get(c) || 0) + f(x, c)); return [...m].sort((a, b) => b[1] - a[1]); };
V.reportes = () => {
  const p = $('per').value, h = hoy(), d = new Date(), a = iso(new Date(d.getFullYear(), d.getMonth() - 1, 1)).slice(0, 7), en = f => f && (p === 'mes' ? f.startsWith(h.slice(0, 7)) : p === 'ant' ? f.startsWith(a) : p === '90' ? f >= mas(-90) && f <= h : p === 'ano' ? f.startsWith(h.slice(0, 4)) : true);
  const T = ventas(), G = T.filter(v => vend(v) && en(v.ganadaEl)), P = T.filter(v => v.etapa === 'perdida' && en(v.perdidaEl || v.creado)), vt = sum(G, total), gn = vt - sum(G, costo), cb = sum(T.flatMap(v => v.pagos || []).filter(x => en(x.fecha)), x => x.monto), sinC = G.filter(v => !costo(v)).length;
  const M = Array.from({ length: 12 }, (_, i) => { const x = new Date(d.getFullYear(), d.getMonth() - 11 + i, 1), k = iso(x).slice(0, 7); return [x.toLocaleDateString('es-MX', { month: 'short', year: '2-digit' }), sum(T.filter(v => vend(v) && (v.ganadaEl || '').startsWith(k)), total)]; }), mm = Math.max(...M.map(x => x[1]));
  const or = grupos(G, v => cli(v.clienteId)?.origen || 'Sin especificar', total), ve = grupos(G, v => v.vendedorId, total), tr = grupos(G.filter(v => v.oficios?.length), v => [...new Set(v.oficios.map(o => o.t))], (v, t) => sum(v.oficios.filter(o => o.t === t), o => o.costo)), mo = grupos(P, v => v.motivo || 'Sin especificar', () => 1);
  const Dd = T.filter(v => vend(v) && saldo(v) > 0), at = v => v.vence && v.vence < h ? Math.round((new Date(h) - new Date(v.vence)) / 864e5) : 0, Ed = [['Al corriente', x => x === 0], ['1 a 30 días', x => x > 0 && x <= 30], ['31 a 60 días', x => x > 30 && x <= 60], ['Más de 60 días', x => x > 60]].map(([n, f]) => [n, sum(Dd.filter(v => f(at(v))), saldo)]);
  const bl = (t, L, f = x => $$(x)) => L.length ? `<h2>${t}</h2>${L.slice(0, 10).map(([n, m]) => barra(n, m, L.reduce((s, x) => Math.max(s, x[1]), 0), f(m, n))).join('')}` : '';
  pon('lr', `<div class="rep">${[[$$(vt), pl(G.length, 'trabajo vendido', 'trabajos vendidos')], [$$(gn), vt > 0 ? `Ganancia (${Math.round(gn / vt * 100)}%)` : 'Ganancia'], [$$(cb), 'Cobrado'], [G.length + P.length ? Math.round(G.length / (G.length + P.length) * 100) + '%' : 'Sin datos', `Cierre: ${G.length} de ${G.length + P.length}`], [G.length ? $$(vt / G.length) : 'Sin datos', 'Venta promedio']].map(([x, y]) => `<div><b>${x}</b><span class="mut">${esc(y)}</span></div>`).join('')}</div>${sinC ? `<p class="bad" style="margin-bottom:22px">${pl(sinC, 'trabajo vendido no tiene', 'trabajos vendidos no tienen')} costos. La ganancia real es menor.</p>` : ''}<div class="two"><div><h2>Vendido en los últimos 12 meses</h2>${M.map(([n, m]) => barra(n, m, mm, $$(m))).join('')}${bl('Costo por trade', tr)}</div><div>${bl('Vendido por vendedor', ve.map(([k, m]) => [equipoN(k) || 'Sin asignar', m]), (m, n) => `${$$(m)}${n === 'Sin asignar' ? '' : `, comisión ${$$(sum(G.filter(v => equipoN(v.vendedorId) === n), comision))}`}`)}${bl('De dónde llegan tus ventas', or)}${Dd.length ? bl('Lo que te deben, por atraso', Ed) : ''}${bl('Por qué se perdieron', mo, n => pl(n, 'trabajo', 'trabajos'))}</div></div>`);
};
$('per').addEventListener('change', V.reportes);

// ---------- leads del formulario web
const txt = (x, n = 300) => (typeof x === 'string' ? x : '').slice(0, n), hoyBase = V.hoy;
V.hoy = () => {
  const L = all('leads').filter(l => !cia || !CIAS.includes(l.cia) || l.cia === cia).sort((a, b) => txt(b.creado).localeCompare(txt(a.creado)));
  hoyBase(); pon('hoyx', L.length ? `<h2>${pl(L.length, 'lead nuevo', 'leads nuevos')} de tu formulario</h2>${L.slice(0, 20).map(l => `<div class="row v"><div class="g"><b>${esc(txt(l.nombre))}</b><br><small>${esc([txt(l.servicio), txt(l.telefono), txt(l.correo), txt(l.direccion)].filter(Boolean).join(', '))}${txt(l.mensaje) ? '<br>' + esc(txt(l.mensaje, 1500)) : ''}</small></div><button class="pri" data-a="lead" data-id="${esc(l.id)}">Aceptar</button><button data-a="noLead" data-id="${esc(l.id)}">Descartar</button></div>`).join('')}` : '');
};
const urlForm = c => new URL('formulario.html', location.href).href + `?c=${c}&n=${encodeURIComponent(marca(c))}`;
V.formulario = () => pon('lf', `<p>Pon este enlace en tu página, en Facebook, en Google o en un mensaje. Lo que la gente llene aparece en <b>Hoy</b> como lead nuevo.</p>${CIAS.map(c => `<div><h3>${esc(cfg()[c])}</h3><p style="overflow-wrap:anywhere;margin:6px 0 10px">${esc(urlForm(c))}</p><div class="acts"><button data-a="copia" data-id="${c}">Copiar enlace</button><a class="btn" target="_blank" rel="noopener" href="${esc(urlForm(c))}">Ver formulario</a></div></div>`).join('')}<p class="mut">Para que funcione, Firebase debe permitir leads nuevos. Se activa una sola vez, en Firestore, Rules.</p>`);
V.mas = () => pon('lm', SEC.map(([h, n, s]) => `<div class="row"><div class="g"><a href="#${h}" style="color:inherit;font-weight:600;display:block;padding:4px 0">${n}</a><small>${s}</small></div></div>`).join(''));

// ---------- acciones
Object.assign(A, {
  estimado(b) { if (puede()) abreEst(null, { ...(b.dataset.t && { tipo: b.dataset.t }), ...(b.dataset.v && { ventaId: b.dataset.v }) }); },
  papel: b => verPapel(b.dataset.id), item() { $('its').insertAdjacentHTML('beforeend', filaI()); $('its').lastChild.firstChild.focus(); }, quitaitem(b) { b.closest('.it').remove(); sumaE(); },
  editaest() { const i = papel.id; $('dpap').close(); abreEst(i); },
  async borraest() { const i = est.id, d = uno('estimados', i); if (d && await haz(() => del('estimados', i))) { $('dest').close(); toast('Documento borrado.', () => put('estimados', i, d, true)); } },
  imprime() { const t = document.title; document.title = papel.titulo; addEventListener('afterprint', () => { document.title = t; }, { once: true }); print(); },
  async acepta() { if (await acepta(papel.id)) { verPapel(papel.id); toast('Estimado aceptado.'); } },
  async afactura() { const { id, firma, firmadoPor, firmadoEl, ...e } = { ...uno('estimados', papel.id) }, n = nid(), num = Math.max(1000, ...all('estimados').filter(x => x.tipo === 'Factura').map(x => +x.num || 0)) + 1; if (await haz(() => put('estimados', n, { ...e, tipo: 'Factura', num, estado: 'Borrador', fecha: hoy(), vence: mas(15), creado: new Date().toISOString() }, true))) { verPapel(n); toast('Factura creada.'); } },
  msjest() { const e = uno('estimados', papel.id), T = TX[e.idioma] || TX.English, es = e.idioma === 'Español', c = cli(e.clienteId), n = (c?.nombre || '').split(' ')[0]; msj = { c: e.clienteId, v: e.ventaId, texto: es ? `Hola ${n}, te comparto tu ${e.tipo.toLowerCase()} ${numDe(e)} de ${marca(e.cia)}. Total: ${$$(totEst(e).tot)}. Te mando el PDF por aquí.` : `Hi ${n}, here is your ${T[e.tipo].toLowerCase()} ${numDe(e)} from ${marca(e.cia)}. Total: ${$$(totEst(e).tot)}. I will send the PDF here.` }; pintaMsj(); },
  firma() { $('lienzo').limpia(); $('fi-nom').value = cn(uno('estimados', papel.id).clienteId); $('dfir').showModal(); }, limpiafirma() { $('lienzo').limpia(); },
  async guardafirma(b) { const n = $('fi-nom').value.trim(); if (!n || !$('lienzo').usado) { toast('Falta el nombre o la firma.'); return; } b.disabled = true; const ok = await acepta(papel.id, { firma: $('lienzo').toDataURL('image/png'), firmadoPor: n, firmadoEl: hoy() }); b.disabled = false; if (ok) { $('dfir').close(); verPapel(papel.id); toast('Firmado y aceptado.'); } },
  mensaje(b) { msj = { c: b.dataset.c, v: b.dataset.v || '', texto: '' }; if (cli(msj.c)) pintaMsj(); else toast('Este trabajo no tiene cliente.'); },
  sigmsj() { if (++msj.i >= msj.grupo.length) { $('dmsg').close(); toast('Terminaste el grupo.'); return; } msj.c = msj.grupo[msj.i]; pintaMsj(); },
  async recoP(b) { if (!puede()) return; b.disabled = true; await haz(async () => { for (const [nombre, texto] of PL) await put('plantillas', nid(), { nombre, texto, creado: hoy() }, true); }); },
  async recoR(b) { if (!puede()) return; b.disabled = true; await haz(async () => { for (const [etapa, titulo, tipo, dias] of RECO_R) await put('reglas', nid(), { etapa, titulo, tipo, dias, activa: 'Sí', creado: hoy() }, true); }); },
  subefoto() { $('fo-a').click(); }, foto(b) { const f = fotos.find(x => x.id === b.dataset.id); if (!f) return; fotoId = f.id; $('ft-t').textContent = f.etiqueta; $('ft-i').src = imgOk(f.datos); $('dfoto').showModal(); },
  async borrafoto() { const f = fotos.find(x => x.id === fotoId), { id, ...d } = f || {}, pone = () => demo ? void demoFotos.set(id, d) : db.doc('fotos/' + id).set(d); if (f && await haz(() => demo ? void demoFotos.delete(id) : db.doc('fotos/' + id).delete())) { $('dfoto').close(); pintaFotos(f.ventaId); toast('Foto borrada.', async () => { await pone(); pintaFotos(f.ventaId); }); } },
  repfotos() { const v = getV(form.id), T = TX.English, c = cli(v.clienteId); papel = { titulo: `Photo report ${c?.nombre || ''}` }; $('pbar').innerHTML = '<button class="pri" data-a="imprime">Imprimir o guardar PDF</button><button data-a="cerrar">Cerrar</button>'; const E = { Daño: 'Damage', Antes: 'Before', Durante: 'In progress', Después: 'After' }; $('papel').innerHTML = `<div class="dos">${cabeza(v.cia, T)}<div class="d" style="white-space:normal"><h2>${T.fotos}</h2>${esc(larga(hoy(), 'English'))}</div></div><p style="margin-bottom:18px">${[c?.nombre, v.direccion, v.titulo, v.aseguradora && T.aseg + ': ' + v.aseguradora, v.claim && T.claim + ': ' + v.claim, v.perdida && T.perd + ': ' + larga(v.perdida, 'English')].filter(Boolean).map(esc).join('<br>')}</p><div class="pf">${fotos.map((f, i) => `<figure><img src="${imgOk(f.datos)}" alt=""><figcaption>${i + 1}. ${esc(E[f.etiqueta] || '')}, uploaded ${esc(larga(iso(new Date(f.fecha)), 'English'))}</figcaption></figure>`).join('')}</div>`; $('dpap').showModal(); },
  modo(b) { modo = b.dataset.m; try { localStorage.setItem('agenda', modo); } catch {} pinta(); }, dia(b) { diaC = b.dataset.id; mesC = diaC.slice(0, 7); pinta(); }, enDia() { if (puede()) abreForm('pendientes', null, { fecha: diaC }); },
  mes(b) { const n = +b.dataset.n; if (!n) { diaC = hoy(); mesC = diaC.slice(0, 7); } else { const [a, m] = mesC.split('-').map(Number); mesC = iso(new Date(a, m - 1 + n, 1)).slice(0, 7); diaC = mesC === hoy().slice(0, 7) ? hoy() : mesC + '-01'; } pinta(); },
  async copia(b) { try { await navigator.clipboard.writeText(urlForm(b.dataset.id)); toast('Enlace copiado.'); } catch { toast('No se pudo copiar. Selecciona el enlace y cópialo.'); } },
  async lead(b) {
    const l = uno('leads', b.dataset.id); if (!l || b.disabled) return; b.disabled = true; const t = txt(l.telefono).replace(/\D/g, '').slice(-10), m = norm(txt(l.correo)), ya = all('clientes').find(c => (t.length === 10 && String(c.telefono || '').replace(/\D/g, '').slice(-10) === t) || (m && norm(c.correo) === m)), c = ya?.id || nid(), k = CIAS.includes(l.cia) ? l.cia : 'retail', v = nid();
    const tr = { cia: k, etapa: ETA[k][0][0], clienteId: c, titulo: txt(l.servicio) || 'Lead de la web', direccion: txt(l.direccion), notas: txt(l.mensaje, 1500), monto: 0, oficios: [], pagos: [], ganadaEl: '', creado: hoy() };
    if (await haz(async () => { if (!ya) await put('clientes', c, { nombre: txt(l.nombre) || 'Sin nombre', telefono: txt(l.telefono), correo: txt(l.correo), direccion: txt(l.direccion), estado: 'Prospecto', origen: 'Página web', creado: hoy() }, true); await put('ventas', v, tr, true); await del('leads', b.dataset.id); await seguimientos(tr); })) toast(ya ? 'Trabajo agregado a un cliente que ya tenías.' : 'Cliente y trabajo agregados.'); b.disabled = false;
  },
  async noLead(b) { const i = b.dataset.id, l = uno('leads', i); if (l && await haz(() => del('leads', i))) toast('Lead descartado.', () => put('leads', i, l, true)); },
});
const dBase = A.demo;
A.demo = () => { dBase(); const e = demo; e.equipo.set('q1', { nombre: 'Daniela Cruz', comision: 8, base: 'Venta' }); e.equipo.set('q2', { nombre: 'Luis Peña', comision: 20, base: 'Ganancia' });
  for (const [i, q] of [['v1', 'q1'], ['v4', 'q2'], ['v5', 'q2'], ['v2', 'q1']]) e.ventas.set(i, { ...e.ventas.get(i), vendedorId: q });
  RECO_R.forEach(([etapa, titulo, tipo, dias], i) => e.reglas.set('g' + i, { etapa, titulo, tipo, dias, activa: 'Sí' }));
  e.estimados.set('e1', { tipo: 'Estimado', num: 1001, cia: 'retail', ventaId: 'v2', clienteId: 'c', fecha: hoy(), vence: mas(30), estado: 'Enviado', idioma: 'English', impuesto: 0, descuento: 0, creado: hoy(), items: [{ d: 'Exterior painting, two coats', c: 1, p: 6900 }, { d: 'Trim and touch-ups', c: 1, p: 900 }] });
  e.leads.set('l1', { nombre: 'Rosa Díaz', telefono: '555 010 7001', servicio: 'Roofing', mensaje: 'Tengo una gotera después de la tormenta.', cia: 'seguro', creado: hoy() }); pinta(); };
addEventListener('resize', marcaNav);
arranca();
