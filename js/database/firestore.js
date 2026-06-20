import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  increment,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { db } from "../config/firebase-config.js";
import { COLLECTIONS } from "./collections.js";

function cleanPayload(data) {
  return Object.fromEntries(Object.entries(data).filter(([, value]) => value !== undefined));
}

function serializeDoc(snapshot) {
  return { id: snapshot.id, ...snapshot.data() };
}

async function safe(action) {
  try {
    return { success: true, ...(await action()) };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function createAnnouncement(data) {
  return safe(async () => {
    const payload = cleanPayload({
      titre: data.titre,
      contenu: data.contenu,
      source: data.source || "Administration",
      sourceUserId: data.sourceUserId || null,
      sourceNom: data.sourceNom || "Admin AKADEMIA",
      cible: data.cible || "Tous",
      filiere: data.filiere || null,
      groupe: data.groupe || null,
      priorite: data.priorite || "info",
      lectureObligatoire: Boolean(data.lectureObligatoire),
      vue: 0,
      favoris: 0,
      fichiers: data.fichiers || [],
      ecole: data.ecole || "Akademia",
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    });
    const ref = await addDoc(collection(db, COLLECTIONS.ANNONCES), payload);
    return { id: ref.id };
  });
  const usersSnap = await getDocs(
  collection(db, COLLECTIONS.USERS)
);

for (const user of usersSnap.docs) {

  await addDoc(
    collection(db, COLLECTIONS.NOTIFICATIONS),
    {
      userId: user.id,
      titre: "Nouvelle annonce",
      message: payload.titre,
      type: payload.priorite,
      referenceId: ref.id,
      referenceType: "annonce",
      isRead: false,
      createdAt: serverTimestamp()
    }
  );

}
}

export async function getAnnouncements(options = {}) {
  return safe(async () => {
    const filters = [where("isActive", "==", true)];
    if (options.ecole) filters.push(where("ecole", "==", options.ecole));
    if (options.groupe) filters.push(where("groupe", "in", [options.groupe, null]));
    if (options.priorite) filters.push(where("priorite", "==", options.priorite));
    const constraints = [...filters, orderBy("createdAt", "desc")];
    if (options.limit) constraints.push(limit(options.limit));
    const snap = await getDocs(query(collection(db, COLLECTIONS.ANNONCES), ...constraints));
    return { data: snap.docs.map(serializeDoc) };
  });
}

export async function getAnnouncement(id) {
  return safe(async () => {
    const snap = await getDoc(doc(db, COLLECTIONS.ANNONCES, id));
    if (!snap.exists()) throw new Error("Annonce introuvable.");
    await updateDoc(doc(db, COLLECTIONS.ANNONCES, id), { vue: increment(1) });
    return { data: serializeDoc(snap) };
  });
}

export async function updateAnnouncement(id, data) {
  return safe(async () => {
    await updateDoc(doc(db, COLLECTIONS.ANNONCES, id), {
      ...cleanPayload(data),
      updatedAt: serverTimestamp()
    });
    return { id };
  });
}

export async function deleteAnnouncement(id) {
  return safe(async () => {
    await updateDoc(doc(db, COLLECTIONS.ANNONCES, id), {
      isActive: false,
      updatedAt: serverTimestamp()
    });
    return { id };
  });
}

export async function askQuestion(data) {
  return safe(async () => {
    const ref = await addDoc(collection(db, COLLECTIONS.QUESTIONS), cleanPayload({
      question: data.question,
      auteurId: data.auteurId,
      auteurNom: data.auteurNom,
      auteurRole: data.auteurRole || "etudiant",
      filiere: data.filiere || "",
      groupe: data.groupe || "",
      ecole: data.ecole || "Akademia",
      nbReponses: 0,
      nbVotes: 0,
      isResolved: false,
      isActive: true,
      tags: data.tags || [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }));
    return { id: ref.id };
  });
}

export async function getQuestions(options = {}) {
  return safe(async () => {
    const filters = [where("isActive", "==", true)];
    if (options.filiere) filters.push(where("filiere", "==", options.filiere));
    if (options.groupe) filters.push(where("groupe", "==", options.groupe));
    if (options.isResolved !== undefined) filters.push(where("isResolved", "==", options.isResolved));
    const constraints = [...filters, orderBy("createdAt", "desc")];
    if (options.limit) constraints.push(limit(options.limit));
    const snap = await getDocs(query(collection(db, COLLECTIONS.QUESTIONS), ...constraints));
    return { data: snap.docs.map(serializeDoc) };
  });
}

export async function getQuestion(id) {
  return safe(async () => {
    const snap = await getDoc(doc(db, COLLECTIONS.QUESTIONS, id));
    if (!snap.exists()) throw new Error("Question introuvable.");
    return { data: serializeDoc(snap) };
  });
}

export async function answerQuestion(questionId, data) {
  return safe(async () => {
    const ref = await addDoc(collection(db, COLLECTIONS.REPONSES), cleanPayload({
      questionId,
      contenu: data.contenu,
      auteurId: data.auteurId,
      auteurNom: data.auteurNom,
      auteurRole: data.auteurRole,
      votes: 0,
      isAccepted: false,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }));
    await updateDoc(doc(db, COLLECTIONS.QUESTIONS, questionId), {
      nbReponses: increment(1),
      updatedAt: serverTimestamp()
    });
    return { id: ref.id };
  });
}

export async function getAnswers(questionId) {
  return safe(async () => {
    const snap = await getDocs(query(
      collection(db, COLLECTIONS.REPONSES),
      where("questionId", "==", questionId),
      orderBy("createdAt", "asc")
    ));
    return { data: snap.docs.map(serializeDoc) };
  });
}

export async function voteAnswer(answerId, questionId) {
  return safe(async () => {
    await updateDoc(doc(db, COLLECTIONS.REPONSES, answerId), { votes: increment(1) });
    await updateDoc(doc(db, COLLECTIONS.QUESTIONS, questionId), { nbVotes: increment(1) });
    return { id: answerId };
  });
}

export async function acceptAnswer(answerId, questionId) {
  return safe(async () => {
    await updateDoc(doc(db, COLLECTIONS.REPONSES, answerId), { isAccepted: true });
    await updateDoc(doc(db, COLLECTIONS.QUESTIONS, questionId), {
      isResolved: true,
      updatedAt: serverTimestamp()
    });
    return { id: answerId };
  });
}

export async function addFavorite(userId, type, referenceId, data = {}) {
  return safe(async () => {
    const id = `${userId}_${type}_${referenceId}`;
    const favoriteRef = doc(db, COLLECTIONS.FAVORIS, id);
    const existing = await getDoc(favoriteRef);
    if (existing.exists()) return { id, alreadyExists: true };

    await setDoc(doc(db, COLLECTIONS.FAVORIS, id), {
      userId,
      type,
      referenceId,
      data,
      createdAt: serverTimestamp()
    });
    if (type === "annonce") {
      await updateDoc(doc(db, COLLECTIONS.ANNONCES, referenceId), { favoris: increment(1) });
    }
    return { id };
  });
}

export async function removeFavorite(userId, type, referenceId) {
  return safe(async () => {
    const id = `${userId}_${type}_${referenceId}`;
    await deleteDoc(doc(db, COLLECTIONS.FAVORIS, id));
    return { id };
  });
}

export async function getUserFavorites(userId) {
  return safe(async () => {
    const snap = await getDocs(query(
      collection(db, COLLECTIONS.FAVORIS),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    ));
    return { data: snap.docs.map(serializeDoc) };
  });
}

export async function isFavorite(userId, type, referenceId) {
  return safe(async () => {
    const id = `${userId}_${type}_${referenceId}`;
    const snap = await getDoc(doc(db, COLLECTIONS.FAVORIS, id));
    return { value: snap.exists() };
  });
}

export async function confirmRead(userId, announcementId) {
  return safe(async () => {
    const id = `${userId}_${announcementId}`;
    const readRef = doc(db, COLLECTIONS.LECTURES, id);
    const existing = await getDoc(readRef);
    if (existing.exists()) return { id, alreadyExists: true };

    await setDoc(readRef, {
      userId,
      announcementId,
      readAt: serverTimestamp()
    });
    return { id };
  });
}

export async function hasReadAnnouncement(userId, announcementId) {
  return safe(async () => {
    const id = `${userId}_${announcementId}`;
    const snap = await getDoc(doc(db, COLLECTIONS.LECTURES, id));
    return { value: snap.exists() };
  });
}

export async function getReadCount(announcementId) {
  return safe(async () => {
    const q = query(collection(db, COLLECTIONS.LECTURES), where("announcementId", "==", announcementId));
    const snap = await getCountFromServer(q);
    return { count: snap.data().count };
  });
}

export async function getUserStats(userId) {
  return safe(async () => {
    const [questionsCount, answersCount, readsCount] = await Promise.all([
      getCountFromServer(query(collection(db, COLLECTIONS.QUESTIONS), where("auteurId", "==", userId))),
      getCountFromServer(query(collection(db, COLLECTIONS.REPONSES), where("auteurId", "==", userId))),
      getCountFromServer(query(collection(db, COLLECTIONS.LECTURES), where("userId", "==", userId)))
    ]);

    return {
      stats: {
        questions: questionsCount.data().count,
        reponses: answersCount.data().count,
        lectures: readsCount.data().count
      }
    };
  });
}

export async function upsertFiliere(data, id = null) {
  return safe(async () => {
    const payload = cleanPayload({
      ecoleId: data.ecoleId || "ecole_001",
      nom: data.nom,
      description: data.description || "",
      groupes: data.groupes || [],
      isActive: true,
      updatedAt: serverTimestamp()
    });
    if (id) {
      await updateDoc(doc(db, COLLECTIONS.FILIERES, id), payload);
      return { id };
    }
    const ref = await addDoc(collection(db, COLLECTIONS.FILIERES), {
      ...payload,
      createdAt: serverTimestamp()
    });
    return { id: ref.id };
  });
}

export async function getFilieres() {
  return safe(async () => {
    const snap = await getDocs(query(collection(db, COLLECTIONS.FILIERES), where("isActive", "==", true)));
    return { data: snap.docs.map(serializeDoc) };
  });
}
export async function createNotification(data) {

  return safe(async () => {

    const ref = await addDoc(
      collection(db, COLLECTIONS.NOTIFICATIONS),
      {
        userId: data.userId,
        titre: data.titre,
        message: data.message,
        type: data.type || "info",
        referenceId: data.referenceId || null,
        referenceType: data.referenceType || null,
        isRead: false,
        createdAt: serverTimestamp()
      }
    );

    return { id: ref.id };

  });

}