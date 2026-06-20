import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { auth } from "../config/firebase-config.js";
import { getUserProfile, logoutUser } from "../auth/auth.js";
import { avatarPath } from "../avatars.js";
import { escapeHtml, roleBadge } from "./ui.js";
import "../theme.js";

const menus = document.querySelectorAll("[data-profile-menu]");

function renderMenu(menu, profile) {
  const name = `${profile.prenom || ""} ${profile.nom || ""}`.trim() || "Utilisateur";
  menu.innerHTML = `
    <button class="profile-trigger" type="button" data-profile-trigger aria-expanded="false">
      <img src="${avatarPath(profile.avatar)}" alt="">
      <span>${escapeHtml(name)}</span>
    </button>
    <div class="profile-dropdown">
      <div class="menu-user">
        <img class="menu-avatar" src="${avatarPath(profile.avatar)}" alt="">
        <div>
          <strong>${escapeHtml(name)}</strong>
          ${roleBadge(profile.role)}
        </div>
      </div>
      <a class="btn" href="pages/profil.html">Mon Profil</a>
      <a class="btn" href="pages/profil.html#parametres">Paramètres</a>
      <button class="btn" type="button" data-theme-toggle>Mode Jour/Nuit</button>
      <button class="btn danger" type="button" data-logout>Déconnexion</button>
    </div>
  `;
}

document.addEventListener("click", async (event) => {
  const trigger = event.target.closest("[data-profile-trigger]");
  const logout = event.target.closest("[data-logout]");

  if (trigger) {
    const menu = trigger.closest("[data-profile-menu]");
    menu.classList.toggle("open");
    trigger.setAttribute("aria-expanded", String(menu.classList.contains("open")));
    return;
  }

  if (logout) {
    await logoutUser();
    return;
  }

  menus.forEach((menu) => {
    if (!menu.contains(event.target)) menu.classList.remove("open");
  });
});

onAuthStateChanged(auth, async (user) => {
  if (!user) return;
  const profile = await getUserProfile(user.uid);
  if (!profile) return;
  menus.forEach((menu) => renderMenu(menu, profile));
});
