import { db } from "./firebase.js";
import {
    ref,
    onValue,
    update
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const reportsContainer = document.getElementById("reportsContainer");

onValue(ref(db, "reports"), function(snapshot) {

    reportsContainer.innerHTML = "";

    const reports = snapshot.val();

    if (!reports) {
        reportsContainer.textContent = "No complaints submitted yet.";
        return;
    }

    Object.entries(reports).forEach(function([key, report]) {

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
        statusText.textContent = "Current Status: " + (report.status || "Pending");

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

        statuses.forEach(function(status) {
            const option = document.createElement("option");
            option.value = status;
            option.textContent = status;
            select.appendChild(option);
        });

        select.value = statuses.includes(report.status)
            ? report.status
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
                alert("Unable to update status. Please try again.");
            } finally {
                button.disabled = false;
            }
        });

        card.append(statusText, select, button);
        card.appendChild(document.createElement("hr"));

        reportsContainer.appendChild(card);
    });
});