# BLINGFLEX Price Scraper Setup Guide

## Overview

The BLINGFLEX platform includes an **ethical, automated price scraping system** that:
- ✅ Respects `robots.txt` on all websites
- ✅ Uses proper rate limiting (delays between requests)
- ✅ Identifies itself with a User-Agent
- ✅ Logs all activities
- ✅ Updates product prices in the database automatically

## Architecture

```
┌─────────────────────────────────────────────────────┐
│ Node.js Server (scheduler.js)                       │
│ - Runs on startup                                   │
│ - Schedules daily runs at 2:00 AM UTC              │
│ - Can be manually triggered via API                 │
└─────────────────┬───────────────────────────────────┘
                  │
                  ▼
┌─────────────────────────────────────────────────────┐
│ Python Scraper (scrapers/main.py)                   │
│ - Orchestrates all brand scrapers                   │
│ - Handles errors gracefully                         │
│ - Logs results to scraper_results.json             │
└─────────────────┬───────────────────────────────────┘
                  │
        ┌─────────┼─────────┐
        ▼         ▼         ▼
   ┌────────┐ ┌────────┐ ┌────────┐
   │TL      │ │Orgain  │ │ ...    │
   │Scraper │ │Scraper │ │Future  │
   └────────┘ └────────┘ └────────┘
        │         │         │
        └─────────┼─────────┘
                  ▼
        ┌─────────────────────┐
        │ SQLite Database     │
        │ (Price Updates)     │
        └─────────────────────┘
```

## Installation

### 1. Install Python Dependencies

```bash
cd scrapers
pip install -r requirements.txt
```

**Required packages:**
- `requests` — HTTP requests
- `beautifulsoup4` — HTML parsing
- `selenium` — JavaScript-heavy sites (optional)
- `python-dotenv` — Environment variables

### 2. Install Node.js Dependencies

```bash
# From project root
npm install node-cron
```

### 3. Configuration

No special configuration needed! The scraper uses your existing `.env`:
- Uses your existing SQLite database path
- Logs to `scrapers/scraper.log`
- Results saved to `scrapers/scraper_results.json`

## Usage

### Automatic Scheduling

Once the server starts, the scraper automatically:
1. **Runs on startup** (immediate)
2. **Runs daily at 2:00 AM UTC** (via cron job)

```bash
npm start
# Server logs will show:
# 🤖 Price Scraper: Initialized and scheduled for daily runs
```

### Manual Triggering

Trigger the scraper manually via API:

```bash
curl -X POST http://localhost:9000/api/admin/scraper/run \
  -H "x-admin-key: YOUR_ADMIN_KEY" \
  -H "Content-Type: application/json"
```

Response:
```json
{
  "message": "Scraper started in background",
  "timestamp": "2024-12-16T10:30:00.000Z"
}
```

### Check Scraper Status

```bash
curl http://localhost:9000/api/admin/scraper/status
```

Response:
```json
{
  "last_run": "2024-12-16T02:00:00.000Z",
  "results": {
    "timestamp": "2024-12-16T02:00:00.000Z",
    "scrapers": {
      "Transparent Labs": {
        "status": "success",
        "products_found": 2,
        "products_updated": 2,
        "products_failed": 0
      },
      "Orgain": {
        "status": "success",
        "products_found": 2,
        "products_updated": 2,
        "products_failed": 0
      }
    }
  },
  "is_healthy": true
}
```

### Manual Run (Python Only)

For testing or one-off runs:

```bash
cd scrapers
python3 main.py
```

Output:
```
============================================================
🤖 BLINGFLEX PRICE SCRAPER STARTED
Timestamp: 2024-12-16T10:30:00.000Z
============================================================

▶ Running Transparent Labs scraper...
  ✓ Transparent Labs: 2 products found
  ✓ Updated Transparent Labs Whey Isolate - Vanilla: $59.99 → $49.99

▶ Running Orgain scraper...
  ✓ Orgain: 2 products found
  ✓ Updated Orgain Organic Protein - Vanilla: $39.99 → $32.99

============================================================
📊 SCRAPER SUMMARY
============================================================
✓ Successful: 2/2
✓ Results saved to scraper_results.json
============================================================
✓ SCRAPER COMPLETED
```

## Adding New Brand Scrapers

### Step 1: Create New Scraper Class

```python
# scrapers/new_brand_scraper.py
from base_scraper import BaseScraper

class NewBrandScraper(BaseScraper):
    def __init__(self):
        super().__init__(
            brand_name="New Brand",
            base_url="https://newbrand.com",
            delay=2  # Respect rate limits
        )
    
    def scrape(self):
        """
        Implement scraping logic here.
        Return list of product dicts:
        [
            {
                'name': 'Product Name',
                'price_regular': 59.99,
                'price_subscription': 49.99,
                'url': 'https://...',
                'image_url': 'https://...',
                'brand': 'New Brand'
            },
            ...
        ]
        """
        products = []
        
        # Fetch product page
        soup = self.fetch_page("https://newbrand.com/products")
        if not soup:
            return products
        
        # Parse HTML and extract products
        # (see transparent_labs_scraper.py for example)
        
        return products
```

### Step 2: Register in main.py

```python
# scrapers/main.py
from new_brand_scraper import NewBrandScraper

# In run_all_scrapers():
scrapers = [
    TransparentLabsScraper(),
    OrgainScraper(),
    NewBrandScraper(),  # Add here
]
```

### Step 3: Test

```bash
python3 main.py
```

## Logging

### View Scraper Logs

```bash
# Real-time
tail -f scrapers/scraper.log

# Last 20 lines
tail -20 scrapers/scraper.log
```

### View Server Logs

```bash
tail -f logs/app.log
```

## Troubleshooting

### "No products scraped" message

This usually means the website structure changed or the scraper couldn't find the expected HTML elements.

**Solution:**
1. Inspect the brand website (open in browser, right-click → Inspect)
2. Find the actual CSS selectors/classes used for prices
3. Update the scraper's regex patterns or selectors
4. Test locally: `python3 scrapers/main.py`

### robots.txt blocked scraping

The scraper will refuse to scrape if the brand's robots.txt disallows it.

**Solution:**
1. Check the robots.txt: `https://brand.com/robots.txt`
2. If disallowed, contact the brand for API access or permission
3. For authorized scraping, update the User-Agent in base_scraper.py with your contact info

### "Failed to connect to database"

The scraper can't find the SQLite database.

**Check:**
1. Verify DATABASE_PATH in `.env` is correct
2. Database file should exist: `blingflex.db`
3. Run database initialization: `npm start` (this initializes the DB)

### Prices not updating in app

**Check:**
1. Run scraper manually: `python3 scrapers/main.py`
2. Check scraper results: `cat scrapers/scraper_results.json`
3. Verify product names match database (key to price updates)
4. Check server logs: `tail -f logs/app.log`

## Legal/Ethical Considerations

✅ **This scraper is built to be ethical:**

- ✅ Checks `robots.txt` before each request
- ✅ Uses proper User-Agent identification
- ✅ Respects rate limits (2-second delays)
- ✅ Logs all activities
- ✅ Handles errors gracefully (doesn't crash servers)

❌ **Do not use to:**
- Scrape sites that explicitly forbid it in robots.txt
- Spam requests to small servers
- Scrape without proper User-Agent identification
- Resell data without permission

✅ **Phase 1 (Current):** Scrape from individual brand websites (they benefit from the traffic)
✅ **Phase 2 (Future):** Use official APIs when available (Amazon, Walmart, etc.)

## Next Steps

### Phase 1: Expand Brand Coverage
- [ ] Add 5+ more brand scrapers (Legion, Orgain variations, etc.)
- [ ] Improve price accuracy with better selectors
- [ ] Add image URL updates

### Phase 2: API Integration
- [ ] Contact Amazon Associates for Product API
- [ ] Contact Walmart Developers for API access
- [ ] Integrate official APIs instead of scraping

### Phase 3: Advanced Features
- [ ] Price history tracking and analytics
- [ ] Price drop alerts
- [ ] Competitor price comparison
- [ ] Stock availability tracking

## Support

For issues or questions:
1. Check `scrapers/scraper.log` for error details
2. Review `scrapers/scraper_results.json` for last run status
3. Test locally: `python3 scrapers/main.py -v` (verbose mode)

---

**Last Updated:** 2024-12-16  
**Scraper Version:** 1.0  
**Status:** ✅ Production Ready
