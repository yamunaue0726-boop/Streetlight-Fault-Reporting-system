import { db } from "./firebase.js";
import { ref, push, set, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";
const form = document.getElementById("faultForm");
const message = document.getElementById("message");

form.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("name").value;
    const location = document.getElementById("location").value;
    const description = document.getElementById("description").value;
    const photo = document.getElementById("photo").files[0];

    try {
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
        message.textContent = "Error submitting report. Please try again.";
    }
});
const photoInput = document.getElementById("photo");
const preview = document.getElementById("preview");

photoInput.addEventListener("change", function() {
    const file = photoInput.files[0];

    if (file) {
        preview.src = URL.createObjectURL(file);
        preview.style.display = "block";
    }
});
const locationInput = document.getElementById("location");
const locationButton = document.getElementById("getLocation");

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
                locationButton.textContent = "Use My Current Location";
                alert("Unable to get location. Please allow location access.");
            }
        );
    } else {
        alert("Geolocation is not supported by your browser.");
    }
});
function displayReports() {
    const reportsList = document.getElementById("reportsList");

    onValue(ref(db, "reports"), function(snapshot) {
        reportsList.innerHTML = "";

        const reports = snapshot.val();

        if (!reports) {
            reportsList.textContent = "No reports submitted yet.";
            return;
        }

        Object.values(reports).forEach(function(report) {
            const div = document.createElement("div");

            const heading = document.createElement("h3");
            heading.textContent = "Complaint ID: " + report.complaintId;

            const name = document.createElement("p");
            name.textContent = "Name: " + report.name;

            const location = document.createElement("p");
            location.textContent = "Location: " + report.location;

            const description = document.createElement("p");
            description.textContent = "Description: " + report.description;

            const status = document.createElement("p");
            status.textContent = "Status: " + report.status;

            div.append(heading, name, location, description, status);

            if (report.photo) {
                const img = document.createElement("img");
                img.src = report.photo;
                img.width = 200;
                img.alt = "Streetlight fault photo";
                div.appendChild(img);
            }

            div.appendChild(document.createElement("hr"));
            reportsList.appendChild(div);
        });
    });
}

displayReports();
function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;

        reader.readAsDataURL(file);
    });
}