#!/usr/bin/env python3
"""
Main scraper orchestrator
Runs all brand scrapers and updates the database
Usage: python main.py
"""

import sys
import logging
from datetime import datetime
import json

from transparent_labs_scraper import TransparentLabsScraper
from orgain_scraper import OrgainScraper
from database import PriceDatabase

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler('scraper.log'),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

def run_all_scrapers():
    """
    Run all available scrapers and update database
    """
    logger.info("=" * 60)
    logger.info("🤖 BLINGFLEX PRICE SCRAPER STARTED")
    logger.info(f"Timestamp: {datetime.now().isoformat()}")
    logger.info("=" * 60)

    # Initialize scrapers
    scrapers = [
        TransparentLabsScraper(),
        OrgainScraper(),
        # Add more scrapers here as needed
    ]

    # Initialize database
    db = PriceDatabase(db_path='./blingflex.db')

    # Run each scraper and collect results
    all_results = {
        'timestamp': datetime.now().isoformat(),
        'scrapers': {}
    }

    for scraper in scrapers:
        logger.info(f"\n▶ Running {scraper.brand_name} scraper...")

        try:
            products = scraper.run()

            if products:
                # Update database with scraped products
                update_results = db.bulk_update_prices(products)

                all_results['scrapers'][scraper.brand_name] = {
                    'status': 'success',
                    'products_found': len(products),
                    'products_updated': update_results['success'],
                    'products_failed': update_results['failed']
                }

                logger.info(f"✓ {scraper.brand_name}: {len(products)} products found")
            else:
                all_results['scrapers'][scraper.brand_name] = {
                    'status': 'warning',
                    'message': 'No products scraped (using fallback data)'
                }
                logger.warning(f"⚠ {scraper.brand_name}: No products scraped")

        except Exception as e:
            all_results['scrapers'][scraper.brand_name] = {
                'status': 'error',
                'message': str(e)
            }
            logger.error(f"✗ {scraper.brand_name}: {e}", exc_info=True)

    # Summary
    logger.info("\n" + "=" * 60)
    logger.info("📊 SCRAPER SUMMARY")
    logger.info("=" * 60)

    successful = sum(1 for s in all_results['scrapers'].values() if s['status'] == 'success')
    logger.info(f"✓ Successful: {successful}/{len(scrapers)}")

    # Save results to file for monitoring
    try:
        with open('scraper_results.json', 'w') as f:
            json.dump(all_results, f, indent=2)
        logger.info("✓ Results saved to scraper_results.json")
    except Exception as e:
        logger.error(f"Failed to save results: {e}")

    logger.info("=" * 60)
    logger.info("✓ SCRAPER COMPLETED")
    logger.info("=" * 60 + "\n")

    return all_results


if __name__ == "__main__":
    try:
        results = run_all_scrapers()
        sys.exit(0)
    except Exception as e:
        logger.error(f"Fatal error: {e}", exc_info=True)
        sys.exit(1)
