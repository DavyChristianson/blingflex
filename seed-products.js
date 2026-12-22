const { getDb, initializeDatabase } = require('./db-schema');
const { v4: uuidv4 } = require('uuid');

async function seedProducts() {
  await initializeDatabase();
  const db = getDb();

  const products = [
    // ============ BLINGFLEX - REAL PRODUCTS ============
    { id: uuidv4(), name: 'BLINGFLEX Slim Body Edition', description: '5 Seeds. 8g Protein. Zero Grit. Zero Excuses. The only cold-milled seed meal that doesn\'t taste like cardboard. Smooth, not gritty texture. 100% Organic. Cold-Milled. Non-GMO. Perfect for weight loss and clean nutrition.', category_id: 'lose-weight-fast', price_regular: 29.99, price_subscription: 23.99, inventory_count: 100, rating_avg: 4.8, rating_count: 2500, image_url: '/public/images/products/blingflex-slim.webp' },
    { id: uuidv4(), name: 'BLINGFLEX Bodybuilder Edition', description: '5 Seeds. 8g Protein. Enhanced with Zinc & Magnesium for muscle recovery and performance. Cold-milled premium texture. 100% Organic. Non-GMO. Specifically designed for muscle building and strength athletes.', category_id: 'gain-muscles', price_regular: 45.99, price_subscription: 34.49, inventory_count: 100, rating_avg: 4.9, rating_count: 2500, image_url: '/public/images/products/blingflex-bodybuilder.webp' },

    // ============ 1. TRANSPARENT LABS - GRASS-FED, CLEAN LABEL ============
    { id: uuidv4(), name: 'Transparent Labs Whey Isolate - Vanilla', description: '100% grass-fed whey isolate. 25g protein, zero artificial sweeteners. Third-party lab tested for purity and accuracy. Clean label, transparent ingredients. NSF Certified. Perfect for serious lifters who care about quality.', category_id: 'gain-muscles', price_regular: 59.99, price_subscription: 49.99, inventory_count: 45, rating_avg: 4.9, rating_count: 287, image_url: '/public/images/products/powder-generic.jpg' },
    { id: uuidv4(), name: 'Transparent Labs Whey Isolate - Chocolate', description: '100% grass-fed whey isolate. 25g protein per scoop. Naturally sweetened with stevia and monk fruit. Third-party tested. Zero dyes, zero fillers. Best for muscle recovery and strength.', category_id: 'gain-muscles', price_regular: 59.99, price_subscription: 49.99, inventory_count: 42, rating_avg: 4.9, rating_count: 265, image_url: '/public/images/products/powder-generic.jpg' },

    // ============ 2. MOMENTOUS - NSF CERTIFIED FOR SPORT ============
    { id: uuidv4(), name: 'Momentous Whey Protein - Vanilla', description: 'NSF Certified for Sport. Used by pro & collegiate athletes. Every batch screened for banned substances and contaminants. 24g protein, fast absorbing. Perfect for competitive athletes and serious training.', category_id: 'gain-muscles', price_regular: 69.99, price_subscription: 59.99, inventory_count: 50, rating_avg: 4.8, rating_count: 234 },
    { id: uuidv4(), name: 'Momentous Whey Protein - Chocolate', description: 'NSF Certified for Sport, trusted by elite athletes. 24g protein per serving. Zero artificial sweeteners. Contaminant-free guarantee. Fast recovery protein for muscle building.', category_id: 'gain-muscles', price_regular: 69.99, price_subscription: 59.99, inventory_count: 48, rating_avg: 4.8, rating_count: 218 },

    // ============ 3. LEGION ATHLETICS - GRASS-FED IRISH DAIRY ============
    { id: uuidv4(), name: 'Legion Whey+ - Vanilla', description: 'Certified grass-fed Irish dairy whey. 25g protein, natural sweeteners (stevia/monk fruit). Third-party tested for purity. No sucralose. Perfect for clean muscle gains and sensitive stomachs.', category_id: 'gain-muscles', price_regular: 59.99, price_subscription: 49.99, inventory_count: 44, rating_avg: 4.9, rating_count: 276 },
    { id: uuidv4(), name: 'Legion Whey+ - Chocolate Mint', description: 'Premium grass-fed Irish whey. 25g protein, naturally sweetened. Informed Choice certified. Best for muscle recovery without artificial additives. Clean ingredient sourcing.', category_id: 'gain-muscles', price_regular: 59.99, price_subscription: 49.99, inventory_count: 40, rating_avg: 4.9, rating_count: 243 },

    // ============ 4. NAKED NUTRITION - SINGLE INGREDIENT, SENSITIVE STOMACHS ============
    { id: uuidv4(), name: 'Naked Nutrition Grass-Fed Whey - Unflavored', description: 'Single-ingredient unflavored whey isolate. 25g protein, zero gums, zero additives. Perfect for sensitive stomachs and mixing into smoothies. No artificial sweeteners. Clean, pure protein.', category_id: 'be-healthy', price_regular: 67.49, price_subscription: 56.99, inventory_count: 35, rating_avg: 4.8, rating_count: 189 },
    { id: uuidv4(), name: 'Naked Nutrition Organic Pea Protein - Vanilla', description: 'USDA Organic plant-based protein. 20g protein per serving, no gums or additives. Great for vegan athletes and those avoiding dairy. Single-source ingredient focus.', category_id: 'be-healthy', price_regular: 46.39, price_subscription: 38.99, inventory_count: 42, rating_avg: 4.7, rating_count: 156 },

    // ============ 5. ASCENT - NATIVE WHEY, ZERO SUGAR ============
    { id: uuidv4(), name: 'Ascent Native Whey - Vanilla', description: 'Native whey filtered directly from milk. 25g protein, zero added sugars, zero artificial ingredients. Third-party banned-substance tested. Fast recovery protein for serious athletes.', category_id: 'gain-muscles', price_regular: 49.99, price_subscription: 42.99, inventory_count: 48, rating_avg: 4.8, rating_count: 212 },
    { id: uuidv4(), name: 'Ascent Native Whey - Chocolate', description: 'Native whey isolate from fresh milk. 25g protein, clean label, NSF tested. Zero artificial sweeteners. Perfect for post-workout muscle recovery and lean gains.', category_id: 'gain-muscles', price_regular: 49.99, price_subscription: 42.99, inventory_count: 45, rating_avg: 4.8, rating_count: 198 },

    // ============ 6. ORGAIN - USDA ORGANIC, PLANT-BASED ============
    { id: uuidv4(), name: 'Orgain Organic Protein - Vanilla', description: 'USDA Organic plant-based protein. 20g protein from pea, brown rice, chia blend. Non-GMO, dairy-free, soy-free. Great for health-conscious athletes and vegans. Affordable organic option.', category_id: 'be-healthy', price_regular: 39.99, price_subscription: 32.99, inventory_count: 60, rating_avg: 4.6, rating_count: 234, image_url: '/public/images/products/powder-generic.jpg' },
    { id: uuidv4(), name: 'Orgain Organic Protein - Chocolate', description: 'USDA Organic plant-based blend. 20g protein, completely organic ingredients. No artificial flavors. Perfect for clean eating and sustainable nutrition. Best budget-friendly organic option.', category_id: 'be-healthy', price_regular: 39.99, price_subscription: 32.99, inventory_count: 58, rating_avg: 4.6, rating_count: 219, image_url: '/public/images/products/powder-generic.jpg' },

    // ============ 7. RITUAL - TRACEABLE, ORGANIC PEA PROTEIN ============
    { id: uuidv4(), name: 'Ritual Clean Protein - Vanilla', description: 'Organic US-grown pea protein. 23g protein, Clean Label Project certified. Informed Sport certified. Short ingredient list (5-6 whole foods). Perfect for transparent, clean nutrition.', category_id: 'be-healthy', price_regular: 40.00, price_subscription: 34.00, inventory_count: 38, rating_avg: 4.7, rating_count: 167 },
    { id: uuidv4(), name: 'Ritual Clean Protein - Chocolate', description: 'Traceable organic pea protein. 23g protein, Clean Label & Informed Sport certified. Zero artificial ingredients. Great for athletes seeking transparency and clean nutrition.', category_id: 'be-healthy', price_regular: 40.00, price_subscription: 34.00, inventory_count: 36, rating_avg: 4.7, rating_count: 154 },

    // ============ 8. TRUVANI - SHORT INGREDIENT LIST, ORGANIC ============
    { id: uuidv4(), name: 'Truvani Organic Protein - Vanilla', description: 'USDA Organic with 5-6 whole-food ingredients only. 20g protein, zero gums or fillers. No stevia aftertaste. Perfect for minimalist athletes seeking pure, organic nutrition.', category_id: 'be-healthy', price_regular: 59.99, price_subscription: 44.99, inventory_count: 40, rating_avg: 4.8, rating_count: 178 },
    { id: uuidv4(), name: 'Truvani Organic Protein - Chocolate', description: 'Minimal organic formula with just 5-6 ingredients. 20g protein, completely natural, no additives. Great for sensitive stomachs and clean eating philosophy.', category_id: 'be-healthy', price_regular: 59.99, price_subscription: 44.99, inventory_count: 38, rating_avg: 4.8, rating_count: 165 },

    // ============ 9. GARDEN OF LIFE - SPROUTED GRAINS, ORGANIC ============
    { id: uuidv4(), name: 'Garden of Life Raw Organic Protein - Vanilla', description: 'USDA Organic, sprouted grains & seeds. 20g protein, NSF Certified for Sport. Non-GMO Project Verified. Great for plant-based athletes seeking organic sprouted nutrition.', category_id: 'be-healthy', price_regular: 54.99, price_subscription: 46.99, inventory_count: 42, rating_avg: 4.7, rating_count: 189 },
    { id: uuidv4(), name: 'Garden of Life Raw Organic Protein - Chocolate', description: 'Sprouted, organic plant-based protein. 20g protein from sprouted legumes & seeds. NSF certified. Perfect for digestive health and organic nutrition philosophy.', category_id: 'be-healthy', price_regular: 54.99, price_subscription: 46.99, inventory_count: 40, rating_avg: 4.7, rating_count: 172 },

    // ============ 10. OPTIMUM NUTRITION - WORLD'S #1 SELLING WHEY ============
    { id: uuidv4(), name: 'Optimum Nutrition Gold Standard Whey - Vanilla', description: 'World\'s best-selling whey protein. 24g protein, 4g carbs, Informed Choice certified (banned substance tested). Fast absorbing, mixes easily. Perfect for muscle building and recovery.', category_id: 'gain-muscles', price_regular: 44.99, price_subscription: 37.99, inventory_count: 70, rating_avg: 4.9, rating_count: 456 },
    { id: uuidv4(), name: 'Optimum Nutrition Gold Standard Whey - Double Chocolate', description: 'Informed Choice certified whey. 24g protein, proven muscle-building formula. Trusted by millions worldwide. Fast digestion, great taste. Best-selling muscle protein.', category_id: 'gain-muscles', price_regular: 44.99, price_subscription: 37.99, inventory_count: 68, rating_avg: 4.9, rating_count: 423 },
    { id: uuidv4(), name: 'Optimum Nutrition Gold Standard Whey - Strawberry Banana', description: 'Iconic whey protein powder. 24g protein per scoop, Informed Choice certified. Great for post-workout recovery and lean muscle gains. #1 trusted brand globally.', category_id: 'gain-muscles', price_regular: 44.99, price_subscription: 37.99, inventory_count: 65, rating_avg: 4.9, rating_count: 398 },

    // ============ BONUS: CERTIFIED BUNDLES & STACKS ============
    { id: uuidv4(), name: 'Transparent Labs Complete Bundle', description: 'Bundle: Whey Isolate + Fat Burner + BCAA. 100% grass-fed whey, thermogenic fat loss, muscle preservation. Third-party tested. Complete clean label stack. Save 20% with bundle.', category_id: 'lose-weight-fast', price_regular: 129.99, price_subscription: 99.99, inventory_count: 25, rating_avg: 4.9, rating_count: 145 },
    { id: uuidv4(), name: 'Legion Muscle Gains Stack', description: 'Bundle: Whey+ Protein + Creatine Monohydrate + Pre-Workout. Grass-fed whey, strength builder, energy & performance. Clean label stack for serious muscle building.', category_id: 'gain-muscles', price_regular: 134.99, price_subscription: 109.99, inventory_count: 28, rating_avg: 4.8, rating_count: 167 },
    { id: uuidv4(), name: 'Orgain Healthy Living Bundle', description: 'Bundle: Organic Protein (2lb) + Plant-Based Energy. 100% organic, non-GMO, sustainable. Perfect for health-conscious athletes seeking clean nutrition. Great value bundle.', category_id: 'be-healthy', price_regular: 69.99, price_subscription: 54.99, inventory_count: 40, rating_avg: 4.7, rating_count: 123 },
  ];

  let insertedCount = 0;
  const totalProducts = products.length;

  products.forEach((product, index) => {
    db.run(
      `INSERT INTO products
        (id, name, description, category_id, price_regular, price_subscription,
         image_url, inventory_count, rating_avg, rating_count, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [
        product.id,
        product.name,
        product.description,
        product.category_id,
        product.price_regular,
        product.price_subscription,
        product.image_url,
        product.inventory_count,
        product.rating_avg,
        product.rating_count
      ],
      function(err) {
        insertedCount++;
        if (err) {
          if (!err.message.includes('UNIQUE constraint failed')) {
            console.error('Error inserting product:', err);
          }
        } else {
          console.log(`✓ Added: ${product.name}`);
        }

        // Exit when all inserts are complete
        if (insertedCount === totalProducts) {
          console.log('\n✅ Product seeding complete!');
          console.log(`${totalProducts} premium brands added to database`);
          setTimeout(() => process.exit(0), 500);
        }
      }
    );
  });
}

seedProducts().catch(err => {
  console.error('Seeding failed:', err);
  process.exit(1);
});
