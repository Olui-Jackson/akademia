import { createAnnouncement, deleteAnnouncement, getAnnouncements } from "../database/firestore.js";
import { escapeHtml, formatDate, setStatus } from "./ui.js";

const form = document.querySelector("[data-announcement-form]");
const table = document.querySelector("[data-announcement-table]");
const status = document.querySelector("[data-status]");

async function render() {
  const result = await getAnnouncements();
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  table.innerHTML = result.data.map((item) => `
    <tr>
      <td>${escapeHtml(item.titre)}</td>
      <td>${escapeHtml(item.priorite || "info")}</td>
      <td>${formatDate(item.createdAt)}</td>
      <td><button class="btn danger" data-delete="${item.id}">Supprimer</button></td>
    </tr>
  `).join("");
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.lectureObligatoire = Boolean(data.lectureObligatoire);
  const result = await createAnnouncement(data);
  setStatus(status, result.success ? "Annonce creee." : result.error, !result.success);
  if (result.success) {
    form.reset();
    render();
  }
});

table?.addEventListener("click", async (event) => {
  const id = event.target.dataset.delete;
  if (!id) return;
  const result = await deleteAnnouncement(id);
  setStatus(status, result.success ? "Annonce supprimee." : result.error, !result.success);
  render();
});

render();
