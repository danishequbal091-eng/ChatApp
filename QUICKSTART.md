# ChatHub - Quick Start Guide

## ⚡ 5-Minute Setup

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Start Server
```bash
npm start
```

You should see:
```
========================================
  Real-Time Chat Server Started
  Server running on: http://localhost:3000
  WebSocket connections enabled
========================================
```

### Step 3: Open Application
1. Open your browser
2. Navigate to: `http://localhost:3000`
3. Enter your username
4. Click "Join Chat"

### Step 4: Test It Works
1. Open another browser tab/window
2. Enter a different username
3. Send a message - it appears instantly!

---

## 🎯 First Steps

### Sending Messages
1. Type a message in the input field
2. Press Enter or click the Send button (➤)
3. Message appears for all users instantly

### Creating Rooms
1. Click the ➕ button in the Rooms section
2. Enter a room name (e.g., "developers")
3. Click "Create Room"
4. Click the new room to switch to it

### Switching Rooms
- Click any room in the Rooms list
- Your chat context changes to that room
- See who's in each room

### Viewing Online Users
- See all online users in the right sidebar
- Each user has a unique color
- User count updates in real-time

---

## 📱 Features at a Glance

| Feature | Description |
|---------|-------------|
| **Real-Time** | Messages delivered instantly |
| **Rooms** | Organize chats by topic |
| **Presence** | See who's online |
| **Typing** | Know when users are typing |
| **History** | View last 20 messages |
| **Color** | Each user gets unique color |

---

## 🔧 Development Mode

For auto-reload on file changes:

```bash
npm run dev
```

Then edit files in:
- `server/server.js` - Backend logic
- `public/app.js` - Frontend logic
- `public/styles.css` - Styling
- `public/index.html` - HTML structure

Changes automatically reload!

---

## 📁 Key Files

```
project/
├── server/server.js         → Backend server & Socket.io
├── public/
│   ├── index.html          → HTML structure
│   ├── styles.css          → Styling
│   └── app.js              → Client-side logic
├── package.json            → Dependencies
├── README.md               → Full documentation
├── SETUP.md                → Setup instructions
├── ARCHITECTURE.md         → Technical architecture
└── FEATURES.md             → Advanced features
```

---

## 🚨 Common Issues

### Port 3000 Already in Use
```bash
PORT=3001 npm start
```

### Cannot Connect
- Check server is running
- Check firewall isn't blocking port 3000
- Try incognito mode (clear cache)

### Nodemon Not Found (for npm run dev)
```bash
npm install -g nodemon
npm run dev
```

### Module Not Found
```bash
npm install
```

---

## 🔗 WebSocket Connection

The app uses WebSocket technology for real-time communication:

```
Your Browser ←→ (WebSocket) ←→ Server
  (Client)       (Socket.io)      (Node.js)
```

- **No page refresh needed**
- **Persistent connection**
- **Low latency (<100ms)**
- **Automatic reconnection**

---

## 📊 What's Happening

### Behind the Scenes

1. **You send a message** → Client emits event
2. **Server receives** → Validates & stores
3. **Server broadcasts** → Sends to all users
4. **All users receive** → Display instantly
5. **Total time** → <100ms

### Users Online

- Each user gets unique ID and color
- Shown in sidebar with count
- Updates as users join/leave

### Typing Indicator

- Triggered when you type
- Shows "User is typing..." to others
- Clears when you stop/blur

---

## 🎮 Try This

### Scenario 1: Multi-User Chat
1. Open 3 browser windows
2. Login with different names
3. Send messages
4. See them appear for everyone

### Scenario 2: Room Switching
1. Create room "team-a"
2. Create room "team-b"
3. Switch between rooms
4. See different conversations

### Scenario 3: Typing Indicators
1. Two users: "Alice" & "Bob"
2. Alice starts typing in message box
3. Bob sees "Alice is typing..."
4. Alice sends message → indicator disappears

---

## 📈 Scaling Up

The app is currently optimized for:
- ✅ 1-100 concurrent users
- ✅ Single server instance
- ✅ In-memory storage

For more users, see ARCHITECTURE.md for scaling strategies.

---

## 🛠️ Customization Examples

### Change Primary Color
Edit `public/styles.css`:
```css
:root {
  --primary-color: #FF5722;  /* Your color */
}
```

### Change Server Port
```bash
PORT=8080 npm start
```

### Add Default Rooms
Edit `server/server.js`:
```javascript
['general', 'announcements', 'random'].forEach(r => {
  rooms.set(r, new Set());
});
```

### Limit Message History
Edit `server/server.js`:
```javascript
const MAX_MESSAGE_HISTORY = 50;  // was 100
```

---

## 📞 Need Help?

Check these files:
1. **General help** → README.md
2. **Setup help** → SETUP.md
3. **Technical details** → ARCHITECTURE.md
4. **Advanced features** → FEATURES.md

---

## 🚀 Next Steps

1. **Test the app** - Create rooms, send messages
2. **Read docs** - Check ARCHITECTURE.md
3. **Customize** - Change colors, add rooms
4. **Deploy** - Follow deployment section in README
5. **Enhance** - Add features from roadmap

---

## 💡 Pro Tips

- Use meaningful room names
- Keep usernames short (2-20 chars)
- Test with multiple browsers for real experience
- Check browser console for debugging
- Monitor server logs for errors
- Restart server after code changes

---

## 🎉 You're Ready!

ChatHub is now running. Start chatting in real-time!

For production deployment, see README.md section "Production Deployment"

---

**Need more help? Check the main README.md file!**
