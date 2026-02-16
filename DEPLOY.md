# 🚀 LostChat Deployment Guide

Complete step-by-step guide to deploy LostChat Beta v0.1 to Vercel.

---

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Backend Deployment (Vercel)](#backend-deployment)
3. [Frontend Deployment](#frontend-deployment)
4. [Configuration](#configuration)
5. [Testing](#testing)
6. [Troubleshooting](#troubleshooting)

---

## Prerequisites

### Required
- [Node.js](https://nodejs.org/) v14 or higher
- [Git](https://git-scm.com/)
- [GitHub Account](https://github.com/)
- [Vercel Account](https://vercel.com/) (free)

### Optional
- npm or yarn package manager
- Code editor (VS Code recommended)

---

## Backend Deployment

### Step 1: Prepare Your Repository

1. **Create a new GitHub repository**
   ```bash
   # Create a new directory
   mkdir lostchat-backend
   cd lostchat-backend
   
   # Copy these files into the directory:
   # - server.js
   # - package.json
   # - vercel.json
   # - .gitignore
   # - .env.example
   ```

2. **Initialize Git**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - LostChat Backend Beta v0.1"
   ```

3. **Create GitHub repository**
   - Go to https://github.com/new
   - Name: `lostchat-backend`
   - Description: "LostChat real-time chat backend"
   - Public or Private (your choice)
   - Don't initialize with README (we already have one)
   - Click "Create repository"

4. **Push to GitHub**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/lostchat-backend.git
   git branch -M main
   git push -u origin main
   ```

### Step 2: Deploy to Vercel

1. **Go to Vercel Dashboard**
   - Visit https://vercel.com/dashboard
   - Click "Add New..." → "Project"

2. **Import Repository**
   - Click "Import Git Repository"
   - Select your `lostchat-backend` repository
   - Click "Import"

3. **Configure Project**
   - **Project Name**: `lostchat-backend` (or your choice)
   - **Framework Preset**: Other
   - **Root Directory**: `./`
   - **Build Command**: Leave empty (not needed)
   - **Output Directory**: Leave empty
   - **Install Command**: `npm install`

4. **Environment Variables** (Optional)
   Click "Environment Variables" and add:
   ```
   NODE_ENV = production
   CORS_ORIGIN = *
   ```

5. **Deploy**
   - Click "Deploy"
   - Wait 30-60 seconds
   - Your backend is now live! 🎉

6. **Get Your Backend URL**
   - After deployment completes, you'll see your URL
   - Example: `https://lostchat-backend.vercel.app`
   - **Copy this URL - you'll need it for the frontend!**

### Step 3: Verify Backend Deployment

Test your backend:

```bash
# Health check
curl https://your-backend-url.vercel.app/health

# Expected response:
{
  "status": "ok",
  "app": "LostChat",
  "version": "Beta v0.1",
  "users": 0,
  "channels": 4,
  "uptime": 123.45
}
```

---

## Frontend Deployment

### Option 1: Deploy with Vercel (Recommended)

1. **Create React App** (if you don't have one)
   ```bash
   npx create-react-app lostchat-frontend
   cd lostchat-frontend
   ```

2. **Install Dependencies**
   ```bash
   npm install socket.io-client lucide-react
   ```

3. **Add LostChat Component**
   - Copy `LostChat.jsx` to `src/LostChat.jsx`
   - Update `src/App.js`:
   ```javascript
   import LostChat from './LostChat';
   
   function App() {
     return <LostChat />;
   }
   
   export default App;
   ```

4. **Update Socket URL**
   Edit `src/LostChat.jsx`:
   ```javascript
   // Replace with your Vercel backend URL
   const SOCKET_URL = 'https://your-backend-url.vercel.app';
   ```

5. **Create Environment File**
   Create `.env` in root:
   ```env
   REACT_APP_SOCKET_URL=https://your-backend-url.vercel.app
   ```

6. **Test Locally**
   ```bash
   npm start
   ```
   Visit http://localhost:3000

7. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "LostChat Frontend Beta v0.1"
   git remote add origin https://github.com/YOUR_USERNAME/lostchat-frontend.git
   git push -u origin main
   ```

8. **Deploy to Vercel**
   - Go to https://vercel.com/dashboard
   - Click "Add New..." → "Project"
   - Import `lostchat-frontend` repository
   - Framework: Create React App (auto-detected)
   - Add Environment Variable:
     ```
     REACT_APP_SOCKET_URL = https://your-backend-url.vercel.app
     ```
   - Click "Deploy"
   - Wait for deployment
   - Visit your frontend URL! 🎉

### Option 2: Deploy with Netlify

1. **Build Your App**
   ```bash
   npm run build
   ```

2. **Deploy to Netlify**
   - Go to https://app.netlify.com
   - Drag and drop the `build` folder
   - Or connect your GitHub repository

3. **Configure Environment Variables**
   - Go to Site Settings → Build & Deploy → Environment
   - Add: `REACT_APP_SOCKET_URL = https://your-backend-url.vercel.app`

4. **Redeploy**
   - Trigger a new deployment
   - Visit your site!

### Option 3: Deploy with GitHub Pages

1. **Install gh-pages**
   ```bash
   npm install --save-dev gh-pages
   ```

2. **Update package.json**
   ```json
   {
     "homepage": "https://YOUR_USERNAME.github.io/lostchat-frontend",
     "scripts": {
       "predeploy": "npm run build",
       "deploy": "gh-pages -d build"
     }
   }
   ```

3. **Deploy**
   ```bash
   npm run deploy
   ```

4. **Enable GitHub Pages**
   - Go to repository Settings → Pages
   - Source: gh-pages branch
   - Save

---

## Configuration

### Backend Configuration

#### Custom Domain (Vercel)
1. Go to Project Settings → Domains
2. Add your custom domain
3. Update DNS records as instructed
4. Wait for SSL certificate (automatic)

#### Environment Variables
```env
PORT=3001                    # Local dev port
NODE_ENV=production          # Environment
CORS_ORIGIN=*               # Allow all origins (or specify your frontend)
MAX_FILE_SIZE=10485760      # 10MB file limit
```

#### File Upload Limits
Edit `server.js`:
```javascript
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 20 * 1024 * 1024 // Change to 20MB
  }
});
```

#### Allowed File Types
Edit `server.js`:
```javascript
const allowedTypes = /jpeg|jpg|png|gif|pdf|txt|doc|docx|zip|mp4|webm|mov|avi/;
```

### Frontend Configuration

#### Custom Socket URL
Edit `LostChat.jsx`:
```javascript
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || 'http://localhost:3001';
```

#### Custom Channels
```javascript
const [channels] = useState([
  { id: 'general', name: 'general', type: 'text' },
  { id: 'your-channel', name: 'your-channel', type: 'text' },
  { id: 'voice-1', name: 'Voice Chat', type: 'voice', users: 0 }
]);
```

#### Customize Branding
```javascript
// Change "LostChat" to your name
<div>YOUR_APP_NAME</div>

// Change colors
const theme = {
  primary: '#a855f7',    // Purple
  secondary: '#22d3ee',  // Cyan
  accent: '#ec4899'      // Pink
};
```

---

## Testing

### Backend Tests

1. **Health Check**
   ```bash
   curl https://your-backend-url.vercel.app/health
   ```

2. **WebSocket Connection**
   ```bash
   # Install wscat
   npm install -g wscat
   
   # Connect
   wscat -c wss://your-backend-url.vercel.app/socket.io/?EIO=4&transport=websocket
   ```

3. **File Upload**
   ```bash
   curl -X POST \
     -F "file=@test.png" \
     https://your-backend-url.vercel.app/api/upload
   ```

### Frontend Tests

1. **Open Browser Console**
   - Press F12
   - Check for errors
   - Look for "Connected to LostChat server"

2. **Test Features**
   - Send a message
   - Upload a file
   - Switch channels
   - Open multiple tabs (test real-time sync)

3. **Test on Mobile**
   - Open on phone browser
   - Test all features
   - Check responsiveness

---

## Troubleshooting

### Backend Issues

#### "502 Bad Gateway" or "500 Internal Server Error"

**Solution:**
1. Check Vercel Function logs:
   - Go to Vercel Dashboard → Your Project → Deployments
   - Click on latest deployment → Functions tab
   - Check logs for errors

2. Verify `vercel.json` configuration:
   ```json
   {
     "version": 2,
     "builds": [
       {
         "src": "server.js",
         "use": "@vercel/node"
       }
     ]
   }
   ```

3. Check Node.js version in `package.json`:
   ```json
   "engines": {
     "node": ">=14.x"
   }
   ```

#### "Cannot connect to Socket.io"

**Solution:**
1. Verify CORS settings in `server.js`:
   ```javascript
   const io = socketIo(server, {
     cors: {
       origin: "*",  // Or your specific frontend URL
       methods: ["GET", "POST"]
     }
   });
   ```

2. Check if WebSocket is enabled on Vercel (it should be by default)

3. Try using polling instead:
   ```javascript
   const socket = io(SOCKET_URL, {
     transports: ['polling', 'websocket']
   });
   ```

#### File uploads failing

**Solution:**
1. Vercel has a 4.5MB body size limit for Serverless Functions
2. For larger files, consider:
   - Using external storage (AWS S3, Cloudinary)
   - Implementing direct-to-cloud uploads
   - Compressing files client-side

### Frontend Issues

#### "Failed to connect to backend"

**Solution:**
1. Verify SOCKET_URL is correct
2. Check if backend is running: `curl https://your-backend-url.vercel.app/health`
3. Check browser console for CORS errors
4. Try adding `https://` to SOCKET_URL if missing

#### Images not loading

**Solution:**
1. Check if file paths are correct
2. Verify uploaded files exist on server
3. For Vercel, uploaded files are ephemeral (lost on redeployment)
4. Use persistent storage for production (S3, Cloudinary, etc.)

#### App not updating after changes

**Solution:**
1. Clear browser cache (Ctrl+Shift+R or Cmd+Shift+R)
2. Wait for Vercel to finish deploying
3. Check if build completed successfully
4. Verify correct branch is deployed

---

## Production Checklist

Before going live:

- [ ] Backend deployed and accessible
- [ ] Frontend deployed and accessible
- [ ] Environment variables configured
- [ ] Custom domain set up (optional)
- [ ] SSL certificate active (automatic on Vercel)
- [ ] CORS properly configured
- [ ] Error logging set up
- [ ] File upload limits tested
- [ ] Real-time messaging tested
- [ ] Multiple users tested
- [ ] Mobile experience tested
- [ ] Analytics configured (optional)
- [ ] Monitoring set up (optional)

---

## Next Steps

After deployment:

1. **Monitor Usage**
   - Check Vercel Analytics
   - Monitor function execution times
   - Watch for errors in logs

2. **Gather Feedback**
   - Test with real users
   - Collect feature requests
   - Identify pain points

3. **Plan Updates**
   - Add authentication
   - Implement persistent storage
   - Add new features from roadmap

4. **Scale**
   - Consider upgrading Vercel plan if needed
   - Implement database (MongoDB, PostgreSQL)
   - Add caching (Redis)
   - Set up CDN for static files

---

## Support

Need help deploying?

- [Vercel Documentation](https://vercel.com/docs)
- [Socket.io Documentation](https://socket.io/docs/)
- [React Documentation](https://react.dev/)

---

**Deployment complete! Welcome to LostChat! 🎉**
