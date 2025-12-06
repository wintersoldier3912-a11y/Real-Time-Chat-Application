# StreamLine Chat

A modern, real-time chat application built with React, Node.js, and Socket.io. It features instant messaging, room management, private direct messages, and automatic connection handling wrapped in a responsive, dark-mode UI.

## Tech Stack

*   **Frontend:** React (TypeScript), Tailwind CSS, Socket.io Client
*   **Backend:** Node.js, Express, Socket.io Server
*   **Tools:** Vite (recommended for local dev), npm

## Prerequisites

*   Node.js (v16.0.0 or higher)
*   npm (v7.0.0 or higher)

## How to Run Locally

### 1. Start the Backend Server

The server handles WebSocket connections and manages room state in memory.

```bash
cd server

# Initialize project if needed
npm init -y

# Install server dependencies
npm install express socket.io cors

# Run the server (using ts-node or by compiling first)
# For development with ts-node:
npx ts-node index.ts
```

The server will start on `http://localhost:3001`.

### 2. Start the Frontend Client

Open a new terminal window in the project root directory.

```bash
# Install dependencies
npm install

# Start the development server
npm start
```

Open `http://localhost:3000` (or the port shown in your terminal) in your browser.

## Features Implemented

*   **Real-time Messaging:** Instant message delivery to all users in a room.
*   **Room Management:** Create custom rooms or join existing ones from a discoverable list of active rooms.
*   **Private Messaging:** Send secure direct messages (DMs) to specific users by clicking on them in the sidebar.
*   **User Identities:** Choose a username and a unique, randomized avatar (powered by DiceBear).
*   **Typing Indicators:** See who is typing in real-time.
*   **Automatic Reconnection:** The app gracefully handles connection loss, displays a "Reconnecting..." banner, and restores the session automatically when the network returns.
*   **Message Persistence:** Chat history is saved locally (localStorage) so you don't lose context if you refresh or rejoin.
*   **Responsive UI:** Fully functional sidebar and menus on both desktop and mobile devices.

## How to Test

1.  Start both the server and the client.
2.  Open **Browser Window A**:
    *   Enter a username (e.g., "Alice") and a room name (e.g., "General").
    *   Click "Join Room".
3.  Open **Browser Window B** (Incognito or a different browser):
    *   You should see "General" listed in the "Active Rooms" list. Click it to autofill.
    *   Enter a different username (e.g., "Bob").
    *   Click "Join Room".
4.  **Test Public Chat:** Type a message in Window A. It appears instantly in Window B.
5.  **Test Private Chat:** In Window A, click "Bob" in the sidebar. The input bar turns purple. Send a message. Only Window B receives it (highlighted in purple).
6.  **Test Reconnection:** Stop the server (`Ctrl+C`). Both windows show a red "Connection lost" banner. Restart the server. Both windows automatically reconnect and show a green "Reconnected!" toast.

## Known Issues / Future Improvements

*   **In-Memory Storage:** User and room data on the server is stored in memory (`Map`). Restarting the server wipes the list of active users (though clients will attempt to rejoin).
*   **History Limit:** Local history is currently limited to the last 500 messages per room/user pair in `localStorage`.
*   **Scalability:** Currently uses a single server instance. For production, Redis Adapter for Socket.io would be needed to scale across multiple nodes.

## Repository

[Link to your repository here]
