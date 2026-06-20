import { registerUser, redirectToDashboard } from "../auth/auth.js";
import { ROLES } from "../auth/roles.js";
import { setStatus } from "./ui.js";

const form = document.querySelector("[data-register-form]");
const status = document.querySelector("[data-status]");
const forcedRole = document.body.dataset.role;

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  data.role = forcedRole || data.role || ROLES.STUDENT;
  setStatus(status, "Creation du compte...");
  const result = await registerUser(data);
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  await redirectToDashboard(result.user);
});
