const express = require("express");
const path = require("path");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();
const port = Number(process.env.PORT) || 3001;
const queue = [];
let nextNumber = 1;
let nowServing = 0;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

function getPosition(ticketNumber) {
    return queue.filter(person => person.ticketNumber > nowServing && person.ticketNumber <= ticketNumber).length;
}

async function sendNotification(person) {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD || !process.env.NOTIFICATION_EMAIL) return;
    const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
            user: process.env.GMAIL_USER,
            pass: process.env.GMAIL_APP_PASSWORD
        }
    });
    await transporter.sendMail({
        from: process.env.GMAIL_USER,
        to: process.env.NOTIFICATION_EMAIL,
        subject: "New WaitWise queue entry",
        text: "A new visitor joined the queue.\nName: " + person.name + "\nTicket: " + person.ticketNumber + "\nEmail: " + (person.email || "Not provided")
    });
}

app.get("/api/queue", (req, res) => {
    const waiting = queue.filter(person => person.ticketNumber > nowServing);
    res.json({
        nowServing,
        waitingCount: waiting.length,
        people: waiting.map(person => ({ ticketNumber: person.ticketNumber, name: person.name })),
        nextTicket: nextNumber
    });
});

app.post("/api/queue", async (req, res) => {
    const name = String(req.body.name || "").trim();
    const email = String(req.body.email || "").trim();
    if (!name || name.length > 70 || (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) {
        return res.status(400).json({ message: "Enter a valid name and email address." });
    }
    const person = { name, email, ticketNumber: nextNumber++, joinedAt: new Date().toISOString() };
    queue.push(person);
    try {
        await sendNotification(person);
        res.status(201).json({ ticketNumber: person.ticketNumber, position: getPosition(person.ticketNumber), message: "You have joined the queue." });
    } catch (error) {
        res.status(201).json({ ticketNumber: person.ticketNumber, position: getPosition(person.ticketNumber), message: "Your ticket was created, but the owner email notification could not be sent." });
    }
});

app.post("/api/queue/next", (req, res) => {
    const nextPerson = queue.find(person => person.ticketNumber > nowServing);
    if (!nextPerson) return res.status(404).json({ message: "There is no one waiting." });
    nowServing = nextPerson.ticketNumber;
    res.json({ nowServing, name: nextPerson.name, waitingCount: queue.filter(person => person.ticketNumber > nowServing).length });
});

app.get("/api/queue/:ticketNumber", (req, res) => {
    const ticketNumber = Number(req.params.ticketNumber);
    const person = queue.find(item => item.ticketNumber === ticketNumber);
    if (!person) return res.status(404).json({ message: "Ticket not found." });
    res.json({
        ticketNumber,
        nowServing,
        position: ticketNumber <= nowServing ? 0 : getPosition(ticketNumber),
        status: ticketNumber <= nowServing ? "Your turn has been called" : "Waiting"
    });
});

app.listen(port, () => {
    console.log("WaitWise is running at http://localhost:" + port);
});
