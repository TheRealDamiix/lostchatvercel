# Changelog

All notable changes to LostChat will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0-beta] - 2026-02-16

### 🎉 Initial Beta Release

#### Added
- Real-time messaging via Socket.io
- File upload support (images, documents, videos)
- Multiple text channels (general, gaming, strategy, off-topic)
- Voice channel UI (functionality coming in v0.2)
- Typing indicators
- Online user presence tracking
- Message history per channel
- Auto-reconnection on disconnect
- Cyberpunk gaming aesthetic
- Gradient animations and effects
- Custom user avatars with unique colors
- Connection status indicator
- File preview for images
- Download buttons for all files
- Responsive layout (desktop-optimized)

#### Backend Features
- Express.js REST API
- Socket.io WebSocket server
- Multer file upload handling
- CORS support
- In-memory message storage
- Health check endpoint
- Vercel deployment ready

#### Frontend Features
- React with hooks (useState, useEffect, useRef)
- Socket.io-client integration
- Lucide React icons
- CSS-in-JS styling
- Empty state messages
- Loading indicators
- Error handling

### Technical Details
- Node.js backend
- React frontend
- WebSocket communication
- File upload up to 10MB
- Support for multiple file types
- Real-time user status
- Channel management
- Message persistence (session-based)

### Known Limitations
- No user authentication
- In-memory storage (not persistent across restarts)
- File uploads ephemeral on Vercel
- Desktop-first design (mobile needs optimization)
- No message editing/deletion
- No private messaging
- Voice channels UI only (no actual voice)

### Security Notes
⚠️ This is a beta release intended for development and testing.
Not recommended for production use without additional security measures.

---

## [Unreleased]

### Planned for v0.2
- User authentication system
- Persistent database storage (MongoDB/PostgreSQL)
- Private messaging
- Emoji reactions
- Message editing and deletion
- Rich text formatting
- User profiles
- Custom avatars upload
- Server/room creation
- Admin controls
- Moderation tools

### Planned for v0.3
- Voice chat functionality
- Video calls
- Screen sharing
- Mobile responsive design
- Mobile apps (iOS/Android)
- Push notifications
- Improved file management
- Cloud storage integration (S3/Cloudinary)
- Message search
- Pin messages

### Planned for v1.0
- Full production release
- Enterprise features
- Advanced analytics
- Custom themes
- Plugin system
- API for integrations
- Webhooks
- Bot support
- End-to-end encryption
- Compliance features

---

## Version History

### Beta Releases
- **0.1.0-beta** (2026-02-16) - Initial release

### Future Releases
- **0.2.0-beta** - Authentication & persistence
- **0.3.0-beta** - Voice/video features
- **1.0.0** - Production release

---

## Upgrade Guide

### From v0.1.0-beta to v0.2.0-beta (when released)
Instructions will be provided when v0.2.0-beta is released.

---

## Breaking Changes

None yet (first release)

---

## Deprecations

None yet (first release)

---

## Contributors

Thank you to everyone who helped make LostChat possible!

---

For detailed upgrade instructions and migration guides, see [DEPLOY.md](DEPLOY.md)
