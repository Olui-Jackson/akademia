import { doc, getDoc, serverTimestamp, updateDoc } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import { auth, db } from "./config/firebase-config.js";
import { COLLECTIONS } from "./database/collections.js";

export const THEMES = {
  LIGHT: "light",
  DARK: "dark",
  SYSTEM: "system"
};

const STORAGE_KEY = "akademia_theme";
const media = window.matchMedia("(prefers-color-scheme: dark)");

function normalizeTheme(theme) {
  return Object.values(THEMES).includes(theme) ? theme : THEMES.SYSTEM;
}

function resolvedTheme(theme) {
  if (theme === THEMES.SYSTEM) return media.matches ? THEMES.DARK : THEMES.LIGHT;
  return theme;
}

export function applyTheme(theme) {
  const choice = normalizeTheme(theme);
  document.documentElement.dataset.theme = resolvedTheme(choice);
  document.documentElement.dataset.themeChoice = choice;
  localStorage.setItem(STORAGE_KEY, choice);
}

export function getStoredTheme() {
  return normalizeTheme(localStorage.getItem(STORAGE_KEY) || THEMES.SYSTEM);
}

export async function saveTheme(theme, uid = auth.currentUser?.uid) {
  const choice = normalizeTheme(theme);
  applyTheme(choice);
  if (!uid) return { success: true };

  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      theme: choice,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function bindThemeControls(root = document) {
  root.querySelectorAll("[data-theme-select]").forEach((select) => {
    select.value = getStoredTheme();
    select.addEventListener("change", () => saveTheme(select.value));
  });

  root.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.addEventListener("click", () => {
      const current = getStoredTheme();
      const next = current === THEMES.DARK ? THEMES.LIGHT : THEMES.DARK;
      saveTheme(next);
      root.querySelectorAll("[data-theme-select]").forEach((select) => {
        select.value = next;
      });
    });
  });
}

applyTheme(getStoredTheme());
media.addEventListener("change", () => {
  if (getStoredTheme() === THEMES.SYSTEM) applyTheme(THEMES.SYSTEM);
});

onAuthStateChanged(auth, async (user) => {
  if (!user) {
    bindThemeControls();
    return;
  }

  const snapshot = await getDoc(doc(db, COLLECTIONS.USERS, user.uid));
  const firestoreTheme = snapshot.exists() ? snapshot.data().theme : null;
  applyTheme(firestoreTheme || getStoredTheme());
  bindThemeControls();
});
