# VideoChat WebRTC - Network Setup Script
# Run this script as Administrator to configure firewall

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "VideoChat WebRTC - Network Setup" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if running as Administrator
$isAdmin = ([Security.Principal.WindowsPrincipal] [Security.Principal.WindowsIdentity]::GetCurrent()).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)

if (-not $isAdmin) {
    Write-Host "ERROR: This script must be run as Administrator!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Right-click PowerShell and select 'Run as Administrator'" -ForegroundColor Yellow
    Write-Host ""
    pause
    exit 1
}

# Get IP Address
Write-Host "Finding your IP address..." -ForegroundColor Green
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*" } | Select-Object -First 1).IPAddress

if ($ipAddress) {
    Write-Host "Your IP Address: $ipAddress" -ForegroundColor Cyan
} else {
    Write-Host "Could not detect IP address automatically" -ForegroundColor Yellow
    $ipAddress = Read-Host "Please enter your IP address manually"
}

Write-Host ""

# Create Firewall Rule
Write-Host "Creating firewall rule for port 3001..." -ForegroundColor Green

try {
    # Remove existing rule if it exists
    Remove-NetFirewallRule -DisplayName "VideoChat WebRTC" -ErrorAction SilentlyContinue
    
    # Create new rule
    New-NetFirewallRule -DisplayName "VideoChat WebRTC" `
                        -Direction Inbound `
                        -LocalPort 3001 `
                        -Protocol TCP `
                        -Action Allow `
                        -Profile Any | Out-Null
    
    Write-Host "[OK] Firewall rule created successfully!" -ForegroundColor Green
} catch {
    Write-Host "[ERROR] Failed to create firewall rule: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "You may need to manually add the firewall rule:" -ForegroundColor Yellow
    Write-Host "1. Open Windows Defender Firewall" -ForegroundColor Yellow
    Write-Host "2. Advanced Settings -> Inbound Rules -> New Rule" -ForegroundColor Yellow
    Write-Host "3. Port -> TCP -> 3001 -> Allow" -ForegroundColor Yellow
}

Write-Host ""

# Check if HTTPS certificates exist
$useHttps = (Test-Path "certs\cert.pem") -and (Test-Path "certs\key.pem")
$protocol = if ($useHttps) { "https" } else { "http" }

# Create .env.local file
Write-Host "Creating .env.local file..." -ForegroundColor Green

$envContent = @"
# Socket URL for network access
NEXT_PUBLIC_SOCKET_URL=${protocol}://${ipAddress}:3001
"@

$envContent | Out-File -FilePath ".env.local" -Encoding UTF8 -Force

Write-Host "[OK] .env.local file created!" -ForegroundColor Green
Write-Host ""

if (-not $useHttps) {
    Write-Host "WARNING: No HTTPS certificates found!" -ForegroundColor Yellow
    Write-Host "Mobile devices require HTTPS for camera/microphone access." -ForegroundColor Yellow
    Write-Host "Run: .\generate-cert.ps1 to create certificates" -ForegroundColor Cyan
    Write-Host ""
}

# Display instructions
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Setup Complete!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Your Network Access URL:" -ForegroundColor Yellow
Write-Host "  ${protocol}://${ipAddress}:3001" -ForegroundColor Cyan
Write-Host ""
Write-Host "Next Steps:" -ForegroundColor Yellow
if ($useHttps) {
    Write-Host "  1. Install cert.pem on your mobile device (see NETWORK_TESTING.md)" -ForegroundColor White
    Write-Host "  2. Run: npm run dev" -ForegroundColor White
    Write-Host "  3. On your computer, open: https://localhost:3001" -ForegroundColor White
    Write-Host "  4. On other devices (same WiFi), open: https://${ipAddress}:3001" -ForegroundColor White
} else {
    Write-Host "  1. Run: .\generate-cert.ps1 (required for mobile camera/mic)" -ForegroundColor White
    Write-Host "  2. Run: npm run dev" -ForegroundColor White
    Write-Host "  3. On your computer, open: http://localhost:3001" -ForegroundColor White
    Write-Host "  4. On other devices (same WiFi), open: http://${ipAddress}:3001" -ForegroundColor White
}
Write-Host ""
Write-Host "Testing:" -ForegroundColor Yellow
Write-Host "  - Computer (Agent): Create a room" -ForegroundColor White
Write-Host "  - Phone (Customer): Join the room using the Room ID" -ForegroundColor White
Write-Host ""
Write-Host "Troubleshooting:" -ForegroundColor Yellow
Write-Host "  - Ensure all devices are on the same WiFi network" -ForegroundColor White
Write-Host "  - Check firewall settings if connection fails" -ForegroundColor White
Write-Host "  - See NETWORK_TESTING.md for detailed help" -ForegroundColor White
Write-Host ""

pause
