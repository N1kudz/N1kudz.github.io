const seasonList = document.getElementById("season-list");
fetch("data/seasons.json").then(r => {
  if (!r.ok) throw new Error("Не удалось загрузить seasons.json");
  return r.json();
}).then(seasons => {
  if (!seasons.length) { seasonList.innerHTML = '<div class="empty-state">Сезоны пока не добавлены.</div>'; return; }
  seasonList.innerHTML = seasons.map(season => `
    <article class="season-item reveal">
      <span class="timeline-dot"></span>
      <div class="season-card">
        <div class="season-top"><h2>${escapeHtml(season.name)}</h2><span class="season-status ${season.active ? "active" : "closed"}">${season.active ? "● АКТИВЕН" : "ЗАВЕРШЁН"}</span></div>
        <div class="season-dates">${escapeHtml(season.start)}${season.end ? " — " + escapeHtml(season.end) : " — по настоящее время"}</div>
        <p class="season-description">${escapeHtml(season.description || "Описание этого сезона скоро появится.")}</p>
      </div>
    </article>`).join("");
  const observer = new IntersectionObserver(entries => entries.forEach(e => { if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}), {threshold:.1});
  seasonList.querySelectorAll(".reveal").forEach(el => observer.observe(el));
}).catch(error => seasonList.innerHTML = `<div class="empty-state">${error.message}. Проверь запуск через веб-сервер.</div>`);
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }