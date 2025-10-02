# Generate Self-Signed Certificate for HTTPS
# This allows getUserMedia to work on mobile devices

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "HTTPS Certificate Generator" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if OpenSSL is available
$opensslPath = $null
$possiblePaths = @(
    "C:\Program Files\Git\usr\bin\openssl.exe",
    "C:\Program Files (x86)\Git\usr\bin\openssl.exe",
    "openssl.exe"
)

foreach ($path in $possiblePaths) {
    if (Get-Command $path -ErrorAction SilentlyContinue) {
        $opensslPath = $path
        break
    }
}

if (-not $opensslPath) {
    Write-Host "ERROR: OpenSSL not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please install Git for Windows (includes OpenSSL):" -ForegroundColor Yellow
    Write-Host "https://git-scm.com/download/win" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "Or install OpenSSL directly:" -ForegroundColor Yellow
    Write-Host "https://slproweb.com/products/Win32OpenSSL.html" -ForegroundColor Cyan
    Write-Host ""
    pause
    exit 1
}

Write-Host "Using OpenSSL: $opensslPath" -ForegroundColor Green
Write-Host ""

# Create certs directory if it doesn't exist
$certsDir = "certs"
if (-not (Test-Path $certsDir)) {
    New-Item -ItemType Directory -Path $certsDir | Out-Null
}

# Get IP Address
$ipAddress = (Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -like "*Wi-Fi*" -or $_.InterfaceAlias -like "*Ethernet*" } | Select-Object -First 1).IPAddress

if (-not $ipAddress) {
    Write-Host "Could not detect IP address automatically" -ForegroundColor Yellow
    $ipAddress = Read-Host "Please enter your IP address manually"
}

Write-Host "Creating certificate for:" -ForegroundColor Green
Write-Host "  - localhost" -ForegroundColor White
Write-Host "  - $ipAddress" -ForegroundColor White
Write-Host ""

# Create OpenSSL config file
$configContent = @"
[req]
default_bits = 2048
prompt = no
default_md = sha256
distinguished_name = dn
x509_extensions = v3_req

[dn]
C = US
ST = State
L = City
O = VideoChat
CN = localhost

[v3_req]
subjectAltName = @alt_names

[alt_names]
DNS.1 = localhost
IP.1 = 127.0.0.1
IP.2 = $ipAddress
"@

$configPath = Join-Path $certsDir "openssl.cnf"
$configContent | Out-File -FilePath $configPath -Encoding ASCII

# Generate certificate and key
$certPath = Join-Path $certsDir "cert.pem"
$keyPath = Join-Path $certsDir "key.pem"

& $opensslPath req -x509 -newkey rsa:2048 -keyout $keyPath -out $certPath -days 365 -nodes -config $configPath 2>$null

if ($LASTEXITCODE -eq 0) {
    Write-Host "[OK] Certificate generated successfully!" -ForegroundColor Green
    Write-Host ""
    Write-Host "Certificate files created in ./certs/" -ForegroundColor Cyan
    Write-Host "  - cert.pem (certificate)" -ForegroundColor White
    Write-Host "  - key.pem (private key)" -ForegroundColor White
    Write-Host ""
    Write-Host "IMPORTANT: Mobile Setup Required" -ForegroundColor Yellow
    Write-Host "To use camera/microphone on mobile devices:" -ForegroundColor Yellow
    Write-Host "  1. Copy cert.pem to your mobile device" -ForegroundColor White
    Write-Host "  2. Install it as a trusted certificate" -ForegroundColor White
    Write-Host "  3. See NETWORK_TESTING.md for detailed instructions" -ForegroundColor White
    Write-Host ""
    Write-Host "Your HTTPS URL: https://$ipAddress:3001" -ForegroundColor Cyan
    Write-Host ""
} else {
    Write-Host "[ERROR] Failed to generate certificate" -ForegroundColor Red
    Write-Host ""
}

# Clean up config file
Remove-Item $configPath -ErrorAction SilentlyContinue

pause
