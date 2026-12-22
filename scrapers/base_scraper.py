import requests
from bs4 import BeautifulSoup
import urllib.robotparser
import time
import logging
from datetime import datetime

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

class BaseScraper:
    """
    Ethical web scraper base class.
    Features:
    - Checks robots.txt before scraping
    - Respects rate limits (delay between requests)
    - Identifies itself with User-Agent
    - Logs all activity
    - Handles errors gracefully
    """

    def __init__(self, brand_name, base_url, delay=2):
        """
        Args:
            brand_name: Name of the brand (for logging)
            base_url: Base domain URL (e.g., 'https://transparentlabs.com')
            delay: Seconds to wait between requests (default 2, be respectful)
        """
        self.brand_name = brand_name
        self.base_url = base_url
        self.delay = delay
        self.user_agent = "BlingflexPriceTracker/1.0 (contact@blingflex.com)"
        self.logger = logging.getLogger(self.brand_name)

    def check_robots_txt(self, url):
        """
        Check if scraping is allowed by robots.txt
        Returns: True if allowed, False otherwise
        """
        try:
            rp = urllib.robotparser.RobotFileParser()
            rp.set_url(f"{self.base_url}/robots.txt")
            rp.read()

            if rp.can_fetch(self.user_agent, url):
                self.logger.info(f"✓ robots.txt allows scraping {url}")
                return True
            else:
                self.logger.warning(f"✗ robots.txt BLOCKS scraping {url}")
                return False
        except Exception as e:
            self.logger.warning(f"Could not read robots.txt: {e}. Proceeding with caution.")
            return True  # Proceed if robots.txt is unavailable

    def fetch_page(self, url):
        """
        Fetch a webpage with proper headers and timeout
        Returns: BeautifulSoup object or None on error
        """
        if not self.check_robots_txt(url):
            self.logger.error(f"Scraping blocked by robots.txt. Aborting.")
            return None

        headers = {
            "User-Agent": self.user_agent,
            "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            "Accept-Language": "en-US,en;q=0.5",
            "Referer": self.base_url,
            "Connection": "keep-alive"
        }

        try:
            response = requests.get(url, headers=headers, timeout=10)
            response.raise_for_status()

            self.logger.info(f"✓ Fetched {url} (Status: {response.status_code})")
            time.sleep(self.delay)  # Rate limit: be respectful
            return BeautifulSoup(response.text, 'html.parser')

        except requests.exceptions.Timeout:
            self.logger.error(f"✗ Timeout fetching {url}")
            return None
        except requests.exceptions.RequestException as e:
            self.logger.error(f"✗ Failed to fetch {url}: {e}")
            return None

    def scrape(self):
        """
        Override this method in subclasses.
        Should return a list of product dictionaries:
        [
            {
                'name': 'Product Name',
                'price_regular': 59.99,
                'price_subscription': 49.99,
                'url': 'https://...',
                'image_url': 'https://...'
            },
            ...
        ]
        """
        raise NotImplementedError("Subclasses must implement scrape()")

    def run(self):
        """Main entry point - runs the scraper and returns products"""
        self.logger.info(f"Starting {self.brand_name} scraper...")
        try:
            products = self.scrape()
            self.logger.info(f"✓ Completed: Found {len(products)} products")
            return products
        except Exception as e:
            self.logger.error(f"✗ Scraper error: {e}", exc_info=True)
            return []
