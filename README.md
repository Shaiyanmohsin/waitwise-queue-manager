# WaitWise - Virtual Queue Manager

WaitWise is a light-themed queue management web app built with HTML, CSS, JavaScript, and Node.js. Visitors can take a queue number, check their position, and staff can call the next person.

## Requirements

- Node.js 18 or newer
- Visual Studio Code

## Run

1. Open the folder in VS Code.
2. Run `npm install`.
3. Copy `.env.example` to `.env`.
4. Run `npm start`.
5. Open http://localhost:3001.

Queue data is held in server memory and resets when the server restarts. For email notifications, set the Gmail SMTP variables in `.env`. Do not commit the real `.env` file.

## Files

- `public/index.html`: page structure
- `public/css/style.css`: responsive light theme
- `public/js/app.js`: queue actions and page behavior
- `public/assets/queue.svg`: local illustration
- `server.js`: queue API and optional email notification
