// Oficina: cada agente revisa una parte del negocio, dice qué falta y deja listo el mensaje o el pendiente.
// Encuentran el trabajo con reglas fijas. La inteligencia artificial, en ia.js, es opcional y solo escribe borradores. Ningún agente le escribe a un cliente sin que una persona toque enviar.
const AGENTES = [
  ['recepcion', 'Recepción', 'Atiende leads nuevos y mensajes de clientes', 'tel', 'Sofía'],
  ['ventas', 'Ventas', 'Da seguimiento a estimados y trabajos sin cerrar', 'ventas', 'Diego'],
  ['claims', 'Claims', 'Cuida ajustadores, datos del claim y depreciación', 'escudo', 'Elena'],
  ['obras', 'Obras', 'Revisa fechas de inicio, subs y sus seguros', 'subs', 'Mateo'],
  ['cobranza', 'Cobranza', 'Vigila saldos vencidos y por vencer', 'cobros', 'Carmen'],
  ['admin', 'Administración', 'Encuentra costos, facturas y datos que faltan', 'estimados', 'Laura'],
  ['atencion', 'Atención al cliente', 'Informa durante la obra y pide reseñas', 'corazon', 'Lucía'],
  ['marketing', 'Marketing', 'Busca trabajo nuevo con clientes anteriores, publicaciones y campañas', 'mega', 'Valeria'],
];
const confAg = a => dat().agentes?.[a] || {}, difD = f => /^\d{4}-\d\d-\d\d/.test(f || '') ? Math.round((new Date(hoy()) - new Date(f.slice(0, 10))) / 864e5) : 999;
const haceD = n => n >= 999 ? 'sin registro de contacto' : n <= 0 ? 'último contacto hoy' : `último contacto hace ${pl(n, 'día', 'días')}`;

// Cada cosa por hacer: a agente, tp tipo, ref [colección, id] donde se guarda si se pospone, c cliente, v trabajo, t título, p motivo, m mensaje, b [texto, acción, datos], e días de espera tras escribir
function revisaOficina() {
  const L = [], h = hoy(), pon1 = (a, tp, ref, o) => L.push({ a, tp, ref, k: `${tp}-${ref[1]}`, e: 3, ...o });
  const men = (c, en, es) => { const n = (c?.nombre || '').split(' ')[0]; return c && c.noMolestar !== 'Sí' && (c.telefono || c.correo) ? (c.idioma === 'Español' ? `Hola ${n}, ` + es : `Hi ${n}, ` + en) : ''; };
  const T = ventas(), E = all('estimados'), P = all('pendientes');
  for (const l of all('leads')) if (!cia || !CIAS.includes(l.cia) || l.cia === cia) L.push({ a: 'recepcion', tp: 'lead', k: 'lead-' + l.id, t: txt(l.nombre) || 'Lead sin nombre', p: [l.origen === 'Llamada' ? 'Llamó por teléfono' : 'Lead nuevo del formulario', deRed(l).red, txt(l.servicio), txt(l.telefono)].filter(Boolean).join(', '), b: ['Aceptar lead', 'lead', { id: l.id }], fijo: 1 });
  for (const p of P) if (p.id.startsWith('m-') && !p.hecho && (!cia || p.cia === cia)) L.push({ a: 'recepcion', tp: 'msj', k: p.id, c: p.clienteId, t: p.titulo, p: 'Te escribió desde su portal', b: ['Abrir pendiente', 'editar', { k: 'pendientes', id: p.id }], m: men(cli(p.clienteId), '', ''), fijo: 1 });
  for (const v of T) {
    const c = cli(v.clienteId), r = ['ventas', v.id], base = { c: v.clienteId, v: v.id, t: cn(v.clienteId) }, d = difD(ult.get(v.clienteId) || v.creado), N = ETA[v.cia].findIndex(x => x[0] === v.etapa), mia = marca(v.cia), ti = v.titulo, fin = v.etapa === 'r5' || v.etapa === 's6', obra = v.etapa === 'r4' || v.etapa === 's5', firmado = vend(v) && !fin && !obra;
    const ab = (t = 'Abrir trabajo') => [t, 'editar', { k: 'ventas', id: v.id }], pone = (a, tp, p, o = {}) => pon1(a, tp, r, { ...base, p: `${ti}. ${p}`, b: ab(), ...o });
    if (abierta(v)) {
      const est = E.filter(e => e.ventaId === v.id && e.tipo === 'Estimado' && !e.firma && e.estado === 'Enviado').sort((a, b) => (b.creado || '').localeCompare(a.creado || ''))[0];
      if (N === 0) { if (d >= 1) pone('recepcion', 'llamar', `Lead sin llamar, ${haceD(d)}`, { m: men(c, `this is ${mia}. Thanks for reaching out about ${ti}. What day works best for your inspection?`, `somos ${mia}. Gracias por escribirnos sobre ${ti}. ¿Qué día te queda mejor para la inspección?`) }); }
      else if (est) {
        const ve = est.vence && est.vence < h, b = ['Abrir estimado', 'papel', { id: est.id }];
        if (ve) pone('ventas', 'estvence', `Su estimado ${numDe(est)} venció ${fecha(est.vence)}. Renuévalo`, { b });
        else if (difD(est.fecha) >= 2 && d >= 2) pone('ventas', 'estfirma', `Estimado ${numDe(est)} sin firmar, ${est.vistoEl ? 'ya lo abrió' : est.token ? 'todavía no lo abre' : 'se mandó sin enlace'}`, { b, m: est.token ? men(c, `do you have any questions about your estimate for ${ti}? You can review and sign it here: ${urlEst(est.token)}`, `¿tienes alguna duda sobre tu estimado de ${ti}? Puedes revisarlo y firmarlo aquí: ${urlEst(est.token)}`) : '' });
      } else if (v.etapa === 'r2' && !E.some(e => e.ventaId === v.id && e.tipo === 'Estimado')) pone('ventas', 'sinest', 'Está en Estimado enviado, pero no tiene estimado hecho aquí', { b: ['Hacer estimado', 'estimado', { v: v.id }] });
      else if (d >= 5 && !(esSeg(v) && N >= 2)) pone('ventas', 'frio', `Sin seguimiento, ${haceD(d)}`, { m: men(c, `this is ${mia}. I wanted to follow up on ${ti}. Do you have any questions for us?`, `somos ${mia}. Te escribo para dar seguimiento a ${ti}. ¿Tienes alguna duda?`) });
    }
    if (esSeg(v) && N >= 2) {
      const fal = [!v.aseguradora && 'aseguradora', !v.claim && 'número de claim'].filter(Boolean); if (fal.length && !fin) pone('claims', 'datos', `Falta ${fal.join(' y ')}`);
      if (v.etapa === 's3') { if (!v.visita) pone('claims', 'fecha', 'Falta la fecha de la visita del ajustador'); else if (v.visita < h) pone('claims', 'result', `El ajustador fue ${fecha(v.visita)}. Anota el resultado y cambia la etapa`); else if (v.visita <= mas(1)) pone('claims', 'aviso', `Visita del ajustador: ${fecha(v.visita)}`, { m: men(c, `a reminder that the insurance adjuster visit is ${v.visita === h ? 'today' : 'tomorrow'}. Please make sure someone is home.`, `te recuerdo que la visita del ajustador es ${v.visita === h ? 'hoy' : 'mañana'}. Asegúrate de que haya alguien en casa.`) }); }
      if (v.etapa === 's2' && d >= 7) pone('claims', 'lento', `Claim sin movimiento, ${haceD(d)}. Pregunta a la aseguradora cómo va`);
      if (fin && depPend(v)) pone('claims', 'dep', `Depreciación por liberar: ${$$(v.depreciacion)}. Manda los documentos finales`);
    }
    if (firmado) {
      if (!v.inicio) pone('obras', 'inicio', 'Ya está vendido y no tiene fecha de inicio');
      else if (v.inicio < h) pone('obras', 'tarde', `Debió empezar ${fecha(v.inicio)}. Cambia la fecha o pásalo a En obra`);
      else if (v.inicio <= mas(2)) pone('obras', 'empieza', `Empieza ${fecha(v.inicio)}`, { m: men(c, `we are scheduled to start ${ti} on ${larga(v.inicio, 'English')}. Please let us know if you have any questions.`, `tenemos programado empezar ${ti} el ${larga(v.inicio, 'Español')}. Avísanos si tienes alguna duda.`) });
    }
    if (firmado || obra) {
      const sin = (v.oficios || []).filter(o => !o.sub).map(o => o.t); if (sin.length) pone('obras', 'sinsub', `Sin subcontratista asignado: ${sin.join(', ')}`);
      for (const id of new Set((v.oficios || []).map(o => o.sub).filter(Boolean))) { const u = uno('subs', id); if (!u) continue; const f = [(!u.coi || u.coi < h) && 'seguro vigente', u.w9 !== 'Sí' && 'W-9'].filter(Boolean); if (f.length) pone('obras', 'sub' + id, `A ${u.nombre} le falta ${f.join(' y ')}`, { b: ['Abrir sub', 'editar', { k: 'subs', id }] }); }
    }
    if (vend(v)) {
      const s = saldo(v), pg = [dat().pagoTexto, dat().pagoLink].filter(Boolean).join('\n'), cob = ['Registrar pago', 'pago', { id: v.id }];
      if (s > 0 && v.vence && v.vence < h) { if (d >= 2) pone('cobranza', 'vencido', `Debe ${$$(s)}, venció ${fecha(v.vence)}`, { b: cob, m: men(c, `a friendly reminder that the balance for ${ti} is ${$$(s)}.${pg ? '\n' + pg : ''}`, `te recuerdo que el saldo de ${ti} es ${$$(s)}.${pg ? '\n' + pg : ''}`) }); }
      else if (s > 0 && v.vence && v.vence <= mas(3)) pone('cobranza', 'pronto', `Debe ${$$(s)}, vence ${fecha(v.vence)}`, { b: cob });
      else if (s > 0 && !v.vence) pone('cobranza', 'sinfecha', `Debe ${$$(s)} y no tiene fecha límite de pago`);
      const rec = difD(v.ganadaEl) <= 180;
      if (!total(v)) pone('admin', 'precio', 'Está vendido y no tiene precio');
      else if (rec && !costo(v)) pone('admin', 'costos', 'No tiene costos, así que la ganancia sale mal');
      if (rec && s > 0 && !esSeg(v) && !E.some(e => e.ventaId === v.id && e.tipo === 'Factura')) pone('admin', 'factura', 'Está vendido y no tiene factura', { b: ['Hacer factura', 'estimado', { v: v.id, t: 'Factura' }] });
      if (obra && !v.portal) pone('atencion', 'portal', 'Está en obra y el cliente no tiene portal', { b: ab('Crear portal') });
      if (obra && d >= 7) pone('atencion', 'avance', `En obra, ${haceD(d)}`, { m: men(c, `a quick update on ${ti}: `, `te cuento cómo va ${ti}: `) });
      if (fin && rec && d >= 2) pone('atencion', 'resena', 'Trabajo terminado. Pide una reseña', { e: 3650, m: men(c, `thank you for trusting ${mia}. Would you leave us a review? It helps us a lot.${dat().resena ? ' ' + dat().resena : ''}`, `gracias por confiar en ${mia}. ¿Nos dejas una reseña? Nos ayuda mucho.${dat().resena ? ' ' + dat().resena : ''}`) });
    }
    if (c && v.etapa !== 'perdida' && !fin && !c.telefono && !c.correo && !L.some(x => x.tp === 'contacto' && x.c === c.id)) pon1('admin', 'contacto', ['clientes', c.id], { c: c.id, t: c.nombre, p: 'No tiene teléfono ni correo', b: ['Editar cliente', 'editar', { k: 'clientes', id: c.id }] });
  }
  revisaMarketing(pon1, men);
  // Lo que ya está en la agenda no se vuelve a pedir
  return L.filter(x => { const f = x.ref && uno(...x.ref)?.agP?.[x.tp]; return !(f && f > h); }).map(x => { const Q = P.filter(p => p.agente === x.k); return { ...x, enA: Q.some(p => !p.hecho), hecho: Q.some(p => p.hecho && difD(p.hechoEl) < (x.a === 'marketing' ? 60 : 3)) }; }).filter(x => !x.hecho);
}

let agSel = 'recepcion', ofi = [];
const cuenta = a => ofi.filter(x => x.a === a && !x.enA).length, nomAg = a => confAg(a).nombre || AGENTES.find(x => x[0] === a)[4];
V.oficina = () => {
  ofi = revisaOficina(); const n = ofi.filter(x => !x.enA).length, [a, rol, que] = AGENTES.find(x => x[0] === agSel), C = confAg(a), I = ofi.filter(x => x.a === a);
  $('of-n').textContent = n ? `${pl(n, 'cosa', 'cosas')} por revisar entre tus agentes` : 'Todo al corriente';
  pon('ofi-g', AGENTES.map(([k, r, q, ic]) => { const m = cuenta(k), nm = nomAg(k); return `<button class="ag" data-a="agente" data-id="${k}" aria-pressed="${k === a}"><svg class="ic" aria-hidden="true"><use href="#i-${ic}"/></svg><span class="cu ${m ? 'on' : ''}">${m}</span><b>${esc(nm)}</b><small><span class="rol">${r}</span><span class="q">. ${q}</span></small></button>`; }).join(''));
  pon('ofi-d', `<div class="bar"><h2>${esc(nomAg(a))}</h2><small>${rol}. ${que}</small>${a === 'recepcion' ? '<button data-a="llamada">Registrar llamada</button>' : ''}</div>${I.map((x, i) => `<div class="row v"><div class="g"><b>${esc(x.t)}</b><br><small>${esc(x.p)}</small>${notaIA(x)}</div><div class="acts">${x.enA ? '<span class="tag">En tu agenda</span>' : ''}${x.m ? `<button class="pri" data-a="agmsj" data-id="${esc(x.k)}">${x.tp === 'msj' ? 'Contestar' : 'Preparar mensaje'}</button>` : ''}<button ${x.m ? '' : 'class="pri"'} data-a="${x.b[1]}"${Object.entries(x.b[2]).map(([p, q]) => ` data-${p}="${esc(q)}"`).join('')}>${x.b[0]}</button>${x.fijo || x.enA ? '' : `<button data-a="agagenda" data-id="${esc(x.k)}">A la agenda</button><button data-a="agpospone" data-id="${esc(x.k)}">Posponer</button>`}</div></div>`).join('') || vacio('No hay nada pendiente en esta área.')}${a === 'marketing' ? origenes() : ''}`);
  if (!$('ofi-c').contains(document.activeElement)) pon('ofi-c', `<h2>Cómo trabaja</h2><div class="gr2"><label class="l">Nombre<input id="ag-nombre" maxlength="30" value="${esc(nomAg(a))}"></label><label class="l">Cuando encuentra algo<select id="ag-modo"><option value="">Solo me avisa aquí</option><option value="auto" ${C.modo === 'auto' ? 'selected' : ''}>Lo anota solo en la agenda</option></select></label><label class="l">Le toca a<select id="ag-resp">${quien().map(([v, t]) => `<option value="${esc(v)}" ${v === (C.resp || '') ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label></div>`);
};
$('ofi-c').addEventListener('change', async e => { const c = e.target.id.slice(3), a = agSel; if (!['nombre', 'modo', 'resp'].includes(c)) return; const v = e.target.value.trim(); e.target.blur(); if (demo) { toast('En el ejemplo no se guardan cambios.'); return; } if (await haz(() => put('ajustes', 'negocio', { ...dat(), agentes: { ...dat().agentes, [a]: { ...confAg(a), [c]: v } } }, true))) toast(c === 'modo' && v ? 'Listo. Anotará su trabajo en la agenda cada vez que abras la app.' : 'Guardado.'); });

const pendDe = x => ({ titulo: `${nomAg(x.a)}: ${idi(x.t)}. ${idi(x.p, true)}`.slice(0, 200), tipo: { cobranza: 'Cobro', obras: 'Obra', claims: 'Ajustador' }[x.a] || (x.m ? 'Llamada' : 'Otro'), cia: x.v ? getV(x.v).cia : '', clienteId: x.c || '', fecha: hoy(), hora: '', asignado: confAg(x.a).resp || '', agente: x.k, hecho: false, creado: hoy() });
const pospone = (x, n) => put(...x.ref, { agP: { ...uno(...x.ref)?.agP, [x.tp]: mas(n) } });
Object.assign(A, {
  agente(b) { agSel = b.dataset.id; document.activeElement?.blur(); pinta(); if (innerWidth < 900) $('ofi-d').scrollIntoView({ behavior: 'smooth' }); },
  veagente(b) { agSel = b.dataset.id; location.hash = 'oficina'; },
  agmsj(b) { const x = ofi.find(y => y.k === b.dataset.id); if (!x) return; msj = { c: x.c, v: x.v || '', texto: x.m, ag: x }; pintaMsj(); },
  async agagenda(b) { const x = ofi.find(y => y.k === b.dataset.id); if (!x) return; b.disabled = true; const i = `ag-${x.k}-${hoy()}`; if (await haz(() => put('pendientes', i, pendDe(x), true))) toast('Anotado en la agenda para hoy.', () => del('pendientes', i)); b.disabled = false; },
  async agpospone(b) { const x = ofi.find(y => y.k === b.dataset.id); if (!x) return; b.disabled = true; if (await haz(() => pospone(x, 3))) toast('Te lo recuerda en 3 días.', () => pospone(x, 0)); b.disabled = false; },
});
// Después de escribirle al cliente, el agente espera antes de volver a pedirlo
$('dm-b').addEventListener('click', e => { const x = msj?.ag; if (x?.ref && e.target.closest('[data-canal]') && $('dm-x').value.trim()) haz(() => pospone(x, x.e)); });

// Los agentes en automático anotan su trabajo en la agenda al abrir la app. Máximo 10 por agente al día.
let relojAg = 0, turnando = false;
function turno() { if (demo || !vivo || !AGENTES.some(([a]) => confAg(a).modo === 'auto')) return; clearTimeout(relojAg); relojAg = setTimeout(turnoYa, 2000); }
async function turnoYa() {
  if (demo || !vivo || listos.size < COLS.length || turnando || cia) return; turnando = true;
  try {
    const P = all('pendientes'), L = revisaOficina();
    for (const [a] of AGENTES) {
      if (confAg(a).modo !== 'auto') continue; let n = 10 - P.filter(p => p.agente && p.agA === a && p.creado === hoy()).length;
      // Si ese cliente ya tiene algo anotado por una persona para estos días, no se duplica
      for (const x of L) { if (n <= 0) break; if (x.a !== a || x.enA || x.fijo || (x.m && P.some(p => !p.hecho && !p.agente && p.clienteId === x.c && p.fecha <= mas(2)))) continue; await put('pendientes', `ag-${x.k}-${hoy()}`, { ...pendDe(x), agA: a }, true); n--; }
    }
  } catch {} // sin conexión o sin permiso: se intenta otra vez con el siguiente cambio
  turnando = false;
}
