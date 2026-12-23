/* Study Studio: lessons with audio, diagrams you can save as images, and Python practicals. */
const $ = s => document.querySelector(s);
const PYODIDE_URL = 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js';

/* ---------- progress (saved in your browser) ---------- */
let done = [];
try { done = JSON.parse(localStorage.getItem('studio-done') || '[]'); } catch (e) { done = []; }
function markDone(id) {
  if (!done.includes(id)) done.push(id);
  try { localStorage.setItem('studio-done', JSON.stringify(done)); } catch (e) { /* storage blocked */ }
  updateProgress(); renderList();
}
function updateProgress() { $('#progress').textContent = `${done.length} of ${LESSONS.length} practicals done`; }

/* ---------- helpers ---------- */
function download(blob, name) {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
function saveSvgPng(svg, name) {
  const xml = new XMLSerializer().serializeToString(svg);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement('canvas');
    c.width = 960; c.height = 440;
    const g = c.getContext('2d');
    g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob(b => download(b, name));
  };
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml);
}

/* ---------- tabs ---------- */
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('#tabs button').forEach(x => x.classList.toggle('on', x === b));
  document.querySelectorAll('.tab').forEach(t => t.classList.toggle('on', t.id === 'tab-' + b.dataset.tab));
  stopSpeech(); stopTone();
}));

/* ---------- text to speech ---------- */
let voices = [], token = 0;
const hasSpeech = 'speechSynthesis' in window;

function fillVoices() {
  if (!hasSpeech) return;
  voices = speechSynthesis.getVoices();
  document.querySelectorAll('select.voice').forEach(sel => {
    sel.innerHTML = '';
    if (!voices.length) { sel.innerHTML = '<option value="-1">Default voice</option>'; return; }
    voices.forEach((v, i) => {
      const o = document.createElement('option');
      o.value = i; o.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(o);
    });
    const en = voices.findIndex(v => /^en/i.test(v.lang));
    if (en >= 0) sel.value = en;
  });
}
if (hasSpeech) { fillVoices(); speechSynthesis.onvoiceschanged = fillVoices; }

/* In the Android app the WebView has no speech engine, so use the phone's native one. */
const nativeTTS = () => {
  try {
    return (window.Capacitor && Capacitor.isNativePlatform && Capacitor.isNativePlatform() &&
      Capacitor.Plugins && Capacitor.Plugins.TextToSpeech) || null;
  } catch (e) { return null; }
};

function stopSpeech() {
  token++;
  if (hasSpeech) speechSynthesis.cancel();
  const n = nativeTTS();
  if (n) { try { n.stop(); } catch (e) { /* nothing playing */ } }
}

async function speakNative(n, text, status, rateEl) {
  stopSpeech();
  const my = token;
  const queue = (text.match(/[^.!?]+[.!?]*/g) || [text]).map(s => s.trim()).filter(Boolean);
  for (let i = 0; i < queue.length; i++) {
    if (my !== token) return;
    status(`Reading sentence ${i + 1} of ${queue.length}`);
    try { await n.speak({ text: queue[i], lang: 'en-US', rate: +rateEl.value, pitch: 1.0, volume: 1.0 }); }
    catch (e) { status('Speech failed: ' + (e.message || e)); return; }
  }
  if (my === token) status('Finished.');
}

function speakText(text, status, rateEl, voiceEl) {
  const n = nativeTTS();
  if (n) { speakNative(n, text, status, rateEl); return; }
  if (!hasSpeech) { status('This browser has no speech support. Try Chrome, Edge or Safari.'); return; }
  stopSpeech();
  const my = token;
  const queue = (text.match(/[^.!?]+[.!?]*/g) || [text]).map(s => s.trim()).filter(Boolean);
  let qi = 0;
  (function next() {
    if (my !== token) return;
    if (qi >= queue.length) { status('Finished.'); return; }
    const u = new SpeechSynthesisUtterance(queue[qi]);
    u.rate = +rateEl.value;
    const v = voices[+voiceEl.value];
    if (v) { u.voice = v; u.lang = v.lang; }
    u.onend = () => { if (my !== token) return; qi++; next(); };
    status(`Reading sentence ${qi + 1} of ${queue.length}`);
    speechSynthesis.speak(u);
  })();
}
function togglePause(btn) {
  if (nativeTTS()) { stopSpeech(); return; } /* the phone's engine cannot pause, so Pause stops */
  if (!hasSpeech) return;
  if (speechSynthesis.paused) { speechSynthesis.resume(); btn.textContent = 'Pause'; }
  else { speechSynthesis.pause(); btn.textContent = 'Resume'; }
}

/* ---------- Python in the browser (Pyodide) ---------- */
let pyodide = null, pyLoading = null;
function loadScript(src) {
  return new Promise((res, rej) => {
    const s = document.createElement('script');
    s.src = src; s.onload = res; s.onerror = () => rej(new Error('Could not load ' + src));
    document.head.appendChild(s);
  });
}
async function getPython(setMsg) {
  if (pyodide) return pyodide;
  if (!pyLoading) {
    pyLoading = (async () => {
      setMsg('Loading Python for the first time (about 10 MB, needs internet)...');
      await loadScript(PYODIDE_URL);
      pyodide = await loadPyodide();
      return pyodide;
    })();
  }
  try { return await pyLoading; } catch (e) { pyLoading = null; throw e; }
}
async function runPython(code, setMsg) {
  const py = await getPython(setMsg);
  const out = [];
  py.setStdout({ batched: s => out.push(s) });
  py.setStderr({ batched: s => out.push(s) });
  const globals = py.globals.get('dict')();
  let ok = true;
  try { await py.runPythonAsync(code, { globals }); }
  catch (e) { ok = false; out.push(String(e.message || e).trim().split('\n').slice(-4).join('\n')); }
  finally { globals.destroy(); }
  return { out: out.join('\n'), ok };
}

/* ---------- lessons ---------- */
let cur = 0;
function renderList() {
  const list = $('#list');
  list.innerHTML = '';
  LESSONS.forEach((l, i) => {
    const b = document.createElement('button');
    b.textContent = l.title;
    if (i === cur) b.classList.add('on');
    if (done.includes(l.id)) b.classList.add('done');
    b.addEventListener('click', () => renderLesson(i));
    list.appendChild(b);
  });
}

function renderLesson(i) {
  cur = i; stopSpeech(); renderList();
  const l = LESSONS[i];
  const el = $('#lesson');
  el.innerHTML = `
    <h2>${l.title}</h2>
    <div class="audiobar">
      <button id="lPlay">Listen to this lesson</button>
      <button id="lPause" class="ghost">Pause</button>
      <button id="lStop" class="ghost">Stop</button>
      <label>Voice <select id="lVoice" class="voice"></select></label>
      <label>Speed <input id="lRate" type="range" min="0.6" max="1.6" step="0.1" value="1"></label>
      <span id="lStatus" class="muted"></span>
    </div>
    <div class="diagram"><svg id="dg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 220" width="960" height="440" font-family="Arial">${l.diagram()}</svg></div>
    <div class="row"><button id="dgSave" class="ghost">Save diagram as image (PNG)</button></div>
    ${l.text.map(p => `<p>${p}</p>`).join('')}
    <div class="practical">
      <h3>Practical</h3>
      <p>${l.practical.task}</p>
      <textarea id="code" class="code" spellcheck="false"></textarea>
      <div class="row">
        <button id="run">Run</button>
        <button id="check" class="ghost">Run and check</button>
        <button id="reset" class="ghost">Reset</button>
        <button id="solution" class="ghost">Show solution</button>
      </div>
      <pre id="out" class="out">Output appears here.</pre>
      <div id="result" class="result"></div>
    </div>`;
  fillVoices();

  const status = t => { $('#lStatus').textContent = t; };
  $('#lPlay').onclick = () => speakText(l.title + '. ' + l.text.join(' '), status, $('#lRate'), $('#lVoice'));
  $('#lPause').onclick = e => togglePause(e.target);
  $('#lStop').onclick = () => { stopSpeech(); status('Stopped.'); };
  $('#dgSave').onclick = () => saveSvgPng($('#dg'), `${l.id}-diagram.png`);

  const code = $('#code');
  code.value = l.practical.starter;
  code.addEventListener('keydown', e => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const s = code.selectionStart;
      code.setRangeText('    ', s, code.selectionEnd, 'end');
    }
  });
  $('#reset').onclick = () => { code.value = l.practical.starter; $('#result').textContent = ''; };
  $('#solution').onclick = () => { code.value = l.practical.solution; };

  async function go(check) {
    const out = $('#out'), res = $('#result'), btns = el.querySelectorAll('.practical button');
    btns.forEach(b => b.disabled = true);
    res.textContent = ''; res.className = 'result';
    try {
      const r = await runPython(code.value, m => { out.textContent = m; });
      out.textContent = r.out || (r.ok ? '(no output)' : '');
      if (check) {
        const good = r.ok && r.out.trim() === l.practical.expected.trim();
        res.className = 'result ' + (good ? 'ok' : 'bad');
        res.textContent = good ? 'Correct! Practical complete.' : 'Not yet. Compare your output with the task and try again.';
        if (good) markDone(l.id);
      }
    } catch (e) {
      out.textContent = 'Python could not load: ' + e.message + '. Check your internet connection.';
    }
    btns.forEach(b => b.disabled = false);
  }
  $('#run').onclick = () => go(false);
  $('#check').onclick = () => go(true);
}

/* ---------- Sound Lab: text to speech ---------- */
$('#ttsSpeak').onclick = () => speakText($('#ttsText').value, t => { $('#ttsStatus').textContent = t; }, $('#rate'), $('#voice'));
$('#ttsPause').onclick = e => togglePause(e.target);
$('#ttsStop').onclick = () => { stopSpeech(); $('#ttsStatus').textContent = 'Stopped.'; };

/* ---------- Sound Lab: tone generator ---------- */
let ac = null, osc = null, gainNode = null, analyser = null, raf = 0, mode = 'tone';
function audioCtx() {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function makeOsc() {
  stopTone();
  const c = audioCtx();
  const o = c.createOscillator();
  gainNode = c.createGain();
  analyser = c.createAnalyser(); analyser.fftSize = 1024;
  o.type = $('#wave').value;
  gainNode.gain.value = +$('#vol').value;
  o.connect(gainNode); gainNode.connect(analyser); analyser.connect(c.destination);
  o.onended = () => { if (osc === o) { cancelAnimationFrame(raf); osc = null; } };
  osc = o;
  return { c, o };
}
function stopTone() {
  if (osc) { try { osc.stop(); } catch (e) { /* already stopped */ } osc.disconnect(); osc = null; }
  cancelAnimationFrame(raf);
}
function drawScope() {
  const cv = $('#scope'), g = cv.getContext('2d');
  const data = new Uint8Array(analyser ? analyser.fftSize : 0);
  (function frame() {
    g.fillStyle = '#0f172a'; g.fillRect(0, 0, cv.width, cv.height);
    if (analyser) {
      analyser.getByteTimeDomainData(data);
      g.strokeStyle = '#74c0fc'; g.lineWidth = 2; g.beginPath();
      for (let i = 0; i < data.length; i++) {
        const x = i * cv.width / data.length, y = data[i] / 255 * cv.height;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.stroke();
    }
    raf = requestAnimationFrame(frame);
  })();
}
$('#toneStart').onclick = () => {
  const { o } = makeOsc(); mode = 'tone';
  o.frequency.value = +$('#freq').value; o.start(); drawScope();
};
$('#toneStop').onclick = stopTone;
$('#scale').onclick = () => {
  const { c, o } = makeOsc(); mode = 'scale';
  const notes = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];
  const t = c.currentTime;
  notes.forEach((f, i) => o.frequency.setValueAtTime(f, t + i * 0.35));
  o.start(); o.stop(t + notes.length * 0.35); drawScope();
};
$('#siren').onclick = () => {
  const { c, o } = makeOsc(); mode = 'siren';
  const t = c.currentTime;
  o.frequency.setValueAtTime(500, t);
  for (let k = 0; k < 6; k++) o.frequency.linearRampToValueAtTime(k % 2 ? 500 : 900, t + (k + 1) * 0.6);
  o.start(); o.stop(t + 3.6); drawScope();
};
$('#freq').oninput = () => {
  $('#freqOut').textContent = $('#freq').value + ' Hz';
  if (osc && mode === 'tone') osc.frequency.value = +$('#freq').value;
};
$('#wave').onchange = () => { if (osc) osc.type = $('#wave').value; };
$('#vol').oninput = () => { if (gainNode) gainNode.gain.value = +$('#vol').value; };

/* ---------- Picture Lab ---------- */
const cv = $('#paint'), pg = cv.getContext('2d');
function blank() { pg.fillStyle = '#fff'; pg.fillRect(0, 0, cv.width, cv.height); }
blank(); pg.lineCap = 'round'; pg.lineJoin = 'round';
let drawing = false, last = null;
function pos(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left) * cv.width / r.width, y: (e.clientY - r.top) * cv.height / r.height };
}
cv.addEventListener('pointerdown', e => {
  drawing = true; last = pos(e); cv.setPointerCapture(e.pointerId);
  pg.fillStyle = $('#color').value;
  pg.beginPath(); pg.arc(last.x, last.y, +$('#size').value / 2, 0, Math.PI * 2); pg.fill();
});
cv.addEventListener('pointermove', e => {
  if (!drawing) return;
  const p = pos(e);
  pg.strokeStyle = $('#color').value; pg.lineWidth = +$('#size').value;
  pg.beginPath(); pg.moveTo(last.x, last.y); pg.lineTo(p.x, p.y); pg.stroke();
  last = p;
});
['pointerup', 'pointercancel'].forEach(ev => cv.addEventListener(ev, () => { drawing = false; }));
$('#clear').onclick = blank;
$('#savePng').onclick = () => cv.toBlob(b => download(b, 'my-picture.png'));
$('#art').onclick = () => {
  blank();
  const hue = Math.random() * 360;
  for (let i = 0; i < 70; i++) {
    pg.fillStyle = `hsla(${(hue + i * 5) % 360}, 80%, 55%, 0.45)`;
    pg.beginPath();
    pg.arc(Math.random() * cv.width, Math.random() * cv.height, 10 + Math.random() * 60, 0, Math.PI * 2);
    pg.fill();
  }
};

/* ---------- start ---------- */
updateProgress();
renderList();
renderLesson(0);

/* Offline support when installed from the browser (not needed inside the Android app). */
if ('serviceWorker' in navigator && location.protocol.startsWith('http') && !nativeTTS()) {
  navigator.serviceWorker.register('sw.js').catch(() => { /* offline mode is optional */ });
}

/* ---------- Build Apps tab: the step-by-step guides ---------- */
let stepsDone = {};
try { stepsDone = JSON.parse(localStorage.getItem('studio-steps') || '{}'); } catch (e) { stepsDone = {}; }
function saveSteps() { try { localStorage.setItem('studio-steps', JSON.stringify(stepsDone)); } catch (e) { /* storage blocked */ } }
function stepCount(g) { return (g.md.match(/^## Step \d+/gm) || []).length; }
function stepsDoneCount(g) { return Object.keys(stepsDone).filter(k => k.startsWith(g.id + '#') && stepsDone[k]).length; }

let curGuide = 0;
function renderGuideList() {
  const list = $('#glist');
  list.innerHTML = '';
  GUIDES.forEach((g, i) => {
    const b = document.createElement('button');
    const n = stepCount(g);
    b.innerHTML = `${mdInline(g.title)}${n ? `<small>${stepsDoneCount(g)} of ${n} steps done</small>` : ''}`;
    if (i === curGuide) b.classList.add('on');
    b.addEventListener('click', () => renderGuide(i));
    list.appendChild(b);
  });
}

function renderGuide(i) {
  curGuide = i; stopSpeech(); renderGuideList();
  const g = GUIDES[i], el = $('#guide');
  const html = mdToHtml(g.md, (n, text) => {
    const key = `${g.id}#${n}`;
    return `<label><input type="checkbox" data-step="${key}"${stepsDone[key] ? ' checked' : ''}> <span>${mdInline(text)}</span></label>`;
  });
  el.innerHTML = `
    <h2 style="margin-top:0">${mdInline(g.title)}</h2>
    <div class="audiobar">
      <button id="gPlay">Listen to this guide</button>
      <button id="gStop" class="ghost">Stop</button>
      <label>Voice <select id="gVoice" class="voice"></select></label>
      <label>Speed <input id="gRate" type="range" min="0.6" max="1.6" step="0.1" value="1"></label>
      <span id="gStatus" class="muted"></span>
    </div>
    <p class="muted">Code is skipped when reading aloud. Tap Copy on any code block, then paste it into your project.</p>
    ${html}`;
  el.querySelectorAll('.stepHead').forEach(h => {
    h.classList.toggle('done', h.querySelector('input').checked);
  });
  fillVoices();
  const status = t => { $('#gStatus').textContent = t; };
  $('#gPlay').onclick = () => speakText(g.title + '. ' + mdToSpeech(g.md), status, $('#gRate'), $('#gVoice'));
  $('#gStop').onclick = () => { stopSpeech(); status('Stopped.'); };
  el.scrollTop = 0; window.scrollTo(0, 0);
}

$('#guide').addEventListener('click', e => {
  const copy = e.target.closest('button.copy');
  if (copy) {
    const text = copy.closest('.codeblock').querySelector('code').textContent;
    const done = () => { copy.textContent = 'Copied'; setTimeout(() => { copy.textContent = 'Copy'; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => { copy.textContent = 'Press and hold to copy'; });
    else { const t = document.createElement('textarea'); t.value = text; document.body.appendChild(t); t.select(); try { document.execCommand('copy'); done(); } catch (x) { /* ignore */ } t.remove(); }
    return;
  }
  const link = e.target.closest('a[data-guide]');
  if (link) {
    e.preventDefault();
    const idx = GUIDES.findIndex(g => g.id === link.dataset.guide);
    if (idx >= 0) renderGuide(idx);
  }
});
$('#guide').addEventListener('change', e => {
  const box = e.target.closest('input[data-step]');
  if (!box) return;
  stepsDone[box.dataset.step] = box.checked;
  saveSteps();
  box.closest('.stepHead').classList.toggle('done', box.checked);
  renderGuideList();
});
renderGuideList();
renderGuide(0);
document.querySelector('#tabs [data-tab="lessons"]').addEventListener('click', () => { stopSpeech(); });
