import { getAuth } from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

import {
  collection,
  query,
  where,
  getDocs,
  orderBy
} from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";

import { db } from "../config/firebase-config.js";

const auth = getAuth();

auth.onAuthStateChanged(async(user)=>{

  if(!user) return;

  const q = query(
    collection(db,"notifications"),
    where("userId","==",user.uid),
    orderBy("createdAt","desc")
  );

  const snap = await getDocs(q);

  let html="";

  let unread=0;

  snap.forEach(doc=>{

    const notif=doc.data();

    if(!notif.isRead){
      unread++;
    }

    html+=`
      <div class="notification-item">
        <strong>${notif.titre}</strong>
        <p>${notif.message}</p>
      </div>
    `;
  });

  document.getElementById("notificationList").innerHTML=html;

  document.getElementById("notificationCount").textContent=unread;

});
const btn =
document.getElementById("notificationBtn");

const panel =
document.getElementById("notificationPanel");

btn.addEventListener("click",()=>{

  panel.style.display=
  panel.style.display==="block"
  ?"none"
  :"block";

});