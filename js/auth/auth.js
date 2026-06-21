import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  updatePassword,
  deleteUser
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import { auth, db } from "../config/firebase-config.js";
import { COLLECTIONS } from "../database/collections.js";
import { ROLES, getRoleConfig } from "./roles.js";

export async function registerUser(profile) {
  try {
    const credential = await createUserWithEmailAndPassword(auth, profile.email, profile.password);
    let canaux = ["Tous"];

if (profile.groupe === "Front-End") {
  canaux = ["Tous", "Front-End"];
}

if (profile.groupe === "Back-End") {
  canaux = ["Tous", "Back-End"];
}

if (profile.groupe === "Full-Stack") {
  canaux = ["Tous", "Front-End", "Back-End"];
}
    const userData = {
      uid: credential.user.uid,
      nom: profile.nom,
      prenom: profile.prenom,
      email: profile.email,
      role: profile.role || ROLES.STUDENT,
      filiere: profile.filiere || "",
      groupe: profile.groupe || "",
      canaux,
      ecole: profile.ecole || "Akademia",
      avatar: profile.avatar || "avatar_01",
      theme: profile.theme || "system",
      isActive: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(doc(db, COLLECTIONS.USERS, credential.user.uid), userData);
    return { success: true, user: credential.user, profile: userData };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function loginUser(email, password) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { success: true, user: credential.user };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function logoutUser() {
  await signOut(auth);
  window.location.href = "pages/login.html";
}

export async function resetPassword(email) {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid = auth.currentUser?.uid) {
  if (!uid) return null;
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function getUserRole(uid = auth.currentUser?.uid) {
  const profile = await getUserProfile(uid);
  return profile?.role || null;
}

export async function redirectToDashboard(user = auth.currentUser) {
  if (!user) {
    window.location.href = "login.html";
    return;
  }
  const role = await getUserRole(user.uid);
  const config = getRoleConfig(role);
  window.location.href = config.dashboard;
}

export async function isAdmin(uid = auth.currentUser?.uid) {
  const role = await getUserRole(uid);
  return role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN;
}

export async function isChefClasse(uid = auth.currentUser?.uid) {
  const role = await getUserRole(uid);
  return role === ROLES.CLASS_MASTER;
}

export async function updateUserProfile(uid, data) {
  try {
    await updateDoc(doc(db, COLLECTIONS.USERS, uid), {
      ...data,
      updatedAt: serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function deleteUserAccount(uid = auth.currentUser?.uid) {
  try {
    if (!uid) throw new Error("Utilisateur introuvable.");
    await deleteDoc(doc(db, COLLECTIONS.USERS, uid));
    if (auth.currentUser?.uid === uid) await deleteUser(auth.currentUser);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function changeCurrentUserPassword(newPassword) {
  try {
    if (!auth.currentUser) throw new Error("Utilisateur non connecte.");
    await updatePassword(auth.currentUser, newPassword);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export async function getUsersByRole(role) {
  return getUsersByField("role", role);
}

export async function getUsersByGroup(groupe, filiere = null) {
  const filters = [where("groupe", "==", groupe)];
  if (filiere) filters.push(where("filiere", "==", filiere));
  return getUsersWithFilters(filters);
}

async function getUsersByField(field, value) {
  return getUsersWithFilters([where(field, "==", value)]);
}

async function getUsersWithFilters(filters) {
  try {
    const q = query(collection(db, COLLECTIONS.USERS), ...filters);
    const snap = await getDocs(q);
    return { success: true, data: snap.docs.map((item) => ({ id: item.id, ...item.data() })) };
  } catch (error) {
    return { success: false, error: error.message, data: [] };
  }
}
