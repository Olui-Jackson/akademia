import {
  addFavorite,
  confirmRead,
  getAnnouncement,
  getReadCount,
  hasReadAnnouncement,
  isFavorite
} from "../database/firestore.js";
import { auth } from "../config/firebase-config.js";
import { escapeHtml, formatDate, getParam, setStatus } from "./ui.js";

const root = document.querySelector("[data-announcement-detail]");
const status = document.querySelector("[data-status]");
const id = getParam("id");
let currentAnnouncement = null;
let userState = { isFavorite: false, hasRead: false };

async function render() {
  if (!id) {
    setStatus(status, "Identifiant d'annonce manquant.", true);
    return;
  }
  const result = await getAnnouncement(id);
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  currentAnnouncement = result.data;
  await refreshUserState();
  const count = await getReadCount(id);
  root.innerHTML = `
    <div class="panel">
      <div class="item-row">
        <span class="badge ${currentAnnouncement.priorite || ""}">${escapeHtml(currentAnnouncement.priorite || "info")}</span>
        <span class="favorite-indicator ${userState.isFavorite ? "active" : ""}" aria-label="${userState.isFavorite ? "Annonce en favori" : "Annonce non favorite"}">★</span>
      </div>
      <h1>${escapeHtml(currentAnnouncement.titre)}</h1>
      <p class="muted">${escapeHtml(currentAnnouncement.source || "Administration")} - ${formatDate(currentAnnouncement.createdAt)}</p>
      <p>${escapeHtml(currentAnnouncement.contenu)}</p>
      <div class="toolbar">
        <button class="btn primary" data-confirm-read ${userState.hasRead ? "disabled" : ""}>
          ${userState.hasRead ? "Lecture confirmee" : "Confirmer la lecture"}
        </button>
        <button class="btn favorite-action ${userState.isFavorite ? "active" : ""}" data-favorite ${userState.isFavorite ? "disabled" : ""}>
          <span aria-hidden="true">★</span>
          ${userState.isFavorite ? "Dans les favoris" : "Ajouter aux favoris"}
        </button>
      </div>
      <p class="muted">${count.success ? count.count : 0} lecture(s) confirmee(s).</p>
    </div>
  `;
  setStatus(status, "");
}

async function refreshUserState() {
  const user = auth.currentUser;
  if (!user) {
    userState = { isFavorite: false, hasRead: false };
    return;
  }

  const [favoriteResult, readResult] = await Promise.all([
    isFavorite(user.uid, "annonce", id),
    hasReadAnnouncement(user.uid, id)
  ]);

  userState = {
    isFavorite: favoriteResult.success && favoriteResult.value,
    hasRead: readResult.success && readResult.value
  };
}

root?.addEventListener("click", async (event) => {
  const action = event.target.closest("[data-confirm-read], [data-favorite]");
  if (!action || action.disabled) return;

  const user = auth.currentUser;
  if (!user) {
    setStatus(status, "Connectez-vous pour effectuer cette action.", true);
    return;
  }
  action.disabled = true;

  if (action.matches("[data-confirm-read]")) {
    const result = await confirmRead(user.uid, id);
    await render();
    setStatus(status, result.success && !result.alreadyExists ? "Lecture confirmee." : result.alreadyExists ? "Lecture deja confirmee." : result.error, !result.success);
  }
  if (action.matches("[data-favorite]")) {
    const result = await addFavorite(user.uid, "annonce", id, { titre: currentAnnouncement?.titre });
    await render();
    setStatus(status, result.success && !result.alreadyExists ? "Annonce ajoutee aux favoris." : result.alreadyExists ? "Annonce deja dans les favoris." : result.error, !result.success);
  }
});

render();
