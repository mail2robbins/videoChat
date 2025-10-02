# Network Device Testing Guide

Test the Customer and Agent screens on different devices (phones, tablets, other computers) on your local network.

## Your Network Setup

**Your Computer's IP Address:** `192.168.68.62`  
**Server Port:** `3001`

## Quick Start

### 1. Start the Server
```bash
npm run dev
```

### 2. Access from Network Devices

**On your computer (host):**
- http://localhost:3001
- http://192.168.68.62:3001

**On other devices (same WiFi network):**
- http://192.168.68.62:3001

## Testing Scenarios

### Scenario 1: Phone (Customer) + Computer (Agent)

**Computer (Agent):**
1. Open http://localhost:3001
2. Select **"Agent"**
3. Click **"Create Room"**
4. Copy the Room ID (e.g., `abc123`)

**Phone (Customer):**
1. Connect to same WiFi network
2. Open browser (Chrome/Safari)
3. Go to http://192.168.68.62:3001
4. Select **"Customer"**
5. Enter the Room ID: `abc123`
6. Click **"Join"**

### Scenario 2: Two Phones

**Phone 1 (Customer):**
1. Open http://192.168.68.62:3001
2. Select **"Customer"**
3. Click **"Create Room"**
4. Copy Room ID

**Phone 2 (Agent):**
1. Open http://192.168.68.62:3001
2. Select **"Agent"**
3. Enter Room ID
4. Click **"Join"**

### Scenario 3: Tablet + Computer

**Tablet (Customer):**
1. Open http://192.168.68.62:3001
2. Select **"Customer"**
3. Create or join room

**Computer (Agent):**
1. Open http://192.168.68.62:3001
2. Select **"Agent"**
3. Join the same room

## Environment Configuration

You need to update the socket URL for network access:

### Option 1: Dynamic Configuration (Recommended)

Update `.env.local`:
```env
NEXT_PUBLIC_SOCKET_URL=http://192.168.68.62:3001
```

### Option 2: Auto-detect (Advanced)

Modify `lib/socket.js` to auto-detect:
```javascript
const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 
                  `http://${window.location.hostname}:3001`
```

## Firewall Configuration

### Windows Firewall

Allow incoming connections on port 3001:

**Method 1: PowerShell (Run as Administrator)**
```powershell
New-NetFirewallRule -DisplayName "VideoChat WebRTC" -Direction Inbound -LocalPort 3001 -Protocol TCP -Action Allow
```

**Method 2: Windows Defender Firewall GUI**
1. Open Windows Defender Firewall
2. Click "Advanced settings"
3. Click "Inbound Rules" → "New Rule"
4. Select "Port" → Next
5. Select "TCP" → Specific local ports: `3001`
6. Select "Allow the connection"
7. Check all profiles (Domain, Private, Public)
8. Name: "VideoChat WebRTC"

## Troubleshooting

### Can't Connect from Other Devices

**1. Check Firewall:**
```powershell
# Test if port is accessible
Test-NetConnection -ComputerName 192.168.68.62 -Port 3001
```

**2. Verify Server is Running:**
- Check terminal shows: `> Signaling server ready on http://0.0.0.0:3001`

**3. Check Same Network:**
- All devices must be on the same WiFi network
- Check IP addresses are in same subnet (192.168.68.x)

**4. Try Different Browser:**
- Mobile Chrome
- Mobile Safari
- Mobile Firefox

### HTTPS Required Error

WebRTC requires HTTPS on mobile devices (except localhost). **This is why you get the `getUserMedia` error on mobile.**

**Solution: Use Self-Signed Certificate (Recommended for Local Testing)**

1. **Generate Certificate:**
   ```powershell
   .\generate-cert.ps1
   ```
   This creates `certs/cert.pem` and `certs/key.pem`

2. **Install Certificate on Mobile Device:**

   **For iOS (iPhone/iPad):**
   - Email `certs/cert.pem` to yourself or use AirDrop
   - Open the file on your iOS device
   - Go to Settings → General → VPN & Device Management
   - Tap the profile and install it
   - Go to Settings → General → About → Certificate Trust Settings
   - Enable full trust for the certificate

   **For Android:**
   - Transfer `certs/cert.pem` to your device (email, USB, etc.)
   - Go to Settings → Security → Encryption & credentials → Install a certificate
   - Select "CA certificate" or "VPN & app user certificate"
   - Browse and select `cert.pem`
   - Name it "VideoChat" and install

3. **Restart Server:**
   ```bash
   npm run dev
   ```
   Server will now run with HTTPS

4. **Access via HTTPS:**
   - Computer: `https://localhost:3001`
   - Mobile: `https://192.168.68.62:3001` (use your actual IP)

**Alternative: Use ngrok (Internet Access)**
```bash
# Install ngrok: https://ngrok.com/download
ngrok http 3001
```
Then use the ngrok URL (e.g., `https://abc123.ngrok.io`)

### Camera Not Working on Mobile

1. **Grant Permissions:**
   - iOS Safari: Settings → Safari → Camera/Microphone
   - Android Chrome: Site settings → Permissions

2. **Use HTTPS:**
   - Mobile browsers require HTTPS for camera access
   - Use ngrok or self-signed certificate

3. **Check Browser Compatibility:**
   - iOS: Safari 14+
   - Android: Chrome 80+

## Network Testing Checklist

- [ ] Server running with `0.0.0.0` hostname
- [ ] Firewall allows port 3001
- [ ] All devices on same WiFi network
- [ ] Updated `.env.local` with correct IP
- [ ] Tested on computer first (localhost)
- [ ] Tested on mobile device (network IP)
- [ ] Camera/microphone permissions granted
- [ ] Using HTTPS if on mobile

## Finding Your IP Address

If your IP changes, find it again:

**Windows:**
```bash
ipconfig
```
Look for "IPv4 Address" under your active network adapter (usually Wi-Fi)

**Alternative:**
```bash
ipconfig | findstr IPv4
```

## Port Already in Use?

If port 3001 is taken, change it:

1. Edit `server.js`: Change `const port = 3001` to `3002`
2. Edit `.env.local`: Update socket URL port
3. Restart server

## Advanced: Testing Over Internet

For testing across different networks (not just local WiFi):

### Option 1: ngrok (Free)
```bash
ngrok http 3001
```
Share the ngrok URL with remote testers.

### Option 2: Port Forwarding
1. Configure router to forward port 3001 to 192.168.68.62
2. Use your public IP address
3. **Security Warning:** Only for testing, not production!

### Option 3: Deploy to Cloud
- Heroku, Railway, DigitalOcean
- Automatic HTTPS
- Accessible from anywhere

## Example Testing Session

```
1. Computer (192.168.68.62):
   - Start server: npm run dev
   - Open: http://localhost:3001
   - Select: Agent
   - Create Room: Gets ID "xyz789"

2. Phone (192.168.68.xxx):
   - Open: http://192.168.68.62:3001
   - Select: Customer
   - Join Room: "xyz789"

3. Connection established!
   - Test video call
   - Test audio mute/unmute
   - Test video on/off
   - Test screen share (from computer)
```

## Security Notes

⚠️ **Local Network Only:**
- This setup is for local network testing only
- Do not expose to internet without proper security
- Use HTTPS in production
- Implement authentication for production use

## Next Steps

After successful network testing:
1. Add HTTPS for production (see README.md)
2. Deploy to cloud hosting
3. Implement user authentication
4. Add room passwords for security

---

**Your IP:** `192.168.68.62`  
**Access URL:** http://192.168.68.62:3001  
**Server Status:** Run `npm run dev` to start
