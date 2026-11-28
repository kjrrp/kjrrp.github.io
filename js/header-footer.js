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
