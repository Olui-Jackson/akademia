export function setStatus(element, message, isError = false) {
  if (!element) return;
  element.textContent = message;
  element.style.color = isError ? "var(--danger)" : "var(--text-secondary)";
}

export function formatDate(value) {
  if (!value) return "Date inconnue";
  if (value.toDate) return value.toDate().toLocaleDateString("fr-FR");
  return new Date(value).toLocaleDateString("fr-FR");
}

export function getParam(name) {
  return new URLSearchParams(window.location.search).get(name);
}

export function escapeHtml(value = "") {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

export const ROLE_LABELS = {
  etudiant: "Etudiant",
  chef_classe: "Chef de classe",
  administration: "Administration",
  enseignant: "Enseignant",
  parent: "Parent",
  super_admin: "Super administrateur"
};

export function roleBadge(role = "etudiant") {
  const safeRole = escapeHtml(role || "etudiant");
  const label = ROLE_LABELS[role] || ROLE_LABELS.etudiant;
  return `<span class="role-badge role-${safeRole}">${escapeHtml(label)}</span>`;
}
