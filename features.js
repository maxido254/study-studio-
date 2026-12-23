/* Course features: home dashboard, quizzes, spaced review, final exam, certificate,
   search, saved code, notes, friendly error help and progress backup. */

const STORE = 'studio-course';
const blankState = () => ({ xp: 0, days: [], quiz: {}, cards: {}, notes: {}, code: {}, peeked: {}, exam: null, name: '' });
let S = blankState();
try { S = Object.assign(blankState(), JSON.parse(localStorage.getItem(STORE) || '{}')); } catch (e) { S = blankState(); }
function save() { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { /* storage blocked */ } }

const PASS_QUIZ = 75, PASS_EXAM = 70, EXAM_SIZE = 25;
const BOX_DAYS = [0, 1, 3, 7, 14, 30];

/* ---------- dates, XP and streak ---------- */
function dayString(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + offset);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function active() { const t = dayString(); if (!S.days.includes(t)) S.days.push(t); save(); }
function addXp(n) { S.xp += n; active(); updateProgress(); }
function streak() {
  let i = S.days.includes(dayString()) ? 0 : -1, n = 0;
  while (S.days.includes(dayString(i))) { n++; i--; }
  return n;
}
const level = () => 1 + Math.floor(S.xp / 250);
const lessonComplete = l => done.includes(l.id) && (S.quiz[l.id] || 0) >= PASS_QUIZ;
const completed = () => LESSONS.filter(lessonComplete).length;
const gotoTab = name => document.querySelector(`#tabs [data-tab="${name}"]`).click();

updateProgress = function () {
  $('#progress').textContent = `Level ${level()} · ${S.xp} XP · ${completed()}/${LESSONS.length} lessons`;
};

/* ---------- quiz cards and spaced review ---------- */
function shuffle(a) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
const allQuestions = () => LESSONS.flatMap(l => (QUIZ[l.id] || []).map((q, n) => ({ key: `${l.id}#${n}`, lesson: l, q })));

function schedule(key, right) {
  const card = S.cards[key] || { box: 0 };
  card.box = right ? Math.min(card.box + 1, BOX_DAYS.length - 1) : 0;
  card.due = dayString(BOX_DAYS[card.box]);
  S.cards[key] = card;
  save();
}
const dueCards = () => allQuestions().filter(c => S.cards[c.key] && S.cards[c.key].due <= dayString());

/* Draws one question. onAnswer(right) is called once. With reveal=false nothing is marked. */
function questionBox(card, number, onAnswer, reveal = true) {
  const [question, right, w1, w2, why] = card.q;
  const box = document.createElement('div');
  box.className = 'question';
  box.innerHTML = `<p><strong>${number}. ${mdEsc(question)}</strong></p><div class="options"></div><p class="why" hidden></p>`;
  const opts = box.querySelector('.options');
  shuffle([right, w1, w2]).forEach(text => {
    const b = document.createElement('button');
    b.className = 'option';
    b.textContent = text;
    b.onclick = () => {
      const ok = text === right;
      if (reveal) {
        opts.querySelectorAll('button').forEach(x => { x.disabled = true; if (x.textContent === right) x.classList.add('right'); });
        if (!ok) b.classList.add('wrong');
        const p = box.querySelector('.why');
        p.textContent = (ok ? 'Correct. ' : 'Not quite. ') + why;
        p.hidden = false;
      } else {
        opts.querySelectorAll('button').forEach(x => x.classList.toggle('picked', x === b));
      }
      onAnswer(ok);
    };
    opts.appendChild(b);
  });
  return box;
}

function renderQuiz(l, host) {
  const questions = allQuestions().filter(c => c.lesson.id === l.id);
  if (!questions.length) return;
  host.innerHTML = `<h3>Quiz</h3><p class="muted">Get ${PASS_QUIZ}% or more to complete this lesson. Best so far: <span id="best">${S.quiz[l.id] || 0}%</span></p>
    <div id="qs"></div><div id="qresult" class="result"></div><button id="retry" class="ghost" hidden>Try the quiz again</button>`;
  let answered = 0, correct = 0;
  shuffle(questions).forEach((c, i) => host.querySelector('#qs').appendChild(questionBox(c, i + 1, ok => {
    answered++;
    if (ok) { correct++; if (!S.cards[c.key]) addXp(10); }
    schedule(c.key, ok);
    active();
    if (answered === questions.length) {
      const score = Math.round(100 * correct / questions.length);
      S.quiz[l.id] = Math.max(S.quiz[l.id] || 0, score);
      save();
      const r = host.querySelector('#qresult');
      r.className = 'result ' + (score >= PASS_QUIZ ? 'ok' : 'bad');
      r.textContent = `You scored ${score}%. ` + (score >= PASS_QUIZ
        ? (done.includes(l.id) ? 'Lesson complete!' : 'Now pass the practical to complete the lesson.')
        : 'Read the lesson again and retry.');
      host.querySelector('#best').textContent = S.quiz[l.id] + '%';
      host.querySelector('#retry').hidden = false;
      updateProgress(); renderList();
    }
  })));
  host.querySelector('#retry').onclick = () => renderQuiz(l, host);
}

/* ---------- lesson list with units and search ---------- */
let search = '';
renderList = function () {
  const list = $('#list');
  let box = list.querySelector('input');
  if (!box) {
    list.innerHTML = '<input type="text" placeholder="Search lessons" aria-label="Search lessons"><div class="items"></div>';
    box = list.querySelector('input');
    box.oninput = () => { search = box.value.toLowerCase(); renderList(); };
  }
  const items = list.querySelector('.items');
  items.innerHTML = '';
  UNITS.forEach(u => {
    const found = u.ids.map(id => LESSONS.findIndex(l => l.id === id))
      .filter(i => (LESSONS[i].title + ' ' + LESSONS[i].text.join(' ')).toLowerCase().includes(search));
    if (!found.length) return;
    const h = document.createElement('h4');
    h.textContent = u.name;
    items.appendChild(h);
    found.forEach(i => {
      const b = document.createElement('button');
      b.textContent = LESSONS[i].title;
      if (i === cur) b.classList.add('on');
      if (lessonComplete(LESSONS[i])) b.classList.add('done');
      b.onclick = () => renderLesson(i);
      items.appendChild(b);
    });
  });
};

/* ---------- extras added to each lesson ---------- */
const baseRenderLesson = renderLesson;
renderLesson = function (i) {
  baseRenderLesson(i);
  const l = LESSONS[i], el = $('#lesson'), code = $('#code');

  /* saved code */
  if (S.code[l.id] !== undefined) code.value = S.code[l.id];
  const keep = () => { S.code[l.id] = code.value; save(); };
  code.addEventListener('input', keep);
  code.addEventListener('keydown', e => {
    if (e.key === 'Tab') keep();
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); $('#check').click(); }
  });
  $('#reset').addEventListener('click', keep);

  /* hints first, solution last */
  let hint = 0;
  const hints = HINTS[l.id] || [];
  const hintButton = document.createElement('button');
  hintButton.className = 'ghost';
  hintButton.textContent = 'Hint';
  const hintText = document.createElement('p');
  hintText.className = 'hint';
  hintText.hidden = true;
  hintButton.onclick = () => {
    if (!hints.length) return;
    hintText.textContent = hints[Math.min(hint++, hints.length - 1)];
    hintText.hidden = false;
  };
  $('#solution').before(hintButton);
  $('#out').before(hintText);
  $('#solution').onclick = () => {
    if (!confirm('Show the solution? Try a hint first. You can still type it yourself afterwards.')) return;
    S.peeked[l.id] = true;
    code.value = l.practical.solution;
    keep();
  };

  /* quiz, notes, next and previous */
  const extra = document.createElement('div');
  extra.innerHTML = `<div class="practical" id="quiz"></div>
    <div class="practical"><h3>My notes</h3><textarea id="notes" rows="3" placeholder="Explain this lesson in your own words"></textarea></div>
    <div class="row between"><button id="prev" class="ghost">◀ Previous</button><button id="next">Next lesson ▶</button></div>`;
  el.appendChild(extra);
  renderQuiz(l, $('#quiz'));
  $('#notes').value = S.notes[l.id] || '';
  $('#notes').oninput = e => { S.notes[l.id] = e.target.value; save(); };
  $('#prev').disabled = i === 0;
  $('#next').disabled = i === LESSONS.length - 1;
  $('#prev').onclick = () => { renderLesson(i - 1); window.scrollTo(0, 0); };
  $('#next').onclick = () => { renderLesson(i + 1); window.scrollTo(0, 0); };
};

const baseMarkDone = markDone;
markDone = function (id) {
  const first = !done.includes(id);
  baseMarkDone(id);
  if (first) addXp(S.peeked[id] ? 10 : 50); else active();
  renderList();
};

/* ---------- plain-language help for Python errors ---------- */
const ERROR_HELP = [
  [/IndentationError/, 'Check the spaces at the start of the line. Lines inside if, for, def and try need 4 spaces.'],
  [/SyntaxError/, 'Python could not read the code. Look for a missing colon, bracket or quote on that line or the one above.'],
  [/NameError/, 'A name is used before it exists. Check the spelling and capital letters.'],
  [/TypeError/, 'Two kinds of value do not fit together, for example text + number. Convert with int() or str(). Also check that your function returns something.'],
  [/ValueError/, 'The value has the right type but cannot be used, such as int("abc").'],
  [/IndexError/, 'You asked for a position that does not exist. The last position is len(list) - 1.'],
  [/KeyError/, 'That key is not in the dictionary. Use .get(key, default).'],
  [/AssertionError/, 'One of the assert tests failed: your function gave a different answer.'],
  [/ZeroDivisionError/, 'You divided by zero.']
];
const baseRunPython = runPython;
runPython = async function (code, setMsg) {
  const r = await baseRunPython(code, setMsg);
  if (!r.ok) {
    const help = ERROR_HELP.find(([re]) => re.test(r.out));
    if (help) r.out += '\n\nWhat this means: ' + help[1];
  }
  return r;
};

/* ---------- saving images inside the Android app ---------- */
const baseDownload = download;
download = function (blob, name) {
  const cap = window.Capacitor;
  const P = cap && cap.isNativePlatform && cap.isNativePlatform() && cap.Plugins;
  if (!P || !P.Filesystem || !P.Share) { baseDownload(blob, name); return; }
  const reader = new FileReader();
  reader.onload = async () => {
    try {
      const file = await P.Filesystem.writeFile({ path: name, data: reader.result.split(',')[1], directory: 'CACHE' });
      await P.Share.share({ title: name, url: file.uri });
    } catch (e) {
      if (!/cancel/i.test(e.message || '')) alert('Could not save the image: ' + (e.message || e));
    }
  };
  reader.readAsDataURL(blob);
};

/* ---------- home ---------- */
function renderHome() {
  const n = completed(), pct = Math.round(100 * n / LESSONS.length);
  const next = LESSONS.findIndex(l => !lessonComplete(l));
  const due = dueCards().length;
  $('#home').innerHTML = `
    <div class="panel hero">
      <h2>Software development course</h2>
      <div class="bar" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><span style="width:${pct}%"></span></div>
      <p>${n} of ${LESSONS.length} lessons complete (${pct}%)</p>
      <div class="stats">
        <div><b>${level()}</b><small>level</small></div><div><b>${S.xp}</b><small>XP</small></div>
        <div><b>${streak()}</b><small>day streak</small></div><div><b>${due}</b><small>to review</small></div>
      </div>
      <div class="row">
        ${next >= 0 ? `<button id="resume">${n ? 'Continue' : 'Start'}: ${mdEsc(LESSONS[next].title)}</button>` : '<button id="toExam">Take the final exam</button>'}
        ${due ? '<button id="toReview" class="ghost">Review now</button>' : ''}
      </div>
    </div>
    <div class="panel"><h2>Your path</h2>
      <p class="muted">A lesson turns green when you pass both its practical and its quiz.</p>
      ${UNITS.map(u => `<h3>${u.name}</h3><div class="path">${u.ids.map(id => {
        const i = LESSONS.findIndex(l => l.id === id), l = LESSONS[i];
        const cls = lessonComplete(l) ? 'full' : (done.includes(id) || S.quiz[id] ? 'part' : '');
        return `<button class="node ${cls}" data-lesson="${i}">${mdEsc(l.title)}</button>`;
      }).join('')}</div>`).join('')}
      <h3>Unit 3: Build real apps</h3>
      <p>Follow the step-by-step guides for Android Studio and Visual Studio.</p>
      <button id="toBuild" class="ghost">Open the guides</button>
    </div>
    <div class="panel"><h2>Final exam and certificate</h2>
      <p>${EXAM_SIZE} random questions from the whole course. Pass mark ${PASS_EXAM}%.${S.exam ? ` Your best score: <strong>${S.exam.best}%</strong>.` : ''}</p>
      <div class="row"><button id="startExam">Start the exam</button></div>
      <div id="certificate"></div>
      <div id="exam"></div>
    </div>
    <div class="panel"><h2>Back up my progress</h2>
      <p class="muted">Progress is stored only on this device. Save the backup text somewhere safe before you uninstall or change phones.</p>
      <div class="row"><button id="backup" class="ghost">Make backup</button><button id="restore" class="ghost">Restore from text</button></div>
      <textarea id="backupText" rows="3" placeholder="Backup text"></textarea>
      <p id="backupMsg" class="muted"></p>
    </div>`;
  const open = i => { gotoTab('lessons'); renderLesson(i); window.scrollTo(0, 0); };
  if ($('#resume')) $('#resume').onclick = () => open(next);
  if ($('#toExam')) $('#toExam').onclick = () => startExam();
  if ($('#toReview')) $('#toReview').onclick = () => gotoTab('review');
  $('#home').querySelectorAll('[data-lesson]').forEach(b => { b.onclick = () => open(+b.dataset.lesson); });
  $('#toBuild').onclick = () => gotoTab('build');
  $('#startExam').onclick = () => startExam();
  $('#backup').onclick = makeBackup;
  $('#restore').onclick = restoreBackup;
  if (S.exam && S.exam.best >= PASS_EXAM) renderCertificate();
}

/* ---------- final exam ---------- */
function startExam() {
  const picks = shuffle(allQuestions()).slice(0, EXAM_SIZE);
  const answers = new Array(picks.length).fill(null);
  const host = $('#exam');
  host.innerHTML = '';
  picks.forEach((c, i) => host.appendChild(questionBox(c, i + 1, ok => { answers[i] = ok; }, false)));
  const submit = document.createElement('button');
  submit.textContent = 'Submit exam';
  const result = document.createElement('div');
  result.className = 'result';
  host.append(submit, result);
  submit.onclick = () => {
    const left = answers.filter(a => a === null).length;
    if (left) { result.className = 'result bad'; result.textContent = `${left} question(s) still unanswered.`; return; }
    const score = Math.round(100 * answers.filter(Boolean).length / answers.length);
    const passedBefore = S.exam && S.exam.best >= PASS_EXAM;
    picks.forEach((c, i) => schedule(c.key, answers[i]));
    if (!S.exam || score > S.exam.best) S.exam = { best: score, date: dayString() };
    if (score >= PASS_EXAM && !passedBefore) addXp(200); else active();
    renderHome();
    $('#exam').innerHTML = `<div class="result ${score >= PASS_EXAM ? 'ok' : 'bad'}">You scored ${score}%. ${score >= PASS_EXAM ? 'You passed!' : 'Use Review to practise the ones you missed, then try again.'}</div>`;
  };
  host.scrollIntoView({ behavior: 'smooth' });
}

function renderCertificate() {
  const host = $('#certificate');
  host.innerHTML = `<div class="row"><label>Your name <input id="certName" type="text" maxlength="40"></label><button id="certSave">Save certificate</button></div>
    <canvas id="cert" width="1200" height="800"></canvas>`;
  const input = $('#certName');
  input.value = S.name;
  const draw = () => {
    const c = $('#cert'), g = c.getContext('2d');
    g.fillStyle = '#0b1020'; g.fillRect(0, 0, 1200, 800);
    g.strokeStyle = '#5ee0ff'; g.lineWidth = 6; g.strokeRect(30, 30, 1140, 740);
    g.textAlign = 'center';
    g.fillStyle = '#ffd166'; g.font = 'bold 54px sans-serif'; g.fillText('Certificate of Completion', 600, 180);
    g.fillStyle = '#e8ebf2'; g.font = '30px sans-serif'; g.fillText('This records that', 600, 280);
    g.font = 'bold 60px serif'; g.fillText(S.name || 'Your Name', 600, 380);
    g.font = '30px sans-serif';
    g.fillText('passed the Study Studio software development exam', 600, 470);
    g.fillText(`Score ${S.exam.best}%  ·  ${S.exam.date}`, 600, 525);
    g.fillStyle = '#9aa3b5'; g.font = '22px sans-serif'; g.fillText('A self-study record. It is not an accredited qualification.', 600, 700);
  };
  input.oninput = () => { S.name = input.value; save(); draw(); };
  $('#certSave').onclick = () => $('#cert').toBlob(b => download(b, 'study-studio-certificate.png'));
  draw();
}

/* ---------- backup ---------- */
const BACKUP_KEYS = ['studio-done', 'studio-steps', STORE];
function makeBackup() {
  save();
  const data = {};
  BACKUP_KEYS.forEach(k => { try { data[k] = localStorage.getItem(k); } catch (e) { data[k] = null; } });
  const t = $('#backupText');
  t.value = JSON.stringify(data);
  t.select();
  const msg = $('#backupMsg');
  msg.textContent = 'Copy this text and keep it safe.';
  if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(() => { msg.textContent = 'Copied. Paste it into a note or an email to yourself.'; }, () => {});
}
function restoreBackup() {
  const msg = $('#backupMsg');
  try {
    const data = JSON.parse($('#backupText').value);
    const found = BACKUP_KEYS.filter(k => typeof data[k] === 'string');
    if (!found.length) throw new Error('empty');
    found.forEach(k => JSON.parse(data[k]));
    if (!confirm('Replace the progress on this device with the backup?')) return;
    found.forEach(k => localStorage.setItem(k, data[k]));
    location.reload();
  } catch (e) {
    msg.textContent = 'That is not a valid backup text.';
  }
}

/* ---------- review tab ---------- */
function renderReview() {
  const due = shuffle(dueCards()).slice(0, 10);
  const host = $('#review');
  host.innerHTML = `<div class="panel"><h2>Review</h2>
    <p class="muted">Questions come back after 1, 3, 7, 14 and 30 days. Ones you miss come back today. This is how you keep what you learn.</p>
    <div id="rqs"></div><div class="row"><button id="more" class="ghost">Next set</button></div></div>`;
  if (!due.length) {
    $('#rqs').textContent = Object.keys(S.cards).length ? 'Nothing is due today. Well done! Come back tomorrow.' : 'Answer a lesson quiz first. Its questions will show up here.';
    $('#more').hidden = true;
    return;
  }
  due.forEach((c, i) => {
    const box = questionBox(c, i + 1, ok => { schedule(c.key, ok); if (ok) addXp(5); else active(); });
    const from = document.createElement('small');
    from.className = 'muted';
    from.textContent = 'From: ' + c.lesson.title;
    box.prepend(from);
    $('#rqs').appendChild(box);
  });
  $('#more').onclick = renderReview;
}

/* ---------- start ---------- */
document.querySelector('#tabs [data-tab="home"]').addEventListener('click', renderHome);
document.querySelector('#tabs [data-tab="review"]').addEventListener('click', renderReview);
$('#list').innerHTML = '';
renderLesson(Math.max(0, LESSONS.findIndex(l => !lessonComplete(l))));
updateProgress();
renderHome();
