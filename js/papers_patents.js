fetch('/data/publications.json')
  .then(response => response.json())
  .then(publications => {
    const publicationList = document.getElementById('publication-list');
    publications.forEach(pub => {
      const par = document.createElement('p');
      par.innerHTML = `
            <em>${pub.authors}</em><br>
            <strong>${pub.title}</strong><br>
            ${pub.conference}<br>
            ${pub.location}<br>
            <a href="${pub.link}" target="_blank">Link</a><br><br>`;
      publicationList.appendChild(par);
    });
  })
  .catch(error => console.error('Error loading publications data:', error));
fetch('/data/patents.json')
  .then(response => response.json())
  .then(patents => {
    const patentList = document.getElementById('patent-list');
    patents.forEach(patent => {
      const par = document.createElement('p');
      par.innerHTML = `
                <em>${patent.authors}</em><br>
                <strong>${patent.title}</strong><br>
                <a href="${patent.link}" target="_blank" title="Link to patent.">Link</a><br><br>`;
      patentList.appendChild(par);
    });
  })
  .catch(error => console.error('Error loading patent data:', error));