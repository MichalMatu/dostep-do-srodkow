import { buildDraft, getGuidance } from './guide.js';

const forms = [document.querySelector('#symptoms'), document.querySelector('#guidance'), document.querySelector('#letter')];
const steps = [...document.querySelectorAll('.steps li')];
const notes = document.querySelector('#notes');
const draft = document.querySelector('#draft');
const state = document.querySelector('#export-status');
let lastInputs = null;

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
  };
  const key = JSON.stringify(input);
  if (key !== lastInputs) draft.value = buildDraft(input);
  lastInputs = key;
  state.textContent = '';
  step(2);
});

for (const button of document.querySelectorAll('[data-step]')) {
  button.addEventListener('click', () => step(Number(button.dataset.step)));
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
  link.download = 'pismo-do-instytucji.txt';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  state.textContent = 'Rozpoczęto pobieranie pliku TXT.';
});

function clear() {
  forms[0].reset();
  forms[1].reset();
  notes.value = '';
  draft.value = '';
  lastInputs = null;
  document.querySelector('#starter-notes').open = false;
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
