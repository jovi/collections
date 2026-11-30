import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const root = resolve('public/works');
const base = process.env.PAGES_BASE || '/';
if (!/^\/(?:[a-z0-9._-]+\/)*$/i.test(base)) throw new Error('Invalid PAGES_BASE');

const labels = { image: 'Image', model: '3D Model', demo: 'Interactive' };
const escape = value => String(value).replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[char]);
const url = (slug, file) => escape(`${base}works/${slug}/${file.split('/').map(encodeURIComponent).join('/')}`);
const page = slug => `${base}projects/${slug}/`;
const validText = value => typeof value === 'string' && value.trim() !== '';

async function requireFile(directory, filename) {
  if (!validText(filename) || filename.includes('\\')) throw new Error('Invalid resource path');
  const file = resolve(directory, filename);
  if (!file.startsWith(directory + sep) || !(await stat(file)).isFile()) {
    throw new Error(`Expected a file within the project directory: ${filename}`);
  }
}

const entries = await readdir(root, { withFileTypes: true });
const projects = await Promise.all(entries.filter(entry => entry.isDirectory()).map(async ({ name: slug }) => {
  try {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error('Use a lowercase, hyphen-separated folder name');
    const directory = resolve(root, slug);
    const data = JSON.parse(await readFile(resolve(directory, 'project.json'), 'utf8'));
    if (!Object.hasOwn(labels, data.type)) throw new Error('Unknown project type');
    if (![data.title, data.coverAlt, data.description].every(validText)) throw new Error('Add a title, coverAlt, and description');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data.date) || new Date(data.date).toISOString().slice(0, 10) !== data.date) {
      throw new Error('Use a valid date in YYYY-MM-DD format');
    }
    await requireFile(directory, data.cover);
    if (data.type === 'image') {
      if (!Array.isArray(data.images) || !data.images.length) throw new Error('Add at least one image');
      await Promise.all(data.images.map(async image => {
        if (!validText(image.alt)) throw new Error('Each image needs alt text');
        await requireFile(directory, image.file);
      }));
    }
    if (data.type === 'model') {
      await requireFile(directory, data.model);
      if (!/\.glb$/i.test(data.model)) throw new Error('Use a .glb model');
    }
    if (data.type === 'demo') {
      if (data.demo === '/demos/wave-field/') await requireFile(resolve('demos/wave-field'), 'index.html');
      else if (validText(data.demo) && !data.demo.startsWith('/') && data.demo.endsWith('/index.html')) {
        await requireFile(directory, data.demo);
      } else throw new Error('Provide a demo entry such as demo/index.html');
    }
    return { ...data, slug };
  } catch (error) {
    throw new Error(`${slug}: ${error.message}`, { cause: error });
  }
}));
projects.sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

function layout(title, description, body) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="${escape(description)}">
  <meta name="theme-color" content="#f7f6f2">
  <title>${escape(title)}</title>
  <script type="module" src="/src/main.ts"></script>
</head>
<body>
  <header class="site-header"><div class="wrap header-inner">
    <a class="wordmark" href="${base}"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>Collections</a>
    <a class="header-link" href="https://github.com/jovi/collections">GitHub</a>
  </div></header>
  ${body}
  <footer class="site-footer"><div class="wrap footer-inner"><span>Collections</span><a href="https://github.com/jovi/collections/blob/main/README.md">Add a project</a></div></footer>
</body>
</html>`;
}

function card(project, index) {
  const { slug, cover, coverAlt, title, type } = project;
  return `<article class="card" data-project-type="${type}">
    <a href="${page(slug)}">
      <div class="card-image"><img src="${url(slug, cover)}" alt="${escape(coverAlt)}" ${index > 2 ? 'loading="lazy"' : ''} decoding="async" width="960" height="720"></div>
      <div class="card-heading"><h2>${escape(title)}</h2><span aria-hidden="true" class="card-open">↗</span></div>
      <p class="type">${labels[type]}</p>
    </a>
  </article>`;
}

function detail(project) {
  const { slug, title, description, type, cover, coverAlt } = project;
  const coverImage = `<img class="detail-cover" src="${url(slug, cover)}" alt="${escape(coverAlt)}">`;
  let content;
  if (type === 'image') {
    content = `<div class="image-series">${project.images.map(({ file, alt }) => `
      <a class="image-zoom" href="${url(slug, file)}" aria-label="Enlarge image: ${escape(alt)}">
        <img src="${url(slug, file)}" alt="${escape(alt)}" decoding="async">
      </a>`).join('')}</div>
      <dialog class="lightbox" aria-label="Enlarged image"><button type="button" autofocus>Close</button><img alt=""></dialog>`;
  } else if (type === 'model') {
    content = `<div class="model" data-model="${url(slug, project.model)}">
      <div class="model-poster">${coverImage}</div><div class="model-stage" hidden></div>
      <div class="model-controls"><button type="button" data-load>Load 3D</button><button type="button" data-reset hidden>Reset view</button><span role="status"></span></div>
    </div>`;
  } else {
    const demoUrl = project.demo.startsWith('/') ? `${base}${project.demo.slice(1)}` : url(slug, project.demo);
    content = `<a class="demo-cover" href="${demoUrl}" aria-label="Run demo: ${escape(title)}">${coverImage}</a>
      <p><a class="action" href="${demoUrl}">Run demo</a></p>`;
  }
  return layout(`${title} · Collections`, description, `<main class="wrap detail">
    <a class="back" href="${base}">All projects</a>
    <div class="detail-heading"><p class="type">${labels[type]}</p><h1>${escape(title)}</h1><p class="intro">${escape(description)}</p></div>
    ${content}
  </main>`);
}

await rm('projects', { recursive: true, force: true });
await mkdir('projects');
const home = `<main class="wrap gallery">
  <section class="hero"><h1>Collections<span>.</span></h1><p>Images, 3D objects, and experiments on the web.</p></section>
  <section class="works" aria-label="Projects">
    <div class="collection-bar"><div class="filters" role="group" aria-label="Filter by project type">
      <button type="button" aria-pressed="true" data-filter="all">All work</button>
      ${Object.entries(labels).map(([type, label]) => `<button type="button" aria-pressed="false" data-filter="${type}">${label}</button>`).join('')}
    </div><p class="count" role="status">${projects.length} projects</p></div>
    <div class="grid">${projects.map(card).join('')}</div>
    <p class="empty" ${projects.length ? 'hidden' : ''}>No projects in this category yet.</p>
  </section>
</main>`;
await writeFile('index.html', layout('Collections', 'A gallery of images, 3D objects, and experiments on the web.', home));
await Promise.all(projects.map(async project => {
  const dir = `projects/${project.slug}`;
  await mkdir(dir);
  await writeFile(`${dir}/index.html`, detail(project));
}));
