# Security Next Steps - Port 3000 Protection

This document outlines security measures to protect the todo application's open port 3000.

## Current Security Status

✅ **Already Implemented:**
- CORS restrictions (local network only: 192.168.x.x, 10.x.x.x, localhost)
- Server binds to 0.0.0.0 (accessible on WLAN)
- Input validation (title length, trimming)

🔧 **Needs Configuration:**
- Firewall rules to allow port 3000

---

## Firewall Configuration (Required First Step)

### Option 1: UFW (Recommended for Manjaro)

**Check status:**
```bash
sudo ufw status
```

**Allow port 3000 only from local network:**
```bash
# For 192.168.x.x networks
sudo ufw allow from 192.168.0.0/16 to any port 3000

# For 10.x.x.x networks (if applicable)
sudo ufw allow from 10.0.0.0/8 to any port 3000
```

**Verify:**
```bash
sudo ufw status numbered
```

**To remove later:**
```bash
sudo ufw status numbered  # Find rule number
sudo ufw delete <number>
```

### Option 2: firewalld

**Check status:**
```bash
sudo firewall-cmd --state
```

**Allow port 3000 for local network:**
```bash
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.0.0/16" port protocol="tcp" port="3000" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
```

### Option 3: MAC Address Filtering (Optional Extra Layer)

**Get mobile device MAC address:**
- Android: Settings → About → Status → Wi-Fi MAC
- iPhone: Settings → General → About → Wi-Fi Address

**Add iptables rule:**
```bash
# Allow specific MAC address
sudo iptables -A INPUT -p tcp --dport 3000 -m mac --mac-source XX:XX:XX:XX:XX:XX -j ACCEPT

# Optional: Block all others
sudo iptables -A INPUT -p tcp --dport 3000 -j DROP

# Make persistent
sudo iptables-save > /etc/iptables/iptables.rules
sudo systemctl enable iptables.service
```

**Note:** MAC addresses can be spoofed, so this is convenience rather than strong security.

---

## Additional Security Measures (Priority Ordered)

### Tier 1 - Essential (Recommended to Implement)

#### 1. Rate Limiting

**Prevents abuse and brute force attacks**

**Installation:**
```bash
cd backend-nodejs
npm install express-rate-limit
```

**Add to server.js (after requires):**
```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per 15 minutes
  message: { error: 'Too many requests, please try again later' }
});

// Apply to API routes (add before app.get('/api/health'))
app.use('/api/', limiter);
```

**Benefit:** Stops automated attacks, limits damage from compromised device

---

#### 2. API Token Authentication

**Simple authentication without complex user management**

**Add to server.js (after requires):**
```javascript
// Configuration
const API_TOKEN = process.env.API_TOKEN || 'your-secret-token-here-change-this';

// Middleware (add before API routes)
app.use('/api/*', (req, res, next) => {
  const token = req.headers['x-api-token'] || req.query.token;

  if (token !== API_TOKEN) {
    return res.status(403).json({ error: 'Invalid token' });
  }

  next();
});
```

**Update frontend/app.js:**
```javascript
// Add at top of file
const API_TOKEN = 'your-secret-token-here-change-this';

// Update all fetch calls to include token
fetch(`${API_BASE_URL}/todos`, {
  headers: {
    'X-API-Token': API_TOKEN,
    'Content-Type': 'application/json'
  }
})
```

**Generate strong token:**
```bash
# Generate random token
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

**Run server with token:**
```bash
API_TOKEN=your-generated-token npm start
```

**Benefit:** Prevents unauthorized access even if port is exposed

---

### Tier 2 - Good Addition (Implement if Needed)

#### 3. HTTPS with Self-Signed Certificate

**Encrypts traffic on local network**

**Generate certificate:**
```bash
cd backend-nodejs
openssl req -x509 -newkey rsa:4096 -keyout key.pem -out cert.pem -days 365 -nodes
```

**Update server.js:**
```javascript
const https = require('https');
const fs = require('fs');

// Replace app.listen() with:
const options = {
  key: fs.readFileSync(path.join(__dirname, 'key.pem')),
  cert: fs.readFileSync(path.join(__dirname, 'cert.pem'))
};

https.createServer(options, app).listen(PORT, '0.0.0.0', () => {
  console.log('HTTPS server running...');
});
```

**Access via:** `https://192.168.x.x:3000` (browser will warn about self-signed cert)

**Benefit:** Traffic encrypted, prevents eavesdropping on WLAN

---

#### 4. HTTP Basic Authentication

**Username/password protection**

**Installation:**
```bash
npm install express-basic-auth
```

**Add to server.js:**
```javascript
const basicAuth = require('express-basic-auth');

app.use('/api/', basicAuth({
  users: {
    'admin': 'your-password-here'
  },
  challenge: true
}));
```

**Benefit:** Simple password protection, browser prompts for credentials

---

#### 5. Security Headers (Helmet)

**Adds security-related HTTP headers**

**Installation:**
```bash
npm install helmet
```

**Add to server.js:**
```javascript
const helmet = require('helmet');
app.use(helmet());
```

**Benefit:** Protects against common web vulnerabilities

---

### Tier 3 - Advanced (For High Security Needs)

#### 6. VPN Access (Tailscale - Easiest)

**For secure remote access from anywhere**

**Installation on Manjaro:**
```bash
yay -S tailscale
sudo systemctl enable --now tailscaled
sudo tailscale up
```

**On mobile:**
- Install Tailscale app
- Log in with same account
- Access desktop via Tailscale IP

**Benefit:** Secure access from anywhere, not just local network

---

#### 7. Reverse Proxy (nginx)

**Adds extra layer with advanced filtering**

**Installation:**
```bash
sudo pacman -S nginx
```

**Configuration:** (Advanced - see nginx documentation)

**Benefit:** Advanced filtering, caching, load balancing

---

#### 8. Fail2Ban

**Automatically ban IPs after failed attempts**

**Installation:**
```bash
sudo pacman -S fail2ban
```

**Configuration:** Requires log monitoring setup

**Benefit:** Blocks attackers after multiple failed attempts

---

## Testing Security

### Test Firewall Rules

**From desktop:**
```bash
# Check if port is listening
sudo ss -tulpn | grep :3000

# Test locally
curl http://localhost:3000/api/health
```

**From mobile (on same WLAN):**
```bash
# Find desktop IP first
ip addr show | grep "inet " | grep -v 127.0.0.1

# Access from mobile browser
http://192.168.x.x:3000
```

### Test Rate Limiting

```bash
# Send many requests quickly (should get rate limited)
for i in {1..150}; do curl http://localhost:3000/api/health; done
```

### Test Token Authentication

```bash
# Should fail without token
curl http://localhost:3000/api/todos

# Should succeed with token
curl -H "X-API-Token: your-token" http://localhost:3000/api/todos
```

---

## Recommended Implementation Order

**For typical home/office use:**

1. ✅ **Firewall rules** (IP-based) - Do this first
2. ✅ **Rate limiting** - Easy win, prevents abuse
3. ✅ **API token** - Simple authentication layer
4. ⏩ **HTTPS** - If concerned about local eavesdropping
5. ⏩ **Basic auth** - If multiple users need access
6. ⏩ **VPN** - If remote access needed later

**For high security environments:**

1. All of the above, plus:
2. Reverse proxy (nginx)
3. Fail2Ban
4. Regular security audits
5. Network segmentation

---

## Security Trade-offs

### More Security = More Complexity

**Simple (Current + Firewall + Rate Limit):**
- ✅ Easy to use
- ✅ Fast setup
- ✅ Sufficient for trusted network
- ⚠️ No authentication

**Medium (Add Token/Basic Auth):**
- ✅ Prevents unauthorized access
- ⚠️ Need to manage credentials
- ⚠️ Token in code/environment

**High (Add HTTPS + VPN):**
- ✅ Maximum security
- ✅ Encrypted traffic
- ⚠️ Complex setup
- ⚠️ Certificate management

---

## What NOT To Do

❌ **Don't expose to internet without authentication:**
```bash
# NEVER do this if exposed to internet:
sudo ufw allow 3000  # Opens to everyone!
```

❌ **Don't use weak tokens:**
```javascript
// BAD: Weak token
const API_TOKEN = '12345';

// GOOD: Strong random token
const API_TOKEN = 'a3f8b9c2d1e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0';
```

❌ **Don't hardcode secrets in git:**
```javascript
// BAD: Token in code
const API_TOKEN = 'secret123';

// GOOD: Token from environment
const API_TOKEN = process.env.API_TOKEN || 'default-for-dev';
```

❌ **Don't rely only on MAC filtering:**
- MAC addresses can be spoofed
- Use as extra layer, not primary security

---

## Quick Reference: Find Your Network Info

**Your desktop IP:**
```bash
ip addr show | grep "inet " | grep -v 127.0.0.1
```

**Your network range:**
```bash
ip route | grep default
```

**Devices on network:**
```bash
ip neigh show
```

**Check listening ports:**
```bash
sudo ss -tulpn
```

---

## Resources

- [Express Security Best Practices](https://expressjs.com/en/advanced/best-practice-security.html)
- [OWASP Security Guidelines](https://owasp.org/)
- [UFW Documentation](https://help.ubuntu.com/community/UFW)
- [Tailscale Setup](https://tailscale.com/kb/start/)

---

**Document created:** 2025-10-29
**Next review:** Before exposing to production use
