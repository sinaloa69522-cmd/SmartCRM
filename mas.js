// Estimados, fotos, mensajes, seguimientos automáticos, equipo, reportes y leads. Usa lo que define app.js.
const { TX, totEst, larga, imgOk, cabeza: cabezaP } = P;
const uno = (id, n) => S()[id].get(n), equipoN = id => S().equipo.get(id)?.nombre || '';
const SEC = [
  ['oficina', 'Oficina', 'Tus agentes y lo que encontró cada uno'],
  ['estimados', 'Estimados y facturas', 'Hazlos, fírmalos y guárdalos en PDF'], ['cobros', 'Cobros', 'Quién te debe y pagos recibidos'],
  ['reportes', 'Reportes', 'Ventas, ganancia, cierres y comisiones'], ['subs', 'Subcontratistas', 'Seguro, W-9, licencia y trabajos'],
  ['equipo', 'Equipo de ventas', 'Vendedores y comisiones'], ['mensajes', 'Mensajes', 'Plantillas y mensajes a un grupo'],
  ['automatico', 'Seguimientos automáticos', 'Pendientes que se crean solos'], ['formulario', 'Website y redes sociales', 'Recibe leads directo en el CRM'],
  ['publicar', 'Publicaciones', 'Fotos y anuncios para tus redes sociales'],
  ['robot', 'Envíos automáticos', 'Correos que salen solos, avisos y respaldo'], ['ia', 'Inteligencia artificial', 'Escribe respuestas y resume trabajos'], ['accesos', 'Accesos', 'Usuario y contraseña para tus empleados'],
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
F.clientes = () => { const l = fClientes(); l.splice(-1, 0, ['etiquetas', 'Etiquetas (separadas por comas)', 'text'], ['noMolestar', 'Acepta mensajes automáticos y de grupo', [['', 'Sí'], ['Sí', 'No']]], ['idioma', 'Idioma del cliente', ['English', 'Español']]); return l; };
F.pendientes = () => [...fPend(), ['asignado', 'Responsable', quien()]];
F.equipo = () => [['nombre', 'Nombre', 'text', 1, 1], ['telefono', 'Teléfono', 'tel'], ['correo', 'Correo', 'email'], ['comision', 'Comisión (%)', 'num'], ['base', 'Se calcula sobre', ['Venta', 'Ganancia']]];
F.plantillas = () => [['nombre', 'Nombre de la plantilla', 'text', 1, 1], ['texto', 'Mensaje. Puedes usar: {nombre} {negocio} {compania} {trabajo} {direccion} {saldo} {visita} {vendedor} {resena}', 'area', 1, 1]];
F.reglas = () => [['etapa', 'Cuando un trabajo llegue a', EV()], ['accion', 'La app debe', [['', 'Crear un pendiente'], ['Mandar correo', 'Mandar un correo al cliente']]], ['titulo', 'Pendiente, o asunto del correo', 'text', 1, 1], ['texto', 'Si es correo: mensaje en inglés', 'area', 0, 1], ['tituloEs', 'Si es correo: asunto en español', 'text', 0, 1], ['textoEs', 'Si es correo: mensaje en español', 'area', 0, 1], ['tipo', 'Si es pendiente: tipo', ['Llamada', 'Inspección', 'Cita', 'Ajustador', 'Obra', 'Cobro', 'Otro']], ['dias', 'Días después', 'num'], ['activa', 'Activo', ['Sí', 'No']]];
Object.assign(NOM, { equipo: 'persona', plantillas: 'plantilla', reglas: 'seguimiento' });

// ---------- seguimientos automáticos
const RECO_R = [['r0', 'Llamar al lead', 'Llamada', 0], ['r2', 'Preguntar por el estimado', 'Llamada', 2], ['r2', 'Segundo seguimiento del estimado', 'Llamada', 7], ['r3', 'Pedir materiales y confirmar subs', 'Obra', 1], ['r5', 'Pedir reseña', 'Llamada', 2],
  ['s0', 'Llamar al lead', 'Llamada', 0], ['s2', 'Confirmar fecha del ajustador', 'Ajustador', 3], ['s3', 'Dar seguimiento a la aseguradora', 'Llamada', 5], ['s4', 'Confirmar que llegó el primer cheque', 'Cobro', 7], ['s6', 'Mandar documentos para liberar la depreciación', 'Cobro', 1], ['s6', 'Pedir reseña', 'Llamada', 5]];
// Devuelve lo que creó, como [colección, id], para poder deshacerlo.
async function seguimientos(v, id = '') {
  const cr = [], ya = new Set(all('pendientes').filter(p => !p.hecho).map(p => p.clienteId + '|' + p.titulo)), c = cli(v.clienteId);
  for (const r of all('reglas')) {
    if (r.etapa !== v.etapa || r.activa === 'No') continue;
    const i = nid();
    if (r.accion === 'Mandar correo') {
      const t = c?.idioma === 'Español' ? r.textoEs || r.texto : r.texto || r.textoEs;
      if (!id || !t || !/^\S+@\S+\.\S+$/.test(c?.correo || '') || c.noMolestar === 'Sí' || all('cola').some(q => q.ventaId === id && q.reglaId === r.id)) continue;
      await put('cola', i, { reglaId: r.id, ventaId: id, clienteId: v.clienteId, cia: v.cia, etapa: v.etapa, asunto: rellena(c?.idioma === 'Español' ? r.tituloEs || r.titulo : r.titulo, c, v), texto: rellena(t, c, v), enviarEl: mas(+r.dias || 0), estado: 'Pendiente', creado: hoy() }, true);
      cr.push(['cola', i]); continue;
    }
    const titulo = r.titulo + (v.titulo ? ': ' + v.titulo : '');
    if (ya.has((v.clienteId || '') + '|' + titulo)) continue;
    await put('pendientes', i, { titulo, tipo: r.tipo || 'Otro', cia: v.cia, clienteId: v.clienteId || '', fecha: mas(+r.dias || 0), hora: '', asignado: v.vendedorId || '', hecho: false, creado: hoy() }, true);
    cr.push(['pendientes', i]);
  }
  return cr;
}
// [etapa, asunto, asunto en español, inglés, español, días]
const RECO_C = [
  ['r2', 'Your estimate for {trabajo}', 'Tu estimado de {trabajo}', 'Hi {nombre},\n\nJust checking in on your estimate for {trabajo}. Do you have any questions? Reply to this email and we will be glad to help.\n\n{compania}', 'Hola {nombre}:\n\n¿Pudiste revisar tu estimado de {trabajo}? Si tienes dudas, responde a este correo y con gusto te ayudamos.\n\n{compania}', 3],
  ['r3', 'Welcome to {compania}', 'Bienvenido a {compania}', 'Hi {nombre},\n\nThank you for choosing us for {trabajo}. We will contact you soon to confirm your start date.\n\n{compania}', 'Hola {nombre}:\n\nGracias por elegirnos para {trabajo}. Pronto te contactamos para confirmar la fecha de inicio.\n\n{compania}', 0],
  ['r5', 'How did we do?', '¿Cómo lo hicimos?', 'Hi {nombre},\n\nThank you for trusting us with {trabajo}. If you have a minute, we would appreciate a review: {resena}\n\n{compania}', 'Hola {nombre}:\n\nGracias por confiarnos {trabajo}. Si tienes un minuto, nos ayudaría mucho una reseña: {resena}\n\n{compania}', 3],
  ['s2', 'Your claim: next steps', 'Tu claim: próximos pasos', 'Hi {nombre},\n\nYour claim is open. When your insurance company gives you the adjuster appointment, please send us the date so we can be there.\n\n{compania}', 'Hola {nombre}:\n\nTu claim ya está abierto. Cuando la aseguradora te dé la cita del ajustador, mándanos la fecha para estar presentes.\n\n{compania}', 0],
  ['s4', 'Your claim was approved', 'Tu claim fue aprobado', 'Hi {nombre},\n\nGood news: your claim for {trabajo} was approved. Please let us know when the first insurance check arrives so we can schedule the work.\n\n{compania}', 'Hola {nombre}:\n\nBuenas noticias: tu claim de {trabajo} fue aprobado. Avísanos cuando llegue el primer cheque de la aseguradora para programar el trabajo.\n\n{compania}', 0],
  ['s6', 'How did we do?', '¿Cómo lo hicimos?', 'Hi {nombre},\n\nThank you for trusting us with {trabajo}. If you have a minute, we would appreciate a review: {resena}\n\n{compania}', 'Hola {nombre}:\n\nGracias por confiarnos {trabajo}. Si tienes un minuto, nos ayudaría mucho una reseña: {resena}\n\n{compania}', 5],
];
V.automatico = () => {
  const L = all('reglas').sort((a, b) => (a.etapa || '').localeCompare(b.etapa || '') || a.dias - b.dias), N = Object.fromEntries(EV());
  $('lre')._h = null; pon('lre', L.map(r => fila('reglas', r, (r.accion ? 'Correo: ' : '') + r.titulo, `${N[r.etapa] || ''}, ${+r.dias ? pl(+r.dias, 'día después', 'días después') : 'el mismo día'}`, r.activa === 'No' ? '<span class="tag">Apagado</span>' : '')).join('') || `<div class="hola"><h2>Empieza con los recomendados</h2><p>Son ${RECO_R.length} seguimientos para retail e insurance: llamar al lead, preguntar por el estimado, confirmar al ajustador, pedir la depreciación y más.</p><button class="pri" data-a="recoR">Agregar los recomendados</button></div>`);
  if (L.length) $('lre').insertAdjacentHTML('beforeend', L.some(r => r.accion) ? '' : `<div class="hola" style="margin-top:24px"><h2>Agrega correos al cliente</h2><p>Son ${RECO_C.length} correos en inglés o español: seguimiento del estimado, bienvenida, pasos del claim y reseña. Salen solos cuando conectas los envíos en <a href="#robot" style="color:inherit">Envíos automáticos</a>.</p><button class="pri" data-a="recoC">Agregar los correos</button></div>`);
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
  saldo: v ? $$(saldo(v)) : '', visita: v ? larga(v.visita, c?.idioma) : '', vendedor: v ? equipoN(v.vendedorId) : '', resena: dat().resena || '',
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
  abreIA(); botMsj(); if (!$('dmsg').open) $('dmsg').showModal(); return v;
}
function botMsj() {
  const c = cli(msj.c), t = tel(c?.telefono), x = encodeURIComponent($('dm-x').value), b = (h, n) => `<a class="btn" data-canal="${n}" target="_blank" rel="noopener" href="${esc(h)}">${n}</a>`;
  $('dm-b').innerHTML = (t ? b(`https://wa.me/${t}?text=${x}`, 'WhatsApp') + b(`sms:+${t}?&body=${x}`, 'SMS') : '') + (c?.correo ? b(`mailto:${encodeURIComponent(c.correo)}?subject=${encodeURIComponent(marca(msj.v && getV(msj.v)?.cia))}&body=${x}`, 'Correo') : '') +
    (!t && !c?.correo ? '<span>Este cliente no tiene teléfono ni correo.</span>' : '') + (msj.grupo ? `<button class="pri" data-a="sigmsj">${msj.i + 1 < msj.grupo.length ? 'Siguiente' : 'Terminar'}</button>` : '');
}
$('dm-s').addEventListener('change', e => { const t = msj.T[e.target.value]; $('dm-x').value = t ? rellena(t[1], cli(msj.c), msj.v && getV(msj.v)) : ''; botMsj(); });
$('dm-x').addEventListener('input', botMsj);
$('dm-b').addEventListener('click', e => { const a = e.target.closest('[data-canal]'); if (a && $('dm-x').value.trim()) haz(() => put('notas', nid(), { clienteId: msj.c, texto: `${a.dataset.canal}: ${$('dm-x').value.trim()}`, fecha: new Date().toISOString() }, true)); });
const grupo = () => { const g = $('cg').value, e = norm($('ce').value).trim(); return all('clientes').filter(c => c.noMolestar !== 'Sí' && (tel(c.telefono) || c.correo) && (g === 'todos' ? c.estado !== 'Inactivo' : g === 'frio' ? c.estado !== 'Inactivo' && (ult.get(c.id) || '') < mas(-30) : c.estado === g) && (!e || norm(c.etiquetas).split(',').some(x => x.trim() === e)) && (!$('ci').value || (c.idioma === 'Español') === ($('ci').value === 'Español'))).sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')); };
V.mensajes = () => {
  const L = all('plantillas').sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es'));
  pon('lpl', L.map(p => fila('plantillas', p, p.nombre, p.texto)).join('') || `<p class="empty">Ya puedes usar ${PL.length} plantillas básicas en español e inglés desde cada cliente. Para cambiarlas, agrégalas a tu lista.</p><button data-a="recoP">Agregar y editar las básicas</button>`);
  $('cn').textContent = pl(grupo().length, 'persona recibirá el mensaje.', 'personas recibirán el mensaje.');
};
for (const i of ['cg', 'ce', 'ci']) $(i).addEventListener('input', V.mensajes);
$('fcam').addEventListener('submit', e => { e.preventDefault(); const G = grupo().map(c => c.id); if (!G.length) { toast('Nadie coincide con ese grupo.'); return; } msj = { grupo: G, i: 0, c: G[0], texto: $('ct').value }; pintaMsj(); });

// ---------- equipo y comisiones
const comision = v => { const e = S().equipo.get(v.vendedorId); return e ? r2(Math.max(0, e.base === 'Ganancia' ? total(v) - costo(v) : total(v)) * (+e.comision || 0) / 100) : 0; };
V.equipo = () => {
  const m = hoy().slice(0, 7), VV = ventas().filter(vend);
  pon('leq', all('equipo').sort((a, b) => (a.nombre || '').localeCompare(b.nombre || '', 'es')).map(e => { const s = VV.filter(v => v.vendedorId === e.id && (v.ganadaEl || '').startsWith(m)); return fila('equipo', e, e.nombre, `${+e.comision || 0}% sobre ${e.base === 'Ganancia' ? 'la ganancia' : 'la venta'}`, `<div class="num">${$$(sum(s, total))}<br><small>Comisión del mes: ${$$(sum(s, comision))}</small></div>`); }).join('') || vacio('Agrega a tus vendedores para asignarles trabajos y calcular su comisión.'));
};

// ---------- estimados y facturas
const numDe = e => (e.tipo === 'Factura' ? 'F-' : 'E-') + e.num;
const filaE = e => `<div class="row"><div class="g"><button class="n" data-a="papel" data-id="${esc(e.id)}">${esc(cn(e.clienteId))}</button><small>${esc([numDe(e), e.ventaId && getV(e.ventaId)?.titulo, fecha(e.fecha)].filter(Boolean).join(', '))}</small></div>${e.vistoEl && e.estado === 'Enviado' ? '<small>Visto</small>' : ''}<span class="num">${$$(totEst(e).tot)}</span><span class="tag ${e.estado === 'Aceptado' ? 'c' : ''}">${esc(e.estado || 'Borrador')}</span></div>`;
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
  const ok = await haz(async () => { await put('estimados', id, { ...d, num, rev: (an?.rev || (an ? 1 : 0)) + 1, ...(!an && { creado: new Date().toISOString() }) }, !an); if (an?.token) await publica(id); }); b.disabled = false;
  if (ok) { $('dest').close(); verPapel(id); }
});
async function acepta(id, extra = {}) {
  const e = uno('estimados', id), v = e?.ventaId && getV(e.ventaId), sube = v && v.cia === 'retail' && abierta(v), c = v && cli(v.clienteId); if (!e) return false;
  return haz(async () => {
    await put('estimados', id, { estado: 'Aceptado', ...extra }); if (!sube || e.tipo !== 'Estimado') return;
    await put('ventas', e.ventaId, { cia: v.cia, etapa: 'r3', monto: totEst(e).tot, ganadaEl: hoy(), perdidaEl: '' }); if (c?.estado === 'Prospecto') await put('clientes', v.clienteId, { estado: 'Cliente' });
    await seguimientos({ ...v, etapa: 'r3' }, e.ventaId);
  });
}
const negocio = c => { const D = dat(); return { nombre: marca(c), logo: imgOk(D.logo), ...(D.agua === 'No' && { agua: 'No' }), ...(P.hexOk(D.color1) && { col: [D.color1, D.color2] }), lineas: [D.direccion, D.telefono, D.correo, D.licencia && 'License: ' + D.licencia].filter(Boolean) }; };
const datosPapel = e => { const c = cli(e.clienteId), v = e.ventaId && getV(e.ventaId), { token, creado, vistoEl, papelH, agP, ventaId, clienteId, ...x } = e; return { e: x, neg: negocio(e.cia), cli: [c?.nombre, v?.direccion || c?.direccion, c?.telefono, c?.correo, v && esSeg(v) && v.claim && 'Claim: ' + v.claim].filter(Boolean), moneda: cfg().moneda, pagado: v ? pagado(v) : 0, pago: { link: dat().pagoLink || '', texto: dat().pagoTexto || '' } }; };
const urlEst = k => new URL('estimado.html', location.href).href.split('?')[0] + '?k=' + k + (new URLSearchParams(location.search).has('emulador') ? '&emulador' : '');
// El cliente ve una copia aparte, que solo se abre con un enlace imposible de adivinar.
async function publica(id) { const e = uno('estimados', id); if (e?.token) await put('publicos', e.token, { datos: JSON.stringify(datosPapel(e)), creado: hoy() }, true); }
async function comparte(id) {
  if (demo) { toast('En el ejemplo no se crean enlaces.'); return ''; } if (!puede()) return '';
  const e = uno('estimados', id), k = e.token || clave();
  return await haz(async () => { await put('publicos', k, { datos: JSON.stringify(datosPapel(e)), creado: hoy() }, true); if (!e.token) await put('estimados', id, { token: k, ...(e.estado === 'Borrador' && { estado: 'Enviado' }) }); }) ? k : '';
}
// Firmas y visitas que dejó el cliente
const enCurso = new Set();
async function recibe() {
  if (demo || !vivo || listos.size < COLS.length) return;
  for (const r of all('respuestas')) {
    if (enCurso.has(r.id)) continue; enCurso.add(r.id); const e = all('estimados').find(x => x.token === r.token);
    const ok = await haz(async () => {
      const v = all('ventas').find(x => x.portal?.token === r.token);
      if (v && r.tipo === 'v' && r.rev === 'm') { // mensaje del portal
        const m = txt(r.firma, 1000), i = 'm-' + huella(r.token + r.fecha), n = cn(v.clienteId);
        await put('notas', i, { clienteId: v.clienteId || '', texto: 'Mensaje desde el portal: ' + m, fecha: new Date().toISOString() }, true);
        await put('pendientes', i, { titulo: idi(`Contestar a ${n}`) + ': ' + (m.length > 140 ? m.slice(0, 140) + '…' : m), tipo: 'Llamada', cia: v.cia || 'retail', clienteId: v.clienteId || '', fecha: hoy(), hora: '', asignado: v.vendedorId || '', hecho: false, creado: hoy() }, true); if (iaOn() && dat().iaPortal !== 'No') await pideIA('b-' + i, 'mensaje', datosIA(v.clienteId, v.id), { auto: true }); toast(`${n} te escribió desde su portal.`);
      }
      if (e && r.tipo === 'v') await put('estimados', e.id, { vistoEl: txt(r.fecha, 40) });
      if (e && r.tipo === 'f' && !e.firma) {
        if (String(e.rev || 1) !== txt(r.rev) || !imgOk(r.firma)) await put('pendientes', nid(), { titulo: idi(`El cliente firmó una versión anterior de ${numDe(e)}. Mándale la nueva`), tipo: 'Llamada', cia: e.cia, clienteId: e.clienteId, fecha: hoy(), hora: '', hecho: false, creado: hoy() }, true);
        else if (await acepta(e.id, { firma: r.firma, firmadoPor: txt(r.nombre, 120), firmadoEl: iso(new Date(txt(r.fecha, 40) || Date.now())) })) { await publica(e.id); toast(`${txt(r.nombre, 120)} firmó ${numDe(e)}.`); } else throw {};
      }
      await del('respuestas', r.id);
    });
    if (!ok) setTimeout(() => enCurso.delete(r.id), 60000); else enCurso.delete(r.id);
  }
}
let papel = null;
function verPapel(id) {
  const e = uno('estimados', id); if (!e) return; const fac = e.tipo === 'Factura';
  papel = { id, titulo: `${TX[TX[e.idioma] ? e.idioma : 'English'][e.tipo]} ${numDe(e)} ${cli(e.clienteId)?.nombre || ''}` };
  $('pbar').innerHTML = `<button class="pri" data-a="msjest">${!fac && !e.firma ? 'Mandar para que lo firme' : 'Mandar al cliente'}</button><button data-a="imprime">Imprimir o guardar PDF</button>${!fac && !e.firma ? '<button data-a="firma">Firmar aquí</button>' : ''}${!fac && e.estado !== 'Aceptado' ? '<button data-a="acepta">Marcar aceptado</button>' : ''}${!fac ? '<button data-a="afactura">Convertir en factura</button>' : ''}<button data-a="editaest">Editar</button><button data-a="cerrar">Cerrar</button>${e.vistoEl ? `<small style="flex-basis:100%">El cliente lo abrió: ${esc(fecha(e.vistoEl))}</small>` : ''}${e.firma ? `<small style="flex-basis:100%">Aprobado y firmado por ${esc(e.firmadoPor)}: ${esc(fecha(e.firmadoEl))}</small>` : ''}`;
  $('papel').innerHTML = P.html(datosPapel(e)); if (!$('dpap').open) $('dpap').showModal(); $('dpap').scrollTop = 0;
}
P.lienzo($('lienzo'));

// ---------- fotos (una por documento; se leen solo al abrir el trabajo)
const demoFotos = new Map(); let fotos = [], fotoId = null;
async function fotosDe(v) { if (demo) return [...demoFotos].filter(([, f]) => f.ventaId === v).map(([id, f]) => ({ ...f, id })); if (!nube?.fotos) return []; try { return (await nube.fotos(v)).docs.map(d => ({ ...d.data(), id: d.id })); } catch (e) { toast('No se pudieron leer las fotos. Revisa tu conexión.'); throw e; } }
async function achica(f) { const b = await createImageBitmap(f, { imageOrientation: 'from-image' }); let m = 1280, q = .72, s; do { const k = Math.min(1, m / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.round(b.width * k); c.height = Math.round(b.height * k); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); s = c.toDataURL('image/jpeg', q); m *= .8; q -= .08; } while (s.length > 600000 && q > .3); return s; }
const ETF = ['Daño', 'Antes', 'Durante', 'Después'];
async function pintaFotos(v) { const e = $('gal'); if (!e) return; let l; try { l = await fotosDe(v); } catch { return; } if (form?.id !== v || !$('gal')) return; fotos = l.sort((a, b) => (a.fecha || '').localeCompare(b.fecha || '')); $('gal').innerHTML = fotos.map(f => `<button type="button" data-a="foto" data-id="${esc(f.id)}"><img src="${imgOk(f.datos)}" alt="Foto: ${esc(f.etiqueta)}"><small>${esc(f.etiqueta)}, ${esc(fecha(f.fecha))}${fotoCompartida(f) ? '<br><b>Compartida</b>' : ''}</small></button>`).join(''); $('brep').hidden = !fotos.length; }
function trasForm(k, id) {
  if (k !== 'ventas' || !id) return; const E = all('estimados').filter(e => e.ventaId === id);
  $('fo-x').insertAdjacentHTML('beforeend', `<div class="acts" style="margin:18px 0"><button data-a="estimado" data-v="${esc(id)}">Hacer estimado</button><button data-a="mensaje" data-c="${esc(getV(id).clienteId)}" data-v="${esc(id)}">Enviar mensaje</button>${iaOn() ? `<button data-a="resumeIA" data-id="${esc(id)}">Resumir con IA</button>` : ''}</div><div id="ia-r"></div>${E.length ? `<h3>Estimados y facturas</h3>${E.map(filaE).join('')}<br>` : ''}<div id="por" style="margin:6px 0 24px"></div><h3>Fotos</h3><div class="fotos" id="gal"></div><div class="acts"><select id="fo-e" aria-label="Tipo de foto" style="width:auto">${ETF.map(x => `<option>${x}</option>`).join('')}</select><button data-a="subefoto">Agregar fotos</button><button data-a="repfotos" id="brep" hidden>Reporte de fotos en PDF</button></div><input type="file" id="fo-a" accept="image/*" multiple hidden>`);
  $('fo-a').addEventListener('change', async e => { const L = [...e.target.files], et = $('fo-e').value; e.target.value = ''; let n = 0, mal = 0; if (!puede()) return; for (const f of L) { toast(`Guardando foto ${n + mal + 1} de ${L.length}.`); let s; try { s = await achica(f); } catch { mal++; continue; } const d = { ventaId: id, etiqueta: et, datos: s, fecha: new Date().toISOString() }, i = nid(); if (demo) demoFotos.set(i, d); else if (!await haz(() => db.doc('fotos/' + i).set(d))) return pintaFotos(id); n++; } toast((n ? pl(n, 'foto guardada.', 'fotos guardadas.') : '') + (mal ? ' ' + pl(mal, 'archivo no se pudo leer. Usa JPG o PNG.', 'archivos no se pudieron leer. Usa JPG o PNG.') : '')); pintaFotos(id); });
  pintaPortal(id); pintaFotos(id); pintaResumen();
}

// ---------- calendario
const IDL = enIngles ? 'English' : 'Español';
let modo = 'lista', mesC = hoy().slice(0, 7), diaC = hoy(); try { if (localStorage.getItem('agenda') === 'cal') modo = 'cal'; } catch {}
const eventos = () => [...agenda().filter(t => !t.hecho && t.fecha).map(t => ({ f: t.fecha, h: t.hora || '', t: idi(t.titulo, true, true), s: [t.tipo, t.clienteId && cn(t.clienteId), equipoN(t.asignado)], k: 'pendientes', id: t.id, l: cli(t.clienteId)?.direccion })), ...ventas().filter(v => v.etapa !== 'perdida').flatMap(v => [[v.visita, 'Ajustador'], [v.inicio, 'Inicio de obra'], [vend(v) && saldo(v) ? v.vence : '', 'Cobro']].filter(x => x[0]).map(([f, n]) => ({ f, h: '', t: idi(n) + ': ' + cn(v.clienteId), s: [v.titulo, v.direccion], k: 'ventas', id: v.id, l: v.direccion })))].sort((a, b) => (a.f + (a.h || '99')).localeCompare(b.f + (b.h || '99')));
const gcal = e => { const d = e.f.replace(/-/g, ''), m = new Date(+e.f.slice(0, 4), e.f.slice(5, 7) - 1, +e.f.slice(8, 10) + 1); let r = d + '/' + iso(m).replace(/-/g, ''); if (/^\d\d:\d\d$/.test(e.h)) { const f = new Date(+e.f.slice(0, 4), e.f.slice(5, 7) - 1, +e.f.slice(8, 10), +e.h.slice(0, 2) + 1, +e.h.slice(3)); r = `${d}T${e.h.replace(':', '')}00/${iso(f).replace(/-/g, '')}T${pad(f.getHours())}${pad(f.getMinutes())}00`; } return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.t)}&dates=${r}&details=${encodeURIComponent(e.s.filter(Boolean).map(x => idi(x)).join(', '))}&location=${encodeURIComponent(e.l || '')}`; };
const lpBase = V.pendientes;
V.pendientes = () => {
  document.querySelectorAll('[data-a=modo]').forEach(b => b.classList.toggle('pri', b.dataset.m === modo)); $('lp').hidden = modo === 'cal'; $('cal').hidden = modo !== 'cal'; if (modo !== 'cal') return lpBase();
  const [a, m] = mesC.split('-').map(Number), D = new Date(a, m - 1, 1 - new Date(a, m - 1, 1).getDay()), E = eventos(), P = new Map(); for (const e of E) P.set(e.f, [...(P.get(e.f) || []), e]);
  const n = Math.ceil((new Date(a, m - 1, 1).getDay() + new Date(a, m, 0).getDate()) / 7) * 7, C = Array.from({ length: n }, (_, i) => iso(new Date(D.getFullYear(), D.getMonth(), D.getDate() + i))), h = P.get(diaC) || [];
  pon('cal', `<div class="bar"><h3 style="flex:1;font-size:20px">${esc(new Date(a, m - 1, 1).toLocaleDateString(LOC, { month: 'long', year: 'numeric' }))}</h3><button data-a="mes" data-n="-1">Anterior</button><button data-a="mes" data-n="0">Hoy</button><button data-a="mes" data-n="1">Siguiente</button></div><div class="cal">${['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'].map(x => `<b>${x}</b>`).join('')}${C.map(f => { const l = P.get(f) || []; return `<button data-a="dia" data-id="${f}" class="${f.startsWith(mesC) ? '' : 'fu'} ${f === hoy() ? 'hy' : ''} ${f === diaC ? 'sel' : ''}" aria-label="${esc(larga(f, IDL))}, ${pl(l.length, 'evento', 'eventos')}">${+f.slice(8)}${l.slice(0, 2).map(e => `<span>${esc((e.h ? e.h + ' ' : '') + e.t)}</span>`).join('')}${l.length ? `<em>${l.length > 2 ? '+' + (l.length - 2) : '•'}</em>` : ''}</button>`; }).join('')}</div>
<div class="bar" style="margin:24px 0 6px"><h3 style="flex:1">${esc(larga(diaC, IDL))}</h3><button data-a="enDia">Agregar pendiente</button></div>${h.map(e => `<div class="row"><div class="g"><button class="n" data-a="editar" data-k="${e.k}" data-id="${esc(e.id)}">${esc(e.t)}</button><small>${esc([e.h, ...e.s].filter(Boolean).join(', '))}</small></div><a class="btn" target="_blank" rel="noopener" href="${esc(gcal(e))}">A Google Calendar</a></div>`).join('') || vacio('No hay nada este día.')}`);
};

// ---------- reportes
const corto = n => n >= 1e6 ? r2(n / 1e6) + 'M' : n >= 1000 ? Math.round(n / 1000) + 'k' : String(Math.round(n));
const barra = (n, m, mx, t) => `<div class="emb"><span>${esc(n)}</span><i style="width:${mx > 0 ? Math.max(0, m) / mx * 100 : 0}%"></i><small>${t}</small></div>`;
const grupos = (L, k, f) => { const m = new Map(); for (const x of L) for (const c of [].concat(k(x))) m.set(c, (m.get(c) || 0) + f(x, c)); return [...m].sort((a, b) => b[1] - a[1]); };
V.reportes = () => {
  const p = $('per').value, h = hoy(), d = new Date(), a = iso(new Date(d.getFullYear(), d.getMonth() - 1, 1)).slice(0, 7), en = f => f && (p === 'mes' ? f.startsWith(h.slice(0, 7)) : p === 'ant' ? f.startsWith(a) : p === '90' ? f >= mas(-90) && f <= h : p === 'ano' ? f.startsWith(h.slice(0, 4)) : true);
  const T = ventas(), G = T.filter(v => vend(v) && en(v.ganadaEl)), P = T.filter(v => v.etapa === 'perdida' && en(v.perdidaEl || v.creado)), vt = sum(G, total), gn = vt - sum(G, costo), cb = sum(T.flatMap(v => v.pagos || []).filter(x => en(x.fecha)), x => x.monto), sinC = G.filter(v => !costo(v)).length;
  const M = Array.from({ length: 12 }, (_, i) => { const x = new Date(d.getFullYear(), d.getMonth() - 11 + i, 1), k = iso(x).slice(0, 7); return [x.toLocaleDateString(LOC, { month: 'short', year: '2-digit' }), sum(T.filter(v => vend(v) && (v.ganadaEl || '').startsWith(k)), total)]; }), mm = Math.max(...M.map(x => x[1]));
  const or = grupos(G, v => cli(v.clienteId)?.origen || 'Sin especificar', total), ve = grupos(G, v => v.vendedorId, total), tr = grupos(G.filter(v => v.oficios?.length), v => [...new Set(v.oficios.map(o => o.t))], (v, t) => sum(v.oficios.filter(o => o.t === t), o => o.costo)), mo = grupos(P, v => v.motivo || 'Sin especificar', () => 1);
  const Dd = T.filter(v => vend(v) && saldo(v) > 0), at = v => v.vence && v.vence < h ? Math.round((new Date(h) - new Date(v.vence)) / 864e5) : 0, Ed = [['Al corriente', x => x === 0], ['1 a 30 días', x => x > 0 && x <= 30], ['31 a 60 días', x => x > 30 && x <= 60], ['Más de 60 días', x => x > 60]].map(([n, f]) => [n, sum(Dd.filter(v => f(at(v))), saldo)]);
  const bl = (t, L, f = x => $$(x)) => L.length ? pan(t, L.slice(0, 10).map(([n, m]) => barra(n, m, L.reduce((s, x) => Math.max(s, x[1]), 0), f(m, n))).join('')) : '';
  pon('lr', `<div class="kpi">${[[$$(vt), pl(G.length, 'trabajo vendido', 'trabajos vendidos')], [$$(gn), vt > 0 ? `Ganancia (${Math.round(gn / vt * 100)}%)` : 'Ganancia'], [$$(cb), 'Cobrado'], [G.length + P.length ? Math.round(G.length / (G.length + P.length) * 100) + '%' : 'Sin datos', `Cierre: ${G.length} de ${G.length + P.length}`], [G.length ? $$(vt / G.length) : 'Sin datos', 'Venta promedio']].map(([x, y]) => `<div><span>${esc(y)}</span><b>${x}</b></div>`).join('')}</div>${sinC ? `<p class="bad" style="margin-bottom:22px">${pl(sinC, 'trabajo vendido no tiene', 'trabajos vendidos no tienen')} costos. La ganancia real es menor.</p>` : ''}<div class="two"><div>${pan('Vendido en los últimos 12 meses', `<div class="meses">${M.map(([n, m]) => `<div title="${esc(n)}: ${$$(m)}"><small>${m ? corto(m) : ''}</small><i style="height:${mm > 0 ? m / mm * 130 : 0}px"></i><span>${esc(n.replace(/\.?\s*(de )?\d+$/, ''))}</span></div>`).join('')}</div>`)}${bl('Costo por trade', tr)}</div><div>${bl('Vendido por vendedor', ve.map(([k, m]) => [equipoN(k) || 'Sin asignar', m]), (m, n) => `${$$(m)}${n === 'Sin asignar' ? '' : `, comisión ${$$(sum(G.filter(v => equipoN(v.vendedorId) === n), comision))}`}`)}${bl('De dónde llegan tus ventas', or)}${Dd.length ? bl('Lo que te deben, por atraso', Ed) : ''}${bl('Por qué se perdieron', mo, n => pl(n, 'trabajo', 'trabajos'))}</div></div>`);
};
$('per').addEventListener('change', V.reportes);

// ---------- leads del formulario web
const txt = (x, n = 300) => (typeof x === 'string' ? x : '').slice(0, n), hoyBase = V.hoy;
V.hoy = () => {
  const L = all('leads').filter(l => !cia || !CIAS.includes(l.cia) || l.cia === cia).sort((a, b) => txt(b.creado).localeCompare(txt(a.creado)));
  hoyBase(); ofi = listos.size === COLS.length || demo ? revisaOficina() : []; const AG = AGENTES.filter(([a]) => cuenta(a)); pon('hoyo', AG.length ? `<div class="pan ofh"><h2>Tu oficina</h2><div class="eqp">${AG.map(([a, rol, , ic]) => `<button data-a="veagente" data-id="${a}"><svg class="ic" aria-hidden="true"><use href="#i-${ic}"/></svg><span class="g"><b>${esc(nomAg(a))}</b><small>${rol}</small></span><span class="cu on">${cuenta(a)}</span></button>`).join('')}</div></div>` : ''); pon('hoyx', L.length ? `<div class="pan av2"><h2>${pl(L.length, 'lead nuevo', 'leads nuevos')}</h2>${L.slice(0, 20).map(l => `<div class="row v"><div class="g"><b>${esc(txt(l.nombre))}</b><br><small>${esc([deRed(l).red, txt(l.servicio), txt(l.telefono), txt(l.correo), txt(l.direccion)].filter(Boolean).join(', '))}${deRed(l).msg ? '<br><span translate="no">' + esc(deRed(l).msg) + '</span>' : ''}</small></div><button class="pri" data-a="lead" data-id="${esc(l.id)}">Aceptar</button><button data-a="noLead" data-id="${esc(l.id)}">Descartar</button></div>`).join('')}</div>` : '');
};
const urlForm = c => new URL('formulario.html', location.href).href + `?c=${c}&n=${encodeURIComponent(marca(c))}` + (P.hexOk(dat().color1) ? `&k1=${dat().color1.slice(1)}&k2=${txt(dat().color2).slice(1)}` : '');
// Cada red lleva su propio enlace, así el lead llega diciendo de dónde vino. El formulario lo pone al inicio del mensaje, como «[Facebook] …».
const REDES = [['web', 'Página web'], ['facebook', 'Facebook'], ['instagram', 'Instagram'], ['google', 'Google'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['nextdoor', 'Nextdoor']];
const deRed = l => { const m = txt(l.mensaje, 1500).match(/^\[([A-Za-z]+)\] ?/), r = m && REDES.find(x => x[0] === m[1].toLowerCase()); return r ? { red: r[1], msg: l.mensaje.slice(m[0].length) } : { red: '', msg: txt(l.mensaje, 1500) }; };
const okRed = u => /^https:\/\/[^\s"<>]+$/.test(u || '') ? u : '';
let ciaForm = 'retail';
const insertaForm = c => `<iframe src="${esc(urlForm(c) + '&o=web&e=1')}" title="Request a free estimate" style="width:100%;height:1150px;border:0" loading="lazy"></iframe>`;
V.formulario = () => {
  if ($('lf').contains(document.activeElement) && document.activeElement.matches('input')) return; const c = ciaForm;
  pon('lf', `<label class="l">Compañía<select id="wf-cia">${CIAS.map(k => `<option value="${k}" ${k === c ? 'selected' : ''}>${esc(cfg()[k])}</option>`).join('')}</select></label>
<div><h2>Tu website</h2><p style="margin:6px 0 12px">Pega este código en tu página, donde quieras que aparezca el formulario. Lo que la gente llene aparece en <b>Hoy</b> como lead nuevo.</p><div class="acts"><button class="pri" data-a="copia" data-id="codigo">Copiar código</button><button data-a="copia" data-id="web">Copiar enlace</button><a class="btn" target="_blank" rel="noopener" href="${esc(urlForm(c))}">Ver formulario</a></div><p class="mut" style="margin-top:10px">En Wix, WordPress, Squarespace o GoDaddy, busca la opción de HTML o Embed. Si tu página no la tiene, pon el enlace en un botón.</p></div>
<div><h2>Tus redes sociales</h2><p style="margin:6px 0 4px">Pon en cada perfil su propio enlace. Así cada lead llega diciendo de qué red vino, y tu agente de marketing te muestra cuál te trae más clientes.</p>${REDES.slice(1).map(([k, n]) => `<div class="row v"><div class="g"><b>${n}</b><input data-red="${k}" type="url" maxlength="300" placeholder="Enlace de tu página" aria-label="Enlace de tu página de ${n}" value="${esc(dat().redes?.[k])}" style="margin-top:6px"></div><button data-a="copia" data-id="${k}">Copiar enlace</button></div>`).join('')}<p class="mut" style="margin-top:10px">Si escribes aquí el enlace de tu página, aparece un botón para abrirla cuando prepares una publicación.</p></div>
<p class="mut">Para que funcione, Firebase debe permitir leads nuevos. Se activa una sola vez, en Firestore, Rules.</p>`);
};
$('lf').addEventListener('change', async e => {
  const t = e.target, k = t.dataset.red; if (t.id === 'wf-cia') { ciaForm = t.value; t.blur(); V.formulario(); return; } if (!k) return;
  let u = t.value.trim(); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; u = u.replace(/^http:/i, 'https:'); if (u && !okRed(u)) { toast('Ese enlace no es válido.'); return; }
  if (demo) { toast('En el ejemplo no se guardan cambios.'); return; } if (await haz(() => put('ajustes', 'negocio', { ...dat(), redes: { ...dat().redes, [k]: u } }, true))) { t.value = u; toast('Guardado.'); }
});
V.mas = () => pon('lm', SEC.map(([h, n, s]) => `<a class="sec" href="#${h}"><svg class="ic" aria-hidden="true"><use href="#i-${h}"/></svg><span><b>${n}</b><small>${s}</small></span></a>`).join(''));

// ---------- envíos automáticos (los hace automatico.gs desde la cuenta de Google del dueño)
const OPC = [['autoResumen', 'Mandarme un resumen cada mañana', 1], ['autoAvisos', 'Avisarme por correo cuando llegue un lead o firmen un estimado', 1], ['autoRespaldo', 'Mandarme un respaldo de mis datos cada semana', 1], ['autoCorreos', 'Mandar a los clientes los correos de mis seguimientos', 0], ['autoLead', 'Responder al instante a los leads del formulario', 0], ['autoCobro', 'Recordar los pagos vencidos a los clientes, a los 1, 7, 14 y 30 días', 0]];
V.robot = () => {
  const u = uno('estado', 'robot')?.ultima, min = u ? Math.round((Date.now() - new Date(u)) / 6e4) : null, on = min !== null && min < 60, D = dat(), Q = all('cola').sort((a, b) => (a.enviarEl || '').localeCompare(b.enviarEl || ''));
  pon('lro', `<div class="hola"><h2>${on ? 'Los envíos están conectados' : u ? 'Los envíos se detuvieron' : 'Falta conectar los envíos'}</h2><p>${on ? `Última revisión: hace ${pl(Math.max(0, min), 'minuto', 'minutos')}. Los correos salen de tu Gmail, entre 9 de la mañana y 7 de la noche.` : u ? `La última revisión fue ${esc(fecha(u))}. Abre Google Apps Script y ejecuta «instalar» otra vez.` : 'Se conecta una sola vez con tu cuenta de Google, gratis. Los correos salen de tu propio Gmail, hasta 100 al día.'}</p></div>
<h2 style="margin-top:30px">Qué quieres que haga sola</h2>${OPC.map(([k, n, d]) => `<label class="row" style="cursor:pointer"><span class="chk"><input type="checkbox" data-op="${k}" ${(D[k] ?? (d ? 'Sí' : 'No')) === 'Sí' ? 'checked' : ''}></span><span class="g">${n}</span></label>`).join('')}
<h2 style="margin-top:30px">Correos programados</h2>${Q.filter(q => q.estado === 'Pendiente').map(q => `<div class="row"><div class="g"><b>${esc(cn(q.clienteId))}</b><br><small>${esc(q.asunto)}</small></div><small>${esc(fecha(q.enviarEl))}</small><button class="del" data-a="quitacola" data-id="${esc(q.id)}">Cancelar</button></div>`).join('') || vacio('No hay correos en espera.')}
${Q.some(q => q.estado !== 'Pendiente') ? `<h2 style="margin-top:30px">Últimos</h2>${Q.filter(q => q.estado !== 'Pendiente').reverse().slice(0, 15).map(q => `<div class="row"><div class="g"><b>${esc(cn(q.clienteId))}</b><br><small>${esc(q.asunto)}</small></div><small class="${q.estado === 'Error' ? 'bad' : ''}">${esc(q.estado)}</small></div>`).join('')}` : ''}
<h2 style="margin-top:30px">${on ? 'Volver a conectar' : 'Cómo se conecta'}</h2><ol style="padding-left:22px;display:grid;gap:10px"><li>Entra a <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener" style="color:inherit">Google Apps Script</a> con la cuenta de Google que usaste en Firebase.</li><li>Borra lo que haya en el editor y pega el código. <button data-a="copiacod" data-id="gs">Copiar código</button></li><li>Abre Configuración del proyecto (el engrane) y activa «Mostrar el archivo de manifiesto appsscript.json».</li><li>Vuelve al editor, abre appsscript.json, borra lo que haya y pega los permisos. <button data-a="copiacod" data-id="json">Copiar permisos</button></li><li>Guarda, abre el primer archivo, elige la función «instalar» y toca Ejecutar. Google te pedirá permiso.</li></ol>`);
};
$('lro').addEventListener('change', async e => { const k = e.target.dataset.op, v = e.target.checked; if (!k) return; if (!await haz(() => put('ajustes', 'negocio', { ...dat(), [k]: v ? 'Sí' : 'No' }, true))) e.target.checked = !v; else toast(v ? 'Activado.' : 'Apagado.'); });

// ---------- accesos
V.accesos = async () => {
  if (demo || !vivo) { pon('lac', vacio('Entra con tu usuario para dar accesos.')); return; }
  let L; try { L = (await nube.lista('accesos')).docs.map(d => ({ ...d.data(), id: d.id })); } catch { $('facc').hidden = true; pon('lac', vacio('Solo el dueño puede dar accesos. Si eres el dueño, publica las reglas nuevas en Firebase.')); return; }
  $('facc').hidden = false; $('lac')._h = null;
  pon('lac', `<h2>Con acceso</h2>${L.map(a => `<div class="row"><div class="g"><b>${esc(a.nombre || a.id)}</b><br><small>${esc(a.id)}</small></div><button class="del" data-a="quitacceso" data-id="${esc(a.id)}">Quitar acceso</button></div>`).join('') || vacio('Solo tú tienes acceso.')}`);
};
$('facc').addEventListener('submit', async e => {
  e.preventDefault(); const b = e.target.querySelector('.pri'), m = $('ac-m'), c = $('ac-c').value.trim().toLowerCase(); if (b.disabled) return; if (!puede() || demo) return; b.disabled = true; m.textContent = '';
  try { await nube.crea(c, $('ac-p').value); await db.doc('accesos/' + c).set({ correo: c, nombre: $('ac-n').value.trim(), creado: hoy() }); e.target.reset(); toast('Acceso creado. Mándale el enlace, su correo y su contraseña.'); V.accesos(); } catch (x) { m.textContent = { 'auth/email-already-in-use': 'Ese correo ya tiene usuario. Bórralo en Firebase, en Authentication, y vuelve a crearlo aquí.', 'auth/weak-password': 'La contraseña debe tener al menos 6 caracteres.', 'auth/invalid-email': 'Ese correo no es válido.', 'permission-denied': 'Solo el dueño puede dar accesos.' }[x?.code] || 'No se pudo crear. Intenta otra vez.'; }
  b.disabled = false;
});

// ---------- logo y colores
// Quita el margen blanco o transparente y lo deja nítido sin que pese de más.
function logoListo(b) {
  const lienza = (w, h, f) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); const x = c.getContext('2d', { willReadFrequently: true }); f(x, c); return [c, x]; };
  const e = Math.min(1, 400 / Math.max(b.width, b.height)), [c, x] = lienza(b.width * e, b.height * e, (x, c) => x.drawImage(b, 0, 0, c.width, c.height)), D = x.getImageData(0, 0, c.width, c.height).data;
  let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1, clara = false; for (let i = 0; i < D.length; i += 4) { if (D[i + 3] < 250) clara = true; if (D[i + 3] < 20 || Math.min(D[i], D[i + 1], D[i + 2]) > 240) continue; const X = i / 4 % c.width, Y = Math.floor(i / 4 / c.width); x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
  if (x1 < 0) { x0 = y0 = 0; x1 = c.width - 1; y1 = c.height - 1; } x0 = Math.max(0, x0 - 4); y0 = Math.max(0, y0 - 4); x1 = Math.min(c.width, x1 + 5); y1 = Math.min(c.height, y1 + 5);
  const w = (x1 - x0) / e, h = (y1 - y0) / e; let m = 720, s;
  do { const k = Math.min(1, m / Math.max(w, h)); s = lienza(w * k, h * k, (x, c) => { if (!clara) { x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); } x.imageSmoothingQuality = 'high'; x.drawImage(b, x0 / e, y0 / e, w, h, 0, 0, c.width, c.height); })[0].toDataURL(clara ? 'image/png' : 'image/jpeg', .88); m *= .8; } while (s.length > 220000 && m > 200);
  return s;
}
let temaDe = '', logoVisto = '';
const ponTema = (a, b) => { const k = a + b; if (k === temaDe) return; temaDe = k; P.tema(a, b); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.querySelector('header')).backgroundColor; };
// Diseño de la pantalla: se guarda en cada aparato. En «Menú arriba», la franja de color llega a la mitad de las cifras.
function marcaDis() { const d = document.documentElement.dataset.dis || ''; document.querySelectorAll('#dis button').forEach(b => b.classList.toggle('pri', b.dataset.d === d)); const m = document.querySelector('meta[name=theme-color]'); if (m) m.content = getComputedStyle(document.querySelector('header')).backgroundColor; franjaDis(); }
function franjaDis() { if (document.documentElement.dataset.dis !== 'arriba' || vista !== 'hoy') return; const s = $('s-hoy'), k = $('figs'); s.style.setProperty('--fr', Math.round(k.offsetTop - s.offsetTop * (k.offsetParent !== s) + Math.min(k.offsetHeight / 2, 70)) + 'px'); }
try { const t = JSON.parse(localStorage.getItem('tema')); if (t) ponTema(t[0], t[1]); } catch {} // para no ver otro color al abrir
function marcaTema() {
  if (demo || !listos.has('ajustes') || (vista === 'ajustes' && $('fcfg')._t)) return; const D = dat(), L = imgOk(D.logo);
  if (P.hexOk(D.color1) && !(L && D.color1 === D.color2 && logoVisto !== L)) { ponTema(D.color1, D.color2); try { localStorage.setItem('tema', JSON.stringify([D.color1, D.color2])); } catch {} return; }
  if (!L) { ponTema(...P.BASE); return; } if (logoVisto === L) return; logoVisto = L;
  // Logo guardado antes de que existieran los colores: se sacan una vez. También se repite si solo se había encontrado uno. Solo el dueño puede guardarlos.
  P.delLogo(L).then(async r => { const c = r?.dos, D = dat(); if (!c) return; if (D.color1 === undefined || (D.color1 === D.color2 && c[0] !== c[1])) { ponTema(...c); await put('ajustes', 'negocio', { color1: c[0], color2: c[1] }); } else ponTema(D.color1, D.color2); }).catch(() => {});
}
async function usaColores() { const L = imgOk($('c-logo').value); if (!L) { toast('Primero sube tu logo.'); return false; } const c = await P.delLogo(L).catch(() => null); if (!c) { toast('No encontré colores en ese logo. Elígelos a mano.'); return false; } colorea(c.dos); tonos(); return true; }
// Todos los colores del logo, para escoger con un toque
async function tonos() { const L = imgOk($('c-logo')?.value), r = L && await P.delLogo(L).catch(() => null); document.querySelectorAll('.tonos').forEach(e => { e.innerHTML = (r?.todos || []).map(c => `<button type="button" data-a="tono" data-n="${e.dataset.n}" data-c="${c}" style="background:${c}" aria-label="Usar ${c}"></button>`).join(''); }); }
const ajBase = V.ajustes; V.ajustes = () => { ajBase(); if (!document.querySelector('.tonos button')) tonos(); };
function colorea([a, b]) { $('c-color1').value = a; $('c-color2').value = b; $('fcfg')._t = 1; ponTema(a, b); }
$('fcfg').addEventListener('input', e => { if (/^c-color/.test(e.target.id)) ponTema($('c-color1').value, $('c-color2').value); });
Object.assign(A, { diseno(b) { const d = b.dataset.d; if (d) document.documentElement.dataset.dis = d; else delete document.documentElement.dataset.dis; try { localStorage.setItem('diseno', d); } catch {} marcaDis(); marcaNav(); },
  tono(b) { const c = [$('c-color1').value, $('c-color2').value]; c[b.dataset.n - 1] = b.dataset.c; colorea(c); }, async collogo() { if (await usaColores()) toast('Colores de tu logo. Toca Guardar ajustes.'); }, colbase() { colorea(P.BASE); toast('Colores originales. Toca Guardar ajustes.'); } });
$('fcfg').addEventListener('change', async e => { if (e.target.id !== 'logo-a' || !e.target.files[0]) return; try { const b = await createImageBitmap(e.target.files[0]), s = logoListo(b); $('c-logo').value = s; $('logo-v').src = $('c-logo').value; $('logo-v').hidden = false; await usaColores(); toast('Logo y colores listos. Toca Guardar ajustes.'); } catch { toast('No se pudo leer la imagen. Usa JPG o PNG.'); } });

// ---------- acciones
Object.assign(A, {
  estimado(b) { if (puede()) abreEst(null, { ...(b.dataset.t && { tipo: b.dataset.t }), ...(b.dataset.v && { ventaId: b.dataset.v }) }); },
  papel: b => verPapel(b.dataset.id), item() { $('its').insertAdjacentHTML('beforeend', filaI()); $('its').lastChild.firstChild.focus(); }, quitaitem(b) { b.closest('.it').remove(); sumaE(); },
  editaest() { const i = papel.id; $('dpap').close(); abreEst(i); },
  async borraest() { const i = est.id, d = uno('estimados', i); if (d && await haz(async () => { if (d.token) await del('publicos', d.token); await del('estimados', i); })) { $('dest').close(); toast('Documento borrado.', async () => { await put('estimados', i, d, true); await publica(i); }); } },
  imprime() { const t = document.title; document.title = papel.titulo; addEventListener('afterprint', () => { document.title = t; }, { once: true }); print(); },
  async acepta() { if (await acepta(papel.id)) { verPapel(papel.id); toast('Estimado aceptado.'); } },
  async afactura() { const { id, firma, firmadoPor, firmadoEl, token, vistoEl, papelH, rev, ...e } = { ...uno('estimados', papel.id) }, n = nid(), num = Math.max(1000, ...all('estimados').filter(x => x.tipo === 'Factura').map(x => +x.num || 0)) + 1; if (await haz(() => put('estimados', n, { ...e, tipo: 'Factura', num, estado: 'Borrador', fecha: hoy(), vence: mas(15), creado: new Date().toISOString() }, true))) { verPapel(n); toast('Factura creada.'); } },
  async msjest(b) { b.disabled = true; const k = await comparte(papel.id); b.disabled = false; if (!k) return; const e = uno('estimados', papel.id), T = TX[e.idioma] || TX.English, es = e.idioma === 'Español', f = e.tipo === 'Factura', c = cli(e.clienteId), n = (c?.nombre || '').split(' ')[0]; msj = { c: e.clienteId, v: e.ventaId, texto: es ? `Hola ${n}, aquí está tu ${e.tipo.toLowerCase()} de ${marca(e.cia)} por ${$$(totEst(e).tot)}. ${f ? 'Puedes verla aquí' : 'Para aprobar el proyecto, revísalo y fírmalo aquí'}: ${urlEst(k)}` : `Hi ${n}, here is your ${T[e.tipo].toLowerCase()} from ${marca(e.cia)} for ${$$(totEst(e).tot)}. ${f ? 'View it here' : 'To approve the project, review and sign it here'}: ${urlEst(k)}` }; pintaMsj(); },
  firma() { $('lienzo').limpia(); $('fi-nom').value = cn(uno('estimados', papel.id).clienteId); $('dfir').showModal(); }, limpiafirma() { $('lienzo').limpia(); },
  async guardafirma(b) { const n = $('fi-nom').value.trim(); if (!n || !$('lienzo').usado) { toast('Falta el nombre o la firma.'); return; } b.disabled = true; const ok = await acepta(papel.id, { firma: $('lienzo').toDataURL('image/png'), firmadoPor: n, firmadoEl: hoy() }); b.disabled = false; if (ok) { haz(() => publica(papel.id)); $('dfir').close(); verPapel(papel.id); toast('Firmado y aceptado.'); } },
  mensaje(b) { msj = { c: b.dataset.c, v: b.dataset.v || '', texto: '' }; if (cli(msj.c)) pintaMsj(); else toast('Este trabajo no tiene cliente.'); },
  sigmsj() { if (++msj.i >= msj.grupo.length) { $('dmsg').close(); toast('Terminaste el grupo.'); return; } msj.c = msj.grupo[msj.i]; pintaMsj(); },
  async recoP(b) { if (!puede()) return; b.disabled = true; await haz(async () => { for (const [nombre, texto] of PL) await put('plantillas', nid(), { nombre, texto, creado: hoy() }, true); }); },
  async recoR(b) { if (!puede()) return; b.disabled = true; await haz(async () => { for (const [etapa, titulo, tipo, dias] of RECO_R) await put('reglas', nid(), { etapa, titulo: idi(titulo), tipo, dias, activa: 'Sí', creado: hoy() }, true); }); },
  async recoC(b) { if (!puede()) return; b.disabled = true; await haz(async () => { for (const [etapa, titulo, tituloEs, texto, textoEs, dias] of RECO_C) await put('reglas', nid(), { etapa, accion: 'Mandar correo', titulo, tituloEs, texto, textoEs, tipo: 'Otro', dias, activa: 'Sí', creado: hoy() }, true); }); b.disabled = false; },
  async quitacola(b) { const i = b.dataset.id, d = uno('cola', i); if (d && await haz(() => del('cola', i))) toast('Correo cancelado.', () => put('cola', i, d, true)); },
  async copiacod(b) { try { const r = await fetch(b.dataset.id === 'gs' ? 'automatico.gs' : 'appsscript.json'); if (!r.ok) throw 0; await navigator.clipboard.writeText(await r.text()); toast('Copiado. Pégalo en Google Apps Script.'); } catch { toast('No se pudo copiar. Intenta otra vez.'); } },
  async quitacceso(b) { const i = b.dataset.id; if (await haz(() => db.doc('accesos/' + i).delete())) { toast('Ya no tiene acceso.', async () => { await db.doc('accesos/' + i).set({ correo: i, creado: hoy() }); V.accesos(); }); V.accesos(); } },
  subefoto() { $('fo-a').click(); }, foto(b) { const f = fotos.find(x => x.id === b.dataset.id); if (!f) return; fotoId = f.id; $('ft-t').textContent = f.etiqueta; $('ft-i').src = imgOk(f.datos); botonFoto(f); $('dfoto').showModal(); },
  async borrafoto() { const f = fotos.find(x => x.id === fotoId), { id, ...d } = f || {}, pone = () => demo ? void demoFotos.set(id, d) : db.doc('fotos/' + id).set(d); if (f && await haz(async () => { if (demo) { demoFotos.delete(id); return; } await quitaFoto(f.ventaId, id); await db.doc('fotos/' + id).delete(); })) { $('dfoto').close(); pintaFotos(f.ventaId); toast('Foto borrada.', async () => { await pone(); pintaFotos(f.ventaId); }); } },
  repfotos() { const v = getV(form.id), T = TX.English, c = cli(v.clienteId); papel = { titulo: `Photo report ${c?.nombre || ''}` }; $('pbar').innerHTML = '<button class="pri" data-a="imprime">Imprimir o guardar PDF</button><button data-a="cerrar">Cerrar</button>'; const E = { Daño: 'Damage', Antes: 'Before', Durante: 'In progress', Después: 'After' }; $('papel').innerHTML = `${P.agua(negocio(v.cia))}<div class="dos">${cabezaP(negocio(v.cia))}<div class="d" style="white-space:normal"><h2>${T.fotos}</h2>${esc(larga(hoy(), 'English'))}</div></div><p style="margin-bottom:18px">${[c?.nombre, v.direccion, v.titulo, v.aseguradora && T.aseg + ': ' + v.aseguradora, v.claim && T.claim + ': ' + v.claim, v.perdida && T.perd + ': ' + larga(v.perdida, 'English')].filter(Boolean).map(esc).join('<br>')}</p><div class="pf">${fotos.map((f, i) => `<figure><img src="${imgOk(f.datos)}" alt=""><figcaption>${i + 1}. ${esc(E[f.etiqueta] || '')}, uploaded ${esc(larga(iso(new Date(f.fecha)), 'English'))}</figcaption></figure>`).join('')}</div>`; $('dpap').showModal(); },
  modo(b) { modo = b.dataset.m; try { localStorage.setItem('agenda', modo); } catch {} pinta(); }, dia(b) { diaC = b.dataset.id; mesC = diaC.slice(0, 7); pinta(); }, enDia() { if (puede()) abreForm('pendientes', null, { fecha: diaC }); },
  mes(b) { const n = +b.dataset.n; if (!n) { diaC = hoy(); mesC = diaC.slice(0, 7); } else { const [a, m] = mesC.split('-').map(Number); mesC = iso(new Date(a, m - 1 + n, 1)).slice(0, 7); diaC = mesC === hoy().slice(0, 7) ? hoy() : mesC + '-01'; } pinta(); },
  async copia(b) { const i = b.dataset.id, cod = i === 'codigo'; try { await navigator.clipboard.writeText(cod ? insertaForm(ciaForm) : urlForm(ciaForm) + '&o=' + i); toast(cod ? 'Código copiado. Pégalo en tu página.' : 'Enlace copiado.'); } catch { toast('No se pudo copiar. Intenta otra vez.'); } },
  async lead(b) {
    const l = uno('leads', b.dataset.id); if (!l || b.disabled) return; b.disabled = true; const t = txt(l.telefono).replace(/\D/g, '').slice(-10), m = norm(txt(l.correo)), ya = all('clientes').find(c => (t.length === 10 && String(c.telefono || '').replace(/\D/g, '').slice(-10) === t) || (m && norm(c.correo) === m)), c = ya?.id || nid(), k = CIAS.includes(l.cia) ? l.cia : 'retail', v = nid();
    const tr = { cia: k, etapa: ETA[k][0][0], clienteId: c, titulo: txt(l.servicio) || idi('Lead de la web'), direccion: txt(l.direccion), notas: deRed(l).msg, monto: 0, oficios: [], pagos: [], ganadaEl: '', creado: hoy() };
    if (await haz(async () => { if (!ya) await put('clientes', c, { nombre: txt(l.nombre) || idi('Sin nombre'), telefono: txt(l.telefono), correo: txt(l.correo), direccion: txt(l.direccion), estado: 'Prospecto', origen: l.origen === 'Llamada' ? 'Llamada' : deRed(l).red || 'Página web', creado: hoy() }, true); await put('ventas', v, tr, true); await del('leads', b.dataset.id); await seguimientos(tr, v); })) { toast(ya ? 'Trabajo agregado a un cliente que ya tenías.' : 'Cliente y trabajo agregados.'); const d = borradorLead(b.dataset.id); if (d && cli(c)) { msj = { c, v, texto: d }; pintaMsj(); } } b.disabled = false;
  },
  async noLead(b) { const i = b.dataset.id, l = uno('leads', i); if (l && await haz(() => del('leads', i))) toast('Lead descartado.', () => put('leads', i, l, true)); },
});
const dBase = A.demo;
A.demo = () => { dBase(); const e = demo; e.equipo.set('q1', { nombre: 'Daniela Cruz', comision: 8, base: 'Venta' }); e.equipo.set('q2', { nombre: 'Luis Peña', comision: 20, base: 'Ganancia' });
  for (const [i, q] of [['v1', 'q1'], ['v4', 'q2'], ['v5', 'q2'], ['v2', 'q1']]) e.ventas.set(i, { ...e.ventas.get(i), vendedorId: q });
  RECO_R.forEach(([etapa, titulo, tipo, dias], i) => e.reglas.set('g' + i, { etapa, titulo, tipo, dias, activa: 'Sí' }));
  e.estimados.set('e1', { tipo: 'Estimado', num: 1001, cia: 'retail', ventaId: 'v2', clienteId: 'c', fecha: hoy(), vence: mas(30), estado: 'Enviado', idioma: 'English', impuesto: 0, descuento: 0, creado: hoy(), items: [{ d: 'Exterior painting, two coats', c: 1, p: 6900 }, { d: 'Trim and touch-ups', c: 1, p: 900 }] });
  RECO_C.forEach(([etapa, titulo, tituloEs, texto, textoEs, dias], i) => e.reglas.set('h' + i, { etapa, accion: 'Mandar correo', titulo, tituloEs, texto, textoEs, dias, activa: 'Sí' })); e.cola.set('k1', { clienteId: 'c', ventaId: 'v2', etapa: 'r2', asunto: 'Your estimate for Exterior painting', texto: '', enviarEl: mas(2), estado: 'Pendiente' });
  e.leads.set('l1', { nombre: 'Rosa Díaz', telefono: '555 010 7001', servicio: 'Roofing', mensaje: 'Tengo una gotera después de la tormenta.', cia: 'seguro', creado: hoy() }); pinta(); };
const pintaBase = pinta; pinta = () => { pintaBase(); recibe(); sincroniza(); turno(); marcaTema(); if ($('dmsg').open) pintaIA(); pintaResumen(); franjaDis(); };
addEventListener('resize', () => { marcaNav(); franjaDis(); });
document.querySelector(`#idis [data-l=${enIngles ? 'en' : 'es'}]`).classList.add('pri');
marcaDis();
arranca();
