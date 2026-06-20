import { askQuestion, getQuestions } from "../database/firestore.js";
import { auth } from "../config/firebase-config.js";
import { escapeHtml, formatDate, setStatus } from "./ui.js";

const list = document.querySelector("[data-questions]");
const form = document.querySelector("[data-question-form]");
const status = document.querySelector("[data-status]");

async function render() {
  const result = await getQuestions();
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  list.innerHTML = result.data.length ? result.data.map((question) => `
    <article class="item">
      <div class="item-row">
        <strong>${escapeHtml(question.question)}</strong>
        <span class="badge ${question.isResolved ? "success" : ""}">${question.isResolved ? "resolue" : "ouverte"}</span>
      </div>
      <p class="muted">${escapeHtml(question.auteurNom || "Utilisateur")} - ${formatDate(question.createdAt)}</p>
      <div class="item-row">
        <span class="muted">${question.nbReponses || 0} reponse(s)</span>
        <a class="btn" href="question-detail.html?id=${question.id}">Ouvrir</a>
      </div>
    </article>
  `).join("") : `<div class="empty">Aucune question pour le moment.</div>`;
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const user = auth.currentUser;
  const data = Object.fromEntries(new FormData(form));
  const result = await askQuestion({
    ...data,
    auteurId: user?.uid || "invite",
    auteurNom: user?.email || "Utilisateur",
    tags: data.tags ? data.tags.split(",").map((tag) => tag.trim()).filter(Boolean) : []
  });
  setStatus(status, result.success ? "Question publiee." : result.error, !result.success);
  if (result.success) {
    form.reset();
    render();
  }
});

render();
