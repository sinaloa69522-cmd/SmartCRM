// Registrar una llamada: se pega el resumen que da la recepcionista del teléfono y se saca lo principal.
// Si ya es cliente, queda en su historial y en la agenda. Si no, entra como lead nuevo.
const OFI_LL = [['Roofing', /\broof|techo|shingle|\bleak|gotera/i], ['Siding', /siding/i], ['Gutters', /gutter|canal(eta|es)/i], ['Painting', /\bpaint|pintura|pintar/i], ['Kitchen', /kitchen|cocina/i], ['Bathroom', /bath|baño/i], ['Deck', /\bdeck|terraza/i], ['Fence', /\bfence|\bcerca\b/i], ['Windows', /window|ventana/i], ['Flooring', /floor|\bpiso/i], ['Drywall', /drywall|tablaroca/i], ['Concrete', /concrete|concreto|driveway/i], ['Plumbing', /plumb|plomer/i], ['Electrical', /electric|eléctric/i], ['HVAC', /hvac|air condition|aire acondicionado/i], ['Remodeling', /remodel/i]];
const dig = t => String(t || '').replace(/\D/g, '').slice(-10);
const TEL_LL = /(?:\+?1[\s.-]?)?(?:\(\d{3}\)|\b\d{3})[\s.-]?\d{3}[\s.-]?\d{4}\b/g;
// La pantalla «Call» de SimplyWise trae nombre, teléfono, Summary y Actions. Los botones y la respuesta sugerida no son del cliente.
function pantallaLl(t) {
  const L = t.replace(/\u00a0/g, ' ').split('\n').map(l => l.replace(/\s*Read Transcript\s*/i, ' ').trim()).filter(Boolean), i = L.findIndex(l => /^Summary\b/i.test(l)); if (i < 0) return null;
  const f = L.findIndex((l, n) => n > i && /^Actions\b/i.test(l)), arriba = L.slice(0, i), k = arriba.findIndex(l => l.match(TEL_LL)), tel = k < 0 ? '' : arriba[k].match(TEL_LL)[0];
  const antes = k < 0 ? arriba : [...arriba.slice(0, k), arriba[k].split(tel)[0].trim()], nombre = antes.filter(l => /\p{L}{2}/u.test(l) && !/^\W*Call\W*$/i.test(l) && !/\d{1,2}:\d\d/.test(l)).pop() || '';
  return { nombre: nombre.replace(/^[^\p{L}]+|[^\p{L}.!)]+$/gu, '').slice(0, 80), telefono: tel, texto: L.slice(i, f < 0 ? undefined : f).map((l, n) => n ? l : l.replace(/^Summary\W*/i, '')).filter((l, n) => n > 1 || l.length > 2).join(' ').trim() };
}
function leeLlamada(t) {
  const S = pantallaLl(t); if (S) { const r = leeLlamada(S.texto); return { ...r, nombre: S.nombre || r.nombre, telefono: S.telefono || r.telefono }; }
  t = t.replace(/\u00a0/g, ' ').trim(); const mio = dig(dat().telefono), r = {};
  r.telefono = (t.match(TEL_LL) || []).find(x => dig(x) !== mio)?.trim() || '';
  r.correo = t.match(/[^\s@,;<>()]+@[^\s@,;<>()]+\.[a-z]{2,}/i)?.[0] || '';
  r.direccion = t.match(/\b\d{1,6} (?:[A-Z0-9][\w.'-]* ){1,4}(?:Street|St|Avenue|Ave|Road|Rd|Drive|Dr|Lane|Ln|Boulevard|Blvd|Way|Court|Ct|Place|Pl|Circle|Cir|Pike|Highway|Hwy|Trail|Trl)\b/)?.[0] || '';
  const N = "(\\p{Lu}(?:\\.|[\\p{L}'-]*)(?: \\p{Lu}(?:\\.|[\\p{L}'-]*)){0,2})", no = /^(The|Caller|This|An?|Automated|Unknown|They|She|He|El|La|Un|Una|Llamada|Call|Name|Today|Yesterday|Spam|New|Missed|Voicemail)\b/, limpia = x => (x || '').replace(/[.'-]+$/, '').trim();
  for (const p of [`(?:[Nn]ame|[Nn]ombre)(?: is|:| es)\\s*${N}`, `(?:[Cc]aller|[Cc]liente),?(?: named| identified as)? ${N}`, `(?:se llama|named|[Tt]his is|[Ss]oy) ${N}`, `^${N}\\s*\\(?\\+?\\d`, `^${N} (?:called|is calling|llamó|wants|needs|asked|requested)`]) { const x = limpia(t.match(new RegExp(p, 'mu'))?.[1]); if (x && !no.test(x)) { r.nombre = x; break; } }
  r.nombre ||= ''; r.servicio = OFI_LL.find(([, p]) => p.test(t))?.[0] || ''; r.cia = /insurance|\bclaim|\bhail|\bstorm|adjuster|aseguradora|granizo|tormenta|ajustador/i.test(t) ? 'seguro' : cia || 'retail'; return r;
}
const deTel = t => dig(t).length === 10 ? all('clientes').find(c => dig(c.telefono) === dig(t)) : null;
function yaLl() { const c = deTel($('ll-telefono').value); $('ll-ya').textContent = c ? `Ya es tu cliente: ${c.nombre}. Se guarda en su historial y en la agenda para devolverle la llamada.` : ''; $('ll-ok').textContent = c ? 'Guardar en su historial' : 'Guardar como lead'; }
$('ll-x').addEventListener('input', () => { const r = leeLlamada($('ll-x').value); for (const k in r) $('ll-' + k).value = r[k]; yaLl(); });
$('ll-telefono').addEventListener('input', yaLl);
// Lee una captura en el mismo aparato; la imagen no se sube a ningún lado. Son unos 7 MB que se bajan solo la primera vez.
let lectorLl = null;
const leeFoto = () => lectorLl ||= (async () => {
  if (!window.Tesseract) await new Promise((si, no) => { const s = document.createElement('script'); s.src = 'vendor/ocr/tesseract.min.js'; s.onload = si; s.onerror = no; document.head.append(s); });
  const b = new URL('vendor/ocr/', location.href).href; return Tesseract.createWorker('eng', 1, { workerPath: b + 'worker.min.js', corePath: b + 'tesseract-core-simd-lstm.wasm.js', langPath: b.slice(0, -1), workerBlobURL: false });
})().catch(e => { lectorLl = null; throw e; });
$('ll-f').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return; const b = $('ll-fb'); b.disabled = true; $('ll-fs').textContent = 'Leyendo la captura. La primera vez puede tardar un minuto.';
  try {
    const { data } = await (await leeFoto()).recognize(f), t = (data.text || '').trim(), S = pantallaLl(t); if (!t) throw 0;
    $('ll-x').value = S ? [S.nombre, S.telefono].filter(Boolean).join(' ') + '\nSummary\n' + S.texto : t; $('ll-x').dispatchEvent(new Event('input')); $('ll-fs').textContent = S ? 'Listo. Revisa los datos.' : 'No reconocí la pantalla de la llamada. Revisa el texto.';
  } catch { $('ll-fs').textContent = 'No se pudo leer. Revisa tu conexión y que sea una captura clara.'; }
  b.disabled = false;
});
$('fll').addEventListener('submit', async e => {
  e.preventDefault(); const b = $('ll-ok'); if (b.disabled || !puede()) return; const g = k => $('ll-' + k).value.trim(), x = (pantallaLl(g('x'))?.texto ?? g('x')).slice(0, 1500), c = deTel(g('telefono'));
  if (!g('nombre') && !g('telefono')) { toast('Escribe al menos el nombre o el teléfono.'); return; } b.disabled = true;
  const i = nid(), ok = await haz(async () => {
    if (!c) return put('leads', i, { nombre: g('nombre') || g('telefono'), telefono: g('telefono'), correo: g('correo'), direccion: g('direccion'), servicio: g('servicio'), mensaje: x, cia: g('cia'), creado: new Date().toISOString(), origen: 'Llamada' }, true);
    await put('notas', i, { clienteId: c.id, texto: 'Llamada: ' + (x || g('servicio') || 'sin resumen'), fecha: new Date().toISOString() }, true);
    await put('pendientes', i, { titulo: idi(`Devolver la llamada a ${c.nombre}`) + `${g('servicio') ? ': ' + g('servicio') : ''}`, tipo: 'Llamada', cia: g('cia'), clienteId: c.id, fecha: hoy(), hora: '', asignado: '', hecho: false, creado: hoy() }, true);
  });
  b.disabled = false; if (!ok) return; $('dlla').close(); $('fll').reset(); toast(c ? 'Guardada en su historial y en la agenda de hoy.' : 'Lead guardado. Acéptalo para crear el cliente y el trabajo.');
});
Object.assign(A, {
  fotoLl() { $('ll-f').click(); },
  llamada() { if (!puede()) return; $('fll').reset(); $('ll-fs').textContent = ''; pon('ll-cia', CIAS.map(c => `<option value="${c}">${esc(cfg()[c])}</option>`).join('')); $('ll-cia').value = cia || 'retail'; yaLl(); $('dlla').showModal(); },
  async pegaLl() { try { $('ll-x').value = (await navigator.clipboard.readText()).slice(0, 5000); $('ll-x').dispatchEvent(new Event('input')); } catch { toast('Mantén presionado el cuadro y elige Pegar.'); $('ll-x').focus(); } },
});
