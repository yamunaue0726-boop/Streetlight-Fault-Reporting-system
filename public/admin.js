import { db, auth } from "./firebase.js";

import {
    onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
    ref,
    onValue,
    update
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const ADMIN_UID = "KgW3rSEJJnPmEYRZ7uCU5jevzIB2";

const reportsContainer = document.getElementById("reportsContainer");

// Check whether the logged-in user is the authorized admin
onAuthStateChanged(auth, function(user) {

    if (!user || user.uid !== ADMIN_UID) {
        window.location.replace("admin-login.html");
        return;
    }

    console.log("Admin authenticated successfully!");

    // Read complaints only after admin authentication
    onValue(ref(db, "reports"), function(snapshot) {

        reportsContainer.innerHTML = "";

        const reports = snapshot.val();

        let total = 0;
        let pending = 0;
        let progress = 0;
        let completed = 0;

        if (reports) {

            Object.entries(reports).forEach(function([key, report]) {

                total++;

                const status = report.status || "Pending";

                if (status === "Pending" ||
                    status === "Complaint Submitted") {
                    pending++;
                }
                else if (status === "In Progress") {
                    progress++;
                }
                else if (status === "Resolved") {
                    completed++;
                }

                const card = document.createElement("div");

                const heading = document.createElement("h3");
                heading.textContent = "Complaint ID: " + report.complaintId;

                const name = document.createElement("p");
                name.textContent = "Name: " + report.name;

                const location = document.createElement("p");
                location.textContent = "Location: " + report.location;

                const description = document.createElement("p");
                description.textContent = "Description: " + report.description;

                const statusText = document.createElement("p");
                statusText.textContent = "Current Status: " + status;

                card.append(heading, name, location, description);

                if (report.photo) {
                    const img = document.createElement("img");
                    img.src = report.photo;
                    img.width = 200;
                    img.alt = "Streetlight fault photo";
                    card.appendChild(img);
                }

                const select = document.createElement("select");

                const statuses = [
                    "Complaint Submitted",
                    "Pending",
                    "In Progress",
                    "Resolved"
                ];

                statuses.forEach(function(statusOption) {
                    const option = document.createElement("option");
                    option.value = statusOption;
                    option.textContent = statusOption;
                    select.appendChild(option);
                });

                select.value = statuses.includes(status)
                    ? status
                    : "Pending";

                const button = document.createElement("button");
                button.textContent = "Update Status";

                button.addEventListener("click", async function() {

                    button.disabled = true;

                    try {
                        await update(ref(db, "reports/" + key), {
                            status: select.value
                        });

                        alert("Complaint status updated successfully!");

                    } catch (error) {
                        console.error(error);
                        alert("Unable to update status.");
                    } finally {
                        button.disabled = false;
                    }
                });

                card.append(statusText, select, button);
                card.appendChild(document.createElement("hr"));

                reportsContainer.appendChild(card);

            });

        } else {
            reportsContainer.textContent = "No complaints submitted yet.";
        }

        document.getElementById("totalCount").textContent = total;
        document.getElementById("pendingCount").textContent = pending;
        document.getElementById("progressCount").textContent = progress;
        document.getElementById("completedCount").textContent = completed;

    }, function(error) {

        console.error("Firebase error:", error);
        reportsContainer.textContent = "Unable to load complaints. Check Firebase permissions.";

    });

});