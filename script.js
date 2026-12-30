'use strict';

// Core content and links work without JavaScript. This adds filtering and figure previews.
const filterBar = document.querySelector('.filters');
const filters = document.querySelectorAll('[data-filter]');
const papers = [...document.querySelectorAll('.paper[data-category]')];
const groups = [...document.querySelectorAll('.research-group')];
if (filterBar && papers.length) filterBar.hidden = false;
filters.forEach(button => {
  button.addEventListener('click', () => {
    const category = button.dataset.filter;
    filters.forEach(filter => filter.setAttribute('aria-pressed', String(filter === button)));
    let visible = 0;
    papers.forEach(paper => {
      const show = category === 'all' || paper.dataset.category.split(' ').includes(category);
      paper.hidden = !show;
      if (!show) paper.querySelectorAll('video').forEach(video => video.pause());
      if (show) visible++;
    });
    groups.forEach(group => { group.hidden = !group.querySelector('.paper:not([hidden])'); });
    const thesis = document.querySelector('#research .thesis');
    if (thesis) thesis.hidden = !['all','nlp'].includes(category);
    const status = document.getElementById('filter-status');
    if (status) status.textContent = `${visible} research ${visible === 1 ? 'project' : 'projects'} shown.`;
  });
});

// Reveal a specific project if a deep link points to an entry hidden by a filter.
function revealHashTarget() {
  let target;
  try { target = document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch { return; }
  if (target && target.matches('.paper[hidden]')) {
    document.querySelector('[data-filter="all"]')?.click();
    target.scrollIntoView();
  }
}
window.addEventListener('hashchange', revealHashTarget);
revealHashTarget();

const dialog = document.getElementById('figure-dialog');
const dialogImage = document.getElementById('dialog-image');
if (dialog && typeof dialog.showModal === 'function') {
  document.querySelectorAll('[data-figure]').forEach(link => {
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const sourceImage = link.querySelector('img');
      document.getElementById('figure-title').textContent = link.dataset.title;
      dialogImage.src = link.getAttribute('href');
      dialogImage.alt = sourceImage.alt;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
      document.querySelector('.figure-scroll').scrollTo(0, 0);
    });
  });
  dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', event => {
    const box = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom)) dialog.close();
  });
  dialog.addEventListener('close', () => { document.body.style.overflow = ''; });
}

// Project media controls

document.querySelectorAll('#between-media, #elif-media').forEach(media => {
  const buttons = [...media.querySelectorAll('[data-show-media]')];
  const views = [...media.querySelectorAll('[data-media-view]')];
  const video = media.querySelector('video');
  media.querySelector('.media-toggle').hidden = false;
  function showMedia(name) {
    if (name !== 'video') video.pause();
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.showMedia === name)));
    views.forEach(view => { view.hidden = view.dataset.mediaView !== name; });
  }
  buttons.forEach(button => button.addEventListener('click', () => showMedia(button.dataset.showMedia)));
  const article = media.closest('article');
  if (article && typeof MutationObserver !== 'undefined') {
    new MutationObserver(() => { if (article.hidden) video.pause(); }).observe(article, { attributes: true, attributeFilter: ['hidden'] });
  }
  showMedia(views[0].dataset.mediaView);
});

// Keep the scroll thumb visible even when the OS hides native scrollbars.
if (window.ResizeObserver) {
  for (const box of document.querySelectorAll('.description')) {
    const text = box.querySelector('.description-copy');
    const track = box.querySelector('.scroll-track');
    const thumb = track.firstElementChild;
    function draw() {
      if (!text.clientHeight) return;
      const range = text.scrollHeight - text.clientHeight;
      box.classList.toggle('scrollable', range > 1);
      text.tabIndex = range > 1 ? 0 : -1;
      if (range <= 1) return;
      thumb.style.height = Math.max(26, track.clientHeight * text.clientHeight / text.scrollHeight) + 'px';
      thumb.style.top = (track.clientHeight - thumb.offsetHeight) * text.scrollTop / range + 'px';
    }
    let offset;
    function drag(event) {
      const y = event.clientY - track.getBoundingClientRect().top - offset;
      text.scrollTop = y * (text.scrollHeight - text.clientHeight) / Math.max(1, track.clientHeight - thumb.offsetHeight);
    }
    track.onpointerdown = event => {
      track.setPointerCapture(event.pointerId);
      offset = event.target === thumb ? event.clientY - thumb.getBoundingClientRect().top : thumb.offsetHeight / 2;
      drag(event);
    };
    track.onpointermove = event => {
      if (track.hasPointerCapture(event.pointerId)) drag(event);
    };
    text.addEventListener('scroll', draw);
    new ResizeObserver(draw).observe(text);
    draw();
  }
}

// Keep the project readable when the recording is unavailable.
const demo = document.querySelector('#elif video');
if (demo) {
  const fallback = demo.parentElement.querySelector('.demo-fallback');
  function showDemoFallback() {
    demo.hidden = true;
    demo.nextElementSibling.hidden = true;
    fallback.hidden = false;
    if (demo.error?.code === 3 || demo.error?.code === 4) {
      fallback.lastElementChild.textContent = 'Two Sum demo unavailable';
    }
  }
  demo.addEventListener('error', showDemoFallback);
  if (demo.error) showDemoFallback();
}

// Render the first page only when the project is near the viewport.
// The original PDF link remains usable if the preview cannot load.
const preview = document.getElementById('elif-preview');
if (preview) {
  async function loadDiagram() {
    const viewer = document.getElementById('elif-viewer');
    let pdf;
    try {
      const lib = await import('./vendor/pdfjs/pdf.min.mjs');
      lib.GlobalWorkerOptions.workerSrc = new URL('vendor/pdfjs/pdf.worker.min.mjs', document.baseURI).href;
      pdf = await lib.getDocument({url:preview.href, isEvalSupported:false}).promise;
      const page = await pdf.getPage(1);
      const base = page.getViewport({scale:1});
      async function render(limit) {
        const viewport = page.getViewport({scale:limit / Math.max(base.width, base.height)});
        const canvas = document.createElement('canvas');
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        await page.render({canvasContext:canvas.getContext('2d'), viewport}).promise;
        return canvas;
      }
      const thumb = await render(850);
      preview.firstElementChild.replaceWith(thumb);
      if (!viewer?.showModal) return;
      const pan = viewer.querySelector('.diagram-pan');
      const [minus,fit,plus,close] = viewer.querySelectorAll('button');
      let zoom = 1, full;
      function resize(value) {
        const x = (pan.scrollLeft + pan.clientWidth/2) / pan.scrollWidth;
        const y = (pan.scrollTop + pan.clientHeight/2) / pan.scrollHeight;
        zoom = Math.max(1, Math.min(6,value));
        const width = Math.min(pan.clientWidth,pan.clientHeight*base.width/base.height);
        pan.firstElementChild.style.width = Math.floor(width*zoom)+'px';
        pan.scrollLeft = x*pan.scrollWidth-pan.clientWidth/2;
        pan.scrollTop = y*pan.scrollHeight-pan.clientHeight/2;
        minus.disabled = zoom===1;
        plus.disabled = zoom===6;
      }
      preview.addEventListener('click', async event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        viewer.showModal();
        if (!pan.firstElementChild) {
          const copy = thumb.cloneNode();
          copy.getContext('2d').drawImage(thumb,0,0);
          pan.append(copy);
        }
        resize(1);
        if (!full) {
          full = render(3400).then(canvas=>{
            pan.replaceChildren(canvas);
            if (viewer.open) resize(zoom);
          }).catch(()=>{full=null});
        }
      });
      minus.onclick = ()=>resize(zoom/1.5);
      fit.onclick = ()=>resize(1);
      plus.onclick = ()=>resize(zoom*1.5);
      close.onclick = ()=>viewer.close();
      window.addEventListener('resize',()=>{if(viewer.open && pan.firstElementChild) resize(zoom)});
    } catch {
      preview.querySelector('.figure-hint').textContent = 'Open PDF ↗';
    }
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();loadDiagram()}
    },{rootMargin:'450px'});
    observer.observe(preview);
  } else loadDiagram();
}
