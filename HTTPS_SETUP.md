# HTTPS Setup for Mobile Devices

## Why HTTPS is Required

Mobile browsers (iOS Safari, Android Chrome) **require HTTPS** to access camera and microphone due to security policies. Without HTTPS, you'll get:
```
undefined is not an object (evaluating 'navigator.mediaDevices.getUserMedia')
```

## Quick Setup

### Step 1: Generate Certificate

Run in PowerShell (in project directory):
```powershell
.\generate-cert.ps1
```

This will:
- Detect your IP address
- Generate `certs/cert.pem` and `certs/key.pem`
- Configure for both `localhost` and your network IP

### Step 2: Install Certificate on Mobile

#### iOS (iPhone/iPad)

1. **Transfer Certificate:**
   - Email `certs/cert.pem` to yourself, OR
   - Use AirDrop to send it to your device

2. **Install Profile:**
   - Open the `.pem` file on your iOS device
   - Tap "Allow" to download the profile
   - Go to **Settings → General → VPN & Device Management**
   - Tap the "VideoChat" profile
   - Tap "Install" (enter passcode if prompted)

3. **Trust Certificate:**
   - Go to **Settings → General → About → Certificate Trust Settings**
   - Enable the toggle for "localhost" certificate
   - Tap "Continue" to confirm

#### Android

1. **Transfer Certificate:**
   - Email `certs/cert.pem` to yourself, OR
   - Transfer via USB

2. **Install Certificate:**
   - Go to **Settings → Security → Encryption & credentials**
   - Tap **Install a certificate** or **Install from storage**
   - Select **CA certificate** or **VPN & app user certificate**
   - Browse to and select `cert.pem`
   - Name it "VideoChat"
   - Tap OK/Install

### Step 3: Run Setup Script

Run as Administrator:
```powershell
.\setup-network.bat
```

This will:
- Configure firewall
- Create `.env.local` with HTTPS URL
- Display your network URL

### Step 4: Start Server

```bash
npm run dev
```

The server will automatically detect the certificates and run in HTTPS mode.

### Step 5: Access from Devices

**On your computer:**
```
https://localhost:3001
```

**On mobile devices (same WiFi):**
```
https://192.168.68.62:3001
```
(Replace with your actual IP address)

## Troubleshooting

### Certificate Not Trusted Warning

When you first visit the HTTPS URL, you may see a security warning:

**Desktop Browsers:**
- Chrome: Click "Advanced" → "Proceed to localhost (unsafe)"
- Firefox: Click "Advanced" → "Accept the Risk and Continue"
- Edge: Click "Advanced" → "Continue to localhost (unsafe)"

**Mobile Browsers:**
- iOS Safari: Tap "Show Details" → "visit this website"
- Android Chrome: Tap "Advanced" → "Proceed to [IP] (unsafe)"

If you properly installed the certificate on mobile, you should NOT see this warning.

### Still Getting getUserMedia Error

1. **Verify certificate is installed:**
   - iOS: Settings → General → VPN & Device Management (should see profile)
   - Android: Settings → Security → Trusted credentials → User tab

2. **Verify certificate is trusted:**
   - iOS: Settings → General → About → Certificate Trust Settings (toggle ON)

3. **Check server is using HTTPS:**
   - Terminal should show: `HTTPS enabled - certificates found`
   - URL should start with `https://`

4. **Clear browser cache:**
   - iOS Safari: Settings → Safari → Clear History and Website Data
   - Android Chrome: Settings → Privacy → Clear browsing data

5. **Restart browser/device:**
   - Close browser completely and reopen
   - Or restart the mobile device

### Certificate Expired

Certificates are valid for 1 year. To regenerate:
```powershell
# Delete old certificates
Remove-Item -Recurse -Force certs

# Generate new ones
.\generate-cert.ps1
```

Then reinstall on mobile devices.

### IP Address Changed

If your computer's IP address changes (different WiFi network):

1. Regenerate certificate:
   ```powershell
   .\generate-cert.ps1
   ```

2. Reinstall on mobile devices

3. Run setup again:
   ```powershell
   .\setup-network.bat
   ```

## Alternative: Use ngrok

If you don't want to deal with certificates, use ngrok for instant HTTPS:

1. **Install ngrok:**
   - Download from https://ngrok.com/download
   - Extract and add to PATH

2. **Start your server:**
   ```bash
   npm run dev
   ```

3. **Start ngrok:**
   ```bash
   ngrok http 3001
   ```

4. **Use the ngrok URL:**
   - ngrok will give you a URL like `https://abc123.ngrok.io`
   - Update `.env.local`:
     ```env
     NEXT_PUBLIC_SOCKET_URL=https://abc123.ngrok.io
     ```
   - Restart server
   - Access from any device using the ngrok URL

**Pros:**
- No certificate installation needed
- Works from anywhere (not just local network)
- Automatic HTTPS

**Cons:**
- Requires internet connection
- URL changes each time (free tier)
- Slower than local network

## Security Notes

⚠️ **Self-signed certificates are for development only!**

- Do NOT use in production
- Browsers will show warnings
- Not trusted by default
- For production, use a real SSL certificate from Let's Encrypt or a CA

## Next Steps

After HTTPS is working:
1. Test camera/microphone access on mobile
2. Test video call between devices
3. See NETWORK_TESTING.md for full testing guide
