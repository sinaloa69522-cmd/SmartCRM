// Editor de video de Valeria: junta clips y fotos, pone título, textos, logo, música y un cierre con tu teléfono.
// Todo se hace en este aparato. El video solo sale de aquí si una persona aprueba la publicación.
const FORMAS = { v: [1080, 1920], c: [1080, 1080], h: [1920, 1080] }, FPS = 30, CRUCE = .4, FINAL = 3;
let vid = null, MB = null;
const libVideo = async () => { if (MB) return MB; const m = await import('./vendor/mediabunny.js'); if (!await m.canEncodeAudio('aac').catch(() => false)) (await import('./vendor/aac.js')).registerAacEncoder(); return MB = m; };
const espera = ms => new Promise(r => setTimeout(r, ms));

// ---------- clips
async function leeClip(f) {
  const m = await libVideo(), input = new m.Input({ formats: m.ALL_FORMATS, source: new m.BlobSource(f) }), pista = await input.getPrimaryVideoTrack();
  if (!pista || !await pista.canDecode()) throw { code: 'no-lee' };
  const largo = await input.computeDuration(); return { tipo: 'video', pista, audio: await input.getPrimaryAudioTrack(), largo, ini: 0, dur: 0, texto: '', mini: await miniDe(pista, 0) };
}
async function miniDe(pista, t) { const s = new MB.CanvasSink(pista, { width: 240 }), r = await s.getCanvas(t + await pista.getFirstTimestamp()); if (!r) return ''; const c = lienzoDe(r.canvas.width, r.canvas.height); c.getContext('2d').drawImage(r.canvas, 0, 0); return c.toDataURL('image/jpeg', .7); }
const tituloVid = es => { const k = $('pb-k').value, v = getV($('pb-v').value); return k === 'fin' ? v?.titulo || (es ? 'Proyecto terminado' : 'Project completed') : { tem: [['Winter projects', 'Proyectos de invierno'], ['Spring roof check', 'Revisa tu techo'], ['Summer projects', 'Proyectos de verano'], ['Get ready for winter', 'Prepárate para el invierno']][TEMPORADA.findIndex(x => x[0].includes(new Date().getMonth()))], est: ['Planning a project?', '¿Tienes un proyecto?'], tor: ['Storm damage?', '¿Daños por la tormenta?'] }[k][es ? 1 : 0]; };
// Reparte el tiempo: las fotos duran poco y los videos ocupan el resto. Lo que la persona ajustó no se toca.
function reparte() {
  const L = vid.clips, meta = +$('vi-t').value - FINAL + CRUCE * L.length, libres = L.filter(c => !c.mano), F = libres.filter(c => c.tipo === 'foto'); let V = libres.filter(c => c.tipo === 'video').sort((a, b) => a.largo - b.largo);
  let queda = meta - sum(L.filter(c => c.mano), c => c.dur); const foto = Math.max(1.6, Math.min(V.length ? 2.8 : 4, queda / (F.length + V.length * 2 || 1))); F.forEach(c => { c.dur = foto; }); queda -= foto * F.length;
  V.forEach((c, i) => { c.dur = Math.max(Math.min(1.5, c.largo), Math.min(c.largo - c.ini, queda / (V.length - i))); queda -= c.dur; });
}
const largoVid = () => sum(vid.clips, c => c.dur) - CRUCE * vid.clips.length + FINAL;
function pintaVid() {
  if (!vid) return; reparte(); const n = vid.clips.length;
  $('vi-l').innerHTML = vid.clips.map((c, i) => `<div class="clip"><img src="${imgOk(c.mini)}" alt=""><div class="g"><input data-c="texto" data-i="${i}" maxlength="60" value="${esc(c.texto)}" placeholder="Texto sobre esta parte (opcional)" aria-label="Texto sobre esta parte">${c.tipo === 'video' ? `<div class="gr2" style="margin-top:8px"><label class="l">Empieza en el segundo<input type="number" min="0" max="${Math.max(0, c.largo - 1).toFixed(1)}" step="0.5" data-c="ini" data-i="${i}" value="${+c.ini.toFixed(1)}"></label><label class="l">Cuántos segundos dura<input type="number" min="1" max="${c.largo.toFixed(1)}" step="0.5" data-c="dur" data-i="${i}" value="${+c.dur.toFixed(1)}"></label></div>` : ''}</div><div class="acts"><button data-a="vidsube" data-i="${i}" ${i ? '' : 'disabled'} aria-label="Mover antes">↑</button><button data-a="vidbaja" data-i="${i}" ${i < n - 1 ? '' : 'disabled'} aria-label="Mover después">↓</button><button class="del" data-a="vidquita" data-i="${i}">Quitar</button></div></div>`).join('') || vacio('Agrega los videos y fotos del trabajo.');
  $('vi-n').textContent = n ? `Va a durar ${Math.round(largoVid())} segundos.` : ''; $('vi-ok').disabled = !n || vid.haciendo; $('vi-ll').hidden = !imgOk(dat().logo);
}

// ---------- música hecha por la app, sin derechos de nadie
async function ritmo(tipo, seg) {
  const sr = 48000, X = new OfflineAudioContext(2, Math.ceil(seg * sr), sr), bpm = tipo === 'movido' ? 116 : 84, b = 60 / bpm, sale = X.createGain(), bajo = X.createBiquadFilter(); bajo.type = 'lowpass'; bajo.frequency.value = tipo === 'movido' ? 2600 : 1500; sale.connect(X.destination); bajo.connect(sale);
  const hz = n => 440 * 2 ** ((n - 69) / 12), nota = (n, t, d, v, onda, a = .02) => { const o = X.createOscillator(), g = X.createGain(); o.type = onda; o.frequency.value = hz(n); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + a); g.gain.setTargetAtTime(0, t + d * .6, d * .25); o.connect(g).connect(bajo); o.start(t); o.stop(t + d * 1.6); };
  const ruido = X.createBuffer(1, sr / 10, sr), R = ruido.getChannelData(0); let s = 7; for (let i = 0; i < R.length; i++) { s = s * 16807 % 2147483647; R[i] = (s / 1073741824 - 1) * Math.exp(-i / 700); }
  const AC = [[60, 64, 67, 71], [55, 59, 62, 67], [57, 60, 64, 67], [53, 57, 60, 64]];
  for (let c = 0; c * b * 4 < seg; c++) { const t = c * b * 4, k = AC[c % 4];
    k.forEach(n => nota(n, t, b * 4, .055, 'triangle', .25)); nota(k[0] - 24, t, b * 1.8, .16, 'sine'); nota(k[0] - 24, t + b * 2, b * 1.8, .13, 'sine');
    for (let j = 0; j < 8; j++) nota(k[[0, 2, 1, 3, 2, 1, 3, 2][j]] + 12, t + j * b / 2, b * .5, tipo === 'movido' ? .05 : .035, 'triangle', .005);
    if (c) for (let j = 0; j < 4; j++) { const q = t + j * b; if (tipo === 'movido' || j % 2 === 0) { const o = X.createOscillator(), g = X.createGain(); o.frequency.setValueAtTime(120, q); o.frequency.exponentialRampToValueAtTime(45, q + .12); g.gain.setValueAtTime(.32, q); g.gain.exponentialRampToValueAtTime(.001, q + .22); o.connect(g).connect(sale); o.start(q); o.stop(q + .25); } const h = X.createBufferSource(), g = X.createGain(), f = X.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 6000; g.gain.value = tipo === 'movido' ? .06 : .03; h.buffer = ruido; h.connect(f).connect(g).connect(sale); h.start(q + b / 2); } }
  return X.startRendering();
}
// Junta la música y el sonido original de los clips en una sola pista
async function sonido(S, T) {
  const sr = 48000, X = new OfflineAudioContext(2, Math.ceil(T * sr), sr), tipo = $('vi-m').value, orig = $('vi-s').checked; let hay = false, voz = false;
  if (orig) for (const s of S) { const c = s.c; if (!c?.audio || !await c.audio.canDecode()) continue; const t0 = await c.pista.getFirstTimestamp() + c.ini; let B = null;
    for await (const { buffer: b, timestamp } of new MB.AudioBufferSink(c.audio).buffers(t0, t0 + c.dur)) { B ||= X.createBuffer(Math.min(2, b.numberOfChannels), Math.ceil(c.dur * b.sampleRate) + 1, b.sampleRate); const p = Math.round((timestamp - t0) * b.sampleRate); for (let k = 0; k < B.numberOfChannels; k++) { const D = b.getChannelData(k), de = Math.max(0, -p), a = Math.max(0, p), n = Math.min(D.length - de, B.length - a); if (n > 0) B.getChannelData(k).set(D.subarray(de, de + n), a); } }
    if (B) { const o = X.createBufferSource(), g = X.createGain(); o.buffer = B; g.gain.setValueAtTime(0, s.a); g.gain.linearRampToValueAtTime(1, s.a + .3); g.gain.setValueAtTime(1, s.a + s.d - CRUCE); g.gain.linearRampToValueAtTime(0, s.a + s.d); o.connect(g).connect(X.destination); o.start(s.a); hay = voz = true; } }
  const M = tipo === 'mia' ? vid.musica : tipo ? await ritmo(tipo, T) : null;
  if (M) { const o = X.createBufferSource(), g = X.createGain(), v = voz ? .3 : .9; o.buffer = M; o.loop = true; g.gain.setValueAtTime(v, 0); g.gain.setValueAtTime(v, Math.max(0, T - 1.5)); g.gain.linearRampToValueAtTime(0, T); o.connect(g).connect(X.destination); o.start(0); hay = true; }
  if (!hay) return null; const R = await X.startRendering(); let mx = 0; for (let k = 0; k < 2; k++) for (const v of R.getChannelData(k)) mx = Math.max(mx, Math.abs(v)); const sube = Math.min(4, .85 / (mx || 1)); for (let k = 0; k < 2; k++) { const D = R.getChannelData(k); for (let i = 0; i < D.length; i++) D[i] *= sube; } return R;
}

// ---------- dibujo
function renglones(x, t, ancho) { const L = []; let r = ''; for (const p of t.split(/\s+/)) { if (r && x.measureText(r + ' ' + p).width > ancho) { L.push(r); r = p; } else r = r ? r + ' ' + p : p; } if (r) L.push(r); return L; }
function letrero(x, t, W, y, tam, max) { let L; do { x.font = `700 ${tam}px "Inter Tight", Inter, Arial, sans-serif`; L = renglones(x, t, W * .84); tam *= .9; } while ((L.length > max || L.some(l => x.measureText(l).width > W * .88)) && tam > 24); tam /= .9; x.textAlign = 'center'; L.forEach((l, i) => x.fillText(l, W / 2, y + (i - (L.length - 1) / 2) * tam * 1.15)); return L.length * tam * 1.15; }
// Si la forma del clip es muy distinta a la del video, se ve completo sobre un fondo borroso en vez de cortarlo
function escena(x, img, W, H, zoom, chico) {
  const w = img.width, h = img.height, r = (w / h) / (W / H), lleno = r < 1.45 && r > 1 / 1.45;
  if (!lleno) { cubre(chico.getContext('2d'), img, 0, 0, chico.width, chico.height); x.imageSmoothingQuality = 'high'; x.drawImage(chico, 0, 0, W, H); x.fillStyle = '#0006'; x.fillRect(0, 0, W, H); }
  const k = (lleno ? Math.max(W / w, H / h) : Math.min(W / w, H / h)) * (lleno ? zoom : 1); x.drawImage(img, (W - w * k) / 2, (H - h * k) / 2, w * k, h * k);
}
function sombraTexto(x, H, y, alto) { const g = x.createLinearGradient(0, y - alto, 0, y + alto); g.addColorStop(0, '#0000'); g.addColorStop(.5, '#000a'); g.addColorStop(1, '#0000'); x.fillStyle = g; x.fillRect(0, y - alto, x.canvas.width, alto * 2); }

async function haceVideo(avance) {
  const m = await libVideo(), [W, H] = FORMAS[$('vi-f').value], es = $('vi-i').value === 'Español', S = [], ci = $('pb-cia').value, D = dat(), titulo = $('vi-x').value.trim(); let a = 0;
  for (const c of vid.clips) { S.push({ c, a, d: c.dur }); a += c.dur - CRUCE; } S.push({ fin: true, a, d: FINAL }); const T = a + FINAL, N = Math.round(T * FPS);
  if (!await m.canEncodeVideo('avc', { width: W, height: H, bitrate: 5e6 })) throw { code: 'no-hace' };
  await document.fonts.load('700 40px "Inter Tight"').catch(() => {}); const logo = $('vi-l1').checked && imgOk(D.logo) ? await carga(D.logo).catch(() => null) : null, logoF = imgOk(D.logo) ? logo || await carga(D.logo).catch(() => null) : null;
  const son = await sonido(S, T), out = new m.Output({ format: new m.Mp4OutputFormat({ fastStart: 'in-memory' }), target: new m.BufferTarget() }), c = lienzoDe(W, H), x = c.getContext('2d', { alpha: false }), chico = lienzoDe(W / 45, H / 45), tasa = Math.min(6e6, 23 * 8e6 / T);
  const pv = new m.CanvasSource(c, { codec: 'avc', bitrate: tasa, keyFrameInterval: 2 }); out.addVideoTrack(pv, { frameRate: FPS }); const pa = son && new m.AudioBufferSource({ codec: 'aac', bitrate: 128e3 }); if (pa) out.addAudioTrack(pa);
  let portada = '';
  try {
    await out.start(); const suena = pa ? pa.add(son).then(() => pa.close()) : Promise.resolve(); suena.catch(() => {});
    for (const s of S) if (s.c?.tipo === 'foto') s.img = await carga(s.c.datos); else if (s.c) { const p = s.c.pista, t0 = await p.getFirstTimestamp() + s.c.ini, de = Math.ceil(s.a * FPS - 1e-6), ha = Math.min(N, Math.ceil((s.a + s.d) * FPS)), w = await p.getDisplayWidth(), h = await p.getDisplayHeight(), k = Math.min(1, Math.max(W / w, H / h)); s.it = new m.CanvasSink(p, { width: Math.round(w * k / 2) * 2, height: Math.round(h * k / 2) * 2, fit: 'fill', poolSize: 3 }).canvasesAtTimestamps((function* () { for (let n = de; n < ha; n++) yield t0 + Math.max(0, n / FPS - s.a); })()); }
    const col = P.hexOk(D.color1) ? D.color1 : '#17324d', col2 = P.hexOk(D.color2) ? D.color2 : '#ffffff', y0 = $('vi-f').value === 'v' ? .68 : .8, tm = Math.min(W, H * .8);
    for (let n = 0; n < N; n++) {
      if (vid?.alto) throw { code: 'alto' }; const t = n / FPS; x.globalAlpha = 1; x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      for (const [i, s] of S.entries()) {
        if (t < s.a - 1e-6 || t >= s.a + s.d - 1e-6) continue; const q = t - s.a, alfa = i ? Math.min(1, q / CRUCE) : 1;
        if (s.it) { const r = await s.it.next(); if (r.value) s.img = r.value.canvas; } x.globalAlpha = alfa;
        if (s.fin) {
          x.fillStyle = col; x.fillRect(0, 0, W, H); x.fillStyle = col2; x.fillRect(0, H * .985, W, H * .015); let y = H * .3;
          if (logoF) { const k = Math.min(W * .56 / logoF.width, H * .24 / logoF.height), lw = logoF.width * k, lh = logoF.height * k, p = tm * .03; x.fillStyle = '#fff'; x.beginPath(); x.roundRect((W - lw) / 2 - p, y - lh / 2 - p, lw + p * 2, lh + p * 2, p); x.fill(); x.drawImage(logoF, (W - lw) / 2, y - lh / 2, lw, lh); }
          x.fillStyle = '#fff'; letrero(x, marca(ci), W, H * .52, tm * .078, 2); letrero(x, es ? 'Pide tu estimado' : 'Request your estimate', W, H * .63, tm * .055, 1); if (D.telefono) { x.fillStyle = '#fff'; letrero(x, String(D.telefono), W, H * .74, tm * .095, 1); }
        } else {
          if (s.img) escena(x, s.img, W, H, s.c.tipo === 'foto' ? 1 + .07 * q / s.d : 1, chico);
          if (logo) { const k = Math.min(W * .2 / logo.width, H * .1 / logo.height), lw = logo.width * k, lh = logo.height * k, p = tm * .01, mx = W * .04, my = H * ($('vi-f').value === 'v' ? .09 : .04); x.fillStyle = '#fff'; x.beginPath(); x.roundRect(W - lw - mx - p * 2, my, lw + p * 2, lh + p * 2, p); x.fill(); x.drawImage(logo, W - lw - mx - p, my + p, lw, lh); }
          const conT = !i && titulo && q < 2.8;
          if (conT) { x.globalAlpha = Math.min(1, q / .3 + .001, (2.8 - q) / .4); sombraTexto(x, H, H * .42, H * .24); x.fillStyle = '#fff'; letrero(x, titulo, W, H * .42, tm * .115, 3); }
          if (s.c.texto) { x.globalAlpha = alfa; sombraTexto(x, H, H * y0, H * .1); x.fillStyle = '#fff'; letrero(x, s.c.texto, W, H * y0, tm * .068, 2); }
        }
      }
      x.globalAlpha = 1; await pv.add(t, 1 / FPS); if (n === Math.min(N - 1, FPS)) portada = c.toDataURL('image/jpeg', .85); if (n % 10 === 0) { avance(n / N); await espera(0); }
    }
    pv.close(); await suena; await out.finalize();
  } catch (e) { await out.cancel().catch(() => {}); throw e; } finally { for (const s of S) s.it?.return?.().catch?.(() => {}); }
  return { blob: new Blob([out.target.buffer], { type: 'video/mp4' }), portada, seg: T };
}

// ---------- ventana
const cierraVid = () => { if (vid?.url) URL.revokeObjectURL(vid.url); if (vid) vid.alto = true; vid = null; };
$('dvid').addEventListener('close', cierraVid);
$('dvid').addEventListener('change', async e => {
  const t = e.target, m = vid; if (!m) return; quitaHecho();
  if (t.id === 'vi-a') {
    const F = [...t.files]; t.value = ''; $('vi-e').textContent = 'Leyendo tus archivos.'; let mal = 0;
    for (const f of F) { try { if (m.clips.length >= 20) { toast('Puedes juntar hasta 20 partes.'); break; } if (/^image\//.test(f.type)) { const d = await achica(f); m.clips.push({ tipo: 'foto', datos: d, mini: d, dur: 0, texto: '' }); } else m.clips.push(await leeClip(f)); } catch { mal++; } }
    if (vid !== m) return; $('vi-e').textContent = mal ? 'Uno o más archivos no se pudieron leer aquí. Si son videos de iPhone, haz el video desde tu iPhone.' : ''; pintaVid();
  } else if (t.id === 'vi-mf') { const f = t.files[0]; t.value = ''; if (!f) return; try { m.musica = await new OfflineAudioContext(2, 1, 48000).decodeAudioData(await f.arrayBuffer()); toast('Música lista.'); } catch { $('vi-m').value = 'suave'; toast('Esa música no se pudo leer. Usa MP3 o M4A.'); } }
  else if (t.id === 'vi-m') { if (t.value === 'mia' && !m.musica) { t.value = 'suave'; $('vi-mf').click(); $('vi-mf').addEventListener('change', () => { t.value = 'mia'; }, { once: true, capture: true }); } }
  else if (t.id === 'vi-i') $('vi-x').value = tituloVid(t.value === 'Español');
  else if (t.id === 'vi-t') { m.clips.forEach(c => { c.mano = false; }); pintaVid(); }
  else if (t.dataset.c) { const c = m.clips[t.dataset.i], v = +t.value; if (!c) return; if (t.dataset.c === 'texto') { c.texto = t.value.trim(); return; }
    if (t.dataset.c === 'ini') { c.ini = Math.min(Math.max(0, v || 0), Math.max(0, c.largo - 1)); c.dur = Math.min(c.dur, c.largo - c.ini); c.mini = await miniDe(c.pista, c.ini).catch(() => c.mini); } else { c.dur = Math.min(Math.max(1, v || 1), c.largo - c.ini); c.mano = true; } if (vid === m) pintaVid(); }
});
function quitaHecho() { if (!vid?.hecho) return; URL.revokeObjectURL(vid.url); vid.hecho = vid.url = null; $('vi-h').hidden = true; $('vi-v').removeAttribute('src'); }
const mueveClip = (i, n) => { const L = vid.clips; [L[i], L[i + n]] = [L[i + n], L[i]]; quitaHecho(); pintaVid(); };
Object.assign(A, {
  hazvideo() {
    if (!window.VideoEncoder) { toast('Este navegador no puede hacer videos. Usa Chrome, Edge o un iPhone actualizado.'); return; }
    const es = esES(), E = { Antes: ['BEFORE', 'ANTES'], Después: ['AFTER', 'DESPUÉS'] }; vid = { clips: elegidas().map(f => ({ tipo: 'foto', datos: f.datos, mini: f.datos, dur: 0, texto: E[f.etiqueta]?.[es ? 1 : 0] || '' })) };
    $('vi-i').value = es ? 'Español' : 'English'; $('vi-x').value = tituloVid(es); $('vi-f').value = 'v'; $('vi-t').value = '30'; $('vi-m').value = 'suave'; $('vi-s').checked = $('vi-l1').checked = true; $('vi-h').hidden = true; $('vi-e').textContent = ''; $('vi-ok').textContent = 'Hacer video'; pintaVid(); $('dvid').showModal();
  },
  vidagrega() { $('vi-a').click(); }, vidsube(b) { mueveClip(+b.dataset.i, -1); }, vidbaja(b) { mueveClip(+b.dataset.i, 1); }, vidquita(b) { vid.clips.splice(b.dataset.i, 1); quitaHecho(); pintaVid(); },
  async vidhaz(b) {
    const m = vid; if (!m?.clips.length || m.haciendo) return; if (largoVid() > 90) { toast('El video es muy largo. El máximo es de 90 segundos.'); return; }
    quitaHecho(); m.haciendo = true; b.disabled = true; $('vi-c').disabled = true; let luz; try { luz = await navigator.wakeLock?.request('screen'); } catch {}
    try { $('vi-e').textContent = 'Preparando el video.'; const r = await haceVideo(p => { $('vi-e').textContent = `Haciendo el video: ${Math.round(p * 100)}%. Deja esta ventana abierta.`; }); if (vid !== m) return; m.hecho = r; m.url = URL.createObjectURL(r.blob); $('vi-v').src = m.url; $('vi-h').hidden = false; $('vi-e').textContent = `Listo: ${Math.round(r.seg)} segundos, ${(r.blob.size / 1e6).toFixed(1)} MB.`; $('vi-h').scrollIntoView({ block: 'center' }); }
    catch (e) { if (vid === m) $('vi-e').textContent = e?.code === 'no-hace' ? 'Este aparato no puede hacer videos en ese tamaño. Intenta desde otro.' : 'No se pudo hacer el video. Quita el último archivo que agregaste e intenta otra vez.'; if (e?.code !== 'alto') console.warn('video', e); }
    finally { luz?.release?.().catch(() => {}); m.haciendo = false; $('vi-c').disabled = false; b.disabled = false; }
  },
  vidusa() { const r = vid?.hecho; if (!r || !pbl) return; pbl.video = r; $('dvid').close(); pintaPub(); },
  vidfuera() { if (pbl) { pbl.video = null; pintaPub(); } },
});
