const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "*",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static('uploads'));

// Create uploads directory if it doesn't exist
if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|txt|doc|docx|zip|mp4|webm/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// In-memory storage (replace with database in production)
const channels = {
  general: [],
  gaming: [],
  strategy: [],
  'off-topic': []
};

const users = new Map();
const channelUsers = new Map();

// Socket.io connection handling
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);
  
  // User joins
  socket.on('user:join', (userData) => {
    users.set(socket.id, {
      id: socket.id,
      name: userData.name,
      avatar: userData.avatar,
      color: userData.color,
      status: 'online'
    });
    
    socket.emit('users:list', Array.from(users.values()));
    socket.broadcast.emit('user:joined', users.get(socket.id));
    
    console.log(`User joined: ${userData.name}`);
  });
  
  // User joins a channel
  socket.on('channel:join', (channelId) => {
    socket.join(channelId);
    channelUsers.set(socket.id, channelId);
    
    socket.emit('messages:history', {
      channel: channelId,
      messages: channels[channelId] || []
    });
    
    console.log(`User ${socket.id} joined channel: ${channelId}`);
  });
  
  // Send message
  socket.on('message:send', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    const message = {
      id: Date.now() + Math.random(),
      user: user.name,
      avatar: user.avatar,
      color: user.color,
      text: data.text,
      time: new Date().toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      }),
      timestamp: Date.now()
    };
    
    if (!channels[data.channel]) {
      channels[data.channel] = [];
    }
    channels[data.channel].push(message);
    
    io.to(data.channel).emit('message:received', {
      channel: data.channel,
      message: message
    });
    
    console.log(`Message sent to ${data.channel} by ${user.name}`);
  });
  
  // File message
  socket.on('file:message', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    const message = {
      id: Date.now() + Math.random(),
      user: user.name,
      avatar: user.avatar,
      color: user.color,
      text: data.text || `Shared a file: ${data.fileName}`,
      file: {
        name: data.fileName,
        url: data.fileUrl,
        size: data.fileSize,
        type: data.fileType
      },
      time: new Date().toLocaleTimeString('en-US', { 
        hour: 'numeric', 
        minute: '2-digit' 
      }),
      timestamp: Date.now()
    };
    
    if (!channels[data.channel]) {
      channels[data.channel] = [];
    }
    channels[data.channel].push(message);
    
    io.to(data.channel).emit('message:received', {
      channel: data.channel,
      message: message
    });
    
    console.log(`File shared in ${data.channel} by ${user.name}`);
  });
  
  // Typing indicator
  socket.on('typing:start', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    socket.to(data.channel).emit('user:typing', {
      channel: data.channel,
      user: user.name
    });
  });
  
  socket.on('typing:stop', (data) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    socket.to(data.channel).emit('user:stopped-typing', {
      channel: data.channel,
      user: user.name
    });
  });
  
  // User status update
  socket.on('status:update', (status) => {
    const user = users.get(socket.id);
    if (!user) return;
    
    user.status = status;
    io.emit('user:status-changed', {
      userId: socket.id,
      status: status
    });
  });
  
  // Disconnect
  socket.on('disconnect', () => {
    const user = users.get(socket.id);
    if (user) {
      console.log(`User disconnected: ${user.name}`);
      io.emit('user:left', socket.id);
      users.delete(socket.id);
      channelUsers.delete(socket.id);
    }
  });
});

// REST API Routes

// Upload file endpoint
app.post('/api/upload', upload.single('file'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const fileUrl = `/uploads/${req.file.filename}`;
    const fileInfo = {
      fileName: req.file.originalname,
      fileUrl: fileUrl,
      fileSize: req.file.size,
      fileType: req.file.mimetype,
      uploadedAt: new Date().toISOString()
    };
    
    res.json(fileInfo);
  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({ error: 'File upload failed' });
  }
});

// Get channels
app.get('/api/channels', (req, res) => {
  const channelList = Object.keys(channels).map(id => ({
    id,
    name: id,
    type: 'text',
    messageCount: channels[id].length
  }));
  res.json(channelList);
});

// Get messages for a channel
app.get('/api/channels/:channelId/messages', (req, res) => {
  const { channelId } = req.params;
  const messages = channels[channelId] || [];
  res.json(messages);
});

// Get online users
app.get('/api/users', (req, res) => {
  res.json(Array.from(users.values()));
});

// Health check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok',
    app: 'LostChat',
    version: 'Beta v0.1',
    users: users.size,
    channels: Object.keys(channels).length,
    uptime: process.uptime()
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({
    app: 'LostChat API',
    version: 'Beta v0.1',
    message: 'Real-time gaming chat server',
    endpoints: {
      health: '/health',
      upload: 'POST /api/upload',
      channels: '/api/channels',
      users: '/api/users'
    }
  });
});

const PORT = process.env.PORT || 3001;

server.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║        LostChat Beta v0.1             ║
║   Real-time Gaming Chat Server        ║
║                                       ║
║   Port: ${PORT.toString().padEnd(29)}║
║   Socket.io: Active                   ║
║   File Uploads: Enabled               ║
║   Status: Ready for connections       ║
╚═══════════════════════════════════════╝
  `);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM signal received: closing HTTP server');
  server.close(() => {
    console.log('HTTP server closed');
  });
});

module.exports = app;
