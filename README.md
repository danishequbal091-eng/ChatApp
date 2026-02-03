# ChatHub - Real-Time Web-Based Chat Application

A modern, scalable real-time chat application built with WebSocket technology. ChatHub enables instant messaging between multiple users with a clean, intuitive interface similar to WhatsApp and Slack.

![ChatHub](https://img.shields.io/badge/ChatHub-Real--Time%20Chat-blue)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Socket.io](https://img.shields.io/badge/Socket.io-4.5+-blue)
![Status](https://img.shields.io/badge/Status-Active%20Development-brightgreen)

## 🌟 Features

### Core Messaging
- **Real-time message delivery** - Instant message exchange without page refresh
- **Persistent connections** - Maintains stable WebSocket connections between clients and server
- **Message history** - Last 20 messages displayed to new users
- **Multi-user support** - Handles multiple concurrent users efficiently

### User Experience
- **User authentication** - Simple username-based login
- **Online user list** - See who's currently online with color-coded avatars
- **Typing indicators** - Real-time display of who's typing
- **User presence** - Visual indicators for user online status
- **Auto-scroll** - Messages automatically scroll to latest

### Rooms & Channels
- **Multiple chat rooms** - Organize conversations by topic
- **Room creation** - Users can create new rooms on-the-fly
- **Room switching** - Navigate between different chat channels
- **Room management** - Automatic cleanup of empty rooms

### Technical Features
- **Low-latency communication** - WebSocket for bidirectional real-time data
- **Scalable architecture** - Supports multiple concurrent connections
- **Message persistence** - In-memory message history
- **Error handling** - Comprehensive error management
- **Cross-origin support** - CORS enabled for flexible deployment

### UI/UX
- **Modern responsive design** - Works on desktop, tablet, and mobile
- **Clean interface** - Inspired by WhatsApp and Slack
- **Color-coded users** - Each user gets a unique color for easy identification
- **System messages** - User join/leave notifications
- **Emoji support** - Full emoji support in messages

## 📋 Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web framework
- **Socket.io** - Real-time bidirectional communication
- **CORS** - Cross-Origin Resource Sharing support

### Frontend
- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript** - Pure JS (no frameworks) for lightweight performance
- **Socket.io Client** - Real-time client library

### Architecture
- **Microservices-ready** - Modular server design
- **Event-driven** - Socket.io event-based communication
- **In-memory storage** - Fast message and user data access

## 🚀 Getting Started

### Prerequisites
- Node.js v14 or higher
- npm or yarn
- Modern web browser (Chrome, Firefox, Safari, Edge)

### Installation

1. **Clone or navigate to the project directory**
```bash
cd project
```

2. **Install dependencies**
```bash
npm install
```

3. **Start the server**
```bash
npm start
```

The server will start on `http://localhost:3000`

### Development Mode

For development with auto-restart on file changes:
```bash
npm run dev
```

You'll need `nodemon` installed (included in devDependencies).

## 📖 Usage

### Accessing the Application

1. Open your browser and navigate to `http://localhost:3000`
2. Enter your username (2-20 characters)
3. Click "Join Chat"
4. Start messaging!

### Sending Messages

1. Type your message in the input field at the bottom
2. Press Enter or click the Send button (➤)
3. Your message appears instantly for all users

### Rooms

1. **Browse Rooms** - See all available rooms in the sidebar
2. **Switch Rooms** - Click any room name to switch chat rooms
3. **Create Room** - Click the ➕ button and enter a room name
4. **Room Names** - Automatically formatted to lowercase with hyphens

### Typing Indicator

- When you start typing, other users see "User is typing..."
- Indicator disappears when you stop typing

### User Status

- **Online Users** - View the list in the right sidebar
- **User Avatar** - Color-coded circles with initials
- **Join/Leave Notifications** - System messages notify the room

### Logout

- Click the 🚪 button in the top-right corner
- Confirm to leave the chat

## 🏗️ Project Structure

```
project/
├── server/
│   └── server.js              # Express/Socket.io server
├── public/
│   ├── index.html             # Main HTML file
│   ├── styles.css             # Styling (responsive)
│   └── app.js                 # Client-side logic
├── package.json               # Project metadata & dependencies
└── README.md                  # This file
```

### Server (`server/server.js`)

**Key Components:**
- `io.on('connection')` - Handles new client connections
- `userJoin()` - User login and initialization
- `sendMessage()` - Message broadcast to all clients
- `switchRoom()` - Room switching logic
- `userTyping()` - Typing indicator events
- `disconnect()` - Cleanup on connection loss

**Key Data Structures:**
```javascript
users        // Map: socketId -> user data
rooms        // Map: roomName -> Set of socketIds
messageHistory // Array: recent messages
```

### Client (`public/app.js`)

**Main Class:** `ChatApp`
- Socket initialization
- Event listener setup
- UI updates and rendering
- Message handling
- Room management

**Key Methods:**
- `displayMessage()` - Renders messages to DOM
- `updateUserList()` - Updates online users sidebar
- `updateTypingIndicator()` - Shows typing status
- `switchRoom()` - Handles room navigation

### UI (`public/index.html` + `public/styles.css`)

**Screens:**
- Login screen - Username entry
- Chat screen - Main messaging interface

**Components:**
- Sidebar - User info, rooms, online users
- Chat area - Messages and typing indicators
- Input area - Message composition
- Modals - Room creation dialog

## 🔌 WebSocket Events

### Client → Server

| Event | Data | Description |
|-------|------|-------------|
| `userJoin` | `username` | User login |
| `sendMessage` | `{message, room}` | Send message |
| `userTyping` | - | User started typing |
| `userStoppedTyping` | - | User stopped typing |
| `switchRoom` | `roomName` | Change rooms |
| `createRoom` | `roomName` | Create new room |
| `getRoomList` | - | Request room list |

### Server → Client

| Event | Data | Description |
|-------|------|-------------|
| `userJoinSuccess` | `{userId, username, color}` | Login confirmation |
| `newMessage` | `message object` | New message received |
| `messageHistory` | `Array` | Message history on join |
| `userListUpdate` | `Array` | Online users list |
| `userJoined` | `user data` | User joined notification |
| `userLeft` | `user data` | User left notification |
| `userTyping` | `user data` | User typing |
| `userStoppedTyping` | `user data` | User stopped typing |
| `roomInfoUpdate` | `Object` | Room list updated |
| `roomSwitched` | `roomName` | Room switch confirmed |

## 📊 API Endpoints

### HTTP REST Endpoints

```http
GET /                   # Serve main HTML
GET /api/stats         # Server statistics (active users, messages, rooms)
```

**Stats Response:**
```json
{
  "activeUsers": 5,
  "totalMessages": 127,
  "activeRooms": 3,
  "timestamp": "2024-02-03T10:30:00Z"
}
```

## ⚙️ Configuration

### Environment Variables

```bash
PORT=3000              # Server port (default: 3000)
NODE_ENV=development   # Environment mode
```

### Server Configuration

In `server/server.js`:
```javascript
const MAX_MESSAGE_HISTORY = 100;  // Max stored messages
const PORT = process.env.PORT || 3000;  // Server port
```

## 🚀 Performance Optimizations

1. **WebSocket Efficiency**
   - Binary frame compression
   - Minimal payload sizes
   - Connection pooling

2. **Message Handling**
   - In-memory storage (no DB overhead)
   - Message history limit (prevents memory growth)
   - Efficient broadcasting

3. **Client-Side**
   - Vanilla JS (no framework overhead)
   - Efficient DOM manipulation
   - Event delegation

4. **Network**
   - CORS for flexible deployment
   - Gzip compression support
   - Connection reuse

## 🔒 Security Considerations

### Current Implementation
- Username validation (non-empty, trimmed)
- HTML escaping to prevent XSS
- Basic error handling

### Production Recommendations
- **Authentication** - Implement JWT or session-based auth
- **Authorization** - Add room permissions and user roles
- **Validation** - Strict input validation on server
- **Encryption** - Use HTTPS/WSS in production
- **Rate limiting** - Prevent message spam
- **Database** - Use persistent storage (MongoDB, PostgreSQL)
- **CORS** - Restrict to trusted origins in production

## 📈 Scalability

### Current Limitations
- Single server instance
- In-memory storage (data lost on restart)
- No persistent database

### Scaling Strategies

1. **Horizontal Scaling**
   ```bash
   # Use Redis adapter for multiple servers
   npm install socket.io-redis
   ```

2. **Load Balancing**
   - Deploy behind Nginx or HAProxy
   - Use sticky sessions for WebSocket

3. **Database Persistence**
   ```bash
   npm install mongoose  # for MongoDB
   ```

4. **Message Queue**
   ```bash
   npm install amqplib  # for RabbitMQ
   ```

## 🧪 Testing

### Manual Testing

1. **Open multiple browser windows/tabs**
2. **Login with different usernames**
3. **Send messages and verify real-time delivery**
4. **Test room switching**
5. **Monitor typing indicators**
6. **Test user join/leave notifications**

### Browser DevTools

- **Network tab** - Monitor WebSocket frames
- **Console** - Check for errors
- **Application tab** - Inspect storage

## 🐛 Troubleshooting

### Connection Issues
```
Error: Cannot connect to server
→ Check if server is running on http://localhost:3000
→ Verify no firewall is blocking port 3000
```

### Messages Not Sending
```
Messages appear but others don't see them
→ Check browser console for errors
→ Verify Socket.io connection status
→ Check server logs for emit errors
```

### Room Not Switching
```
Room change doesn't take effect
→ Refresh the page
→ Check network tab for failed requests
→ Verify room name format
```

### Memory Leak
```
Page gets slow after extended use
→ Check if message history is growing unbounded
→ Verify socket cleanup on disconnect
→ Monitor browser memory in DevTools
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 📚 Resources

- [Socket.io Documentation](https://socket.io/docs/)
- [Express.js Guide](https://expressjs.com/)
- [MDN WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)
- [WebSocket Protocol RFC 6455](https://tools.ietf.org/html/rfc6455)

## 🙋 Support

For issues and questions:
1. Check the troubleshooting section
2. Review the code comments
3. Check browser console for errors
4. Verify server logs

## 🗺️ Roadmap

### Version 1.1
- [ ] Private messaging between users
- [ ] Message reactions and emojis
- [ ] File sharing support
- [ ] Message search functionality

### Version 2.0
- [ ] User authentication with JWT
- [ ] Database persistence (MongoDB)
- [ ] User profiles and avatars
- [ ] Chat history export
- [ ] End-to-end encryption
- [ ] Voice and video calling
- [ ] Desktop/mobile app
- [ ] Message notifications
- [ ] Read receipts

### Version 2.5+
- [ ] Admin dashboard
- [ ] Moderation tools
- [ ] Analytics and insights
- [ ] Multi-language support
- [ ] Theme customization

---

**Made with ❤️ by ChatHub Team**

Last Updated: February 3, 2026
