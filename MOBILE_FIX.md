# Mobile Device Fix - HTTPS Required

## Problem
Mobile browsers require HTTPS to access camera/microphone. You're getting:
```
Cannot read properties of undefined (reading 'getUserMedia')
```

## Solution

### Step 1: Generate HTTPS Certificates

Run this command in PowerShell (in the project directory):
```powershell
.\generate-cert.ps1
```

This will create:
- `certs/cert.pem` - SSL certificate
- `certs/key.pem` - Private key

### Step 2: Restart Your Server

The server will automatically detect the certificates and run in HTTPS mode:
```powershell
npm run dev
```

You should see:
```
HTTPS enabled - certificates found
> Signaling server ready on https://0.0.0.0:3001
```

### Step 3: Access via HTTPS

**On Desktop:**
- Visit `https://localhost:3001`
- Accept the security warning (self-signed certificate)

**On Mobile (same network):**
1. Find your computer's IP address (shown when you run generate-cert.ps1)
2. Visit `https://YOUR_IP:3001` on your mobile device
3. Accept the security warning

### Step 4: Install Certificate on Mobile (Optional but Recommended)

To avoid security warnings on mobile:

#### iOS:
1. Email `certs/cert.pem` to yourself
2. Open it on your iPhone/iPad
3. Go to **Settings → General → VPN & Device Management**
4. Install the profile
5. Go to **Settings → General → About → Certificate Trust Settings**
6. Enable trust for the certificate

#### Android:
1. Transfer `certs/cert.pem` to your device
2. Go to **Settings → Security → Install from storage**
3. Select the certificate file
4. Name it "VideoChat" and install

## Verify It's Working

1. Open browser console (F12)
2. Check for:
   - `window.isSecureContext` should be `true`
   - `window.location.protocol` should be `https:`
   - `navigator.mediaDevices` should be defined

## Still Having Issues?

See `HTTPS_SETUP.md` for detailed troubleshooting steps.
