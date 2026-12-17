import { buildDraft, buildFollowUp, followUpTopics, getGuidance } from './guide.js';

const main = document.querySelector('#main');
const title = document.querySelector('#page-title');
const switchLink = document.querySelector('#flow-switch');
const symptoms = document.querySelector('#symptoms');
const guidance = document.querySelector('#guidance');
const reply = document.querySelector('#bank-reply');
const letter = document.querySelector('#letter');
const followUp = document.querySelector('#follow-up');
const followStatus = document.querySelector('#follow-status');
const steps = document.querySelector('.steps');
const notes = document.querySelector('#notes');
const draft = document.querySelector('#draft');
const state = document.querySelector('#export-status');
const back = letter.querySelector('[data-step]');
const topics = document.querySelector('#missing-topics');
const urgent = document.querySelector('.urgent-entry');
const printLetter = document.querySelector('#print-letter');

const fresh = stage => ({ stage, key: null, baseline: '', text: '' });
const flows = { first: fresh('symptoms'), reply: fresh('bank-reply') };
const modeFromLocation = () => location.hash === '#bank-reply' ? 'reply' : 'first';
let mode = modeFromLocation();

for (const [key, name] of Object.entries(followUpTopics)) {
  const box = document.createElement('input');
  box.type = 'checkbox';
  box.name = 'missing';
  box.value = key;
  const label = document.createElement('label');
  label.className = 'choice compact';
  label.append(box, document.createTextNode(name));
  topics.append(label);
}

function show({ focus = true, switching = false } = {}) {
  const { stage, text } = flows[mode];
  const replying = mode === 'reply';
  for (const panel of [symptoms, guidance, reply, letter]) panel.hidden = panel.id !== stage;
  main.dataset.stage = stage;
  title.textContent = replying ? 'Mam odpowiedź banku' : 'Bank zablokował Ci dostęp do pieniędzy?';
  switchLink.textContent = replying ? 'Pierwsze pismo' : 'Mam odpowiedź banku';
  switchLink.hash = replying ? '#first-letter' : '#bank-reply';
  urgent.hidden = replying;
  steps.hidden = replying;
  const index = ['symptoms', 'guidance', 'letter'].indexOf(stage);
  Array.from(steps.children).forEach((item, i) => {
    if (!replying && i === index) item.setAttribute('aria-current', 'step');
    else item.removeAttribute('aria-current');
  });
  document.querySelector('#letter-heading').textContent = replying
    ? 'Sprawdź uzupełnienie przed wysłaniem' : 'Sprawdź szkic przed wysłaniem';
  back.textContent = replying ? 'Wróć do pytań' : 'Wstecz';
  state.textContent = '';
  clearPrint();
  draft.value = stage === 'letter' ? text : '';
  if (focus) {
    const heading = document.getElementById(stage).querySelector('h2');
    heading.focus({ preventScroll: true });
    (switching ? main : heading).scrollIntoView({ block: 'start' });
  }
}

function openDraft(key, content) {
  const flow = flows[mode];
  if (key !== flow.key) {
    if (flow.key !== null && flow.text !== flow.baseline &&
        !window.confirm('Zmiana pytań zastąpi tekst, który już edytowano. Kontynuować?')) return;
    Object.assign(flow, { key, baseline: content, text: content });
  }
  flow.stage = 'letter';
  show();
}

draft.addEventListener('input', () => { flows[mode].text = draft.value; });

symptoms.addEventListener('submit', event => {
  event.preventDefault();
  const advice = getGuidance(new FormData(symptoms).get('symptom'));
  document.querySelector('#route-title').textContent = advice.title;
  document.querySelector('#route-instruction').textContent = advice.action;
  document.querySelector('#route-limit').textContent = advice.limit;
  document.querySelector('#checklist').replaceChildren(...advice.records.map(item => {
    const row = document.createElement('li');
    row.textContent = item;
    return row;
  }));
  flows.first.stage = 'guidance';
  show();
});

guidance.addEventListener('submit', event => {
  event.preventDefault();
  const values = new FormData(guidance);
  const input = {
    symptom: new FormData(symptoms).get('symptom'),
    kind: values.get('kind'),
    notes: notes.value,
    additional: values.getAll('additional'),
  };
  openDraft(JSON.stringify(input), buildDraft(input));
});

followUp.addEventListener('change', () => { followStatus.textContent = ''; });
followUp.addEventListener('submit', event => {
  event.preventDefault();
  const missing = new FormData(followUp).getAll('missing');
  const content = buildFollowUp(missing);
  if (!content) {
    followStatus.textContent = 'Zaznacz przynajmniej jedno pytanie.';
    topics.querySelector('input').focus();
    return;
  }
  openDraft(JSON.stringify(missing), content);
});

guidance.querySelector('[data-step]').addEventListener('click', () => {
  flows.first.stage = 'symptoms';
  show();
});
back.addEventListener('click', () => {
  flows[mode].stage = mode === 'reply' ? 'bank-reply' : 'guidance';
  show();
});

function preparePrint() {
  const valid = !letter.hidden && draft.value.trim() !== '';
  document.body.classList.toggle('print-letter-only', valid);
  printLetter.textContent = valid ? draft.value : '';
}

function clearPrint() {
  document.body.classList.remove('print-letter-only');
  printLetter.textContent = '';
}

window.addEventListener('beforeprint', preparePrint);
window.addEventListener('afterprint', clearPrint);
document.querySelector('#print').addEventListener('click', () => {
  if (!draft.value.trim()) {
    state.textContent = 'Szkic jest pusty. Wpisz treść przed wydrukiem.';
    draft.focus();
    return;
  }
  state.textContent = '';
  preparePrint();
  window.print();
});

function resetFlow(target) {
  if (target === 'first') {
    symptoms.reset();
    guidance.reset();
    document.querySelector('#starter-notes').open = false;
    document.querySelector('#extra-topics').open = false;
    flows.first = fresh('symptoms');
  } else {
    followUp.reset();
    followStatus.textContent = '';
    flows.reply = fresh('bank-reply');
  }
}
function resetPage() {
  resetFlow('first');
  resetFlow('reply');
  draft.value = '';
  mode = modeFromLocation();
}
document.querySelector('#reset').addEventListener('click', () => {
  resetFlow(mode);
  draft.value = '';
  show();
});

window.addEventListener('hashchange', () => {
  if (!['', '#first-letter', '#bank-reply'].includes(location.hash)) return;
  const next = modeFromLocation();
  if (next === mode) return;
  mode = next;
  show({ switching: true });
});
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    resetPage();
    show({ focus: false });
  }
});
resetPage();
document.querySelector('#fallback').hidden = true;
switchLink.hidden = false;
show({ focus: mode === 'reply', switching: mode === 'reply' });
