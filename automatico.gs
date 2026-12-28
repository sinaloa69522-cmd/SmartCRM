// SmartCRM: envíos automáticos. Se pega en Google Apps Script y se ejecuta «instalar» una sola vez.
// Corre en la cuenta de Google del dueño: lee Firestore con su permiso y manda correos desde su Gmail.
const PROYECTO = 'smartcrm-1e44b';
const APP = 'https://sinaloa69522-cmd.github.io/SmartCRM/';
const RAIZ = 'https://firestore.googleapis.com/v1/projects/' + PROYECTO + '/databases/(default)/documents';

function instalar() {
  leeDoc('ajustes/negocio'); // si falta un permiso, se detiene aquí y lo dice
  ScriptApp.getProjectTriggers().forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('revisar').timeBased().everyMinutes(10).create();
  ScriptApp.newTrigger('cadaManana').timeBased().everyDays(1).atHour(7).create();
  ScriptApp.newTrigger('respaldo').timeBased().onWeekDay(ScriptApp.WeekDay.SUNDAY).atHour(5).create();
  revisar();
  MailApp.sendEmail({ to: yo(), subject: 'SmartCRM: envíos conectados', body: 'Listo. Los envíos automáticos ya están conectados.\n\nElige qué quieres que haga en Más > Envíos automáticos:\n' + APP });
}

// ---------- Firestore
function pide(metodo, url, cuerpo) {
  const r = UrlFetchApp.fetch(url, {
    method: metodo, contentType: 'application/json', muteHttpExceptions: true,
    headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken(), 'x-goog-user-project': PROYECTO },
    ...(cuerpo && { payload: JSON.stringify(cuerpo) }),
  });
  const c = r.getResponseCode();
  if (c === 404) return null;
  if (c >= 300) throw new Error('Firebase respondió ' + c + '. Revisa que esta cuenta de Google sea la dueña del proyecto. ' + r.getContentText().slice(0, 300));
  return JSON.parse(r.getContentText() || '{}');
}
const aJs = v => !v ? null : 'stringValue' in v ? v.stringValue : 'integerValue' in v ? +v.integerValue : 'doubleValue' in v ? +v.doubleValue : 'booleanValue' in v ? v.booleanValue : 'mapValue' in v ? campos(v.mapValue.fields) : 'arrayValue' in v ? (v.arrayValue.values || []).map(aJs) : null;
const campos = f => Object.fromEntries(Object.entries(f || {}).map(([k, v]) => [k, aJs(v)]));
const deJs = v => typeof v === 'number' ? { doubleValue: v } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) };
const doc = d => ({ ...campos(d.fields), id: d.name.split('/').pop() });
const ruta = p => RAIZ + '/' + p.split('/').map(encodeURIComponent).join('/');
function leeDoc(p) { const d = pide('get', ruta(p)); return d && doc(d); }
function lista(col) { let t = '', L = []; do { const r = pide('get', RAIZ + '/' + col + '?pageSize=300' + (t ? '&pageToken=' + encodeURIComponent(t) : '')) || {}; L = L.concat((r.documents || []).map(doc)); t = r.nextPageToken; } while (t); return L; }
function busca(col, campo, valor) { return pide('post', RAIZ + ':runQuery', { structuredQuery: { from: [{ collectionId: col }], where: { fieldFilter: { field: { fieldPath: campo }, op: 'EQUAL', value: { stringValue: valor } } }, limit: 200 } }).filter(x => x.document).map(x => doc(x.document)); }
function guarda(p, d) { pide('patch', ruta(p) + '?' + Object.keys(d).map(k => 'updateMask.fieldPaths=' + k).join('&'), { fields: Object.fromEntries(Object.entries(d).map(([k, v]) => [k, deJs(v)])) }); }

// ---------- utilidades
const hoyL = () => Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
const horaL = () => +Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'H');
const yo = () => Session.getEffectiveUser().getEmail();
const esCorreo = c => /^[^\s@,;<>"]+@[^\s@,;<>"]+\.[^\s@,;<>"]+$/.test(c || '');
const activo = (A, k, d) => (A[k] || (d ? 'Sí' : 'No')) === 'Sí';
const marca = (A, cia) => A[cia] || A.nombre || 'Mi negocio';
const dias = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5);
const vendido = v => ['r3', 'r4', 'r5', 's4', 's5', 's6'].indexOf(v.etapa) >= 0;
const saldo = v => Math.max(0, Math.round(((+v.monto || 0) + (v.cia === 'seguro' ? +v.suplemento || 0 : 0) - (v.pagos || []).reduce((s, p) => s + (+p.monto || 0), 0)) * 100) / 100);
const dinero = (n, A) => (!A.moneda || /USD|MXN|CAD/.test(A.moneda) ? '$' : A.moneda + ' ') + (+n || 0).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
function manda(A, cia, para, asunto, texto) { MailApp.sendEmail({ to: para, subject: asunto.slice(0, 200), body: texto, name: marca(A, cia), ...(esCorreo(A.correo) && { replyTo: A.correo }) }); }
// Recuerda lo ya avisado, para no repetir.
function nuevo(clave, id) { const P = PropertiesService.getScriptProperties(), L = JSON.parse(P.getProperty(clave) || '[]'); if (L.indexOf(id) >= 0) return false; P.setProperty(clave, JSON.stringify(L.concat(id).slice(-150))); return true; }

// ---------- cada 10 minutos
function revisar() {
  const c = LockService.getScriptLock(); if (!c.tryLock(1000)) return;
  try {
    const A = leeDoc('ajustes/negocio') || {};
    avisos(A);
    if (activo(A, 'autoCorreos', false) && horaL() >= 9 && horaL() < 19) correos(A);
    guarda('estado/robot', { ultima: new Date().toISOString() });
  } finally { c.releaseLock(); }
}

function avisos(A) {
  const av = activo(A, 'autoAvisos', true), resp = activo(A, 'autoLead', false);
  if (av || resp) lista('leads').slice(0, 100).forEach(l => {
    if (!nuevo('leads', l.id)) return;
    if (av && MailApp.getRemainingDailyQuota() > 10) MailApp.sendEmail({ to: yo(), subject: 'Lead nuevo: ' + String(l.nombre).slice(0, 80), body: [l.nombre, l.telefono, l.correo, l.direccion, l.servicio, l.mensaje].filter(Boolean).join('\n') + '\n\nAbre tu CRM: ' + APP });
    if (resp && esCorreo(l.correo) && MailApp.getRemainingDailyQuota() > 40) manda(A, l.cia, l.correo, 'We received your request / Recibimos tu solicitud', 'Thank you for contacting us. We received your request and will get back to you soon.\n\nGracias por comunicarte. Recibimos tu solicitud y pronto te contactamos.\n\n' + marca(A, l.cia));
  });
  if (av) busca('respuestas', 'tipo', 'f').forEach(r => { if (nuevo('firmas', r.id + r.fecha)) MailApp.sendEmail({ to: yo(), subject: 'Estimado firmado por ' + String(r.nombre).slice(0, 80), body: r.nombre + ' firmó su estimado. Abre tu CRM para registrarlo:\n' + APP }); });
  if (av) busca('respuestas', 'tipo', 'v').filter(r => r.rev === 'm').forEach(r => { if (nuevo('mensajes', r.id + r.fecha)) MailApp.sendEmail({ to: yo(), subject: 'Mensaje de ' + String(r.nombre).slice(0, 80), body: r.nombre + ' te escribió desde su portal:\n\n' + String(r.firma).slice(0, 1000) + '\n\nAbre tu CRM: ' + APP }); });
}

function correos(A) {
  busca('cola', 'estado', 'Pendiente').filter(q => q.enviarEl <= hoyL()).forEach(q => {
    if (MailApp.getRemainingDailyQuota() <= 10) return;
    const v = leeDoc('ventas/' + q.ventaId), c = leeDoc('clientes/' + q.clienteId);
    // Si el trabajo ya cambió de etapa, el correo ya no aplica.
    if (!v || !c || v.etapa !== q.etapa || c.noMolestar === 'Sí' || !esCorreo(c.correo)) { guarda('cola/' + q.id, { estado: 'Cancelado' }); return; }
    guarda('cola/' + q.id, { estado: 'Enviado', enviado: new Date().toISOString() }); // antes de mandar: nunca sale dos veces
    try { manda(A, q.cia, c.correo, q.asunto, q.texto); } catch (e) { guarda('cola/' + q.id, { estado: 'Error' }); return; }
    guarda('notas/auto-' + q.id, { clienteId: q.clienteId, texto: 'Correo automático: ' + q.asunto, fecha: new Date().toISOString() });
  });
}

// ---------- cada mañana
function cadaManana() {
  const A = leeDoc('ajustes/negocio') || {}, h = hoyL(), V = lista('ventas'), C = Object.fromEntries(lista('clientes').map(c => [c.id, c])), n = v => (C[v.clienteId] || {}).nombre || 'Sin cliente';
  const deben = V.filter(v => vendido(v) && saldo(v) > 0 && v.vence && v.vence < h);
  if (activo(A, 'autoResumen', true)) {
    const P = lista('pendientes').filter(p => !p.hecho && p.fecha && p.fecha <= h).sort((a, b) => a.fecha < b.fecha ? -1 : 1), aj = V.filter(v => v.cia === 'seguro' && v.visita === h), S = lista('subs').filter(s => s.coi && dias(h, s.coi) <= 30), L = lista('leads');
    const b = (t, l) => l.length ? t + '\n' + l.slice(0, 30).map(x => '- ' + x).join('\n') + '\n\n' : '';
    const texto = b('LEADS NUEVOS', L.map(l => l.nombre + ', ' + l.telefono)) + b('PARA HOY', P.map(p => p.titulo + (p.clienteId ? ' (' + n(p) + ')' : '') + (p.fecha < h ? ', atrasado' : p.hora ? ', ' + p.hora : ''))) + b('VISITAS DE AJUSTADOR', aj.map(v => n(v) + ', ' + (v.direccion || v.titulo))) + b('PAGOS VENCIDOS', deben.map(v => n(v) + ': ' + dinero(saldo(v), A))) + b('SEGURO DE SUBS POR VENCER', S.map(s => s.nombre + ': ' + s.coi));
    MailApp.sendEmail({ to: yo(), subject: 'Tu día en SmartCRM', body: (texto || 'Hoy no tienes nada pendiente.\n\n') + APP });
  }
  if (activo(A, 'autoCobro', false)) deben.forEach(v => {
    const c = C[v.clienteId] || {}, d = dias(v.vence, h); if ([1, 7, 14, 30].indexOf(d) < 0 || c.noMolestar === 'Sí' || !esCorreo(c.correo) || MailApp.getRemainingDailyQuota() <= 10 || !nuevo('cobros', v.id + v.vence + d)) return;
    const es = c.idioma === 'Español', m = dinero(saldo(v), A), x = String(c.nombre || '').split(' ')[0], pago = [A.pagoTexto, A.pagoLink].filter(Boolean).join('\n');
    manda(A, v.cia, c.correo, es ? 'Saldo pendiente: ' + v.titulo : 'Balance due: ' + v.titulo, (es ? 'Hola ' + x + ':\n\nTe recordamos que el saldo de ' + v.titulo + ' es ' + m + '. Si ya pagaste, ignora este mensaje.' : 'Hi ' + x + ',\n\nThis is a friendly reminder that the balance for ' + v.titulo + ' is ' + m + '. If you already paid, please ignore this message.') + (pago ? '\n\n' + pago : '') + '\n\n' + marca(A, v.cia));
    guarda('notas/cobro-' + v.id + '-' + d, { clienteId: v.clienteId, texto: 'Recordatorio de pago automático: ' + m, fecha: new Date().toISOString() });
  });
}

// ---------- cada domingo
function respaldo() {
  const A = leeDoc('ajustes/negocio') || {}; if (!activo(A, 'autoRespaldo', true)) return;
  const D = {}; ['ajustes', 'clientes', 'ventas', 'pendientes', 'notas', 'subs', 'equipo', 'estimados', 'plantillas', 'reglas'].forEach(c => { D[c] = lista(c); });
  MailApp.sendEmail({ to: yo(), subject: 'Respaldo de SmartCRM ' + hoyL(), body: 'Guarda este correo. Trae una copia de tus datos, sin las fotos.', attachments: [Utilities.newBlob(JSON.stringify(D), 'application/json', 'smartcrm-' + hoyL() + '.json')] });
}
