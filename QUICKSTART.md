# Quick Start Guide

## Get Started in 3 Steps

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
```bash
copy .env.example .env.local
```

### 3. Run the Application
```bash
npm run dev
```

The app will be available at **http://localhost:3001**

## Testing the Video Call

### Option 1: Two Browser Windows
1. Open http://localhost:3001 in two different browser windows
2. In the first window, select "Customer" and click "Create Room"
3. Copy the Room ID
4. In the second window, select "Agent", paste the Room ID, and click "Join"

### Option 2: Two Different Browsers
1. Open http://localhost:3001 in Chrome
2. Select "Customer" and click "Create Room"
3. Copy the Room ID
4. Open http://localhost:3001 in Firefox
5. Select "Agent", paste the Room ID, and click "Join"

## Features to Test

- ✅ Video call between two users
- ✅ Mute/unmute microphone
- ✅ Turn camera on/off
- ✅ Screen sharing
- ✅ End call

## Troubleshooting

**Camera/Microphone permissions**: Make sure to allow access when prompted by your browser.

**Connection issues**: If the video doesn't connect, check the browser console for errors and ensure both windows are running.

**Screen share**: Click the monitor icon and select which screen/window to share.

## Architecture Overview

```
┌─────────────┐         ┌──────────────────┐         ┌─────────────┐
│  Customer   │◄───────►│ Signaling Server │◄───────►│    Agent    │
│  (Browser)  │         │   (Socket.IO)    │         │  (Browser)  │
└─────────────┘         └──────────────────┘         └─────────────┘
       │                         │                           │
       │                         ▼                           │
       │                  ┌─────────────┐                    │
       └─────────────────►│ STUN/TURN   │◄───────────────────┘
                          │   Servers   │
                          └─────────────┘
                     (Google STUN + OpenRelay TURN)
```

### How It Works

1. **Signaling**: Socket.IO server exchanges SDP offers/answers and ICE candidates
2. **STUN Servers**: Discover public IP addresses for NAT traversal
3. **TURN Servers**: Relay traffic when direct peer-to-peer connection fails
4. **WebRTC**: Establishes encrypted peer-to-peer connection for media streams

## Next Steps

- Read the full [README.md](README.md) for detailed documentation
- Customize the UI in `app/page.js` and `app/room/[roomId]/page.js`
- Modify WebRTC configuration in `lib/webrtc.js`
- Extend signaling logic in `server.js`

Enjoy your video chat application! 🎥
