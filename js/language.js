// EN / FR switch for bilingual posts.
// Runs in <head> (not deferred) so the right language shows on first paint.
// Defaults to the browser language and remembers the reader's choice.
(function () {
  var KEY = 'lang';
  var root = document.documentElement;

  function stored() {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  }

  function apply(lang, remember) {
    root.setAttribute('data-lang', lang);
    root.setAttribute('lang', lang === 'fr' ? 'fr' : 'en');
    if (remember) {
      try { localStorage.setItem(KEY, lang); } catch (e) { /* private mode: ignore */ }
    }
    var buttons = document.querySelectorAll('[data-set-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].setAttribute('aria-pressed', String(buttons[i].getAttribute('data-set-lang') === lang));
    }
  }

  var initial = stored() || ((navigator.language || '').toLowerCase().indexOf('fr') === 0 ? 'fr' : 'en');
  apply(initial, false);

  document.addEventListener('click', function (event) {
    var button = event.target.closest && event.target.closest('[data-set-lang]');
    if (button) apply(button.getAttribute('data-set-lang'), true);
  });

  document.addEventListener('DOMContentLoaded', function () {
    apply(root.getAttribute('data-lang'), false);
  });
})();
