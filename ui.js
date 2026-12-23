/* Screen behaviour: which tab is highlighted, the Read / Practise / Quiz parts of a lesson,
   and the Sound / Pictures switch in Labs. */

/* current tab */
document.querySelectorAll('#tabs button').forEach(b => b.addEventListener('click', () => {
  const view = b.dataset.tab;
  document.body.dataset.view = view;
  const main = { lessons: 'home', picture: 'sound' }[view] || view;
  document.querySelectorAll('#tabs button').forEach(x => {
    if (x.dataset.tab === main) x.setAttribute('aria-current', 'page'); else x.removeAttribute('aria-current');
  });
  window.scrollTo(0, 0);
}));
document.querySelector('#tabs [data-tab="home"]').setAttribute('aria-current', 'page');
document.querySelectorAll('.switch [data-lab]').forEach(b => { b.onclick = () => gotoTab(b.dataset.lab); });

/* lesson parts */
let part = 'read', partLesson = null;
function showPart(name) {
  part = name;
  document.querySelectorAll('#lesson .seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.part === name));
  document.querySelectorAll('#lesson [data-panel]').forEach(p => { p.hidden = p.dataset.panel !== name; });
}
function arrangeLesson() {
  const el = $('#lesson'), l = LESSONS[cur];
  if (l.id !== partLesson) { part = 'read'; partLesson = l.id; }
  const title = el.querySelector('h2'), bar = el.querySelector('.audiobar'), practice = $('#run').closest('.practical');
  const extra = $('#quiz').parentElement, nav = $('#prev').parentElement, notes = $('#notes').parentElement;

  const settings = document.createElement('details');
  settings.innerHTML = '<summary>Voice and speed</summary>';
  bar.querySelectorAll('label').forEach(x => settings.appendChild(x));
  bar.appendChild(settings);

  const panel = name => { const d = document.createElement('div'); d.dataset.panel = name; return d; };
  const read = panel('read'), practise = panel('practise'), quiz = panel('quiz');
  [...el.children].forEach(c => { if (c !== title && c !== practice && c !== extra) read.appendChild(c); });
  notes.querySelector('h3').textContent = 'My notes';
  read.appendChild(notes);
  practice.querySelector('h3').textContent = 'Your task';
  practise.appendChild(practice);
  quiz.appendChild($('#quiz'));
  extra.remove();

  const back = document.createElement('button');
  back.className = 'back';
  back.textContent = 'All lessons';
  back.onclick = () => gotoTab('home');
  const seg = document.createElement('div');
  seg.className = 'seg';
  seg.setAttribute('role', 'tablist');
  seg.innerHTML = [['read', 'Read'], ['practise', 'Practise'], ['quiz', 'Quiz']]
    .map(([k, t]) => `<button role="tab" data-part="${k}">${t}</button>`).join('');
  seg.onclick = e => { const b = e.target.closest('button'); if (b) showPart(b.dataset.part); };

  el.prepend(back);
  el.append(seg, read, practise, quiz, nav);
  el.insertBefore(title, seg);
  showPart(part);
}
const plainRenderLesson = renderLesson;
renderLesson = function (i) { plainRenderLesson(i); arrangeLesson(); };

renderLesson(cur);
