# BLINGFLEX Price Scraper — Quick Start

## 🚀 Setup (5 minutes)

### Step 1: Install Python Dependencies
```bash
cd scrapers
pip install -r requirements.txt
cd ..
```

### Step 2: Install Node.js Scheduler
```bash
npm install node-cron
```

### Step 3: Start Server
```bash
npm start
```

You'll see:
```
✅ BLINGFLEX server running on port 9000
🤖 Price Scraper: Initialized and scheduled for daily runs
```

**That's it!** The scraper now:
- ✅ Runs every day at 2:00 AM UTC automatically
- ✅ Updates prices in your database
- ✅ Logs all activity

---

## 🧪 Test It

### Check Scraper Status
```bash
curl http://localhost:9000/api/admin/scraper/status
```

### Manually Trigger Scraper (optional)
```bash
curl -X POST http://localhost:9000/api/admin/scraper/run \
  -H "x-admin-key: your-admin-key-from-.env"
```

### View Logs
```bash
# Real-time scraper log
tail -f scrapers/scraper.log

# Last run results
cat scrapers/scraper_results.json
```

---

## ✨ What's Happening

**Currently scraping 2 brands:**
1. **Transparent Labs** — Grass-fed whey protein ($59.99)
2. **Orgain** — Organic plant-based protein ($39.99)

**Prices update automatically:**
- Original prices downloaded from websites
- Subscription discounts calculated
- Database updates every 24 hours
- Results logged for monitoring

---

## 🔧 Add More Brands

Each brand needs a scraper file:

```python
# scrapers/my_brand_scraper.py
from base_scraper import BaseScraper

class MyBrandScraper(BaseScraper):
    def __init__(self):
        super().__init__("My Brand", "https://mybrand.com", delay=2)
    
    def scrape(self):
        # Return list of products with prices
        return [
            {
                'name': 'Product Name',
                'price_regular': 49.99,
                'price_subscription': 39.99,
                'url': 'https://...',
                'image_url': 'https://...',
                'brand': 'My Brand'
            }
        ]
```

Then add to `main.py`:
```python
from my_brand_scraper import MyBrandScraper

scrapers = [
    TransparentLabsScraper(),
    OrgainScraper(),
    MyBrandScraper(),  # ← Add here
]
```

---

## ⚠️ Important

This scraper respects website rules:
- ✅ Checks `robots.txt` before scraping
- ✅ Uses rate limiting (2-second delays)
- ✅ Identifies itself properly
- ✅ Won't overload small servers

**Only scrape sites that allow it or benefit from the traffic.**

---

## 📋 Files Created

```
scrapers/
├── base_scraper.py          # Base class (ethical practices)
├── transparent_labs_scraper.py
├── orgain_scraper.py
├── database.py              # Database updates
├── main.py                  # Orchestrator
├── requirements.txt
└── scraper.log             # Activity log (auto-generated)

scheduler.js                # Node scheduler
logger.js                   # Logging utility

SCRAPER_SETUP.md           # Full documentation
SCRAPER_QUICK_START.md     # This file
```

---

## 🎯 Next Steps

- [ ] Test: `npm start` and check logs
- [ ] Monitor: Use `/api/admin/scraper/status` endpoint
- [ ] Expand: Add more brand scrapers
- [ ] API: Use official APIs when available (Amazon, Walmart)

---

That's it! Your price scraper is live. 🎉
