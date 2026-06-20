import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { auth } from "../config/firebase-config.js";
import { getUserProfile, updateUserProfile } from "../auth/auth.js";
import { getUserStats } from "../database/firestore.js";
import { AVATARS, DEFAULT_AVATAR, avatarPath } from "../avatars.js";
import { escapeHtml, roleBadge, setStatus } from "./ui.js";

const profileCard = document.querySelector("[data-profile-card]");
const avatarGrid = document.querySelector("[data-avatar-grid]");
const saveButton = document.querySelector("[data-save-avatar]");
const status = document.querySelector("[data-status]");

let currentUser = null;
let currentProfile = null;
let selectedAvatar = DEFAULT_AVATAR;

function renderProfile(profile, stats) {
  const avatar = profile.avatar || DEFAULT_AVATAR;
  profileCard.innerHTML = `
    <div class="profile-head">
      <img class="profile-avatar" src="${avatarPath(avatar)}" alt="Avatar utilisateur">
      <div>
        <h1>${escapeHtml(profile.prenom || "")} ${escapeHtml(profile.nom || "")}</h1>
        ${roleBadge(profile.role)}
        <p class="muted">${escapeHtml(profile.email || "")}</p>
      </div>
    </div>

    <div class="profile-details">
      <div><span class="muted">Filière</span><strong>${escapeHtml(profile.filiere || "Non renseignée")}</strong></div>
      <div><span class="muted">Groupe</span><strong>${escapeHtml(profile.groupe || "Non renseigné")}</strong></div>
      <div><span class="muted">Ecole</span><strong>${escapeHtml(profile.ecole || "Akademia")}</strong></div>
    </div>

    <div class="stats-grid">
      <div class="stat-card"><strong>${stats.questions}</strong><span>Questions posées</span></div>
      <div class="stat-card"><strong>${stats.reponses}</strong><span>Réponses publiées</span></div>
      <div class="stat-card"><strong>${stats.lectures}</strong><span>Annonces lues</span></div>
    </div>
  `;
}

function renderAvatars(activeAvatar) {
  avatarGrid.innerHTML = AVATARS.map((avatar) => `
    <button class="avatar-choice ${avatar.id === selectedAvatar ? "active" : ""}" type="button" data-avatar-id="${avatar.id}" aria-label="${escapeHtml(avatar.label)}">
      <img src="${avatar.src}" alt="">
    </button>
  `).join("");
  selectedAvatar = activeAvatar;
}

avatarGrid?.addEventListener("click", (event) => {
  const button = event.target.closest("[data-avatar-id]");
  if (!button) return;
  selectedAvatar = button.dataset.avatarId;
  avatarGrid.querySelectorAll(".avatar-choice").forEach((item) => item.classList.toggle("active", item === button));
});

saveButton?.addEventListener("click", async () => {
  if (!currentUser) {
    setStatus(status, "Connectez-vous pour modifier votre avatar.", true);
    return;
  }

  saveButton.disabled = true;
  const result = await updateUserProfile(currentUser.uid, { avatar: selectedAvatar });
  saveButton.disabled = false;

  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }

  currentProfile = { ...currentProfile, avatar: selectedAvatar };
  const statsResult = await getUserStats(currentUser.uid);
  renderProfile(currentProfile, statsResult.success ? statsResult.stats : { questions: 0, reponses: 0, lectures: 0 });
  setStatus(status, "Avatar enregistré.");
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    window.location.href = "login.html";
    return;
  }

  currentUser = user;
  currentProfile = await getUserProfile(user.uid);
  if (!currentProfile) {
    setStatus(status, "Profil introuvable dans Firestore.", true);
    return;
  }

  selectedAvatar = currentProfile.avatar || DEFAULT_AVATAR;
  const statsResult = await getUserStats(user.uid);
  renderProfile(currentProfile, statsResult.success ? statsResult.stats : { questions: 0, reponses: 0, lectures: 0 });
  renderAvatars(selectedAvatar);
});
