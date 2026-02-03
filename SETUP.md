# Environment Setup Guide

## Installation Steps

### 1. Install Node.js Dependencies
```bash
npm install
```

This installs all required packages:
- express: Web framework
- socket.io: Real-time bidirectional communication
- cors: Cross-Origin Resource Sharing
- nodemon: Auto-reload during development (dev dependency)

### 2. Start the Server

**Production mode:**
```bash
npm start
```

**Development mode (with auto-reload):**
```bash
npm run dev
```

### 3. Access the Application

Open your browser and navigate to:
```
http://localhost:3000
```

## Server Details

- **Host**: localhost (127.0.0.1)
- **Port**: 3000 (configurable via PORT environment variable)
- **WebSocket**: Enabled via Socket.io
- **CORS**: Enabled for all origins (configure for production)

## Browser Requirements

- Modern browser with WebSocket support
- JavaScript enabled
- Cookies enabled (for Socket.io compatibility)

## Supported Browsers

- Chrome 80+
- Firefox 75+
- Safari 13+
- Edge 80+
- Mobile browsers (iOS Safari, Chrome Android)

## Troubleshooting

### Port Already in Use
```bash
# Change port
PORT=3001 npm start

# Or kill process on port 3000
# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# On Mac/Linux:
lsof -i :3000
kill -9 <PID>
```

### Dependencies Not Installed
```bash
# Clear npm cache and reinstall
npm cache clean --force
npm install
```

### Socket.io Connection Failed
1. Check if server is running
2. Check browser console for errors
3. Verify firewall isn't blocking port 3000
4. Try different browser/incognito mode

## Performance Tips

- Keep browser DevTools closed for better performance
- Close unnecessary browser tabs
- Monitor memory usage in DevTools for extended sessions
- Restart server periodically for development

## Production Deployment

For production deployment:

1. **Update environment variables**
   ```bash
   NODE_ENV=production
   PORT=8080  # or your preferred port
   ```

2. **Enable HTTPS/WSS**
   - Use reverse proxy (Nginx)
   - Update CORS settings
   - Change WebSocket to secure WSS

3. **Database**
   - Replace in-memory storage with persistent database
   - Add authentication and authorization

4. **Monitoring**
   - Set up error logging (Sentry, etc.)
   - Monitor active connections
   - Track message metrics

## File Structure Reference

```
project/
├── server/
│   └── server.js           # Main server file (130 lines)
├── public/
│   ├── index.html          # Frontend HTML (~250 lines)
│   ├── styles.css          # Styling (~600 lines)
│   └── app.js              # Client-side JS (~400 lines)
├── package.json            # Dependencies
├── README.md               # Full documentation
└── .github/
    └── copilot-instructions.md
```

## Next Steps

After setup:

1. Test basic functionality by opening multiple windows
2. Send messages between windows
3. Create new rooms
4. Test typing indicators
5. Monitor console for any warnings/errors
