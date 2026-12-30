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
      if (show) visible++;
    });
    groups.forEach(group => { group.hidden = !group.querySelector('.paper:not([hidden])'); });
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

// Between media controls

(() => {
  const media = document.getElementById('between-media');
  if (!media) return;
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
  showMedia('figure');
})();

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
