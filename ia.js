// Inteligencia artificial (opcional). La app deja una petición en «ia», automatico.gs la contesta con la clave del dueño
// y el borrador vuelve aquí. Ningún texto se envía solo: siempre lo revisa y lo manda una persona.
const iaOn = () => !demo && dat().ia === 'Sí' && uno('estado', 'ia')?.lista === true;
const ESPERA_IA = 5 * 6e4, viejaIA = (d, ms) => Date.now() - new Date(d?.pedido || 0) > ms;
const enIA = d => !!d && ['Pide', 'Escribiendo'].includes(d.estado) && !viejaIA(d, ESPERA_IA);
const pideIA = (id, tipo, datos, mas1 = {}) => put('ia', id, { tipo, datos: JSON.stringify(datos), estado: 'Pide', pedido: new Date().toISOString(), texto: '', error: '', ...mas1 }, true);

// Lo mínimo para escribir bien: sin apellido, teléfono, correo, dirección, costos ni ganancia.
function datosIA(c, v, interno) {
  const C = cli(c) || {}, T = v && getV(v), N = all('notas').filter(n => n.clienteId === c && (interno || /^(WhatsApp|SMS|Correo|Mensaje desde el portal|Recordatorio)/.test(n.texto || ''))).sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).slice(0, 12).reverse();
  return {
    hoy: hoy(), compania: marca(T?.cia), cliente: (C.nombre || '').split(' ')[0], idioma: C.idioma || 'el de sus mensajes; si no hay, inglés',
    ...(T && { trabajo: { titulo: T.titulo, tipo: esSeg(T) ? 'insurance claim' : 'retail', etapa: etN(T.etapa), total: total(T), saldo: vend(T) ? saldo(T) : undefined, inicio: T.inicio || undefined, limiteDePago: T.vence || undefined, ...(esSeg(T) && { aseguradora: T.aseguradora || undefined, visitaDelAjustador: T.visita || undefined }), ...(interno && { oficios: (T.oficios || []).map(o => ({ oficio: o.t, conSub: !!o.sub })), notas: (T.notas || '').slice(0, 1500), pendientes: all('pendientes').filter(p => p.clienteId === c && !p.hecho).slice(0, 10).map(p => `${p.fecha}: ${p.titulo}`) }) } }),
    [interno ? 'historial' : 'conversacion']: N.map(n => ({ fecha: (n.fecha || '').slice(0, 10), texto: (n.texto || '').slice(0, 800) })),
  };
}

// ---------- mensaje al cliente
const idMsjIA = () => 'b-' + (msj.ag?.k || msj.v || msj.c);
function abreIA() {
  $('dm-in').value = ''; msj.espera = '';
  const d = iaOn() && !msj.grupo && !msj.texto.includes('http') ? uno('ia', idMsjIA()) : null; msj.deIA = false;
  if (d?.estado === 'Listo' && !viejaIA(d, 2 * 864e5)) { $('dm-x').value = d.texto; msj.deIA = true; } else if (enIA(d)) msj.espera = d.pedido;
  pintaIA();
}
function pintaIA() {
  if (!msj) return; const si = iaOn() && !msj.grupo; $('dm-ia').hidden = !si; if (!si) return;
  const d = uno('ia', idMsjIA()), va = enIA(d); let s = msj.deIA ? 'Borrador de la IA. Revísalo antes de enviarlo.' : '';
  if (msj.espera && d?.pedido === msj.espera) {
    if (d.estado === 'Listo') { const x = $('dm-x').value; $('dm-x').value = d.texto; msj.espera = ''; msj.deIA = true; botMsj(); s = 'Borrador de la IA. Revísalo antes de enviarlo.'; if (x.trim()) toast('Borrador listo.', () => { $('dm-x').value = x; botMsj(); }); }
    else if (d.estado === 'Error') s = d.error || 'No se pudo escribir.';
    else if (va) { s = 'Escribiendo. Tarda uno o dos minutos; puedes cerrar y volver.'; clearTimeout(pintaIA.t); pintaIA.t = setTimeout(() => $('dmsg').open && pintaIA(), ESPERA_IA); }
    else s = 'No hubo respuesta. Revisa que los envíos automáticos sigan conectados.';
  }
  $('dm-ib').disabled = va; $('dm-is').textContent = s;
}
$('dm-b').addEventListener('click', e => { const i = msj && idMsjIA(); if (e.target.closest('[data-canal]') && !msj.grupo && uno('ia', i)?.estado === 'Listo') haz(() => put('ia', i, { estado: 'Usado' })); });

// ---------- leads
const borradorLead = id => { const d = iaOn() && uno('ia', 'lead-' + id); return d && d.estado === 'Listo' ? txt(d.texto, 4000) : ''; };
const notaIA = x => { const d = iaOn() && uno('ia', x.tp === 'lead' ? x.k : 'b-' + x.k); return !d || viejaIA(d, 2 * 864e5) ? '' : d.estado === 'Listo' ? `<br><small><b>Respuesta lista:</b> <span translate="no">${esc(d.texto.length > 160 ? d.texto.slice(0, 160) + '…' : d.texto)}</span></small>` : enIA(d) ? '<br><small>La IA está escribiendo la respuesta.</small>' : ''; };

// ---------- resumen de un trabajo
function pintaResumen() {
  const e = $('ia-r'), d = e && form?.id && uno('ia', 's-' + form.id); if (!e) return;
  pon('ia-r', !iaOn() || !d ? '' : `<div class="pan" style="margin-bottom:18px"><h3>Resumen</h3>${enIA(d) ? '<p class="mut">Leyendo el trabajo. Tarda uno o dos minutos.</p>' : d.estado === 'Listo' ? `<p translate="no" style="white-space:pre-line">${esc(d.texto)}</p><small>Hecho con IA, ${esc(fecha(iso(new Date(d.listo))))}. Puede equivocarse.</small>` : `<p class="mut">${esc(d.error || 'No hubo respuesta. Intenta otra vez.')}</p>`}</div>`);
}

// ---------- ajustes de la inteligencia artificial
V.ia = () => {
  const D = dat(), E = uno('estado', 'ia') || {}, on = D.ia === 'Sí', L = E.lista === true, mes = E.mes === hoy().slice(0, 7);
  if (!$('lia').contains(document.activeElement) || !$('lia').innerHTML) pon('lia', `<div class="hola"><h2>${!L ? 'Falta conectar la inteligencia artificial' : on ? 'Tus agentes ya usan inteligencia artificial' : 'Está conectada, pero apagada'}</h2><p>${!L ? 'Es opcional y de paga. Pagas tu propio saldo directo con Claude, y mientras no la conectes no cuesta nada.' : mes ? `Este mes: ${pl(E.usos || 0, 'texto', 'textos')}, cerca de $${(E.costo || 0).toFixed(2)}.` : 'Este mes todavía no se ha usado.'}</p>${E.error ? `<p><b>${esc(E.error)}</b></p>` : ''}</div>
<h2 style="margin-top:30px">Qué hace</h2>${[['ia', 'Usar inteligencia artificial', 0], ['iaLeads', 'Preparar la primera respuesta a cada lead del formulario', 1], ['iaPortal', 'Preparar la respuesta cuando un cliente escribe en su portal', 1]].map(([k, n, d]) => `<label class="row" style="cursor:pointer"><span class="chk"><input type="checkbox" data-ia="${k}" ${(D[k] ?? (d ? 'Sí' : 'No')) === 'Sí' ? 'checked' : ''}></span><span class="g">${n}</span></label>`).join('')}
<p class="mut" style="margin-top:12px">También aparece «Escribir con IA» en cada mensaje y «Resumir con IA» en cada trabajo. Solo escribe borradores. Tú los revisas y los envías.</p>
<div class="gr2"><label class="l">Nivel<select data-ia="iaModelo"><option value="claude-opus-5-6">La mejor (Opus)</option><option value="claude-haiku-5-5" ${D.iaModelo === 'claude-haiku-5-5' ? 'selected' : ''}>La económica (Haiku)</option></select></label><label class="l">Máximo de textos por día<input type="number" min="1" max="500" data-ia="iaDia" value="${esc(D.iaDia || 30)}"></label><label class="l">Máximo de dólares al mes<input type="number" min="1" max="500" data-ia="iaMes" value="${esc(D.iaMes || 10)}"></label></div>
<h2 style="margin-top:30px">Qué se comparte</h2><p>Se manda a Claude, de Anthropic, el primer nombre del cliente, sus mensajes y los datos del trabajo. No se mandan los campos de teléfono, correo, dirección, costos ni ganancia, aunque sí lo que esté escrito dentro de un mensaje. El resumen también manda tus notas del trabajo. Con el nivel Opus, Anthropic guarda lo enviado durante 30 días.</p>
<h2 style="margin-top:30px">Cómo se conecta</h2><ol style="padding-left:22px;display:grid;gap:10px"><li>Primero conecta los <a href="#robot" style="color:inherit">Envíos automáticos</a>. Si ya los tenías, vuelve a pegar el código, porque cambió.</li><li>Entra a la <a href="https://platform.claude.com/" target="_blank" rel="noopener" style="color:inherit">consola de Claude</a>, crea tu cuenta y compra saldo en Billing. El mínimo es de $5. Deja apagada la recarga automática (auto-reload) para que nunca te cobre de más.</li><li>En API keys, crea una clave y cópiala. Es como una contraseña: no la mandes por mensaje ni la pegues en esta app.</li><li>En Google Apps Script abre Configuración del proyecto (el engrane), baja a Propiedades de la secuencia de comandos y agrega una con el nombre <b>CLAUDE_KEY</b> y tu clave como valor.</li><li>Vuelve al editor, elige la función «instalar» y toca Ejecutar. Te llega un correo que dice si quedó conectada.</li><li>Regresa aquí y activa «Usar inteligencia artificial».</li></ol>`);
};
$('lia').addEventListener('change', async e => {
  const t = e.target, k = t.dataset.ia; if (!k) return; const chk = t.type === 'checkbox', v = chk ? (t.checked ? 'Sí' : 'No') : t.type === 'number' ? Math.min(500, Math.max(1, Math.round(+t.value) || 1)) : t.value;
  t.blur(); if (demo) { toast('En el ejemplo no se guardan cambios.'); return; }
  if (await haz(() => put('ajustes', 'negocio', { ...dat(), [k]: v }, true))) toast('Guardado.'); else if (chk) t.checked = !t.checked;
});
Object.assign(A, {
  async escribeIA() {
    if (!msj || !iaOn() || !puede()) return; const i = idMsjIA(), M = msj; if (enIA(uno('ia', i))) return; $('dm-ib').disabled = true;
    const d = { ...datosIA(msj.c, msj.v), motivo: msj.ag?.p, indicacion: $('dm-in').value.trim() || undefined, borrador: $('dm-x').value.trim() || undefined };
    M.deIA = false; if (await haz(() => pideIA(i, 'mensaje', d)) && msj === M) M.espera = uno('ia', i)?.pedido || ''; pintaIA();
  },
  async resumeIA(b) { const v = getV(b.dataset.id); if (!v || !puede() || enIA(uno('ia', 's-' + b.dataset.id))) return; b.disabled = true; await haz(() => pideIA('s-' + b.dataset.id, 'resumen', datosIA(v.clienteId, b.dataset.id, true))); b.disabled = false; pintaResumen(); },
});
