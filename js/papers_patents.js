// Renders the publication and patent lists on the home page from data/*.json.
function renderEntries(listId, url, describe) {
  const list = document.getElementById(listId);
  if (!list) return;
  fetch(url)
    .then(response => response.json())
    .then(entries => {
      entries.forEach(entry => {
        const item = document.createElement('li');
        const title = document.createElement('a');
        title.className = 'pub-title';
        title.href = entry.link;
        title.target = '_blank';
        title.rel = 'noopener';
        title.textContent = entry.title;
        item.append(title);
        describe(entry).forEach(([className, text]) => {
          const line = document.createElement('span');
          line.className = className;
          line.textContent = text;
          item.append(line);
        });
        list.append(item);
      });
    })
    .catch(error => console.error(`Error loading ${url}:`, error));
}

renderEntries('publication-list', '/data/publications.json', pub => [
  ['pub-authors', pub.authors],
  ['pub-venue', `${pub.conference} · ${pub.location}`],
]);

renderEntries('patent-list', '/data/patents.json', patent => [
  ['pub-authors', patent.authors],
]);
