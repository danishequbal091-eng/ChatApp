# ChatHub - Copilot Instructions

## Project Overview
Real-time web-based chat application built with Node.js, Express, and Socket.io. Enables instant messaging between multiple users with WebSocket technology for low-latency communication.

## Project Structure
- **server/** - Express.js server with Socket.io integration
- **public/** - Frontend HTML, CSS, and JavaScript
- **package.json** - Node.js dependencies and scripts

## Tech Stack
- Backend: Node.js, Express.js, Socket.io
- Frontend: HTML5, CSS3, Vanilla JavaScript
- Communication: WebSocket via Socket.io

## Key Features
- Real-time message delivery
- Multiple users support
- Chat rooms/channels
- Typing indicators
- User presence awareness
- Responsive UI design

## Setup Instructions
1. Install dependencies: `npm install`
2. Start server: `npm start`
3. Open http://localhost:3000
4. Enter username and start chatting

## Development
- Dev mode with auto-reload: `npm run dev`
- Server runs on port 3000 by default
- Frontend served from public/ directory

## File Locations
- Server code: server/server.js
- Main HTML: public/index.html
- Styling: public/styles.css
- Client logic: public/app.js
- Configuration: package.json

## Common Tasks
- Adding features: Modify server.js for backend, app.js for frontend
- Styling changes: Edit public/styles.css
- Adding new rooms: Already implemented in UI
- Database integration: Would replace in-memory users/messageHistory

## Troubleshooting
- Connection issues: Verify server running on localhost:3000
- Messages not sending: Check browser console and server logs
- Module not found: Run `npm install` again
