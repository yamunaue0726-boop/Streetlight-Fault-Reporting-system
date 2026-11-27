import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import { getDatabase } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyDar9hBR4k4QuUPaWGiYlqDzdXeM_Du9Ro",
  authDomain: "streetlight-fault-d6767.firebaseapp.com",
  databaseURL: "https://streetlight-fault-d6767-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "streetlight-fault-d6767",
  storageBucket: "streetlight-fault-d6767.firebasestorage.app",
  messagingSenderId: "889368162989",
  appId: "1:889368162989:web:048afd1b958d0f4da68c24"
};

const app = initializeApp(firebaseConfig);

const db = getDatabase(app);
const auth = getAuth(app);

export { db, auth };