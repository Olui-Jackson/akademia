import { acceptAnswer, answerQuestion, getAnswers, getQuestion, voteAnswer } from "../database/firestore.js";
import { auth } from "../config/firebase-config.js";
import { escapeHtml, formatDate, getParam, setStatus } from "./ui.js";

const root = document.querySelector("[data-question-detail]");
const answers = document.querySelector("[data-answers]");
const form = document.querySelector("[data-answer-form]");
const status = document.querySelector("[data-status]");
const id = getParam("id");

async function renderQuestion() {
  const result = await getQuestion(id);
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  const question = result.data;
  root.innerHTML = `
    <div class="panel">
      <span class="badge ${question.isResolved ? "success" : ""}">${question.isResolved ? "resolue" : "ouverte"}</span>
      <h1>${escapeHtml(question.question)}</h1>
      <p class="muted">${escapeHtml(question.auteurNom || "Utilisateur")} - ${formatDate(question.createdAt)}</p>
      <p class="muted">${escapeHtml(question.filiere || "")} ${escapeHtml(question.groupe || "")}</p>
    </div>
  `;
}

async function renderAnswers() {
  const result = await getAnswers(id);
  if (!result.success) {
    setStatus(status, result.error, true);
    return;
  }
  answers.innerHTML = result.data.length ? result.data.map((answer) => `
    <article class="item">
      <div class="item-row">
        <strong>${escapeHtml(answer.auteurNom || "Utilisateur")}</strong>
        ${answer.isAccepted ? `<span class="badge success">acceptee</span>` : ""}
      </div>
      <p>${escapeHtml(answer.contenu)}</p>
      <div class="toolbar">
        <button class="btn" data-vote="${answer.id}">Voter (${answer.votes || 0})</button>
        <button class="btn primary" data-accept="${answer.id}">Accepter</button>
      </div>
    </article>
  `).join("") : `<div class="empty">Aucune reponse pour le moment.</div>`;
}

form?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const user = auth.currentUser;
  const data = Object.fromEntries(new FormData(form));
  const result = await answerQuestion(id, {
    ...data,
    auteurId: user?.uid || "invite",
    auteurNom: user?.email || "Utilisateur",
    auteurRole: "administration"
  });
  setStatus(status, result.success ? "Reponse publiee." : result.error, !result.success);
  if (result.success) {
    form.reset();
    renderAnswers();
  }
});

answers?.addEventListener("click", async (event) => {
  const voteId = event.target.dataset.vote;
  const acceptId = event.target.dataset.accept;
  if (voteId) await voteAnswer(voteId, id);
  if (acceptId) await acceptAnswer(acceptId, id);
  renderQuestion();
  renderAnswers();
});

if (!id) setStatus(status, "Identifiant de question manquant.", true);
else {
  renderQuestion();
  renderAnswers();
}
