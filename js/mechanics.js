const legendaryGrid = document.getElementById("legendary-grid");
const otherGrid = document.getElementById("other-grid");
const powerDescription = document.getElementById("power-description");

function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
function mechanicCard(item) {
  return `<article class="mechanic-card reveal">
    <div class="mechanic-card-top"><div class="item-icon">${escapeHtml(item.icon || "✦")}</div><div><h3>${escapeHtml(item.name)}</h3><span class="rarity">${escapeHtml(item.rarity || "УНИКАЛЬНАЯ МЕХАНИКА")}</span></div></div>
    <p>${escapeHtml(item.description || "")}</p>
    ${item.craft ? `<div class="mechanic-detail"><b>РЕЦЕПТ КРАФТА</b><span>${escapeHtml(item.craft)}</span></div>` : ""}
    ${item.ability ? `<div class="mechanic-detail"><b>СПОСОБНОСТЬ</b><span>${escapeHtml(item.ability)}</span></div>` : ""}
  </article>`;
}
fetch("data/mechanics.json").then(r => {
  if (!r.ok) throw new Error("Не удалось загрузить mechanics.json");
  return r.json();
}).then(data => {
  powerDescription.textContent = data.powerSystem || "Описание системы силы будет добавлено.";
  legendaryGrid.innerHTML = (data.legendary || []).length ? data.legendary.map(mechanicCard).join("") : '<div class="empty-state">Легендарные предметы пока не добавлены.</div>';
  otherGrid.innerHTML = (data.other || []).length ? data.other.map(mechanicCard).join("") : '<div class="empty-state">Другие механики пока не добавлены.</div>';
  const observer = new IntersectionObserver(entries => entries.forEach(e => {if(e.isIntersecting){e.target.classList.add("visible");observer.unobserve(e.target);}}), {threshold:.1});
  document.querySelectorAll(".mechanic-card.reveal").forEach(el => observer.observe(el));
}).catch(error => legendaryGrid.innerHTML = `<div class="empty-state">${error.message}. Проверь запуск через веб-сервер.</div>`);