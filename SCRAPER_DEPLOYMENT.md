# BLINGFLEX Price Scraper — Deployment Checklist

## ✅ Pre-Deployment Verification

Before deploying to production, verify everything works locally:

### 1. Python Environment
- [ ] Virtual environment created: `scrapers/venv/` exists
- [ ] Dependencies installed: `pip list` shows requests, beautifulsoup4, selenium
- [ ] Test import: `source venv/bin/activate && python3 -c "from base_scraper import BaseScraper"`
- [ ] Run script executable: `ls -la scrapers/run.sh` shows `-rwxr-xr-x`

### 2. Node.js Dependencies
- [ ] node-cron installed: `npm list node-cron` shows version
- [ ] server.js syntax OK: `node -c server.js` passes
- [ ] scheduler.js imports OK: `node -c scheduler.js` passes (manual check)

### 3. Scraper Testing
- [ ] Scrapers import successfully
- [ ] Run test: `cd scrapers && source venv/bin/activate && python3 main.py`
- [ ] Check output for:
  - ✓ robots.txt checks passed
  - ✓ Pages fetched (HTTP 200)
  - ✓ Logging worked
  - ✓ scraper_results.json created

### 4. Server Integration
- [ ] Database initialized: `npm start` → "✓ BLINGFLEX server running"
- [ ] Scheduler started: "🤖 Price Scraper: Initialized and scheduled"
- [ ] No errors in startup logs
- [ ] Server listens on port 9000

### 5. API Endpoints
- [ ] Status endpoint works: `curl http://localhost:9000/api/admin/scraper/status`
- [ ] Manual trigger works (optional): `curl -X POST ... -H "x-admin-key: ..."`
- [ ] Logs generated in `logs/app.log`

---

## 🚀 Production Deployment Steps

### Step 1: Prepare Server
```bash
# On production server (18.221.9.110)
cd ~/field-assist

# Ensure Python 3 installed
python3 --version  # Should be 3.8+

# Ensure Node.js installed
node --version  # Should be 18+
```

### Step 2: Deploy Scraper Files
```bash
# Copy scraper directory
scp -r scrapers/ user@18.221.9.110:~/field-assist/

# Copy new files
scp scheduler.js logger.js user@18.221.9.110:~/field-assist/
scp SCRAPER*.md user@18.221.9.110:~/field-assist/
```

### Step 3: Set Up Python Environment on Server
```bash
# SSH to server
ssh user@18.221.9.110

cd ~/field-assist

# Create virtual environment
python3 -m venv scrapers/venv

# Activate and install dependencies
source scrapers/venv/bin/activate
pip install -r scrapers/requirements.txt
```

### Step 4: Update Node Packages
```bash
# Install node-cron
npm install node-cron
```

### Step 5: Verify Production Setup
```bash
# Check Python works
source scrapers/venv/bin/activate
python3 -c "from base_scraper import BaseScraper; print('✓')"

# Check server starts
npm start

# Monitor for 1 minute, then Ctrl+C
# Should see: "🤖 Price Scraper: Initialized and scheduled"
```

### Step 6: Deploy with Docker (Recommended)
```bash
# Update docker-compose.yml to run scheduler
# Ensure node_modules includes node-cron
docker-compose up --build -d

# Verify running
docker logs <container> | grep "Price Scraper"
```

---

## 📋 Configuration for Production

### Environment Variables (.env)
```
PORT=9000
DATABASE_PATH=./blingflex.db
ADMIN_KEY=your-secure-admin-key-here
```

### Logging
- Server logs: `logs/app.log` (auto-created)
- Scraper logs: `scrapers/scraper.log` (auto-created)
- Results: `scrapers/scraper_results.json` (auto-created)

### Schedule
- **Initial run:** On server startup
- **Recurring:** Daily at 2:00 AM UTC
- **Manual:** Via `POST /api/admin/scraper/run` endpoint

---

## 🔍 Post-Deployment Verification

After deploying to production:

### 1. Check Logs
```bash
# Monitor scraper output
tail -f scrapers/scraper.log

# Monitor server output
tail -f logs/app.log
```

### 2. Verify Database Updates
```bash
# Check if prices updated
sqlite3 blingflex.db "SELECT name, price_regular, updated_at FROM products LIMIT 5;"
```

### 3. Test Status Endpoint
```bash
curl https://18.221.9.110/api/admin/scraper/status | jq
```

### 4. Monitor First Run
- Day 1: Scraper should run on startup ✓
- Day 2 at 2 AM UTC: Scheduled run should trigger ✓
- Check `scraper_results.json` for success count ✓

---

## ⚠️ Troubleshooting Production

### Scraper Not Running
```bash
# Check if venv is set up
ls -la scrapers/venv/bin/activate

# Check if run.sh is executable
ls -la scrapers/run.sh  # Should have x permissions

# Test run.sh manually
./scrapers/run.sh

# Check logs
tail -f scrapers/scraper.log
```

### Database Not Updating
```bash
# Verify database connection
sqlite3 blingflex.db "SELECT COUNT(*) FROM products;"

# Check if products table exists
sqlite3 blingflex.db ".tables"

# Manual price update test
sqlite3 blingflex.db "UPDATE products SET price_regular = 59.99 WHERE name LIKE '%Transparent%' LIMIT 1;"
```

### Scheduler Not Running
```bash
# Check Node.js error logs
pm2 logs  # if using PM2

# Check Docker logs
docker logs <container-id>

# Verify node-cron installed
npm list node-cron
```

### API Endpoint Errors
```bash
# Test endpoint
curl -X GET http://localhost:9000/api/admin/scraper/status -H "Content-Type: application/json"

# Check ADMIN_KEY in .env
grep ADMIN_KEY .env
```

---

## 📊 Monitoring Dashboard

Create a simple monitoring endpoint (optional future):

```bash
# Current endpoint:
curl http://localhost:9000/api/admin/scraper/status

# Example response:
{
  "last_run": "2024-12-16T02:00:00.000Z",
  "results": {
    "scrapers": {
      "Transparent Labs": {
        "status": "success",
        "products_found": 2,
        "products_updated": 2
      },
      "Orgain": {
        "status": "success",
        "products_found": 2,
        "products_updated": 2
      }
    }
  },
  "is_healthy": true
}
```

---

## 🔐 Security Considerations

### Admin Key
- [ ] Change `ADMIN_KEY` in .env (should be unique, long string)
- [ ] Don't commit .env to git (should be in .gitignore)
- [ ] Rotate key periodically in production

### Logging
- [ ] Log files don't contain sensitive data ✓
- [ ] Logs auto-rotate or are cleaned up periodically
- [ ] Logs not world-readable (check permissions)

### Rate Limiting
- [ ] Scraper respects 2-second delays ✓
- [ ] robots.txt checked before each domain ✓
- [ ] User-Agent identifies scraper ✓

---

## 📈 Scaling to Multiple Brands

Once deployed, expand like this:

### Add Brand Scraper
1. Create new scraper file: `scrapers/my_brand_scraper.py`
2. Implement `scrape()` method
3. Add to `main.py` scrapers list
4. Test locally: `python3 main.py`
5. Deploy and verify

### Monitor Expansion
- [ ] Track number of brands
- [ ] Monitor scraper runtime (should be < 5 min)
- [ ] Track database size
- [ ] Monitor API response times

---

## ✅ Deployment Sign-Off

Before going live, confirm:

- [ ] All tests passed locally
- [ ] Python environment set up on server
- [ ] Node dependencies installed
- [ ] Server starts without errors
- [ ] Scraper runs successfully
- [ ] Database updates confirmed
- [ ] Logging works
- [ ] Admin key configured
- [ ] Monitoring in place
- [ ] Team briefed on logs location

---

## 📞 Support & Maintenance

### Weekly Checks
- [ ] Review `scraper.log` for errors
- [ ] Verify prices updated daily
- [ ] Check no brands are blocked (robots.txt)
- [ ] Monitor database size growth

### Monthly Checks
- [ ] Review failed scrapes (debug and fix)
- [ ] Update scraper selectors if site layout changed
- [ ] Add new brands based on user demand
- [ ] Check for API opportunities (official integrations)

### Quarterly
- [ ] Add 2-3 new brand scrapers
- [ ] Optimize scraper performance
- [ ] Review and clean up logs
- [ ] Plan API integrations for major retailers

---

**Last Updated:** 2024-12-16  
**Status:** Ready for Deployment  
**Version:** 1.0
