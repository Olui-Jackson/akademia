import { getUsersByRole } from "../auth/auth.js";
import { ROLES } from "../auth/roles.js";
import { escapeHtml, setStatus } from "./ui.js";

const role = document.querySelector("[data-role-filter]");
const table = document.querySelector("[data-users-table]");
const status = document.querySelector("[data-status]");

role.innerHTML = Object.values(ROLES).map((item) => `<option value="${item}">${item}</option>`).join("");

async function render() {
  const result = await getUsersByRole(role.value);
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  setStatus(status, `${result.data.length} utilisateur(s).`);
  table.innerHTML = result.data.map((user) => `
    <tr>
      <td>${escapeHtml(user.nom || "")}</td>
      <td>${escapeHtml(user.prenom || "")}</td>
      <td>${escapeHtml(user.email || "")}</td>
      <td>${escapeHtml(user.filiere || "")}</td>
      <td>${escapeHtml(user.groupe || "")}</td>
    </tr>
  `).join("");
}

role.addEventListener("change", render);
render();
