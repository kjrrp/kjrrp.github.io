// Shows a "broken picture" placeholder for images that fail to load
// (404, photo host down). Error events don't bubble, so listen in the
// capture phase, and also catch images that failed before this script ran.
const BROKEN_IMAGE = '/img/website/broken.svg';

function markBroken(img) {
  if (img.classList.contains('img-broken')) return;
  img.classList.add('img-broken');
  img.removeAttribute('srcset');
  img.title = img.alt ? `Image unavailable: ${img.alt}` : 'Image unavailable';
  img.src = BROKEN_IMAGE;
}

document.addEventListener('error', event => {
  if (event.target instanceof HTMLImageElement) markBroken(event.target);
}, true);

document.querySelectorAll('img').forEach(img => {
  if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) markBroken(img);
});

// Loads the shared footer and keeps the copyright year current.
document.addEventListener("DOMContentLoaded", async function() {
  const placeholder = document.getElementById('footer-placeholder');
  if (!placeholder) return;
  try {
    const footerResponse = await fetch('/footer.html');
    placeholder.innerHTML = await footerResponse.text();
    const year = placeholder.querySelector('[data-year]');
    if (year) year.textContent = new Date().getFullYear();
  } catch (error) {
    console.error('Error loading footer:', error);
  }
});
