import { getFilieres, upsertFiliere } from "../database/firestore.js";
import { escapeHtml, setStatus } from "./ui.js";

const form = document.querySelector("[data-filiere-form]");
const list = document.querySelector("[data-filieres]");
const status = document.querySelector("[data-status]");

async function render() {
  const result = await getFilieres();
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  list.innerHTML = result.data.length ? result.data.map((item) => `
    <article class="item">
      <strong>${escapeHtml(item.nom)}</strong>
      <p class="muted">${escapeHtml(item.description || "")}</p>
      <span class="muted">${(item.groupes || []).map(escapeHtml).join(", ")}</span>
    </article>
  `).join("") : `<div class="empty">Aucune filiere creee.</div>`;
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.groupes = data.groupes.split(",").map((value) => value.trim()).filter(Boolean);
  const result = await upsertFiliere(data);
  setStatus(status, result.success ? "Filiere enregistree." : result.error, !result.success);
  if (result.success) {
    form.reset();
    render();
  }
});

render();
