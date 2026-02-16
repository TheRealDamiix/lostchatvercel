# 🎮 LostChat - Beta v0.1

**Real-time Gaming Chat Platform**

A modern, Discord-like chat application built for gamers with real-time messaging, file sharing, and a sleek cyberpunk interface.

---

## 🚀 Quick Start

### Deploy to Vercel (Backend)

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone)

1. Click the "Deploy" button above or go to [Vercel](https://vercel.com)
2. Import this repository
3. Vercel will auto-detect the configuration
4. Click "Deploy"
5. Copy your deployment URL (e.g., `https://lostchat-xxx.vercel.app`)

### Local Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Start production server
npm start
```

---

## ✨ Features

### Core Functionality
- ✅ **Real-time Messaging** - Instant message delivery via WebSocket
- ✅ **File Uploads** - Share images, videos, documents (up to 10MB)
- ✅ **Multiple Channels** - Organized text and voice channels
- ✅ **Typing Indicators** - See when others are typing
- ✅ **Online Presence** - Real-time user status tracking
- ✅ **Message History** - Persistent chat logs per channel
- ✅ **Auto-reconnect** - Seamless reconnection on disconnect

### Design
- 🎨 Cyberpunk gaming aesthetic
- 🌈 Gradient animations and neon accents
- 📱 Responsive layout (desktop-first)
- ⚡ Smooth transitions and micro-interactions
- 🎭 Custom avatars with unique colors

---

## 📦 What's Included

```
LostChat-Beta-v0.1/
├── server.js              # Node.js backend server
├── LostChat.jsx          # React frontend component
├── package.json          # Dependencies and scripts
├── vercel.json           # Vercel deployment config
├── .env.example          # Environment variables template
├── .gitignore            # Git ignore rules
├── README.md             # This file
└── DEPLOY.md             # Deployment guide
```

---

## 🛠️ Tech Stack

### Backend
- **Node.js** - JavaScript runtime
- **Express** - Web framework
- **Socket.io** - Real-time WebSocket communication
- **Multer** - File upload handling
- **CORS** - Cross-origin support

### Frontend
- **React** - UI library with hooks
- **Socket.io-client** - WebSocket client
- **Lucide React** - Icon library
- **CSS-in-JS** - Inline styling for component isolation

---

## 🚀 Deployment Guide

### Backend (Vercel)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - LostChat Beta v0.1"
   git branch -M main
   git remote add origin <your-repo-url>
   git push -u origin main
   ```

2. **Deploy to Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repository
   - Vercel auto-detects `vercel.json`
   - Click "Deploy"

3. **Get Your Backend URL**
   - After deployment, copy your URL
   - Example: `https://lostchat-backend.vercel.app`

### Frontend (Any Platform)

Update the Socket URL in `LostChat.jsx`:

```javascript
// Replace with your Vercel backend URL
const SOCKET_URL = 'https://your-backend-url.vercel.app';
```

Deploy frontend to:
- **Vercel** (recommended for React apps)
- **Netlify**
- **GitHub Pages**
- **AWS Amplify**
- Any static hosting service

---

## ⚙️ Configuration

### Environment Variables

Create a `.env` file (use `.env.example` as template):

```env
PORT=3001
NODE_ENV=production
CORS_ORIGIN=*
MAX_FILE_SIZE=10485760
```

### Backend Configuration

Edit `server.js` to customize:
- Port number
- File size limits
- Allowed file types
- CORS settings

### Frontend Configuration

Edit `LostChat.jsx` to customize:
- Backend URL
- Channel list
- UI colors
- User settings

---

## 📡 API Reference

### REST Endpoints

#### Upload File
```http
POST /api/upload
Content-Type: multipart/form-data

Response:
{
  "fileName": "image.png",
  "fileUrl": "/uploads/123-image.png",
  "fileSize": 1024567,
  "fileType": "image/png"
}
```

#### Get Channels
```http
GET /api/channels

Response: [
  {
    "id": "general",
    "name": "general",
    "type": "text",
    "messageCount": 42
  }
]
```

#### Health Check
```http
GET /health

Response:
{
  "status": "ok",
  "app": "LostChat",
  "version": "Beta v0.1",
  "users": 5,
  "uptime": 3600
}
```

### WebSocket Events

#### Client → Server
- `user:join` - Join the chat
- `channel:join` - Join a channel
- `message:send` - Send a message
- `file:message` - Send a file
- `typing:start` - Start typing
- `typing:stop` - Stop typing

#### Server → Client
- `users:list` - User list
- `user:joined` - New user
- `user:left` - User left
- `messages:history` - Message history
- `message:received` - New message
- `user:typing` - User typing
- `user:stopped-typing` - User stopped

---

## 🎯 Usage Examples

### Integrate into React App

```javascript
import LostChat from './LostChat';

function App() {
  return <LostChat />;
}
```

### Customize Channels

```javascript
const [channels] = useState([
  { id: 'general', name: 'general', type: 'text' },
  { id: 'your-channel', name: 'your-channel', type: 'text' },
  // Add more channels...
]);
```

### Send a Message Programmatically

```javascript
socket.emit('message:send', {
  channel: 'general',
  text: 'Hello LostChat!'
});
```

---

## 🐛 Troubleshooting

### Backend won't start
- Check if port 3001 is available
- Verify all dependencies are installed: `npm install`
- Check Node.js version: `node --version` (requires v14+)

### Frontend can't connect
- Verify backend is running
- Check SOCKET_URL matches your backend
- Ensure CORS is properly configured
- Check browser console for errors

### File uploads fail
- Verify file size is under 10MB
- Check file type is allowed
- Ensure `uploads/` directory exists
- Check server logs for errors

### Messages not appearing
- Verify Socket.io connection
- Check if you've joined the channel
- Look for errors in browser console
- Try refreshing the page

---

## 🔐 Security Notes

⚠️ **This is a Beta release for development/testing**

For production deployment, implement:

1. **Authentication**
   - User registration/login
   - JWT tokens
   - OAuth integration

2. **Authorization**
   - Role-based access control
   - Private channels
   - Admin permissions

3. **Input Validation**
   - Sanitize all user inputs
   - Validate file uploads
   - Rate limiting

4. **Data Protection**
   - Use HTTPS/WSS
   - Encrypt sensitive data
   - Implement CSRF protection

5. **File Security**
   - Virus scanning
   - Content validation
   - Storage quotas

---

## 📈 Roadmap

### v0.2 (Coming Soon)
- [ ] User authentication
- [ ] Private messaging
- [ ] Emoji reactions
- [ ] Message editing/deletion
- [ ] Rich text formatting

### v0.3
- [ ] Voice chat functionality
- [ ] Video calls
- [ ] Screen sharing
- [ ] User profiles
- [ ] Custom servers

### v1.0
- [ ] Database integration
- [ ] Mobile apps
- [ ] Push notifications
- [ ] Advanced moderation
- [ ] Analytics dashboard

---

## 🤝 Contributing

This is an open beta! Feedback and contributions welcome.

### Report Issues
- Bug reports
- Feature requests
- UI/UX improvements
- Documentation updates

### Development
```bash
# Fork the repo
# Create a feature branch
git checkout -b feature/amazing-feature

# Make changes and commit
git commit -m "Add amazing feature"

# Push to your fork
git push origin feature/amazing-feature

# Open a Pull Request
```

---

## 📄 License

MIT License - See LICENSE file for details

---

## 🙏 Credits

Built with:
- [Socket.io](https://socket.io/) - Real-time engine
- [Express](https://expressjs.com/) - Web framework
- [React](https://react.dev/) - UI library
- [Lucide Icons](https://lucide.dev/) - Icon set
- [Vercel](https://vercel.com/) - Deployment platform

---

## 💬 Support

Need help?
- Check the [Troubleshooting](#-troubleshooting) section
- Read the [API Reference](#-api-reference)
- Review [Deployment Guide](#-deployment-guide)

---

## 🎮 About LostChat

LostChat is a modern gaming chat platform designed to bring players together with real-time communication, file sharing, and a sleek interface optimized for gaming communities.

**Version:** Beta v0.1  
**Status:** Active Development  
**Release Date:** February 2026

---

**Ready to get lost in conversation? Deploy LostChat now! 🚀**
