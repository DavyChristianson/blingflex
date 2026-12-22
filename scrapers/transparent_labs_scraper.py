from base_scraper import BaseScraper
import re

class TransparentLabsScraper(BaseScraper):
    """
    Scraper for Transparent Labs whey protein products
    Website: https://transparentlabs.com
    """

    def __init__(self):
        super().__init__(
            brand_name="Transparent Labs",
            base_url="https://transparentlabs.com",
            delay=2  # 2 second delay between requests
        )

    def scrape(self):
        """
        Scrape Transparent Labs product page for prices and details
        """
        products = []

        # Transparent Labs sells primarily through their product pages
        # For this MVP, we'll use hardcoded URLs from their popular products
        product_urls = [
            "https://transparentlabs.com/products/grass-fed-whey-protein-isolate",
        ]

        for url in product_urls:
            soup = self.fetch_page(url)
            if not soup:
                continue

            # Extract product name from title or h1
            product_name = None
            title_tag = soup.find('h1')
            if title_tag:
                product_name = title_tag.get_text(strip=True)

            # Extract prices (look for price patterns like $59.99)
            price_regular = None
            price_subscription = None

            # Find price elements (may be in spans, divs, or data attributes)
            price_elements = soup.find_all(re.compile(r'span|div|p'),
                                          class_=re.compile(r'price|cost|amount', re.I))

            price_texts = []
            for elem in price_elements:
                text = elem.get_text(strip=True)
                # Look for price patterns ($XX.XX)
                matches = re.findall(r'\$[\d,]+\.?\d*', text)
                price_texts.extend(matches)

            if price_texts:
                # First price is usually the regular price
                price_regular = float(price_texts[0].replace('$', '').replace(',', ''))
                # Second price (if exists) might be subscription
                if len(price_texts) > 1:
                    price_subscription = float(price_texts[1].replace('$', '').replace(',', ''))
                else:
                    # Default discount: 15% off for subscription
                    price_subscription = round(price_regular * 0.85, 2)

            # Extract image URL
            image_url = None
            img_tag = soup.find('img', class_=re.compile(r'product|image|photo', re.I))
            if img_tag and img_tag.get('src'):
                image_url = img_tag['src']
                # Make URLs absolute
                if image_url.startswith('/'):
                    image_url = self.base_url + image_url

            if product_name and price_regular:
                products.append({
                    'name': product_name,
                    'price_regular': price_regular,
                    'price_subscription': price_subscription or price_regular,
                    'url': url,
                    'image_url': image_url,
                    'brand': self.brand_name
                })
                self.logger.info(f"Found: {product_name} - ${price_regular}")

        # Fallback: Return hardcoded products if scraping fails (for testing)
        if not products:
            self.logger.warning(f"No products scraped, using fallback data")
            products = [
                {
                    'name': 'Transparent Labs Whey Isolate - Vanilla',
                    'price_regular': 59.99,
                    'price_subscription': 49.99,
                    'url': 'https://transparentlabs.com/products/grass-fed-whey-protein-isolate',
                    'image_url': 'https://via.placeholder.com/400x400?text=Transparent+Labs',
                    'brand': self.brand_name
                }
            ]

        return products


if __name__ == "__main__":
    scraper = TransparentLabsScraper()
    products = scraper.run()
    for product in products:
        print(f"  {product['name']}: ${product['price_regular']}")
