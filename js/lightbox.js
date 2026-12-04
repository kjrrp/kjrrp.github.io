// Photo slideshows. Markup:
//   <a href="full.jpg" data-lightbox="group" data-title="Caption">thumbnail</a>
// Links that share a data-lightbox value form one slideshow, including hidden
// ones (use the `hidden` attribute for photos with no thumbnail on the page).
// On bilingual posts, data-title-fr is shown instead when French is selected.
// Links to .mp4/.webm files play as video (optional data-poster="image.jpg").
// Without JavaScript, or with Ctrl/Cmd-click, the link simply opens the file.
(() => {
  const VIDEO = /\.(mp4|webm|ogv)(?:[?#]|$)/i;
  const BROKEN = '/img/website/broken.svg';
  const CAPTION_TAGS = new Set(['BR', 'EM', 'STRONG', 'I', 'B']);
  const SWIPE_DISTANCE = 50;

  let dialog, stage, caption, counter, prevButton, nextButton;
  let items = [];
  let index = 0;
  let opener = null;
  let loadToken = 0;

  const icon = path =>
    `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" ` +
    `stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${path}</svg>`;

  // Captions come from data-title and may contain <br>/<em>; keep only those
  // tags and turn everything else into plain text.
  function captionNodes(html) {
    const template = document.createElement('template');
    template.innerHTML = html.replace(/^(?:\s|<br\s*\/?>)+|(?:\s|<br\s*\/?>)+$/gi, '');
    const fragment = document.createDocumentFragment();
    (function copy(from, to) {
      from.childNodes.forEach(node => {
        if (node.nodeType === Node.TEXT_NODE) {
          to.append(node.textContent);
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          if (CAPTION_TAGS.has(node.tagName)) {
            const element = document.createElement(node.tagName);
            to.append(element);
            copy(node, element);
          } else {
            copy(node, to);
          }
        }
      });
    })(template.content, fragment);
    return fragment;
  }

  function altText(link, captionText) {
    const thumbAlt = link.querySelector('img')?.alt?.trim() || '';
    if (thumbAlt && !/^(picture|kjrrp|image)$/i.test(thumbAlt)) return thumbAlt;
    return captionText || `Photo ${index + 1} of ${items.length}`;
  }

  function build() {
    dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.setAttribute('aria-label', 'Photo viewer');
    dialog.innerHTML = `
      <button type="button" class="lightbox-btn lightbox-close" aria-label="Close" autofocus>
        ${icon('<path d="M6 6l12 12M18 6L6 18"/>')}</button>
      <div class="lightbox-stage"></div>
      <div class="lightbox-bar">
        <p class="lightbox-caption"></p>
        <span class="lightbox-counter" aria-live="polite"></span>
      </div>
      <button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous photo">
        ${icon('<path d="M15 5l-7 7 7 7"/>')}</button>
      <button type="button" class="lightbox-btn lightbox-next" aria-label="Next photo">
        ${icon('<path d="M9 5l7 7-7 7"/>')}</button>`;
    document.body.append(dialog);

    stage = dialog.querySelector('.lightbox-stage');
    caption = dialog.querySelector('.lightbox-caption');
    counter = dialog.querySelector('.lightbox-counter');
    prevButton = dialog.querySelector('.lightbox-prev');
    nextButton = dialog.querySelector('.lightbox-next');

    dialog.querySelector('.lightbox-close').addEventListener('click', () => dialog.close());
    prevButton.addEventListener('click', () => show(index - 1));
    nextButton.addEventListener('click', () => show(index + 1));

    // Clicking the dark area around the photo closes the viewer.
    dialog.addEventListener('click', event => {
      if (event.target === dialog || event.target === stage) dialog.close();
    });

    dialog.addEventListener('keydown', event => {
      if (event.target instanceof HTMLVideoElement && event.key.startsWith('Arrow')) return;
      const moves = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: items.length - 1 };
      if (event.key in moves && items.length > 1) {
        event.preventDefault();
        show(moves[event.key]);
      }
    });

    let startX = null;
    stage.addEventListener('pointerdown', event => {
      if (event.pointerType !== 'mouse') startX = event.clientX;
    });
    stage.addEventListener('pointerup', event => {
      if (startX === null) return;
      const distance = event.clientX - startX;
      startX = null;
      if (items.length > 1 && Math.abs(distance) > SWIPE_DISTANCE) show(index + (distance < 0 ? 1 : -1));
    });
    stage.addEventListener('pointercancel', () => { startX = null; });

    dialog.addEventListener('close', () => {
      loadToken++;
      stage.replaceChildren();
      document.documentElement.classList.remove('lightbox-open');
      opener?.focus({ preventScroll: true });
    });
  }

  function showBroken(media) {
    const placeholder = new Image();
    placeholder.src = BROKEN;
    placeholder.alt = 'Image unavailable';
    placeholder.className = 'lightbox-media img-broken';
    media.replaceWith(placeholder);
  }

  function show(newIndex) {
    index = (newIndex + items.length) % items.length;
    const link = items[index];
    const src = link.getAttribute('href');
    const token = ++loadToken;
    const loaded = () => { if (token === loadToken) stage.classList.remove('is-loading'); };

    const french = document.documentElement.getAttribute('data-lang') === 'fr';
    caption.replaceChildren(captionNodes((french && link.dataset.titleFr) || link.dataset.title || ''));
    counter.textContent = items.length > 1 ? `${index + 1} / ${items.length}` : '';
    prevButton.hidden = nextButton.hidden = items.length < 2;

    let media;
    if (VIDEO.test(src)) {
      media = document.createElement('video');
      media.controls = true;
      media.playsInline = true;
      media.preload = 'metadata';
      if (link.dataset.poster) media.poster = link.dataset.poster;
      media.addEventListener('loadedmetadata', loaded, { once: true });
    } else {
      media = new Image();
      media.decoding = 'async';
      media.alt = altText(link, caption.textContent.trim());
      media.addEventListener('load', loaded, { once: true });
    }
    media.className = 'lightbox-media';
    media.addEventListener('error', () => {
      loaded();
      // header-footer.js may already have swapped a failed <img> for the placeholder.
      if (!media.classList.contains('img-broken')) showBroken(media);
    }, { once: true });
    media.src = src;

    stage.classList.add('is-loading');
    stage.replaceChildren(media);

    // Warm the cache for the neighbouring photos.
    [index - 1, index + 1].forEach(i => {
      const next = items[(i + items.length) % items.length]?.getAttribute('href');
      if (next && !VIDEO.test(next)) new Image().src = next;
    });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[data-lightbox]');
    if (!link || typeof HTMLDialogElement !== 'function') return;
    event.preventDefault();
    if (!dialog) build();
    const group = link.dataset.lightbox;
    items = [...document.querySelectorAll('a[data-lightbox]')].filter(a => a.dataset.lightbox === group);
    opener = link;
    document.documentElement.classList.add('lightbox-open');
    if (!dialog.open) dialog.showModal();
    show(items.indexOf(link));
  });
})();
