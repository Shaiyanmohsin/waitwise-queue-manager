const joinForm = document.querySelector("#join-form");
const joinMessage = document.querySelector("#join-message");
const ticketCard = document.querySelector("#ticket-card");
const ticketNumber = document.querySelector("#ticket-number");
const ticketPosition = document.querySelector("#ticket-position");
const nowServing = document.querySelector("#now-serving");
const waitingCount = document.querySelector("#waiting-count");
const checkForm = document.querySelector("#check-form");
const checkResult = document.querySelector("#check-result");
const nextButton = document.querySelector("#next-button");
const staffResult = document.querySelector("#staff-result");

async function loadQueue() {
    try {
        const response = await fetch("/api/queue");
        if (!response.ok) throw new Error("Queue status is unavailable.");
        const data = await response.json();
        nowServing.textContent = data.nowServing;
        waitingCount.textContent = data.waitingCount;
    } catch (error) {
        staffResult.textContent = error.message;
    }
}

joinForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    joinMessage.textContent = "Creating your ticket...";
    const payload = {
        name: document.querySelector("#visitor-name").value.trim(),
        email: document.querySelector("#visitor-email").value.trim()
    };

    try {
        const response = await fetch("/api/queue", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Ticket could not be created.");
        ticketNumber.textContent = result.ticketNumber;
        ticketPosition.textContent = "Your current position is " + result.position + ".";
        ticketCard.hidden = false;
        joinMessage.textContent = result.message;
        joinForm.reset();
        loadQueue();
    } catch (error) {
        joinMessage.textContent = error.message;
    }
});

checkForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const number = Number(document.querySelector("#check-ticket").value);
    try {
        const response = await fetch("/api/queue/" + number);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Ticket could not be found.");
        checkResult.textContent = result.status + ". " + (result.position ? result.position + " person(s) ahead or including your place." : "Please proceed to the service desk.");
    } catch (error) {
        checkResult.textContent = error.message;
    }
});

nextButton.addEventListener("click", async () => {
    try {
        const response = await fetch("/api/queue/next", { method: "POST" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Could not call the next visitor.");
        staffResult.textContent = "Now serving ticket " + result.nowServing + " — " + result.name + ".";
        loadQueue();
    } catch (error) {
        staffResult.textContent = error.message;
    }
});

loadQueue();
setInterval(loadQueue, 5000);
