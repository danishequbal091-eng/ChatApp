# ChatHub - API Reference & Integration Guide

## Socket.io Events Reference

### Overview
ChatHub uses Socket.io for real-time bidirectional communication between client and server. This guide documents all events for integration and extension purposes.

---

## Client → Server Events

### Authentication Events

#### `userJoin`
**Purpose**: User login and initialization

**Emit From**: Client (app.js)
```javascript
socket.emit('userJoin', username);
```

**Parameters**:
- `username` (String): Display name, 2-20 characters

**Validation**:
- Non-empty string
- Trimmed to remove whitespace
- Max 20 characters

**Server Response**:
- Emits `userJoinSuccess`
- Broadcasts `userListUpdate`
- Sends `messageHistory`
- Broadcasts `userJoined` notification

**Example**:
```javascript
// Client sends
socket.emit('userJoin', 'Alice');

// Server validates
if (!username || username.trim() === '') {
  socket.emit('error', 'Username cannot be empty');
}

// Server creates user
users.set(socket.id, {
  id: generateUserId(),
  username: username.trim(),
  color: getRandomColor(),
  joinedAt: new Date()
});
```

---

### Message Events

#### `sendMessage`
**Purpose**: Send message to room

**Emit From**: Client (app.js)
```javascript
socket.emit('sendMessage', {
  message: "Hello!",
  room: "general"
});
```

**Parameters**:
```javascript
{
  message: String,    // Message content
  room: String       // Target room name (optional, defaults to current)
}
```

**Validation**:
- Message not empty
- Message trimmed
- User authenticated

**Server Processing**:
1. Get user from users Map
2. Create message object
3. Add to messageHistory array
4. Enforce MAX_MESSAGE_HISTORY limit
5. Broadcast to all clients

**Server Response**:
- Broadcasts `newMessage` to all clients

**Message Object Created**:
```javascript
{
  id: "msg-abc123",
  userId: "user-xyz",
  username: "Alice",
  color: "#FF6B6B",
  text: "Hello!",
  timestamp: Date,
  room: "general"
}
```

**Example**:
```javascript
// Client sends
socket.emit('sendMessage', {
  message: "How are you?",
  room: "general"
});

// All clients receive
socket.on('newMessage', (message) => {
  console.log(`${message.username}: ${message.text}`);
  displayMessage(message);
});
```

---

### Typing Events

#### `userTyping`
**Purpose**: Notify others that user is typing

**Emit From**: Client (app.js)
```javascript
socket.emit('userTyping');
```

**Parameters**: None

**Server Processing**:
- Get user from socket
- Emit to other clients (broadcast)

**Server Response**:
- Broadcasts `userTyping` to all other clients

**Broadcast Data**:
```javascript
{
  userId: "user-xyz",
  username: "Alice"
}
```

**Example**:
```javascript
// Client detects typing
messageInput.addEventListener('input', () => {
  socket.emit('userTyping');
});

// Other clients receive
socket.on('userTyping', (data) => {
  typingUsers.add(data.userId);
  updateTypingIndicator();
});
```

#### `userStoppedTyping`
**Purpose**: Clear typing indicator

**Emit From**: Client (app.js)
```javascript
socket.emit('userStoppedTyping');
```

**Parameters**: None

**Server Processing**:
- Get user from socket
- Emit to other clients (broadcast)

**Server Response**:
- Broadcasts `userStoppedTyping` to all other clients

**Example**:
```javascript
// Client stops typing
messageInput.addEventListener('blur', () => {
  socket.emit('userStoppedTyping');
});

// Other clients receive
socket.on('userStoppedTyping', (data) => {
  typingUsers.delete(data.userId);
  updateTypingIndicator();
});
```

---

### Room Events

#### `switchRoom`
**Purpose**: Move user to different room

**Emit From**: Client (app.js)
```javascript
socket.emit('switchRoom', 'development');
```

**Parameters**:
- `roomName` (String): Target room name

**Validation**:
- Room name provided
- Room exists or will be created

**Server Processing**:
1. Find current room, remove user
2. Socket.leave(currentRoom)
3. Create room if doesn't exist
4. Add user to new room
5. Socket.join(newRoom)
6. Broadcast roomInfoUpdate

**Server Response**:
- Emits `roomSwitched` to client
- Broadcasts `roomInfoUpdate` to all

**Example**:
```javascript
// Client switches room
socket.emit('switchRoom', 'random');

// Server responds
socket.emit('roomSwitched', 'random');

// All clients get room list
io.emit('roomInfoUpdate', {
  'general': ['Alice', 'Bob'],
  'random': ['Alice'],
  'development': ['Bob']
});
```

#### `createRoom`
**Purpose**: Create new chat room

**Emit From**: Client (app.js)
```javascript
socket.emit('createRoom', 'project-alpha');
```

**Parameters**:
- `roomName` (String): Room name, 1-30 characters

**Validation**:
- Non-empty string
- Not exceeding 30 characters
- Room doesn't already exist

**Processing**:
1. Validate room name
2. Convert to lowercase, replace spaces with hyphens
3. Check if already exists
4. Create new Set in rooms Map
5. Broadcast roomInfoUpdate

**Server Response**:
- Emits `roomCreated` to client (on success)
- Emits `error` to client (on failure)
- Broadcasts `roomInfoUpdate` to all

**Example**:
```javascript
// Client creates room
socket.emit('createRoom', 'Team Meeting');

// Server processes
// 'Team Meeting' → 'team-meeting'

// Client receives confirmation
socket.on('roomCreated', (roomName) => {
  console.log(`Room ${roomName} created!`);
});

// All clients updated
io.emit('roomInfoUpdate', {
  'general': [...],
  'team-meeting': []
});
```

#### `getRoomList`
**Purpose**: Request current room list

**Emit From**: Client (app.js)
```javascript
socket.emit('getRoomList');
```

**Parameters**: None

**Server Response**:
- Emits `roomList` with array of room names

**Example**:
```javascript
// Client requests
socket.emit('getRoomList');

// Server responds
socket.on('roomList', (roomList) => {
  console.log('Available rooms:', roomList);
  // ['general', 'development', 'random']
});
```

---

## Server → Client Events

### Connection Events

#### `userJoinSuccess`
**Purpose**: Confirm successful user login

**Emitted By**: Server (socket.emit)
```javascript
socket.emit('userJoinSuccess', {
  userId: "user-abc123",
  username: "Alice",
  color: "#FF6B6B"
});
```

**Data**:
```javascript
{
  userId: String,     // Unique user ID
  username: String,   // User's display name
  color: String       // Hex color code
}
```

**Client Handler**:
```javascript
socket.on('userJoinSuccess', (data) => {
  currentUser = data;
  updateUserUI();
  showChatScreen();
});
```

---

### Message Events

#### `newMessage`
**Purpose**: Broadcast new message to all clients

**Emitted By**: Server (io.emit)
```javascript
io.emit('newMessage', {
  id: "msg-12345",
  userId: "user-abc",
  username: "Alice",
  color: "#FF6B6B",
  text: "Hello everyone!",
  timestamp: new Date(),
  room: "general"
});
```

**Data**:
```javascript
{
  id: String,         // Unique message ID
  userId: String,     // Author user ID
  username: String,   // Author name
  color: String,      // Author color
  text: String,       // Message content
  timestamp: Date,    // Send time
  room: String        // Room name
}
```

**Client Handler**:
```javascript
socket.on('newMessage', (message) => {
  displayMessage(message);
  scrollToBottom();
});
```

#### `messageHistory`
**Purpose**: Send recent messages to new user

**Emitted By**: Server (socket.emit)
```javascript
socket.emit('messageHistory', [
  { id: "msg-1", username: "Alice", text: "Hi", ... },
  { id: "msg-2", username: "Bob", text: "Hello", ... }
]);
```

**Data**:
- Array of message objects
- Last 20 messages (configurable)

**Client Handler**:
```javascript
socket.on('messageHistory', (messages) => {
  messagesContainer.innerHTML = '';
  messages.forEach(msg => displayMessage(msg));
});
```

---

### User Events

#### `userListUpdate`
**Purpose**: Broadcast current online user list

**Emitted By**: Server (io.emit)
```javascript
io.emit('userListUpdate', [
  { id: "user-1", username: "Alice", color: "#FF6B6B" },
  { id: "user-2", username: "Bob", color: "#4ECDC4" }
]);
```

**Data**:
- Array of user objects (no sensitive data)

**Client Handler**:
```javascript
socket.on('userListUpdate', (userList) => {
  updateUserList(userList);
  updateUserCount(userList.length);
});
```

#### `userJoined`
**Purpose**: Notify when user joins

**Emitted By**: Server (socket.broadcast.emit)
```javascript
socket.broadcast.emit('userJoined', {
  userId: "user-abc",
  username: "Alice",
  color: "#FF6B6B",
  message: "Alice joined the chat"
});
```

**Client Handler**:
```javascript
socket.on('userJoined', (data) => {
  displaySystemMessage(data.message, 'join');
});
```

#### `userLeft`
**Purpose**: Notify when user leaves/disconnects

**Emitted By**: Server (io.emit)
```javascript
io.emit('userLeft', {
  userId: "user-xyz",
  username: "Bob",
  message: "Bob left the chat"
});
```

**Client Handler**:
```javascript
socket.on('userLeft', (data) => {
  displaySystemMessage(data.message, 'leave');
});
```

---

### Typing Events

#### `userTyping`
**Purpose**: Notify when user starts typing

**Emitted By**: Server (socket.broadcast.emit)
```javascript
socket.broadcast.emit('userTyping', {
  userId: "user-abc",
  username: "Alice"
});
```

**Client Handler**:
```javascript
socket.on('userTyping', (data) => {
  typingUsers.add(data.userId);
  updateTypingIndicator();
});
```

#### `userStoppedTyping`
**Purpose**: Notify when user stops typing

**Emitted By**: Server (socket.broadcast.emit)
```javascript
socket.broadcast.emit('userStoppedTyping', {
  userId: "user-abc",
  username: "Alice"
});
```

**Client Handler**:
```javascript
socket.on('userStoppedTyping', (data) => {
  typingUsers.delete(data.userId);
  updateTypingIndicator();
});
```

---

### Room Events

#### `roomInfoUpdate`
**Purpose**: Broadcast room list and members

**Emitted By**: Server (io.emit)
```javascript
io.emit('roomInfoUpdate', {
  'general': ['Alice', 'Bob', 'Charlie'],
  'development': ['Alice'],
  'random': ['Bob']
});
```

**Data**:
- Object mapping room names to user arrays

**Client Handler**:
```javascript
socket.on('roomInfoUpdate', (roomInfo) => {
  updateRoomsList(roomInfo);
});
```

#### `roomSwitched`
**Purpose**: Confirm room switch

**Emitted By**: Server (socket.emit)
```javascript
socket.emit('roomSwitched', 'development');
```

**Data**:
- Room name (String)

**Client Handler**:
```javascript
socket.on('roomSwitched', (roomName) => {
  currentRoom = roomName;
  updateActiveRoom();
  updateRoomHeader();
  messagesContainer.innerHTML = '';
});
```

#### `roomCreated`
**Purpose**: Confirm new room creation

**Emitted By**: Server (socket.emit)
```javascript
socket.emit('roomCreated', 'team-meeting');
```

**Data**:
- Room name (String)

**Client Handler**:
```javascript
socket.on('roomCreated', (roomName) => {
  displaySystemMessage(`Room #${roomName} created!`);
  closeCreateRoomModal();
});
```

#### `roomList`
**Purpose**: Send list of all rooms

**Emitted By**: Server (socket.emit)
```javascript
socket.emit('roomList', ['general', 'development', 'random']);
```

**Data**:
- Array of room names

**Client Handler**:
```javascript
socket.on('roomList', (roomList) => {
  console.log('Available rooms:', roomList);
});
```

---

### Error & Status Events

#### `error`
**Purpose**: Send error message to client

**Emitted By**: Server (socket.emit)
```javascript
socket.emit('error', 'Username cannot be empty');
```

**Data**:
- Error message string

**Client Handler**:
```javascript
socket.on('error', (error) => {
  alert('Error: ' + error);
  console.error('Socket error:', error);
});
```

---

## HTTP REST API

### GET /
**Purpose**: Serve main HTML file

**Response**: `public/index.html`

**Example**:
```
GET http://localhost:3000/
```

### GET /api/stats
**Purpose**: Get server statistics

**Response**:
```json
{
  "activeUsers": 5,
  "totalMessages": 127,
  "activeRooms": 3,
  "timestamp": "2024-02-03T10:30:00Z"
}
```

**Example**:
```javascript
fetch('http://localhost:3000/api/stats')
  .then(r => r.json())
  .then(data => console.log(data));
```

---

## Error Handling

### Server-Side Errors

```javascript
// Validation error
socket.emit('error', 'Username cannot be empty');

// Processing error
socket.emit('error', 'Room already exists');

// Authentication error
socket.emit('error', 'User not found');
```

### Client-Side Error Handler
```javascript
socket.on('error', (error) => {
  console.error('Socket error:', error);
  showErrorMessage(error);
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
});
```

---

## Event Flow Examples

### Complete Message Flow

```
User A                    Server                  User B
  │                        │                        │
  ├─ sendMessage ──────────>│                        │
  │  {msg, room}           │                        │
  │                        ├─ Validate             │
  │                        ├─ Store                │
  │                        ├─ Broadcast ──────────>│
  │                        │   newMessage           ├─ Receive
  │                        │                        ├─ Display
  │<───── newMessage ───────┤                        │
  │                        │                        │
  ├─ Display               │                        │
```

### Room Switch Flow

```
User A                    Server
  │                        │
  ├─ switchRoom ──────────>│
  │  'development'         ├─ Leave current room
  │                        ├─ Join new room
  │                        ├─ Broadcast roomInfo ──> All
  │<──── roomSwitched ─────┤
  │                        │
  ├─ Update UI             │
  ├─ Clear messages        │
  │                        │
```

---

## Integration Guide

### Integrate with External System

```javascript
// Connect to your chat server
const socket = io('http://localhost:3000');

// Join as user
socket.emit('userJoin', 'IntegrationUser');

// Listen for messages
socket.on('newMessage', (message) => {
  // Send to your system
  fetch('https://your-api.com/messages', {
    method: 'POST',
    body: JSON.stringify(message)
  });
});

// Listen for user events
socket.on('userJoined', (data) => {
  fetch('https://your-api.com/users/joined', {
    method: 'POST',
    body: JSON.stringify(data)
  });
});
```

### Extend with Custom Events

```javascript
// Server side (server/server.js)
socket.on('customEvent', (data) => {
  // Handle custom event
  console.log('Custom event:', data);
  io.emit('customResponse', { result: 'processed' });
});

// Client side (public/app.js)
socket.emit('customEvent', { action: 'create', item: 'data' });

socket.on('customResponse', (response) => {
  console.log('Response:', response);
});
```

---

## Performance Optimization Tips

### For Developers
1. Batch multiple emits
2. Use room-specific broadcasts
3. Limit message history size
4. Implement connection pooling

### For Integration
1. Use RESTful API for non-real-time operations
2. Use WebSocket for real-time events
3. Implement client-side caching
4. Add rate limiting

---

This API reference provides everything needed to integrate, extend, and troubleshoot the ChatHub application.
