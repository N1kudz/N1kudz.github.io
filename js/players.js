import * as skinview3d from "https://cdn.jsdelivr.net/npm/skinview3d@3.4.2/+esm";

const grid = document.getElementById("player-grid");
const search = document.getElementById("player-search");
const count = document.getElementById("player-count");
let players = [];
let activeViewers = [];

function skinUrl(player) {
  // Здесь должна быть прямая PNG-текстура, а не готовый рендер персонажа.
  if (player.skin) return player.skin;
  return `https://mineskin.eu/skin/${encodeURIComponent(player.nickname)}`;
}

function modelType(player) {
  return String(player.model || "Classic").toLowerCase() === "slim" ? "slim" : "default";
}

function renderPlayers(query = "") {
  // Удаляем старые WebGL-рендереры при поиске, чтобы не оставлять лишние циклы анимации.
  activeViewers.forEach(viewer => viewer.dispose());
  activeViewers = [];

  const filtered = players.filter(p => p.nickname.toLowerCase().includes(query.toLowerCase()));
  count.textContent = `${filtered.length} ${pluralPlayers(filtered.length)}`;
  if (!filtered.length) {
    grid.innerHTML = '<div class="empty-state">Игроки не найдены. Даже поисковик иногда остаётся без работы.</div>';
    return;
  }

  grid.innerHTML = filtered.map((player, index) => `
    <article class="player-card">
      <div class="skin-frame">
        <canvas class="player-skin" id="skin-viewer-${index}" aria-label="3D-модель скина ${escapeHtml(player.nickname)}"></canvas>
        <span class="skin-loading" id="skin-loading-${index}">Загрузка...</span>
      </div>
      <div class="player-info">
        <h3>${escapeHtml(player.nickname)}</h3>
        ${player.description ? `<p>${escapeHtml(player.description)}</p>` : ""}
        <div class="player-date">На сервере с ${escapeHtml(player.joined || "дата не указана")}</div>
        <span class="player-badge">${escapeHtml(player.model || "Classic")}</span>
      </div>
    </article>`).join("");

  filtered.forEach((player, index) => {
    const canvas = document.getElementById(`skin-viewer-${index}`);
    const loading = document.getElementById(`skin-loading-${index}`);
    const viewer = new skinview3d.SkinViewer({
      canvas,
      width: 150,
      height: 170,
      fov: 45,
      zoom: 0.78,
      background: 0x171717,
      enableControls: true,
      renderPaused: false
    });

    activeViewers.push(viewer);
    viewer.autoRotate = true;
    viewer.animation = new skinview3d.IdleAnimation();
    viewer.loadSkin(skinUrl(player), { model: modelType(player) })
      .then(() => loading?.remove())
      .catch(error => {
        console.error(`Не удалось загрузить скин игрока ${player.nickname}:`, error);
        if (loading) loading.textContent = "Скин недоступен";
      });
  });
}

function pluralPlayers(n) {
  const mod10 = n % 10, mod100 = n % 100;
  if (mod10 === 1 && mod100 !== 11) return "игрок";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "игрока";
  return "игроков";
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

search.addEventListener("input", () => renderPlayers(search.value));

fetch("data/players.json").then(response => {
  if (!response.ok) throw new Error("Не удалось загрузить players.json");
  return response.json();
}).then(data => {
  players = data;
  renderPlayers();
}).catch(error => {
  grid.innerHTML = `<div class="empty-state">${escapeHtml(error.message)}. Проверь, что сайт открыт через веб-сервер.</div>`;
  count.textContent = "";
});
