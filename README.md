# VideoChat WebRTC

A modern, real-time video call and screen sharing application built with Next.js, WebRTC, and Socket.IO. This application supports peer-to-peer video communication with features like audio/video controls and screen sharing.

## Features

- 🎥 **HD Video Calls** - Crystal clear peer-to-peer video communication
- 🖥️ **Screen Sharing** - Share your screen with other participants
- 🎤 **Audio Controls** - Mute/unmute microphone
- 📹 **Video Controls** - Turn camera on/off
- 👥 **User Roles** - Support for Customer and Agent roles
- 🔒 **Secure** - WebRTC peer-to-peer encrypted connections
- 🎨 **Modern UI** - Beautiful interface built with Tailwind CSS
- 📱 **Responsive** - Works on desktop and mobile devices

## Architecture

This application follows the architecture shown in the use case diagram:

- **WebRTC SDK**: Browser-based WebRTC for peer-to-peer connections
- **Signaling Server**: Socket.IO server for SDP/ICE candidate exchange
- **STUN/TURN Servers**: Free public servers for NAT traversal
  - Google STUN servers
  - OpenRelay TURN servers (free and open-source)

## Technology Stack

- **Frontend**: Next.js 14, React 18, JavaScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **WebRTC**: Native browser WebRTC API
- **Signaling**: Socket.IO
- **STUN/TURN**: Google STUN + OpenRelay TURN servers

## Prerequisites

- Node.js 18+ installed
- npm or yarn package manager
- Modern web browser with WebRTC support (Chrome, Firefox, Safari, Edge)
- Webcam and microphone (for video calls)

## Installation

1. **Clone or navigate to the project directory**:
   ```bash
   cd c:/projects/VideoChat_webRTC
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Create environment file**:
   ```bash
   copy .env.example .env.local
   ```
   
   The default configuration uses `http://localhost:3001` for the signaling server.

## Running the Application

### Development Mode

Start the development server (includes both Next.js and Socket.IO signaling server):

```bash
npm run dev
```

The application will be available at:
- **Frontend**: http://localhost:3001
- **Signaling Server**: Socket.IO running on the same port

### Network Testing (Multiple Devices)

To test on phones, tablets, or other computers on your network:

**Quick Setup (Windows):**
1. Right-click `setup-network.bat` and select **"Run as Administrator"**
2. Follow the prompts to configure firewall and get your network URL
3. Access the app from other devices using the provided URL

**Manual Setup:**
See [NETWORK_TESTING.md](NETWORK_TESTING.md) for detailed instructions on:
- Testing Customer screen on phone, Agent screen on computer
- Configuring firewall rules
- Finding your IP address
- Troubleshooting network connections

### Production Mode

1. Build the application:
   ```bash
   npm run build
   ```

2. Start the production server:
   ```bash
   npm start
   ```

## Usage

### Creating a Video Call

1. Open the application in your browser
2. Select your user type (Customer or Agent)
3. Click **"Create Room"** to generate a new room
4. Share the Room ID with other participants
5. Wait for participants to join

### Joining a Video Call

1. Open the application in your browser
2. Select your user type (Customer or Agent)
3. Enter the Room ID provided by the room creator
4. Click **"Join"** to enter the room

### During a Call

- **Mute/Unmute**: Click the microphone icon
- **Camera On/Off**: Click the video camera icon
- **Screen Share**: Click the monitor icon to start/stop sharing
- **End Call**: Click the red phone icon to leave the room

## Project Structure

```
VideoChat_webRTC/
├── app/
│   ├── globals.css          # Global styles with Tailwind
│   ├── layout.js            # Root layout component
│   ├── page.js              # Home page (room creation/join)
│   └── room/
│       └── [roomId]/
│           └── page.js      # Video call room page
├── lib/
│   ├── webrtc.js           # WebRTC service class
│   └── socket.js           # Socket.IO client initialization
├── server.js               # Signaling server (Socket.IO)
├── package.json            # Dependencies and scripts
├── tailwind.config.js      # Tailwind CSS configuration
├── next.config.js          # Next.js configuration
└── README.md              # This file
```

## WebRTC Configuration

The application uses the following STUN/TURN servers (configured in `lib/webrtc.js`):

### STUN Servers (Free)
- `stun:stun.l.google.com:19302`
- `stun:stun1.l.google.com:19302`
- `stun:stun2.l.google.com:19302`
- `stun:stun3.l.google.com:19302`
- `stun:stun4.l.google.com:19302`

### TURN Servers (Free - OpenRelay)
- `turn:openrelay.metered.ca:80`
- `turn:openrelay.metered.ca:443`
- `turn:openrelay.metered.ca:443?transport=tcp`

**Credentials**: 
- Username: `openrelayproject`
- Password: `openrelayproject`

## Signaling Server

The signaling server handles:
- Room management
- SDP offer/answer exchange
- ICE candidate exchange
- User join/leave notifications
- Connection state management

## Browser Compatibility

- ✅ Chrome/Chromium 80+
- ✅ Firefox 75+
- ✅ Safari 14+
- ✅ Edge 80+

## Troubleshooting

### Camera/Microphone Not Working

1. Ensure your browser has permission to access camera/microphone
2. Check if another application is using the camera
3. Try refreshing the page and granting permissions again

### Connection Issues

1. Check if both peers are on the same network or if TURN servers are working
2. Verify firewall settings aren't blocking WebRTC connections
3. Try using a different browser
4. Check browser console for error messages

### Screen Sharing Not Working

1. Ensure you're using HTTPS (or localhost for development)
2. Grant screen sharing permissions when prompted
3. Some browsers require user interaction before allowing screen share

## Deployment

### Deploying to Production

1. **Update environment variables** for production URLs
2. **Configure HTTPS** (required for WebRTC in production)
3. **Deploy signaling server** to a Node.js hosting service
4. **Deploy Next.js app** to Vercel, Netlify, or similar

### Recommended Hosting

- **Frontend**: Vercel, Netlify, AWS Amplify
- **Signaling Server**: Heroku, Railway, DigitalOcean, AWS EC2
- **Alternative**: Deploy both together on a VPS with PM2

## Security Considerations

- Always use HTTPS in production (required for WebRTC)
- Implement authentication for room access
- Add rate limiting to prevent abuse
- Consider implementing room passwords
- Monitor signaling server for unusual activity

## Future Enhancements

- [ ] Multiple participants support (group calls)
- [ ] Chat messaging
- [ ] Recording functionality
- [ ] Virtual backgrounds
- [ ] Noise cancellation
- [ ] Authentication and user management
- [ ] Room passwords
- [ ] Call quality indicators
- [ ] Network statistics display

## License

MIT License - feel free to use this project for personal or commercial purposes.

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review browser console for errors
3. Ensure all dependencies are installed correctly
4. Verify STUN/TURN servers are accessible

## Contributing

Contributions are welcome! Please feel free to submit pull requests or open issues for bugs and feature requests.

---

**Built with ❤️ using Next.js, WebRTC, and Socket.IO**
