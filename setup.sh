#!/bin/bash

echo "╔═══════════════════════════════════════╗"
echo "║     LostChat Beta v0.1 Setup          ║"
echo "║   Real-time Gaming Chat Platform      ║"
echo "╚═══════════════════════════════════════╝"
echo ""

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found!"
    echo "   Install from: https://nodejs.org/"
    exit 1
fi

echo "✅ Node.js found: $(node --version)"
echo ""

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✅ Dependencies installed!"
else
    echo "❌ Installation failed"
    exit 1
fi

echo ""
echo "╔═══════════════════════════════════════╗"
echo "║      LostChat is Ready! 🎉            ║"
echo "╚═══════════════════════════════════════╝"
echo ""
echo "🚀 Quick Start:"
echo "   npm start       - Start server (production)"
echo "   npm run dev     - Start server (development)"
echo ""
echo "📡 Server will run on: http://localhost:3001"
echo ""
echo "🌐 Next Steps:"
echo "   1. Start the backend server"
echo "   2. Update SOCKET_URL in LostChat.jsx"
echo "   3. Deploy to Vercel (see DEPLOY.md)"
echo ""
echo "📚 Documentation:"
echo "   README.md  - Full feature list"
echo "   DEPLOY.md  - Deployment guide"
echo ""
echo "Ready to get lost in conversation! 💬"
echo ""
