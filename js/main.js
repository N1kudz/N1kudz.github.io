// Общие настройки сайта. Замени Discord-ссылку на приглашение своего сервера.
const SITE_CONFIG = {
  discordUrl: "https://discord.gg/F3Z3AyApQ"
};

document.querySelectorAll("[data-discord]").forEach(link => {
  link.href = SITE_CONFIG.discordUrl;
  link.target = "_blank";
  link.rel = "noopener noreferrer";
});

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const menuButton = document.querySelector(".menu-toggle");
const nav = document.querySelector(".nav");
if (menuButton && nav) {
  menuButton.addEventListener("click", () => {
    const opened = nav.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(opened));
    menuButton.textContent = opened ? "×" : "☰";
  });
}

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll(".reveal").forEach(el => observer.observe(el));