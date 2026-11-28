// Meta tags now live in each page's <head>, so only the footer is loaded here.
document.addEventListener("DOMContentLoaded", async function() {
  try {
    const footerResponse = await fetch('/footer.html');
    const footerHtml = await footerResponse.text();
    document.getElementById('footer-placeholder').innerHTML = footerHtml;
  } catch (error) {
    console.error('Error loading footer:', error);
  }
});
