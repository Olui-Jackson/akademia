import { loginUser, redirectToDashboard, resetPassword } from "../auth/auth.js";
import { setStatus } from "./ui.js";

const form = document.querySelector("[data-login-form]");
const forgot = document.querySelector("[data-reset-password]");
const status = document.querySelector("[data-status]");

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);
  setStatus(status, "Connexion en cours...");
  const result = await loginUser(data.get("email"), data.get("password"));
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  await redirectToDashboard(result.user);
});

forgot?.addEventListener("click", async () => {
  const email = form?.querySelector("[name=email]")?.value;
  if (!email) {
    setStatus(status, "Renseignez votre email avant de demander la reinitialisation.", true);
    return;
  }
  const result = await resetPassword(email);
  setStatus(status, result.success ? "Email de reinitialisation envoye." : result.error, !result.success);
});
