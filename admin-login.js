import { auth } from "./firebase.js";

import {
    signInWithEmailAndPassword,
    signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const loginForm = document.getElementById("adminLoginForm");
const loginMessage = document.getElementById("loginMessage");

const ADMIN_UID = "KgW3rSEJJnPmEYRZ7uCU5jevzIB2";

loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("adminEmail").value;
    const password = document.getElementById("adminPassword").value;

    loginMessage.textContent = "Checking login...";

    try {
        const result = await signInWithEmailAndPassword(auth, email, password);

        if (result.user.uid !== ADMIN_UID) {
            await signOut(auth);
            loginMessage.textContent = "Access denied. Admin only.";
            return;
        }

        loginMessage.textContent = "Login successful!";
        window.location.href = "admin.html";

    } catch (error) {
        console.error(error);
        loginMessage.textContent = "Login failed. Check your email and password.";
    }
});