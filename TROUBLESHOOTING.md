# Troubleshooting Guide

## Common Errors and Solutions

### 1. "Device in use" Error ❌

**Error Message:**
```
NotReadableError: Device in use
```

**Cause:** Your camera/microphone is already being used by another application or browser tab.

**Solutions:**
1. **Close other applications** that might be using your camera:
   - Zoom, Microsoft Teams, Skype, Discord
   - Other browser tabs with video calls
   - Camera apps, OBS, or streaming software

2. **Check Windows Camera Settings:**
   - Go to Settings → Privacy → Camera
   - Ensure browser has permission to access camera
   - Check which apps are currently using the camera

3. **Restart your browser** completely (close all windows)

4. **Check Task Manager:**
   - Open Task Manager (Ctrl+Shift+Esc)
   - Look for processes using camera/microphone
   - End those processes

5. **Restart your computer** if the issue persists

---

### 2. Screen Share Error (Peer Connection Null) ❌

**Error Message:**
```
TypeError: Cannot read properties of null (reading 'getSenders')
```

**Cause:** Trying to screen share before the WebRTC connection is established.

**Solutions:**
1. **Wait for connection:** Ensure the connection status shows "connected" before clicking screen share
2. **Check participant count:** Make sure another user has joined the room
3. **Refresh the page** if the connection fails to establish

---

### 3. Camera/Microphone Permission Denied ❌

**Error Message:**
```
NotAllowedError: Permission denied
```

**Solutions:**

**For Chrome:**
1. Click the lock icon in the address bar
2. Set Camera and Microphone to "Allow"
3. Refresh the page

**For Firefox:**
1. Click the camera icon in the address bar
2. Select "Allow" for camera and microphone
3. Refresh the page

**For Edge:**
1. Click the lock/info icon in the address bar
2. Set permissions to "Allow"
3. Refresh the page

---

### 4. No Camera/Microphone Found ❌

**Error Message:**
```
NotFoundError: Requested device not found
```

**Solutions:**
1. **Check physical connection** of webcam/microphone
2. **Test in Windows Settings:**
   - Settings → System → Sound (for microphone)
   - Settings → Privacy → Camera (for camera)
3. **Update drivers** for your camera/microphone
4. **Try a different USB port** if using external devices
5. **Check Device Manager** for disabled devices

---

### 5. Connection Not Establishing ❌

**Symptoms:** Video stays on "Waiting for participant..." even after joining

**Solutions:**

1. **Check both users are in the same room:**
   - Verify Room ID matches exactly
   - Check connection status indicator

2. **Firewall/Network issues:**
   - Disable VPN temporarily
   - Check firewall isn't blocking WebRTC
   - Try a different network

3. **STUN/TURN server issues:**
   - Check browser console for ICE candidate errors
   - Verify internet connection is stable

4. **Browser compatibility:**
   - Use Chrome, Firefox, Edge, or Safari (latest versions)
   - Update browser to latest version

---

### 6. 404 Error on Page Load ❌

**Error Message:**
```
Failed to load resource: 404 (Not Found)
```

**Cause:** Missing static files or incorrect server configuration

**Solutions:**
1. **Ensure server is running:**
   ```bash
   npm run dev
   ```

2. **Check the correct port:**
   - Server should be on http://localhost:3001
   - Not http://localhost:3000

3. **Clear browser cache:**
   - Ctrl+Shift+Delete → Clear cache
   - Hard refresh: Ctrl+F5

4. **Reinstall dependencies:**
   ```bash
   rm -rf node_modules
   npm install
   npm run dev
   ```

---

### 7. Socket Connection Failed ❌

**Error Message:**
```
Socket connection error
```

**Solutions:**
1. **Verify signaling server is running** (should start with `npm run dev`)
2. **Check .env.local file** exists with correct socket URL
3. **Verify port 3001 is not in use** by another application
4. **Check firewall** isn't blocking the connection

---

## Testing Checklist

Before reporting an issue, verify:

- [ ] Server is running (`npm run dev`)
- [ ] Browser is up to date
- [ ] Camera/microphone permissions granted
- [ ] No other apps using camera/microphone
- [ ] Correct Room ID entered
- [ ] Both users are in the same room
- [ ] Internet connection is stable
- [ ] Firewall/antivirus not blocking WebRTC

---

## Browser Console Debugging

Open browser console (F12) and check for:

1. **Red errors** - Critical issues
2. **WebRTC connection state** - Should show "connected"
3. **ICE candidates** - Should be exchanging
4. **Socket connection** - Should show "Socket connected: [ID]"

---

## Still Having Issues?

1. **Check browser console** for specific error messages
2. **Try incognito/private mode** to rule out extensions
3. **Test with different browser** (Chrome vs Firefox)
4. **Verify system requirements:**
   - Node.js 18+
   - Modern browser with WebRTC support
   - Working camera/microphone

---

## Quick Fixes Summary

| Issue | Quick Fix |
|-------|-----------|
| Device in use | Close other apps using camera |
| Permission denied | Allow camera/mic in browser settings |
| Screen share fails | Wait for call to connect first |
| Connection fails | Check Room ID and refresh page |
| 404 errors | Verify server running on port 3001 |
| Socket errors | Check .env.local configuration |

---

**Need more help?** Check the [README.md](README.md) for detailed setup instructions.
