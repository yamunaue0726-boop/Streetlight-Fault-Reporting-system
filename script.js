import { db, auth } from "./firebase.js";

import {
    ref,
    push,
    set,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

import {
    signInAnonymously
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const form = document.getElementById("faultForm");
const message = document.getElementById("message");

const photoInput = document.getElementById("photo");
const preview = document.getElementById("preview");

const locationInput = document.getElementById("location");
const locationButton = document.getElementById("getLocation");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value.trim();
    const location = locationInput.value.trim();
    const description = document.getElementById("description").value.trim();
    const photo = photoInput.files[0];

    if (!name || !location || !description) {
        message.textContent = "Please fill all required fields.";
        return;
    }

    try {
        message.textContent = "Submitting complaint...";

        // Authenticate citizen anonymously
        if (!auth.currentUser) {
            await signInAnonymously(auth);
        }

        const complaintRef = push(ref(db, "reports"));
        const complaintId = "SLF-" + Date.now();

        const report = {
            complaintId: complaintId,
            name: name,
            location: location,
            description: description,
            photo: photo ? await fileToBase64(photo) : "",
            status: "Complaint Submitted",
            createdAt: Date.now()
        };

        await set(complaintRef, report);

        message.textContent =
            "Report submitted! Your Complaint ID is: " + complaintId;

        form.reset();
        preview.style.display = "none";

    } catch (error) {
        console.error(error);
        message.textContent =
            "Error submitting report. Please try again.";
    }
});

// Photo preview
photoInput.addEventListener("change", function() {
    const file = photoInput.files[0];

    if (file) {
        preview.src = URL.createObjectURL(file);
        preview.style.display = "block";
    }
});

// Get current location
locationButton.addEventListener("click", function() {

    if (navigator.geolocation) {

        locationButton.textContent = "Getting location...";

        navigator.geolocation.getCurrentPosition(
            function(position) {

                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                locationInput.value = latitude + ", " + longitude;

                locationButton.textContent = "Location Added!";
            },
            function() {

                locationButton.textContent =
                    "Use My Current Location";

                alert("Unable to get location. Please allow location access.");
            }
        );

    } else {
        alert("Geolocation is not supported by your browser.");
    }
});

// Convert photo to Base64
function fileToBase64(file) {

    return new Promise((resolve, reject) => {

        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}