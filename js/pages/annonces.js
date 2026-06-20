import { getAnnouncements } from "../database/firestore.js";
import { escapeHtml, formatDate, setStatus } from "./ui.js";

const list = document.querySelector("[data-announcements]");
const status = document.querySelector("[data-status]");
const filter = document.querySelector("[data-priority-filter]");

async function render() {
  setStatus(status, "Chargement des annonces...");
  const options = {};
  if (filter?.value) options.priorite = filter.value;
  const result = await getAnnouncements(options);
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  setStatus(status, `${result.data.length} annonce(s) trouvee(s).`);
  list.innerHTML = result.data.length ? result.data.map((annonce) => `
    <article class="item">
      <div class="item-row">
        <strong>${escapeHtml(annonce.titre)}</strong>
        <span class="badge ${annonce.priorite || ""}">${escapeHtml(annonce.priorite || "info")}</span>
      </div>
      <p class="muted">${escapeHtml(annonce.contenu).slice(0, 180)}</p>
      <div class="item-row">
        <span class="muted">${escapeHtml(annonce.source || "Administration")} - ${formatDate(annonce.createdAt)}</span>
        <a class="btn" href="annonce-detail.html?id=${annonce.id}">Ouvrir</a>
      </div>
    </article>
  `).join("") : `<div class="empty">Aucune annonce disponible.</div>`;
}

filter?.addEventListener("change", render);
render();
