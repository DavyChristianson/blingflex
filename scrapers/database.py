import sqlite3
import logging
from datetime import datetime
import os

logger = logging.getLogger(__name__)

class PriceDatabase:
    """
    Handles database operations for storing and updating scraped prices
    """

    def __init__(self, db_path='./blingflex.db'):
        """
        Args:
            db_path: Path to SQLite database file
        """
        self.db_path = db_path
        self.logger = logging.getLogger("PriceDatabase")

    def connect(self):
        """Create database connection"""
        try:
            conn = sqlite3.connect(self.db_path)
            conn.row_factory = sqlite3.Row
            return conn
        except Exception as e:
            self.logger.error(f"Failed to connect to database: {e}")
            return None

    def update_product_price(self, product_name, price_regular, price_subscription, image_url=None):
        """
        Update a product's price in the database by name match

        Args:
            product_name: Product name to match
            price_regular: New regular price
            price_subscription: New subscription price
            image_url: Optional image URL to update

        Returns:
            True if updated, False otherwise
        """
        conn = self.connect()
        if not conn:
            return False

        try:
            cursor = conn.cursor()

            # Try to find product by name match (partial match for flexibility)
            cursor.execute(
                "SELECT id FROM products WHERE name LIKE ? LIMIT 1",
                (f"%{product_name}%",)
            )
            result = cursor.fetchone()

            if result:
                product_id = result[0]

                # Update price
                cursor.execute(
                    """UPDATE products
                       SET price_regular = ?, price_subscription = ?, updated_at = CURRENT_TIMESTAMP
                       WHERE id = ?""",
                    (price_regular, price_subscription, product_id)
                )

                # Update image if provided
                if image_url:
                    cursor.execute(
                        "UPDATE products SET image_url = ? WHERE id = ?",
                        (image_url, product_id)
                    )

                conn.commit()
                self.logger.info(f"✓ Updated {product_name}: ${price_regular} → ${price_subscription}")
                return True
            else:
                self.logger.warning(f"✗ Product not found: {product_name}")
                return False

        except Exception as e:
            self.logger.error(f"Error updating price: {e}")
            return False
        finally:
            conn.close()

    def bulk_update_prices(self, products):
        """
        Update multiple products at once

        Args:
            products: List of product dicts with keys:
                     - name, price_regular, price_subscription, image_url (optional)

        Returns:
            Dict with success/failure counts
        """
        results = {
            'success': 0,
            'failed': 0,
            'skipped': 0
        }

        for product in products:
            if self.update_product_price(
                product['name'],
                product['price_regular'],
                product['price_subscription'],
                product.get('image_url')
            ):
                results['success'] += 1
            else:
                results['failed'] += 1

        self.logger.info(
            f"Bulk update complete: {results['success']} updated, {results['failed']} failed"
        )
        return results

    def insert_price_history(self, product_id, price, source):
        """
        Record price history for analytics

        Args:
            product_id: Product ID
            price: Price value
            source: Where price came from (e.g., 'transparent_labs_scraper')
        """
        conn = self.connect()
        if not conn:
            return False

        try:
            cursor = conn.cursor()
            cursor.execute(
                """INSERT INTO price_history (product_id, price, source, scraped_at)
                   VALUES (?, ?, ?, CURRENT_TIMESTAMP)""",
                (product_id, price, source)
            )
            conn.commit()
            return True
        except Exception as e:
            self.logger.error(f"Error inserting price history: {e}")
            return False
        finally:
            conn.close()

    def get_last_scrape_time(self, brand_name):
        """
        Get when a brand was last scraped (for logging)

        Returns:
            Datetime string or None
        """
        conn = self.connect()
        if not conn:
            return None

        try:
            cursor = conn.cursor()
            cursor.execute(
                """SELECT MAX(updated_at) FROM products
                   WHERE description LIKE ?""",
                (f"%{brand_name}%",)
            )
            result = cursor.fetchone()
            return result[0] if result[0] else None
        except Exception as e:
            self.logger.error(f"Error getting last scrape time: {e}")
            return None
        finally:
            conn.close()


if __name__ == "__main__":
    # Test database integration
    db = PriceDatabase()

    # Test product update
    success = db.update_product_price(
        "Transparent Labs Whey Isolate - Vanilla",
        59.99,
        49.99,
        "https://via.placeholder.com/400?text=TL"
    )

    if success:
        print("✓ Price update successful")
    else:
        print("✗ Price update failed")
