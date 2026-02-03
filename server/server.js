const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// In-memory data storage
const users = new Map(); // { socketId -> { id, username, color } }
const rooms = new Map(); // { roomName -> Set of socketIds }
const messageHistory = []; // Store messages for history
const MAX_MESSAGE_HISTORY = 100; // Limit message history

const PORT = process.env.PORT || 3000;

// Helper Functions
function generateUserId() {
  return Math.random().toString(36).substr(2, 9);
}

function getRandomColor() {
  const colors = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];
  return colors[Math.floor(Math.random() * colors.length)];
}

function broadcastUserList() {
  const userList = Array.from(users.values()).map(user => ({
    id: user.id,
    username: user.username,
    color: user.color
  }));
  io.emit('userListUpdate', userList);
}

function broadcastRoomInfo() {
  const roomInfo = {};
  rooms.forEach((socketIds, roomName) => {
    roomInfo[roomName] = Array.from(socketIds).map(socketId => users.get(socketId)?.username).filter(Boolean);
  });
  io.emit('roomInfoUpdate', roomInfo);
}

// Socket.IO Connection Handling
io.on('connection', (socket) => {
  console.log(`[CONNECTION] New client connected: ${socket.id}`);

  // User joins/login
  socket.on('userJoin', (username) => {
    if (!username || username.trim() === '') {
      socket.emit('error', 'Username cannot be empty');
      return;
    }

    const userId = generateUserId();
    const userColor = getRandomColor();

    users.set(socket.id, {
      id: userId,
      username: username.trim(),
      color: userColor,
      joinedAt: new Date()
    });

    // Add user to default room
    if (!rooms.has('general')) {
      rooms.set('general', new Set());
    }
    rooms.get('general').add(socket.id);

    // Join socket to room
    socket.join('general');

    // Notify all users
    broadcastUserList();
    broadcastRoomInfo();

    // Send connection confirmation
    socket.emit('userJoinSuccess', {
      userId,
      username: username.trim(),
      color: userColor
    });

    console.log(`[USER JOIN] ${username} (${userId}) connected in general room`);

    // Notify others in room
    socket.to('general').emit('userJoined', {
      userId,
      username: username.trim(),
      color: userColor,
      message: `${username.trim()} joined the chat`
    });

    // Send message history to new user
    socket.emit('messageHistory', messageHistory.slice(-20)); // Send last 20 messages
  });

  // Handle new messages
  socket.on('sendMessage', (data) => {
    const user = users.get(socket.id);
    if (!user) {
      socket.emit('error', 'User not found');
      return;
    }

    if (!data.message || data.message.trim() === '') {
      return;
    }

    const room = data.room || 'general';
    const message = {
      id: generateUserId(),
      userId: user.id,
      username: user.username,
      color: user.color,
      text: data.message.trim(),
      timestamp: new Date(),
      room: room
    };

    // Store in message history
    messageHistory.push(message);
    if (messageHistory.length > MAX_MESSAGE_HISTORY) {
      messageHistory.shift();
    }

    // Broadcast to all clients
    io.emit('newMessage', message);

    console.log(`[MESSAGE] ${user.username}: ${message.text}`);
  });

  // Handle typing indicator
  socket.on('userTyping', (data) => {
    const user = users.get(socket.id);
    if (user) {
      socket.broadcast.emit('userTyping', {
        userId: user.id,
        username: user.username
      });
    }
  });

  // Stop typing indicator
  socket.on('userStoppedTyping', (data) => {
    const user = users.get(socket.id);
    if (user) {
      socket.broadcast.emit('userStoppedTyping', {
        userId: user.id,
        username: user.username
      });
    }
  });

  // Handle room change
  socket.on('switchRoom', (roomName) => {
    const user = users.get(socket.id);
    if (!user) return;

    // Find current room and remove user
    let currentRoom = null;
    for (const [room, socketIds] of rooms) {
      if (socketIds.has(socket.id)) {
        currentRoom = room;
        socketIds.delete(socket.id);
        socket.leave(room);
        break;
      }
    }

    // Add user to new room
    if (!rooms.has(roomName)) {
      rooms.set(roomName, new Set());
    }
    rooms.get(roomName).add(socket.id);
    socket.join(roomName);

    broadcastRoomInfo();
    socket.emit('roomSwitched', roomName);
    console.log(`[ROOM SWITCH] ${user.username} switched from ${currentRoom} to ${roomName}`);
  });

  // Create new room
  socket.on('createRoom', (roomName) => {
    if (!roomName || roomName.trim() === '') {
      socket.emit('error', 'Room name cannot be empty');
      return;
    }

    const cleanRoomName = roomName.trim().toLowerCase().replace(/\s+/g, '-');

    if (rooms.has(cleanRoomName)) {
      socket.emit('error', 'Room already exists');
      return;
    }

    rooms.set(cleanRoomName, new Set());
    broadcastRoomInfo();
    socket.emit('roomCreated', cleanRoomName);

    console.log(`[ROOM CREATED] ${cleanRoomName}`);
  });

  // Get room list
  socket.on('getRoomList', () => {
    const roomList = Array.from(rooms.keys());
    socket.emit('roomList', roomList);
  });

  // User disconnect
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      // Remove from all rooms
      rooms.forEach((socketIds, roomName) => {
        socketIds.delete(socket.id);
      });

      // Remove empty rooms
      rooms.forEach((socketIds, roomName) => {
        if (socketIds.size === 0 && roomName !== 'general') {
          rooms.delete(roomName);
        }
      });

      users.delete(socket.id);
      broadcastUserList();
      broadcastRoomInfo();

      console.log(`[DISCONNECT] ${user.username} disconnected`);

      // Notify others
      io.emit('userLeft', {
        userId: user.id,
        username: user.username,
        message: `${user.username} left the chat`
      });
    }
  });

  // Error handling
  socket.on('error', (error) => {
    console.error(`[SOCKET ERROR] ${socket.id}: ${error}`);
  });
});

// HTTP Routes
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

app.get('/api/stats', (req, res) => {
  res.json({
    activeUsers: users.size,
    totalMessages: messageHistory.length,
    activeRooms: rooms.size,
    timestamp: new Date()
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`========================================`);
  console.log(`  Real-Time Chat Server Started`);
  console.log(`  Server running on: http://localhost:${PORT}`);
  console.log(`  WebSocket connections enabled`);
  console.log(`========================================`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
});
