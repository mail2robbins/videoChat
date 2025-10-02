# Quick Start Guide

## Fix "getUserMedia undefined" Error on Mobile

Mobile browsers require HTTPS for camera/microphone access. Follow these steps:

### 1. Generate HTTPS Certificate
```powershell
.\generate-cert.ps1
```

### 2. Install Certificate on Your Phone

**iPhone/iPad:**
- Email `certs/cert.pem` to yourself
- Open it on your device
- Settings → General → VPN & Device Management → Install
- Settings → General → About → Certificate Trust Settings → Enable

**Android:**
- Transfer `certs/cert.pem` to your device
- Settings → Security → Install certificate → CA certificate

### 3. Configure Network
```powershell
.\setup-network.bat
```
(Run as Administrator)

### 4. Start Server
```bash
npm run dev
```

### 5. Access from Mobile
```
https://YOUR-IP:3001
```
(Replace YOUR-IP with the IP shown by setup script)

## That's It!

Your mobile device can now access the camera and microphone.

For detailed instructions, see:
- **HTTPS_SETUP.md** - Complete HTTPS setup guide
- **NETWORK_TESTING.md** - Network testing and troubleshooting
