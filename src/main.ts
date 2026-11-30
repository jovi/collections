import './site.css';

const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-filter]')];
const cards = [...document.querySelectorAll<HTMLElement>('[data-project-type]')];
const count = document.querySelector<HTMLElement>('.count');
const empty = document.querySelector<HTMLElement>('.empty');

for (const button of buttons) {
  button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    for (const item of buttons) item.setAttribute('aria-pressed', String(item === button));
    for (const card of cards) card.hidden = filter !== 'all' && card.dataset.projectType !== filter;
    const visible = cards.filter(card => !card.hidden).length;
    if (count) count.textContent = `${visible} ${visible === 1 ? 'project' : 'projects'}`;
    if (empty) empty.hidden = visible > 0;
  });
}

const lightbox = document.querySelector<HTMLDialogElement>('.lightbox');
if (lightbox && typeof lightbox.showModal === 'function') {
  const image = lightbox.querySelector('img')!;
  lightbox.querySelector('button')!.addEventListener('click', () => lightbox.close());
  lightbox.addEventListener('click', event => {
    if (event.target === lightbox) lightbox.close();
  });
  for (const link of document.querySelectorAll<HTMLAnchorElement>('.image-zoom')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      image.alt = link.querySelector('img')!.alt;
      image.src = link.href;
      lightbox.showModal();
    });
  }
}

const model = document.querySelector<HTMLElement>('[data-model]');
if (model) {
  const load = model.querySelector<HTMLButtonElement>('[data-load]')!;
  const reset = model.querySelector<HTMLButtonElement>('[data-reset]')!;
  const status = model.querySelector<HTMLElement>('[role="status"]')!;
  const stage = model.querySelector<HTMLElement>('.model-stage')!;
  const poster = model.querySelector<HTMLElement>('.model-poster')!;

  load.addEventListener('click', async () => {
    load.disabled = true;
    status.textContent = 'Loading model…';
    try {
      const { mountModel } = await import('./model');
      const controls = await mountModel(stage, model.dataset.model!);
      poster.hidden = true;
      load.hidden = true;
      reset.hidden = false;
      reset.addEventListener('click', controls.reset);
      status.textContent = 'Drag to rotate. Scroll or pinch to zoom.';
    } catch (error) {
      console.error(error);
      load.disabled = false;
      status.textContent = 'Could not load 3D. Check that WebGL is available and try again.';
    }
  });
}
