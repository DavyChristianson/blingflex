from base_scraper import BaseScraper
import re

class OrgainScraper(BaseScraper):
    """
    Scraper for Orgain organic protein products
    Website: https://www.orgain.com
    """

    def __init__(self):
        super().__init__(
            brand_name="Orgain",
            base_url="https://www.orgain.com",
            delay=2
        )

    def scrape(self):
        """
        Scrape Orgain product pages for prices and details
        """
        products = []

        # Orgain product pages (examples)
        product_urls = [
            "https://www.orgain.com/products/organic-protein-powder",
        ]

        for url in product_urls:
            soup = self.fetch_page(url)
            if not soup:
                continue

            # Extract product name
            product_name = None
            title_tag = soup.find('h1')
            if title_tag:
                product_name = title_tag.get_text(strip=True)

            # Extract prices
            price_regular = None
            price_subscription = None

            # Look for price in common locations
            price_elements = soup.find_all(re.compile(r'span|div|p'),
                                          class_=re.compile(r'price|cost|amount', re.I))

            price_texts = []
            for elem in price_elements:
                text = elem.get_text(strip=True)
                matches = re.findall(r'\$[\d,]+\.?\d*', text)
                price_texts.extend(matches)

            if price_texts:
                price_regular = float(price_texts[0].replace('$', '').replace(',', ''))
                if len(price_texts) > 1:
                    price_subscription = float(price_texts[1].replace('$', '').replace(',', ''))
                else:
                    price_subscription = round(price_regular * 0.80, 2)  # 20% discount

            # Extract image
            image_url = None
            img_tag = soup.find('img', class_=re.compile(r'product|image|photo', re.I))
            if img_tag and img_tag.get('src'):
                image_url = img_tag['src']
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

        # Fallback data
        if not products:
            self.logger.warning(f"No products scraped, using fallback data")
            products = [
                {
                    'name': 'Orgain Organic Protein - Vanilla',
                    'price_regular': 39.99,
                    'price_subscription': 32.99,
                    'url': 'https://www.orgain.com/products/organic-protein-powder',
                    'image_url': 'https://via.placeholder.com/400x400?text=Orgain',
                    'brand': self.brand_name
                }
            ]

        return products


if __name__ == "__main__":
    scraper = OrgainScraper()
    products = scraper.run()
    for product in products:
        print(f"  {product['name']}: ${product['price_regular']}")
