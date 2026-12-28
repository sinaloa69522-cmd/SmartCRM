// Publicaciones para redes: Valeria arma el texto y las fotos, y una persona aprueba cada una.
// Con Buffer conectado, la app deja la publicación en «publicaciones» y automatico.gs la manda. Sin Buffer, se comparte a mano.
const SERV = { facebook: 'Facebook', instagram: 'Instagram', googlebusiness: 'Google', tiktok: 'TikTok', linkedin: 'LinkedIn' }, MAXF = 10;
const leeJ = (t, d = []) => { try { return JSON.parse(t) ?? d; } catch { return d; } };
const canales = () => demo ? [] : leeJ(uno('estado', 'redes')?.canales).filter(c => SERV[c.s]), redesOn = () => uno('estado', 'redes')?.lista === true && canales().length > 0;

// ---------- textos: sin nombre, dirección ni precio del cliente
const ANUNCIO = {
  tem: () => [
    ['Winter is a great time for indoor projects: kitchens, bathrooms, flooring and painting.', 'El invierno es buen momento para proyectos de interior: cocina, baño, pisos y pintura.'],
    ['Spring storms can be hard on your roof, siding and gutters. It is a good time to have them checked.', 'Las tormentas de primavera pueden dañar el techo, el siding y los gutters. Es buen momento para revisarlos.'],
    ['Summer is a great time for exterior painting, decks, fences and siding.', 'El verano es buen momento para pintura exterior, decks, cercas y siding.'],
    ['Before winter comes, have your roof, gutters and windows checked.', 'Antes de que llegue el invierno, revisa tu techo, gutters y ventanas.'],
  ][TEMPORADA.findIndex(x => x[0].includes(new Date().getMonth()))],
  est: () => ['Thinking about a project for your home? From roofing and siding to kitchens, bathrooms and painting, one team takes care of it all.', '¿Tienes un proyecto en mente para tu casa? Techo, siding, cocina, baño o pintura: un solo equipo se encarga de todo.'],
  tor: () => ['Did the last storm hit your home? We can check your roof, siding and gutters and show you photos of what we find.', '¿La última tormenta afectó tu casa? Revisamos el techo, el siding y los gutters, y te mostramos fotos de lo que encontremos.'],
};
function textoPub(k, v, ci, es) {
  const t = dat().telefono, of = [...new Set((v?.oficios || []).map(o => o.t).filter(x => x && x !== 'Otro'))].join(', '), w = okRed(dat().pubLink);
  const a = k === 'fin' ? (es ? `¡Otro proyecto terminado! 🏠${v ? `\n\n${v.titulo}` : ''}${of ? `\nTrabajos: ${of}` : ''}\n\n¿Tienes un proyecto en mente?` : `Another project completed! 🏠${v ? `\n\n${v.titulo}` : ''}${of ? `\nWork: ${of}` : ''}\n\nHave a project in mind?`) : ANUNCIO[k]()[es ? 1 : 0] + '\n\n';
  return (a + (es ? ` Escríbenos${t ? ` o llama al ${t}` : ''} para pedir tu estimado.` : ` Message us${t ? ` or call ${t}` : ''} to request an estimate.`)).replace('\n\n ', '\n\n') + (w ? `\n${w}` : '') + `\n\n${marca(ci)}`;
}
// Google no acepta teléfonos dentro del texto
const sinTel = t => t.replace(/( or call| o llama al)? *\+?\(?\d[\d().\- ]{7,}\d/g, '');

// ---------- fotos: medida que aceptan las redes, antes y después, y logo
const carga = s => new Promise((si, no) => { const i = new Image(); i.onload = () => si(i); i.onerror = no; i.src = s; });
const lienzoDe = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); return c; };
function cubre(x, i, a, b, w, h) { const k = Math.max(w / i.width, h / i.height), iw = w / k, ih = h / k; x.drawImage(i, (i.width - iw) / 2, (i.height - ih) / 2, iw, ih, a, b, w, h); }
function acaba(c, logo) {
  const x = c.getContext('2d');
  if (logo) { const w = c.width * .2, k = Math.min(w / logo.width, c.height * .16 / logo.height), lw = logo.width * k, lh = logo.height * k, m = c.width * .025, p = c.width * .012; x.fillStyle = '#fff'; x.beginPath(); x.roundRect(c.width - lw - m - p * 2, c.height - lh - m - p * 2, lw + p * 2, lh + p * 2, p); x.fill(); x.drawImage(logo, c.width - lw - m - p, c.height - lh - m - p, lw, lh); }
  let q = .86, s; do { s = c.toDataURL('image/jpeg', q); q -= .1; } while (s.length > 900000 && q > .3); return s;
}
async function artes(L, junta, conLogo, es) {
  const lg = conLogo && imgOk(dat().logo) ? await carga(dat().logo).catch(() => null) : null, R = [], par = junta ? ['Antes', 'Después'].map(e => L.find(f => f.etiqueta === e)) : [];
  if (par[0] && par[1]) {
    const c = lienzoDe(1200, 1000), x = c.getContext('2d'), I = await Promise.all(par.map(f => carga(f.datos))); x.fillStyle = '#fff'; x.fillRect(0, 0, 1200, 1000);
    I.forEach((i, n) => { cubre(x, i, n * 604, 0, 596, 1000); const t = [['BEFORE', 'AFTER'], ['ANTES', 'DESPUÉS']][es ? 1 : 0][n]; x.font = '600 34px Inter, Arial, sans-serif'; const w = x.measureText(t).width; x.fillStyle = '#000b'; x.beginPath(); x.roundRect(n * 604 + 24, 24, w + 40, 62, 10); x.fill(); x.fillStyle = '#fff'; x.fillText(t, n * 604 + 44, 67); }); R.push(acaba(c, lg));
  }
  for (const f of L) {
    if (R.length && par.includes(f) && par[0] && par[1]) continue;
    const i = await carga(f.datos), r = Math.min(1.9, Math.max(.8, i.width / i.height)), k = i.width / i.height > r ? i.height * r : i.width, c = lienzoDe(k, k / r); cubre(c.getContext('2d'), i, 0, 0, c.width, c.height); R.push(acaba(c, lg)); // Instagram solo acepta de 4:5 a 1.91:1
  }
  return R.slice(0, MAXF);
}

// ---------- ventana
let pbl = null, pubN = 0;
const eligeV = () => ventasT().filter(v => ['r4', 'r5', 's5', 's6'].includes(v.etapa) && v.cia === $('pb-cia').value).sort((a, b) => (b.ganadaEl || '').localeCompare(a.ganadaEl || '')).slice(0, 60);
const elegidas = () => pbl.fotos.filter(f => f.on), esES = () => $('pb-i').value === 'Español';
function redacta() { const k = $('pb-k').value, v = getV($('pb-v').value), ci = $('pb-cia').value, i = $('pb-i').value; return i === 'dos' ? textoPub(k, v, ci, false) + '\n\n· · ·\n\n' + textoPub(k, v, ci, true) : textoPub(k, v, ci, i === 'Español'); }
function ponTexto() { const antes = $('pb-x').value, t = redacta(); $('pb-x').value = t; if (antes.trim() && antes !== pbl.auto && antes !== t) toast('Texto cambiado.', () => { $('pb-x').value = antes; }); pbl.auto = t; }
function ponTrabajos(id) { $('pb-v').innerHTML = `<option value="">${idi('Ninguno')}</option>` + eligeV().map(v => `<option value="${esc(v.id)}" translate="no">${esc(v.titulo)}, ${esc(cn(v.clienteId))}</option>`).join(''); $('pb-v').value = id || ''; if (id && $('pb-v').value !== id) { $('pb-v').insertAdjacentHTML('beforeend', `<option value="${esc(id)}" translate="no">${esc(getV(id).titulo)}</option>`); $('pb-v').value = id; } }
async function traeFotos() {
  const id = $('pb-v').value, m = pbl; m.fotos = m.fotos.filter(f => f.propia); pintaPub(); if (!id) return;
  let L; try { L = await fotosDe(id); } catch { return; } if (pbl !== m || $('pb-v').value !== id) return;
  L.sort((a, b) => (a.fecha || '').localeCompare(b.fecha || '')); const an = L.filter(f => f.etiqueta === 'Antes').pop(), de = L.filter(f => f.etiqueta === 'Después').slice(-3);
  m.fotos = [...m.fotos.filter(f => f.propia), ...L.filter(f => imgOk(f.datos)).map(f => ({ id: f.id, datos: f.datos, etiqueta: f.etiqueta, on: de.includes(f) || (!!de.length && f === an) }))]; pintaPub();
}
async function pintaPub() {
  if (!pbl) return; const m = pbl, n = ++pubN, L = elegidas(), hay = e => L.some(f => f.etiqueta === e), pares = hay('Antes') && hay('Después');
  $('pb-f').innerHTML = m.fotos.map((f, i) => `<button type="button" data-a="pubfoto" data-i="${i}" aria-pressed="${!!f.on}"><img src="${imgOk(f.datos)}" alt="Foto: ${esc(f.etiqueta || 'Foto')}"><small>${esc(f.etiqueta || 'Foto')}</small></button>`).join('');
  const V1 = m.video; if (m.url) URL.revokeObjectURL(m.url); m.url = V1 ? URL.createObjectURL(V1.blob) : ''; V1 ? $('pb-vp').src = m.url : $('pb-vp').removeAttribute('src'); $('pb-vv').hidden = !V1;
  $('pb-ul').hidden = !pares || !!V1; $('pb-ll').hidden = !imgOk(dat().logo) || !L.length || !!V1; $('pb-ve').hidden = !L.length || !!V1; $('pb-b').hidden = !L.length && !V1;
  m.listo = L.length ? artes(L, pares && $('pb-u').checked, $('pb-l').checked, esES()) : Promise.resolve([]);
  let R; try { R = await m.listo; } catch { toast('Una de las fotos no se pudo leer. Quítala e intenta otra vez.'); return; } if (n !== pubN) return;
  m.artes = R; $('pb-p').innerHTML = R.map(s => `<img src="${s}" alt="Foto lista para publicar">`).join('');
}
function pintaDonde() {
  const C = canales(), sel = pbl.canales ||= new Set(C.map(c => c.id));
  $('pb-w').innerHTML = REDES.filter(([k]) => okRed(dat().redes?.[k])).map(([k, n]) => `<a class="btn" target="_blank" rel="noopener" href="${esc(dat().redes[k])}">Abrir ${n}</a>`).join('');
  $('pb-r').innerHTML = !redesOn() ? '<h3>Que Valeria la publique</h3><p class="mut">Conecta tus redes una sola vez y desde aquí podrás publicar o programar con un botón. <a href="#publicar" data-cierra style="color:inherit">Ver cómo se conecta</a></p>'
    : `<h3>Que Valeria la publique</h3>${C.map(c => `<label class="opc"><input type="checkbox" data-canal2="${esc(c.id)}" ${sel.has(c.id) ? 'checked' : ''}><span><b>${SERV[c.s]}</b> <span translate="no">${esc(c.n)}</span></span></label>`).join('')}<div class="gr2" style="margin:8px 0 12px"><label class="l">Cuándo<select id="pb-q"><option value="">Lo antes posible</option><option value="f">En una fecha</option></select></label><label class="l" id="pb-dl" hidden>Fecha y hora<input type="datetime-local" id="pb-d"></label></div><div class="acts"><button class="pri" data-a="pubenvia" id="pb-e">Aprobar y publicar</button></div>`;
}
$('dpub').addEventListener('change', async e => {
  const t = e.target; if (!pbl) return;
  if (t.id === 'pb-cia') { ponTrabajos(''); ponTexto(); traeFotos(); pintaDonde(); } else if (t.id === 'pb-v') { if (t.value) $('pb-k').value = 'fin'; ponTexto(); traeFotos(); } else if (t.id === 'pb-k') ponTexto(); else if (t.id === 'pb-i') { ponTexto(); pintaPub(); } else if (t.id === 'pb-u' || t.id === 'pb-l') pintaPub();
  else if (t.id === 'pb-q') { $('pb-dl').hidden = !t.value; if (t.value && !$('pb-d').value) $('pb-d').value = mas(1) + 'T10:00'; $('pb-e').textContent = t.value ? 'Aprobar y programar' : 'Aprobar y publicar'; }
  else if (t.dataset.canal2) t.checked ? pbl.canales.add(t.dataset.canal2) : pbl.canales.delete(t.dataset.canal2);
  else if (t.id === 'pb-a') { const F = [...t.files], m = pbl; t.value = ''; for (const f of F) { try { m.fotos.push({ propia: true, etiqueta: '', on: true, datos: await achica(f) }); } catch { toast('Una de las fotos no se pudo leer. Usa JPG o PNG.'); } } if (pbl === m) pintaPub(); }
});
$('dpub').addEventListener('close', () => { if (pbl?.url) URL.revokeObjectURL(pbl.url); $('pb-vp').removeAttribute('src'); });
$('dpub').addEventListener('click', e => { if (e.target.closest('[data-cierra]')) $('dpub').close(); });
const archivos = R => R.map((s, i) => { const b = atob(s.split(',')[1]), u = new Uint8Array(b.length); for (let j = 0; j < b.length; j++) u[j] = b.charCodeAt(j); return new File([u], `post-${i + 1}.jpg`, { type: 'image/jpeg' }); });
const paraMandar = async () => pbl.video ? [new File([pbl.video.blob], 'video.mp4', { type: 'video/mp4' })] : archivos(await pbl.listo);
const marcado = id => id ? { ref: ['ventas', id], tp: 'publica', d: 3650 } : { ref: ['ajustes', 'negocio'], tp: 'anuncio', d: 7 };

Object.assign(A, {
  publica(b) {
    const v = getV(b.dataset.id); pbl = { fotos: [], auto: '' }; $('pb-cia').innerHTML = CIAS.map(c => `<option value="${c}" translate="no">${esc(cfg()[c])}</option>`).join(''); $('pb-cia').value = v?.cia || cia || 'retail';
    $('pb-k').value = v ? 'fin' : 'tem'; $('pb-i').value = 'English'; $('pb-u').checked = $('pb-l').checked = true; ponTrabajos(v && b.dataset.id); $('pb-x').value = ''; ponTexto(); $('pb-c').hidden = !navigator.share; pintaDonde(); $('dpub').showModal(); traeFotos();
  },
  pubsube() { $('pb-a').click(); },
  pubfoto(b) { const f = pbl.fotos[b.dataset.i]; if (!f.on && elegidas().length >= MAXF) { toast('Puedes escoger hasta 10 fotos.'); return; } f.on = !f.on; pintaPub(); },
  async pubcopia() { try { await navigator.clipboard.writeText($('pb-x').value); toast('Texto copiado. Pégalo en tu publicación.'); } catch { $('pb-x').select(); toast('No se pudo copiar. Selecciona el texto y cópialo.'); } },
  // Facebook e Instagram suelen ignorar el texto cuando llegan fotos: por eso también se copia
  async pubmanda() { const t = $('pb-x').value; navigator.clipboard?.writeText(t).then(() => toast('El texto también quedó copiado, por si tu red no lo pone sola.')).catch(() => {}); try { const f = await paraMandar(); await navigator.share(f.length && navigator.canShare?.({ files: f }) ? { files: f, text: t } : { text: t }); } catch {} }, // cerrar el menú de compartir no es un error
  async pubbaja() { for (const f of await paraMandar()) { const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1e4); await new Promise(r => setTimeout(r, 250)); } },
  async publista(b) { const x = marcado($('pb-v').value); b.disabled = true; if (await haz(() => pospone(x, x.d))) { $('dpub').close(); toast('Listo. Ya quedó anotado.', () => pospone(x, 0)); } b.disabled = false; },
  async pubenvia(b) {
    if (!puede()) return; const m = pbl, C = canales().filter(c => m.canales.has(c.id)), t = $('pb-x').value.trim(), v = $('pb-v').value, sg = C.some(c => c.s === 'googlebusiness'), V1 = m.video;
    let R; b.disabled = true; try { R = V1 ? [V1.portada] : await m.listo; } catch { b.disabled = false; return; }
    const f = $('pb-q').value ? new Date($('pb-d').value) : null;
    const mal = !C.length ? 'Escoge por lo menos una red.' : !t ? 'Escribe el texto de la publicación.' : !R.length && C.some(c => c.s === 'instagram' || c.s === 'tiktok') ? 'Instagram y TikTok necesitan por lo menos una foto.' : C.some(c => c.s === 'instagram') && t.length + (t.match(/\n/g) || []).length > 2200 ? 'El texto es muy largo para Instagram. El máximo es de 2,200 letras.' : sg && sinTel(t).length > 1500 ? 'El texto es muy largo para Google. El máximo es de 1,500 letras.' : V1 && C.some(c => c.s === 'tiktok') && t.length > 2200 ? 'El texto es muy largo para TikTok. El máximo es de 2,200 letras.' : t.length > 3000 ? 'El texto es muy largo. El máximo es de 3,000 letras.' : f && !(f > new Date()) ? 'Escoge una fecha que todavía no haya pasado.' : '';
    if (mal) { toast(mal); b.disabled = false; return; }
    const id = nid(), F = R.map((_, i) => `${id}-${i}`), x = marcado(v), trozos = V1 ? Math.ceil(V1.blob.size / TROZO) : 0, dice = b.textContent;
    if (await haz(async () => {
      for (const [i, s] of R.entries()) await db.doc('publifotos/' + F[i]).set({ datos: s });
      if (V1) for (let i = 0; i < trozos; i++) { b.textContent = `Subiendo el video: ${Math.round(i / trozos * 100)}%`; await db.doc(`publifotos/${id}-v${i}`).set({ datos: await b64(V1.blob.slice(i * TROZO, (i + 1) * TROZO)) }); }
      await put('publicaciones', id, { ventaId: v, cia: $('pb-cia').value, texto: t, textoG: sg ? sinTel(t) : '', canales: JSON.stringify(C.map(({ id, s, n, o }) => ({ id, s, n, o }))), fotos: JSON.stringify(F), video: V1 ? JSON.stringify({ n: trozos, bytes: V1.blob.size }) : '', ahora: !f, fecha: (f || new Date()).toISOString(), estado: 'Pide', creado: new Date().toISOString() }, true);
    })) { $('dpub').close(); if (v) pospone(x, x.d).catch(() => {}); toast(f ? 'Aprobada. Valeria la publica en la fecha que escogiste.' : V1 ? 'Aprobada. El video sale en unos 10 minutos.' : 'Aprobada. Sale en unos 5 minutos.'); } else b.textContent = dice;
    b.disabled = false;
  },
  async pubquita(b) {
    b.disabled = true; if (await haz(() => put('publicaciones', b.dataset.id, { estado: 'Quitar' }))) toast('Valeria la va a cancelar en unos 5 minutos.'); b.disabled = false;
  },
});

// El video viaja en partes, porque Firestore guarda hasta 1 MB por documento. automatico.gs lo une y borra las partes.
const TROZO = 675000, b64 = p => new Promise((si, no) => { const r = new FileReader(); r.onload = () => si(r.result.split(',')[1]); r.onerror = no; r.readAsDataURL(p); });

// ---------- lista de publicaciones y conexión
const fechaH = i => { const d = new Date(i); return isNaN(d) ? '' : d.toLocaleString(LOC, { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); };
const ESTP = { Pide: 'En espera de salir', Enviando: 'Enviando', Programada: 'Programada', Publicada: 'Publicada', Error: 'No salió', Quitar: 'Cancelando', Cancelada: 'Cancelada' };
V.publicar = () => {
  const E = uno('estado', 'redes') || {}, C = canales(), L = all('publicaciones').sort((a, b) => (b.fecha || '').localeCompare(a.fecha || '')).slice(0, 40);
  const fila = p => { const R = leeJ(p.resultado), atorada = p.estado === 'Enviando' && Date.now() - new Date(p.enviando || p.creado) > 18e5, errs = R.filter(r => r.error);
    return `<div class="row v"><div class="g"><b translate="no">${esc((p.texto || '').split('\n').find(Boolean)?.slice(0, 90))}</b><br><small>${p.video ? 'Video. ' : ''}${leeJ(p.canales).map(c => SERV[c.s] || '').join(', ')}</small><br><small>${esc(fechaH(p.fecha))}</small>${errs.map(r => `<br><small class="bad">${SERV[r.s] || ''}: <span translate="no">${esc(txt(r.error))}</span></small>`).join('')}${p.error ? `<br><small class="bad">${esc(p.error)}</small>` : ''}${atorada ? '<br><small class="bad">No se confirmó. Revisa en Buffer si salió antes de repetirla.</small>' : ''}</div><div class="acts"><span class="tag ${p.estado === 'Publicada' ? 'c' : ''}">${ESTP[p.estado] || ''}</span>${R.filter(r => okRed(r.link)).map(r => `<a class="btn" target="_blank" rel="noopener" href="${esc(r.link)}">Ver en ${SERV[r.s]}</a>`).join('')}${p.estado === 'Pide' || (p.estado === 'Programada' && p.fecha > new Date().toISOString()) ? `<button class="del" data-a="pubquita" data-id="${esc(p.id)}">Cancelar</button>` : ''}</div></div>`; };
  if ($('lpu').contains(document.activeElement) && document.activeElement.matches('input')) return;
  pon('lpu', `<div class="hola"><h2>${redesOn() ? 'Tus redes están conectadas' : 'Valeria prepara tus publicaciones'}</h2><p>${redesOn() ? C.map(c => `${SERV[c.s]}: <span translate="no">${esc(c.n)}</span>`).join('<br>') : 'Escoge las fotos y Valeria escribe el texto, junta el antes y después y pone tu logo. Hoy puedes compartirlas desde tu teléfono. Si conectas tus redes, también las publica o las programa por ti.'}</p>${E.error ? `<p><b>${esc(E.error)}</b></p>` : ''}</div>
<h2 style="margin-top:30px">Publicaciones</h2>${L.map(fila).join('') || vacio('Todavía no hay publicaciones enviadas desde aquí.')}
<label class="l" style="margin-top:24px">Enlace que aparece en tus publicaciones (opcional)<input id="pu-link" type="url" maxlength="300" placeholder="El de tu página web" value="${esc(dat().pubLink || '')}"></label>
<h2 style="margin-top:30px">${redesOn() ? 'Volver a conectar' : 'Cómo se conecta'}</h2><p>Se usa Buffer, un servicio que publica en tus cuentas con tu permiso. Su plan gratis alcanza para 3 cuentas y 10 publicaciones programadas en cada una.</p><ol style="padding-left:22px;display:grid;gap:10px;margin-top:12px"><li>Crea tu cuenta gratis en <a href="https://buffer.com/" target="_blank" rel="noopener" style="color:inherit">Buffer</a> y conecta tu página de Facebook, tu Instagram y tu perfil de Google. Instagram debe ser cuenta profesional (Business o Creator).</li><li>En <a href="https://publish.buffer.com/settings/api" target="_blank" rel="noopener" style="color:inherit">Buffer, Settings, API</a>, crea una clave con todos los permisos y cópiala. Es como una contraseña: no la mandes por mensaje ni la pegues en esta app.</li><li>Conecta los <a href="#robot" style="color:inherit">Envíos automáticos</a>. Si ya los tenías, vuelve a pegar el código, porque cambió.</li><li>En Google Apps Script abre Configuración del proyecto (el engrane). En Propiedades de la secuencia de comandos agrega una con el nombre BUFFER_KEY y pega la clave como valor.</li><li>Vuelve al editor, elige la función «instalar» y toca Ejecutar. Tus cuentas aparecen aquí.</li></ol><p class="mut" style="margin-top:12px">Nada se publica sin que tú lo apruebes. No incluye anuncios pagados: esos se compran directo en Facebook o Google.</p>`);
};
$('lpu').addEventListener('change', async e => { const t = e.target; if (t.id !== 'pu-link') return; let u = t.value.trim(); if (u && !/^https?:\/\//i.test(u)) u = 'https://' + u; u = u.replace(/^http:/i, 'https:'); if (u && !okRed(u)) { toast('Ese enlace no es válido.'); return; } if (demo) { toast('En el ejemplo no se guardan cambios.'); return; } if (await haz(() => put('ajustes', 'negocio', { ...dat(), pubLink: u }, true))) { t.value = u; toast('Guardado.'); } });
