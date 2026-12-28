// Agente de marketing: clientes que conviene volver a buscar, publicaciones, campañas de temporada y de dónde llega la gente.
// Igual que los demás, usa reglas fijas y deja el texto listo. No publica ni envía nada solo.
const TEMPORADA = [ // meses, tema, inglés, español
  [[11, 0, 1], 'proyectos de interior para el invierno', 'winter is a great time for indoor projects like kitchens, bathrooms, flooring and painting. Would you like an estimate? Just reply to this message.', 'el invierno es buen momento para proyectos de interior como cocina, baño, pisos y pintura. ¿Quieres un estimado? Solo responde a este mensaje.'],
  [[2, 3, 4], 'revisión del techo en primavera', 'spring storms can be hard on your roof, siding and gutters. Would you like us to take a look? Just reply to this message.', 'las tormentas de primavera pueden dañar el techo, el siding y los gutters. ¿Quieres que los revisemos? Solo responde a este mensaje.'],
  [[5, 6, 7], 'trabajos de exterior en verano', 'summer is a great time for exterior painting, decks, fences and siding. Would you like an estimate? Just reply to this message.', 'el verano es buen momento para pintura exterior, decks, cercas y siding. ¿Quieres un estimado? Solo responde a este mensaje.'],
  [[8, 9, 10], 'preparar la casa antes del invierno', 'fall is a good time to check your roof, gutters and windows before winter. Would you like us to take a look? Just reply to this message.', 'el otoño es buen momento para revisar techo, gutters y ventanas antes del invierno. ¿Quieres que pasemos a verlos? Solo responde a este mensaje.'],
];
const TOPE_MK = 5; // por tipo, para no llenar la lista
const esEsp = c => c.idioma === 'Español', paraGrupo = c => c.noMolestar !== 'Sí' && c.estado !== 'Inactivo' && !!(tel(c.telefono) || c.correo);

function revisaMarketing(pon1, men) {
  const T = ventas(), TT = ventasT(), activos = new Set(TT.filter(v => v.etapa !== 'perdida' && v.etapa !== 'r5' && v.etapa !== 's6').map(v => v.clienteId)), usados = new Set(), n = {};
  const cabe = (tp, c) => { if (c && usados.has(c)) return false; n[tp] = (n[tp] || 0) + 1; if (n[tp] > TOPE_MK) return false; if (c) usados.add(c); return true; };
  const libre = (ref, tp) => !((uno(...ref)?.agP?.[tp] || '') > hoy()), sin = (c, x) => difD(ult.get(c) || x);
  const fin = T.filter(v => v.etapa === 'r5' || v.etapa === 's6').sort((a, b) => (b.ganadaEl || '').localeCompare(a.ganadaEl || ''));
  const uno1 = (v, tp, p, en, es, e) => { const c = cli(v.clienteId), m = c && c.estado !== 'Inactivo' ? men(c, en, es) : ''; if (m && !activos.has(v.clienteId) && libre(['ventas', v.id], tp) && cabe(tp, v.clienteId)) pon1('marketing', tp, ['ventas', v.id], { c: v.clienteId, v: v.id, t: cn(v.clienteId), p: `${v.titulo}. ${p}`, m, e, b: ['Abrir trabajo', 'editar', { k: 'ventas', id: v.id }] }); };
  for (const v of fin) {
    const d = difD(v.ganadaEl), s = sin(v.clienteId, v.creado), yo = marca(v.cia); if (d >= 999) continue;
    if (d > 180 && s >= 60) uno1(v, 'reactiva', 'Cliente anterior. Pregúntale si necesita algo más', `this is ${yo}. We hope you are still happy with ${v.titulo}. Is there anything else we can help you with at home?`, `somos ${yo}. Esperamos que sigas contento con ${v.titulo}. ¿Hay algo más en tu casa en que te podamos ayudar?`, 180);
    else if (d >= 30 && d <= 180 && s >= 14 && !saldo(v)) uno1(v, 'referido', 'Quedó terminado y pagado. Pídele que te recomiende', `thank you again for trusting ${yo}. If you know someone who needs work on their home, we would be grateful if you shared our number.`, `gracias de nuevo por confiar en ${yo}. Si conoces a alguien que necesite trabajo en su casa, te agradeceríamos que le pases nuestro número.`, 365);
  }
  for (const v of T.filter(v => v.etapa === 'perdida' && v.motivo !== 'Claim negado' && v.motivo !== 'Ya no lo hará').sort((a, b) => total(b) - total(a))) {
    const d = difD(v.perdidaEl); if (d >= 60 && d <= 365 && sin(v.clienteId, v.creado) >= 30) uno1(v, 'recupera', 'Se perdió hace tiempo. Pregúntale si todavía lo necesita', `this is ${marca(v.cia)}. Are you still thinking about ${v.titulo}? We would be happy to help.`, `somos ${marca(v.cia)}. ¿Todavía estás pensando en ${v.titulo}? Con gusto te ayudamos.`, 180);
  }
  if (!cia) { const con = new Set(TT.map(v => v.clienteId)); for (const c of all('clientes')) {
    if (c.estado !== 'Prospecto' || con.has(c.id) || sin(c.id, c.creado) < 14 || !libre(['clientes', c.id], 'prospecto')) continue;
    const m = men(c, `this is ${marca('')}. Do you have a project in mind? We would be happy to take a look.`, `somos ${marca('')}. ¿Tienes algún proyecto en mente? Con gusto pasamos a verlo.`); if (m && cabe('prospecto', c.id)) pon1('marketing', 'prospecto', ['clientes', c.id], { c: c.id, t: c.nombre, p: 'Prospecto sin ningún trabajo abierto', m, e: 90, b: ['Editar cliente', 'editar', { k: 'clientes', id: c.id }] });
  } }
  for (const v of fin) if (difD(v.ganadaEl) <= 120 && libre(['ventas', v.id], 'publica') && cabe('publica')) pon1('marketing', 'publica', ['ventas', v.id], { v: v.id, t: v.titulo, p: 'Trabajo terminado. Publícalo con fotos en Facebook, Instagram o Google', b: ['Preparar publicación', 'publica', { id: v.id }] });
  if (!S().ajustes.has('negocio')) return;
  const A = ['ajustes', 'negocio'], tem = TEMPORADA.find(x => x[0].includes(new Date().getMonth())), G = all('clientes').filter(c => c.estado === 'Cliente' && paraGrupo(c));
  for (const [tp, idm, L] of [['campEn', 'English', G.filter(c => !esEsp(c))], ['campEs', 'Español', G.filter(esEsp)]]) if (L.length >= 3) pon1('marketing', tp, A, { t: idm === 'English' ? 'Campaña en inglés' : 'Campaña en español', p: `Idea de temporada: ${tem[1]}. ${pl(L.length, 'cliente la recibiría', 'clientes la recibirían')}`, b: ['Preparar campaña', 'campana', { id: idm }] });
  if (fin.length && !dat().resena) pon1('marketing', 'enlace', A, { t: 'Reseñas de Google', p: 'Falta tu enlace para pedir reseñas', b: ['Abrir ajustes', 'ir', { v: 'ajustes' }] });
}

// De dónde llegaron los clientes de los últimos 90 días y cuánto han comprado
function origenes() {
  const T = ventas(), con = new Set(T.map(v => v.clienteId)), L = all('clientes').filter(c => (c.creado || '') >= mas(-90) && (!cia || con.has(c.id))), G = grupos(L, c => c.origen || 'Sin especificar', () => 1), org = new Map(L.map(c => [c.id, c.origen || 'Sin especificar'])), mx = G[0]?.[1] || 0;
  return `<h3 style="margin:26px 0 10px">De dónde llegaron tus clientes en 90 días</h3>${G.map(([o, n]) => barra(o, n, mx, `${pl(n, 'cliente', 'clientes')}, ${$$(sum(T.filter(v => vend(v) && org.get(v.clienteId) === o), total))} vendido`)).join('') || vacio('No hay clientes nuevos en estos días.')}`;
}

// ---------- publicación para redes: sin nombre, dirección ni precio del cliente
let pubId = null;
const textoPub = (v, es) => {
  const yo = marca(v.cia), t = dat().telefono, of = [...new Set((v.oficios || []).map(o => o.t).filter(x => x && x !== 'Otro'))].join(', ');
  return es ? `¡Otro proyecto terminado! 🏠\n\n${v.titulo}${of ? `\nTrabajos: ${of}` : ''}\n\n¿Tienes un proyecto en mente? Escríbenos${t ? ` o llama al ${t}` : ''} para pedir tu estimado.\n\n${yo}` : `Another project completed! 🏠\n\n${v.titulo}${of ? `\nWork: ${of}` : ''}\n\nHave a project in mind? Message us${t ? ` or call ${t}` : ''} to request an estimate.\n\n${yo}`;
};
let campana = null; // campaña abierta, para no volver a sugerirla después de enviarla
$('pb-i').addEventListener('change', () => { const v = getV(pubId); if (v) $('pb-x').value = textoPub(v, $('pb-i').value === 'Español'); });
$('fcam').addEventListener('submit', () => { if (campana && grupo().length) { const x = campana; campana = null; haz(() => pospone(x, 60)); } });
Object.assign(A, {
  publica(b) { const v = getV(b.dataset.id); if (!v) return; pubId = b.dataset.id; $('pb-i').value = 'English'; $('pb-x').value = textoPub(v, false); $('pb-c').hidden = !navigator.share; $('pb-r').innerHTML = REDES.filter(([k]) => okRed(dat().redes?.[k])).map(([k, n]) => `<a class="btn" target="_blank" rel="noopener" href="${esc(dat().redes[k])}">Abrir ${n}</a>`).join(''); $('dpub').showModal(); },
  async pubcopia() { try { await navigator.clipboard.writeText($('pb-x').value); toast('Texto copiado. Pégalo en tu publicación.'); } catch { $('pb-x').select(); toast('No se pudo copiar. Selecciona el texto y cópialo.'); } },
  async pubmanda() { try { await navigator.share({ text: $('pb-x').value }); } catch {} }, // cerrar el menú de compartir no es un error
  pubfotos() { const i = pubId; $('dpub').close(); abreForm('ventas', i); },
  async publista(b) { const x = { ref: ['ventas', pubId], tp: 'publica' }; b.disabled = true; if (await haz(() => pospone(x, 3650))) { $('dpub').close(); toast('Listo. Ya no te lo vuelve a pedir.', () => pospone(x, 0)); } b.disabled = false; },
  campana(b) {
    const es = b.dataset.id === 'Español', tem = TEMPORADA.find(x => x[0].includes(new Date().getMonth())); location.hash = 'mensajes';
    $('cg').value = 'Cliente'; $('ce').value = ''; $('ci').value = b.dataset.id; $('ct').value = es ? `Hola {nombre}, somos {negocio}: ${tem[3]}` : `Hi {nombre}, this is {negocio}: ${tem[2]}`; campana = { ref: ['ajustes', 'negocio'], tp: es ? 'campEs' : 'campEn' };
    setTimeout(() => { V.mensajes(); $('fcam').scrollIntoView({ block: 'center' }); }, 60);
  },
});
