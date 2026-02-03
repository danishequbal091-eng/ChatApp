// ============================================
// REAL-TIME CHAT APPLICATION - CLIENT SIDE
// ============================================

class ChatApp {
  constructor() {
    this.socket = null;
    this.currentUser = null;
    this.currentRoom = 'general';
    this.typingUsers = new Set();
    this.messageCount = 0;

    // UI Elements
    this.loginScreen = document.getElementById('loginScreen');
    this.chatScreen = document.getElementById('chatScreen');
    this.loginForm = document.getElementById('loginForm');
    this.usernameInput = document.getElementById('usernameInput');
    this.messageForm = document.getElementById('messageForm');
    this.messageInput = document.getElementById('messageInput');
    this.messagesContainer = document.getElementById('messagesContainer');
    this.usersList = document.getElementById('usersList');
    this.userCount = document.getElementById('userCount');
    this.displayUsername = document.getElementById('displayUsername');
    this.userAvatar = document.getElementById('userAvatar');
    this.roomsList = document.getElementById('roomsList');
    this.createRoomBtn = document.getElementById('createRoomBtn');
    this.logoutBtn = document.getElementById('logoutBtn');
    this.roomTitle = document.getElementById('roomTitle');
    this.roomSubtitle = document.getElementById('roomSubtitle');
    this.messageCount = document.getElementById('messageCount');
    this.typingIndicator = document.getElementById('typingIndicator');
    this.typingText = document.getElementById('typingText');
    this.createRoomModal = document.getElementById('createRoomModal');
    this.createRoomForm = document.getElementById('createRoomForm');

    this.setupEventListeners();
    this.initializeSocket();
  }

  // ============================================
  // INITIALIZATION & CONNECTION
  // ============================================

  initializeSocket() {
    // Detect environment and use appropriate server URL
    // For local development: http://localhost:3000
    // For cloud deployment: https://your-cloud-url.com
    const SOCKET_URL = window.location.hostname === 'localhost' 
      ? 'http://localhost:3000' 
      : window.location.origin; // Uses current domain in production
    
    this.socket = io(SOCKET_URL);

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
      this.showLoginScreen();
    });

    this.socket.on('userJoinSuccess', (data) => {
      this.currentUser = data;
      this.updateUserUI();
      this.showChatScreen();
      console.log('Successfully joined as:', data.username);
    });

    this.socket.on('error', (error) => {
      console.error('Socket error:', error);
      alert('Error: ' + error);
    });

    // Message Events
    this.socket.on('newMessage', (message) => {
      this.displayMessage(message);
      this.messageCount++;
      this.updateMessageCount();
    });

    this.socket.on('messageHistory', (messages) => {
      this.messagesContainer.innerHTML = '';
      messages.forEach(message => this.displayMessage(message));
    });

    // User Events
    this.socket.on('userListUpdate', (userList) => {
      this.updateUserList(userList);
    });

    this.socket.on('userJoined', (data) => {
      this.displaySystemMessage(data.message, 'join');
    });

    this.socket.on('userLeft', (data) => {
      this.displaySystemMessage(data.message, 'leave');
    });

    // Typing Indicators
    this.socket.on('userTyping', (data) => {
      this.typingUsers.add(data.userId);
      this.updateTypingIndicator();
    });

    this.socket.on('userStoppedTyping', (data) => {
      this.typingUsers.delete(data.userId);
      this.updateTypingIndicator();
    });

    // Room Events
    this.socket.on('roomInfoUpdate', (roomInfo) => {
      this.updateRoomsList(roomInfo);
    });

    this.socket.on('roomSwitched', (roomName) => {
      this.currentRoom = roomName;
      this.updateActiveRoom();
      this.updateRoomHeader();
      this.messagesContainer.innerHTML = '';
      this.displaySystemMessage(`Switched to #${roomName}`, 'room-switch');
    });

    this.socket.on('roomCreated', (roomName) => {
      this.displaySystemMessage(`Room #${roomName} created!`, 'room-created');
      this.closeModal('createRoomModal');
      document.getElementById('roomNameInput').value = '';
    });
  }

  // ============================================
  // EVENT LISTENERS
  // ============================================

  setupEventListeners() {
    // Login
    this.loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const username = this.usernameInput.value.trim();
      if (username) {
        this.socket.emit('userJoin', username);
        this.usernameInput.value = '';
      }
    });

    // Messages
    this.messageForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const message = this.messageInput.value.trim();
      if (message) {
        this.socket.emit('sendMessage', {
          message: message,
          room: this.currentRoom
        });
        this.messageInput.value = '';
        this.socket.emit('userStoppedTyping');
      }
    });

    // Typing Indicator
    this.messageInput.addEventListener('input', () => {
      this.socket.emit('userTyping');
    });

    this.messageInput.addEventListener('blur', () => {
      this.socket.emit('userStoppedTyping');
    });

    // Rooms
    this.createRoomBtn.addEventListener('click', () => {
      this.openModal('createRoomModal');
    });

    this.createRoomForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const roomName = document.getElementById('roomNameInput').value.trim();
      if (roomName) {
        this.socket.emit('createRoom', roomName);
      }
    });

    // Logout
    this.logoutBtn.addEventListener('click', () => {
      if (confirm('Are you sure you want to leave?')) {
        this.socket.disconnect();
        this.showLoginScreen();
      }
    });

    // Modal Controls
    document.querySelectorAll('.modal-close').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modalId = e.target.dataset.modal;
        this.closeModal(modalId);
      });
    });

    document.querySelectorAll('[data-modal]').forEach(btn => {
      if (btn.classList.contains('btn-secondary')) {
        btn.addEventListener('click', () => {
          const modalId = btn.dataset.modal;
          this.closeModal(modalId);
        });
      }
    });

    // Room Selection
    this.roomsList.addEventListener('click', (e) => {
      const roomItem = e.target.closest('.room-item');
      if (roomItem) {
        const roomName = roomItem.dataset.room;
        if (roomName !== this.currentRoom) {
          this.socket.emit('switchRoom', roomName);
        }
      }
    });
  }

  // ============================================
  // UI UPDATES
  // ============================================

  showLoginScreen() {
    this.loginScreen.classList.remove('hidden');
    this.chatScreen.classList.add('hidden');
    this.currentUser = null;
  }

  showChatScreen() {
    this.loginScreen.classList.add('hidden');
    this.chatScreen.classList.remove('hidden');
  }

  updateUserUI() {
    this.displayUsername.textContent = this.currentUser.username;
    
    const initials = this.currentUser.username
      .split(' ')
      .map(word => word[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
    
    this.userAvatar.textContent = initials;
    this.userAvatar.style.backgroundColor = this.currentUser.color;
  }

  updateUserList(userList) {
    this.userCount.textContent = userList.length;
    this.usersList.innerHTML = '';

    if (userList.length === 0) {
      this.usersList.innerHTML = '<div class="user-item">No users online</div>';
      return;
    }

    userList.forEach(user => {
      const userItem = document.createElement('div');
      userItem.className = 'user-item';
      userItem.style.borderLeft = `4px solid ${user.color}`;
      
      const initials = user.username
        .split(' ')
        .map(w => w[0])
        .join('')
        .substring(0, 1)
        .toUpperCase();
      
      userItem.innerHTML = `
        <span style="
          display: inline-flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          border-radius: 50%;
          background-color: ${user.color};
          color: white;
          font-weight: bold;
          font-size: 11px;
          flex-shrink: 0;
        ">${initials}</span>
        <span>${user.username}</span>
      `;
      
      this.usersList.appendChild(userItem);
    });
  }

  updateRoomsList(roomInfo) {
    const rooms = Object.keys(roomInfo);
    const currentRoomItems = this.roomsList.querySelectorAll('.room-item');
    
    // Remove rooms that no longer exist (except if they're active)
    currentRoomItems.forEach(item => {
      const roomName = item.dataset.room;
      if (roomName !== 'general' && !rooms.includes(roomName)) {
        item.remove();
      }
    });

    // Add new rooms
    rooms.forEach(roomName => {
      if (roomName !== 'general' && !document.querySelector(`[data-room="${roomName}"]`)) {
        const roomItem = document.createElement('div');
        roomItem.className = 'room-item';
        roomItem.dataset.room = roomName;
        roomItem.innerHTML = `<span class="room-icon">#</span><span class="room-name">${roomName}</span>`;
        this.roomsList.appendChild(roomItem);
      }
    });
  }

  updateActiveRoom() {
    this.roomsList.querySelectorAll('.room-item').forEach(item => {
      item.classList.toggle('active', item.dataset.room === this.currentRoom);
    });
  }

  updateRoomHeader() {
    this.roomTitle.textContent = this.currentRoom;
    const userCount = this.usersList.children.length;
    this.roomSubtitle.textContent = `${userCount} user${userCount !== 1 ? 's' : ''} online`;
  }

  updateMessageCount() {
    document.getElementById('messageCount').textContent = this.messageCount;
  }

  updateTypingIndicator() {
    if (this.typingUsers.size === 0) {
      this.typingIndicator.classList.add('hidden');
      return;
    }

    const typingUsernames = Array.from(this.typingUsers)
      .slice(0, 2)
      .map(userId => {
        const user = Array.from(document.querySelectorAll('.user-item')).find(item => 
          item.textContent.includes(userId)
        );
        return user ? user.textContent : 'Someone';
      });

    let text = '';
    if (typingUsernames.length === 1) {
      text = `${typingUsernames[0]} is typing`;
    } else if (typingUsernames.length === 2) {
      text = `${typingUsernames[0]} and ${typingUsernames[1]} are typing`;
    } else {
      text = `Multiple users are typing`;
    }

    this.typingText.textContent = text;
    this.typingIndicator.classList.remove('hidden');
  }

  displayMessage(message) {
    // Clear welcome message on first message
    const welcomeMsg = this.messagesContainer.querySelector('.welcome-message');
    if (welcomeMsg) {
      welcomeMsg.remove();
    }

    const messageEl = document.createElement('div');
    messageEl.className = 'message';

    const initials = message.username
      .split(' ')
      .map(w => w[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();

    const timestamp = new Date(message.timestamp).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });

    messageEl.innerHTML = `
      <div class="message-avatar" style="background-color: ${message.color}">
        ${initials}
      </div>
      <div class="message-content">
        <div class="message-header">
          <span class="message-author">${this.escapeHtml(message.username)}</span>
          <span class="message-time">${timestamp}</span>
        </div>
        <div class="message-text">${this.escapeHtml(message.text)}</div>
      </div>
    `;

    this.messagesContainer.appendChild(messageEl);
    this.scrollToBottom();
  }

  displaySystemMessage(text, type = 'default') {
    // Only display system messages if there are existing messages
    if (this.messagesContainer.querySelector('.message, .system-message')) {
      const systemMsg = document.createElement('div');
      systemMsg.className = 'system-message';
      systemMsg.textContent = text;
      this.messagesContainer.appendChild(systemMsg);
      this.scrollToBottom();
    }
  }

  scrollToBottom() {
    this.messagesContainer.scrollTop = this.messagesContainer.scrollHeight;
  }

  escapeHtml(text) {
    const map = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
  }

  openModal(modalId) {
    document.getElementById(modalId).classList.remove('hidden');
  }

  closeModal(modalId) {
    document.getElementById(modalId).classList.add('hidden');
  }
}

// ============================================
// INITIALIZE APP ON DOM READY
// ============================================

document.addEventListener('DOMContentLoaded', () => {
  window.chatApp = new ChatApp();
  console.log('ChatHub Application Initialized');
});

// Handle page unload
window.addEventListener('beforeunload', () => {
  if (window.chatApp && window.chatApp.socket) {
    window.chatApp.socket.disconnect();
  }
});
