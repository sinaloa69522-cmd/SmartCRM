// Portal del cliente: una copia de lo que tú eliges compartir de cada trabajo. La abre portal.html con un enlace privado.
const clave = () => [...crypto.getRandomValues(new Uint8Array(16))].map(x => x.toString(16).padStart(2, '0')).join('');
const huella = s => { let a = 0xdeadbeef, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677); } return (a >>> 0).toString(36) + (b >>> 0).toString(36); };
const urlPor = k => urlEst(k).replace('estimado.html', 'portal.html');
const pub = (k, datos) => put('publicos', k, { datos, creado: hoy() }, true); // vacío = ya no se comparte

// Solo sale lo de esta lista. Costos, ganancia, notas internas y subs nunca se copian.
function datosPortal(id) {
  const v = getV(id), p = v.portal, c = cli(v.clienteId), D = dat(), E = ETA[v.cia].map(x => x[0]);
  return {
    i: c?.idioma === 'Español' ? 'Español' : 'English', neg: negocio(v.cia), tel: D.telefono || '', cli: c?.nombre || '', titulo: v.titulo || '', dir: v.direccion || c?.direccion || '',
    cia: v.cia, paso: E.indexOf(v.etapa), claim: esSeg(v) ? v.claim || '' : '', aseg: esSeg(v) ? v.aseguradora || '' : '', visita: esSeg(v) ? v.visita || '' : '', inicio: v.inicio || '', nota: p.nota || '', moneda: cfg().moneda,
    din: p.saldo === 'Sí' && vend(v) ? { total: total(v), pagos: (v.pagos || []).map(x => ({ m: +x.monto || 0, f: x.fecha || '' })), saldo: saldo(v), vence: v.vence || '', link: D.pagoLink || '', texto: D.pagoTexto || '' } : null,
    est: all('estimados').filter(e => e.ventaId === id && e.token && e.estado !== 'Borrador').map(e => ({ k: e.token, t: e.tipo, n: numDe(e), m: totEst(e).tot, s: e.firma || e.estado === 'Aceptado' ? 'ok' : e.estado === 'Rechazado' ? 'no' : '' })),
    docs: p.docs || [], fotos: (p.fotos || []).map(({ k, e, f }) => ({ k, e, f })),
  };
}
// Mantiene al día los portales y los documentos ya enviados y sin firmar cuando cambia una etapa, un pago o tus ajustes.
let relojPor = 0, ocupado = false; const puestos = new Set();
function sincroniza() { if (demo || !vivo) return; clearTimeout(relojPor); relojPor = setTimeout(sincronizaYa, 1200); }
async function sincronizaYa() {
  if (demo || !vivo || listos.size < COLS.length) return; if (ocupado) { sincroniza(); return; } ocupado = true;
  const T = [...all('ventas').filter(v => v.portal?.token).map(v => ['ventas', v.id, 'portalH', v.portalH, v.portal.token, () => datosPortal(v.id)]), ...all('estimados').filter(e => e.token && !e.firma).map(e => ['estimados', e.id, 'papelH', e.papelH, e.token, () => datosPapel(uno('estimados', e.id))])];
  try { for (const [col, id, campo, antes, k, arma] of T) { const s = JSON.stringify(arma()), h = huella(s); if (h === antes || puestos.has(k + h)) continue; await pub(k, s); puestos.add(k + h); await put(col, id, { [campo]: h }); } } catch {} // sin conexión: se reintenta con el siguiente cambio
  ocupado = false;
}
const cambiaPor = (id, d) => put('ventas', id, { portal: { ...getV(id).portal, ...d } });

function pintaPortal(id) {
  const e = $('por'), v = getV(id), p = v?.portal; if (!e || !v || form?.id !== id) return;
  e.innerHTML = '<h3>Portal del cliente</h3>' + (!p ? '<p class="mut" style="margin:6px 0 10px">Un enlace privado donde tu cliente ve el avance, las fotos y los documentos que tú elijas. No ve tus costos, tus notas ni tus subs.</p><button data-a="porcrea">Crear portal</button>' : `<div class="acts" style="margin:10px 0 14px"><button class="pri" data-a="pormanda">Mandar enlace</button><a class="btn" target="_blank" rel="noopener" href="${esc(urlPor(p.token))}">Ver portal</a></div>
<label class="l">Aviso para el cliente<textarea id="por-n" maxlength="600" placeholder="Ejemplo: mañana llega el material">${esc(p.nota)}</textarea></label><div class="acts" style="margin:8px 0 6px"><button data-a="pornota">Guardar aviso</button></div>
<label class="row" style="cursor:pointer"><span class="chk"><input type="checkbox" id="por-s" ${p.saldo === 'Sí' ? 'checked' : ''}></span><span class="g">Mostrar precio, pagos y saldo cuando ya esté vendido</span></label>
${(p.docs || []).map((d, i) => `<div class="row"><div class="g"><b>${esc(d.n)}</b></div><button class="del" data-a="porquita" data-i="${i}">Quitar</button></div>`).join('')}
<p class="mut" style="margin:10px 0">Los estimados y facturas que ya mandaste salen solos.</p><div class="acts"><button data-a="porsube">Agregar documento</button><button data-a="porfotos">Compartir todas las fotos</button><button class="del" data-a="porapaga">Apagar portal</button></div><input type="file" id="por-a" accept="application/pdf,image/jpeg,image/png" hidden>`);
  if (!p) return;
  $('por-s').onchange = async x => { const c = x.target.checked; if (await haz(() => cambiaPor(id, { saldo: c ? 'Sí' : 'No' }))) toast(c ? 'El cliente verá el saldo.' : 'El saldo ya no se muestra.'); else x.target.checked = !c; };
  $('por-a').onchange = x => { const f = x.target.files[0]; x.target.value = ''; if (f) subeDoc(id, f); };
}
async function subeDoc(id, f) {
  if (!['application/pdf', 'image/jpeg', 'image/png'].includes(f.type)) { toast('Usa un archivo PDF, JPG o PNG.'); return; }
  if (f.size > 4e6) { toast('El archivo pesa más de 4 MB. Usa uno más ligero.'); return; } if (!puede()) return;
  const s = await new Promise((si, no) => { const r = new FileReader(); r.onload = () => si(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(f); }).catch(() => ''); if (!s) { toast('No se pudo leer el archivo.'); return; }
  const L = s.match(/[^]{1,400000}/g), ks = L.map(clave); let n = 0;
  if (await haz(async () => { for (const x of L) { toast(`Guardando documento: ${Math.round(n / L.length * 100)}%.`); await pub(ks[n], x); n++; } await cambiaPor(id, { docs: [...(getV(id).portal.docs || []), { n: f.name.slice(0, 120), t: f.type, ks }] }); })) toast('Documento compartido.');
  pintaPortal(id);
}
async function comparteFoto(id, f) { const k = clave(); await pub(k, f.datos); await cambiaPor(id, { fotos: [...(getV(id).portal.fotos || []), { id: f.id, k, e: f.etiqueta, f: (f.fecha || '').slice(0, 10) }] }); }
async function quitaFoto(id, fid) { const p = getV(id)?.portal, x = p?.fotos?.find(y => y.id === fid); if (!x) return; await cambiaPor(id, { fotos: p.fotos.filter(y => y.id !== fid) }); await pub(x.k, ''); }
const fotoCompartida = f => !!getV(f.ventaId)?.portal?.fotos?.some(x => x.id === f.id);
function botonFoto(f) { const b = $('ft-p'); b.hidden = !getV(f.ventaId)?.portal; b.textContent = fotoCompartida(f) ? 'Dejar de compartir' : 'Compartir con el cliente'; }

Object.assign(A, {
  async porcrea(b) {
    const id = form.id; if (demo) { toast('En el ejemplo no se crean enlaces.'); return; } b.disabled = true;
    if (await haz(async () => { await put('ventas', id, { portal: { token: clave(), nota: '', saldo: getV(id).cia === 'seguro' ? 'No' : 'Sí', docs: [], fotos: [] }, portalH: '' }); await pub(getV(id).portal.token, JSON.stringify(datosPortal(id))); })) toast('Portal creado. Elige qué compartir y manda el enlace.');
    pintaPortal(id);
  },
  async pornota(b) { const id = form.id; b.disabled = true; if (await haz(() => cambiaPor(id, { nota: $('por-n').value.trim() }))) toast('Aviso guardado.'); b.disabled = false; },
  pormanda() {
    const v = getV(form.id), c = cli(v.clienteId); if (!c) { toast('Este trabajo no tiene cliente.'); return; } const n = (c.nombre || '').split(' ')[0], u = urlPor(v.portal.token);
    msj = { c: v.clienteId, v: form.id, texto: c.idioma === 'Español' ? `Hola ${n}, aquí puedes ver el avance de tu proyecto con ${marca(v.cia)}: ${u}` : `Hi ${n}, you can follow your project with ${marca(v.cia)} here: ${u}` }; pintaMsj();
  },
  porsube() { $('por-a').click(); },
  async porquita(b) { const id = form.id, D = getV(id).portal.docs, d = D[+b.dataset.i]; b.disabled = true; if (await haz(async () => { await cambiaPor(id, { docs: D.filter(x => x !== d) }); for (const k of d.ks) await pub(k, ''); })) toast('El cliente ya no ve ese documento.'); pintaPortal(id); },
  async porfotos(b) { const id = form.id, L = fotos.filter(f => f.ventaId === id && !fotoCompartida(f)); if (!L.length) { toast('No hay fotos nuevas para compartir.'); return; } b.disabled = true; if (await haz(async () => { for (const f of L) await comparteFoto(id, f); })) toast(pl(L.length, 'foto compartida.', 'fotos compartidas.')); b.disabled = false; pintaFotos(id); },
  async portoca(b) { const f = fotos.find(x => x.id === fotoId); if (!f) return; b.disabled = true; const ya = fotoCompartida(f); if (await haz(() => ya ? quitaFoto(f.ventaId, f.id) : comparteFoto(f.ventaId, f))) toast(ya ? 'El cliente ya no ve esta foto.' : 'Foto compartida.'); b.disabled = false; botonFoto(f); pintaFotos(f.ventaId); },
  async porapaga(b) {
    const id = form.id, p = getV(id).portal; b.disabled = true;
    if (await haz(async () => { await put('ventas', id, { portal: null, portalH: '' }); for (const k of [p.token, ...(p.docs || []).flatMap(d => d.ks), ...(p.fotos || []).map(f => f.k)]) await pub(k, ''); })) toast('Portal apagado. El enlace ya no funciona.');
    pintaPortal(id); pintaFotos(id);
  },
});
