import { buildDraft, buildFollowUp, followUpTopics, getGuidance } from './guide.js';

const forms = [document.querySelector('#symptoms'), document.querySelector('#guidance'), document.querySelector('#letter')];
const steps = [...document.querySelectorAll('.steps li')];
const notes = document.querySelector('#notes');
const draft = document.querySelector('#draft');
const state = document.querySelector('#export-status');
const followUp = document.querySelector('#follow-up');
const followStatus = document.querySelector('#follow-status');
const back = document.querySelector('#letter [data-step]');
const topics = document.querySelector('#missing-topics');
let exportingFollowUp = false;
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
followUp.hidden = false;
let draftKey = null;
let draftBaseline = '';

function activateDraft(key, content) {
  if (key === draftKey) return true;
  if (draftKey !== null && draft.value !== draftBaseline &&
      !window.confirm('Zmiana pisma zastąpi tekst, który już edytowano. Kontynuować?')) return false;
  draftKey = key;
  draftBaseline = content;
  draft.value = content;
  return true;
}

function step(index) {
  forms.forEach((section, i) => { section.hidden = i !== index; });
  steps.forEach((element, i) => {
    if (i === index) element.setAttribute('aria-current', 'step');
    else element.removeAttribute('aria-current');
  });
  const heading = forms[index].querySelector('h2');
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: 'center' });
}

function selected(form, field) {
  return new FormData(form).get(field);
}

forms[0].addEventListener('submit', event => {
  event.preventDefault();
  const advice = getGuidance(selected(forms[0], 'symptom'));
  document.querySelector('#route-title').textContent = advice.title;
  document.querySelector('#route-instruction').textContent = advice.action;
  document.querySelector('#route-limit').textContent = advice.limit;
  document.querySelector('#checklist').replaceChildren(...advice.records.map(item => {
    const row = document.createElement('li');
    row.textContent = item;
    return row;
  }));
  step(1);
});

forms[1].addEventListener('submit', event => {
  event.preventDefault();
  const input = {
    symptom: selected(forms[0], 'symptom'),
    kind: selected(forms[1], 'kind'),
    notes: notes.value,
    additional: new FormData(forms[1]).getAll('additional'),
  };
  const key = 'first:' + JSON.stringify(input);
  if (!activateDraft(key, buildDraft(input))) return;
  exportingFollowUp = false;
  back.textContent = 'Wstecz';
  state.textContent = '';
  step(2);
});

followUp.addEventListener('submit', event => {
  event.preventDefault();
  const missing = new FormData(followUp).getAll('missing');
  const next = buildFollowUp(missing);
  if (!next) {
    followStatus.hidden = false;
    followStatus.textContent = 'Zaznacz przynajmniej jedną kwestię, której odpowiedź nie wyjaśnia.';
    topics.querySelector('input').focus();
    return;
  }
  if (!activateDraft('follow:' + JSON.stringify(missing), next)) return;
  exportingFollowUp = true;
  back.textContent = 'Wróć do odpowiedzi banku';
  followStatus.hidden = true;
  state.textContent = '';
  step(2);
});

for (const button of document.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => {
    if (button === back && exportingFollowUp) {
      // Keep the draft in the same card; returning to the topic list does not erase it.
      followUp.querySelector('input').focus();
      return;
    }
    step(Number(button.dataset.step));
  });
}

document.querySelector('#copy').addEventListener('click', async () => {
  if (!draft.value.trim()) {
    state.textContent = 'Szkic jest pusty. Wpisz treść przed skopiowaniem.';
    draft.focus();
    return;
  }
  try {
    await navigator.clipboard.writeText(draft.value);
    state.textContent = 'Skopiowano treść pisma.';
  } catch {
    draft.focus();
    draft.select();
    state.textContent = 'Tekst zaznaczony. Skopiuj go poleceniem kopiowania w przeglądarce.';
  }
});

document.querySelector('#download').addEventListener('click', () => {
  if (!draft.value.trim()) {
    state.textContent = 'Szkic jest pusty. Wpisz treść przed pobraniem.';
    draft.focus();
    return;
  }
  const link = document.createElement('a');
  const url = URL.createObjectURL(new Blob([draft.value], { type: 'text/plain;charset=utf-8' }));
  link.href = url;
  link.download = exportingFollowUp ? 'uzupelnienie-odpowiedzi.txt' : 'pismo-do-instytucji.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  state.textContent = 'Rozpoczęto pobieranie pliku TXT.';
});

const printLetter = document.querySelector('#print-letter');

function preparePrint() {
  const valid = !forms[2].hidden && draft.value.trim() !== '';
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
  preparePrint();
  window.print();
});

function clear() {
  forms[0].reset();
  forms[1].reset();
  followUp.reset();
  clearPrint();
  followStatus.textContent = '';
  followStatus.hidden = true;
  exportingFollowUp = false;
  back.textContent = 'Wstecz';
  notes.value = '';
  draft.value = '';
  draftKey = null;
  draftBaseline = '';
  document.querySelector('#starter-notes').open = false;
  document.querySelector('#extra-topics').open = false;
  state.textContent = '';
}

document.querySelector('#reset').addEventListener('click', () => {
  clear();
  step(0);
});

window.addEventListener('pageshow', event => {
  if (event.persisted) {
    clear();
    step(0);
  }
});
clear();
document.querySelector("#fallback").hidden = true;
document.querySelector(".steps").hidden = false;
forms[0].hidden = false;
