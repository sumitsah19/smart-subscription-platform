package com.subscription.config;

import com.subscription.model.Category;
import com.subscription.model.Product;
import com.subscription.model.User;
import com.subscription.repository.CategoryRepository;
import com.subscription.repository.ProductRepository;
import com.subscription.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@ConditionalOnProperty(name = "app.seed-data", havingValue = "true", matchIfMissing = true)
@SuppressWarnings("null")
public class DataLoader implements CommandLineRunner {

        @Autowired
        private CategoryRepository categoryRepository;

        @Autowired
        private ProductRepository productRepository;

        @Autowired
        private UserRepository userRepository;

        @Autowired
        private PasswordEncoder passwordEncoder;

        @Value("${admin.email:sumitsah20276@gmail.com}")
        private String adminEmail;

        @Value("${admin.password:admin123}")
        private String adminPassword;

        @Override
        public void run(String... args) throws Exception {
                // Seed default admin user if not exists
                seedAdminUser();

                if (categoryRepository.count() == 0) {
                        loadInitialData();
                } else {
                        // Add beauty products if they don't exist
                        addBeautyProductsIfMissing();
                }
        }

        private void seedAdminUser() {
                if (!userRepository.existsByEmail(adminEmail)) {
                        User admin = User.builder()
                                        .email(adminEmail)
                                        .password(passwordEncoder.encode(adminPassword))
                                        .fullName("Admin")
                                        .role(User.Role.ADMIN)
                                        .active(true)
                                        .build();
                        userRepository.save(admin);
                        System.out.println(">>> Default ADMIN user created: " + adminEmail);
                } else {
                        // If user already exists, promote to ADMIN and reset password
                        userRepository.findByEmail(adminEmail).ifPresent(user -> {
                                user.setRole(User.Role.ADMIN);
                                user.setPassword(passwordEncoder.encode(adminPassword));
                                userRepository.save(user);
                                System.out.println(">>> User promoted to ADMIN and password reset: " + adminEmail);
                        });
                }
        }

        private void loadInitialData() {
                // Create Categories
                Category groceries = Category.builder()
                                .name("Groceries")
                                .description("Daily grocery items")
                                .build();
                categoryRepository.save(groceries);

                Category medicines = Category.builder()
                                .name("Medicines")
                                .description("Healthcare and medical supplies")
                                .build();
                categoryRepository.save(medicines);

                Category supplies = Category.builder()
                                .name("Supplies")
                                .description("General household supplies")
                                .build();
                categoryRepository.save(supplies);

                Category beautyPersonalCare = Category.builder()
                                .name("Beauty Personal Care")
                                .description("Beauty and personal care products")
                                .build();
                categoryRepository.save(beautyPersonalCare);

                Category petCare = Category.builder()
                                .name("Pet Care")
                                .description("Pet food, accessories and health products")
                                .build();
                categoryRepository.save(petCare);

                Category babyCare = Category.builder()
                                .name("Baby Care")
                                .description("Baby essentials, food and care products")
                                .build();
                categoryRepository.save(babyCare);

                Category personalCare = Category.builder()
                                .name("Personal Care")
                                .description("Oral care, skin care and grooming products")
                                .build();
                categoryRepository.save(personalCare);

                Category homeCare = Category.builder()
                                .name("Home Care")
                                .description("Cleaning, laundry and home essentials")
                                .build();
                categoryRepository.save(homeCare);

                Category snacks = Category.builder()
                                .name("Snacks")
                                .description("Chips, nuts, biscuits and chocolates")
                                .build();
                categoryRepository.save(snacks);

                Category beverages = Category.builder()
                                .name("Beverages")
                                .description("Tea, coffee, juices and health drinks")
                                .build();
                categoryRepository.save(beverages);

                // Create Sample Products
                createProduct("Milk - 1 Liter", "Fresh whole milk", new BigDecimal("55.00"), 100, groceries,
                                Product.ProductType.GROCERY);
                createProduct("Bread - Whole Wheat", "Freshly baked bread", new BigDecimal("40.00"), 50, groceries,
                                Product.ProductType.GROCERY);
                createProduct("Rice - Basmati 5kg", "Premium quality rice", new BigDecimal("450.00"), 30, groceries,
                                Product.ProductType.GROCERY);
                createProduct("Eggs - 12 Pack", "Farm fresh eggs", new BigDecimal("72.00"), 80, groceries,
                                Product.ProductType.GROCERY);
                createProduct("Coffee - 200g", "Premium arabica coffee", new BigDecimal("320.00"), 40, groceries,
                                Product.ProductType.GROCERY);

                createProduct("Vitamin C Tablets", "Immunity booster", new BigDecimal("250.00"), 60, medicines,
                                Product.ProductType.MEDICINE);
                createProduct("Pain Relief Gel", "For joint pain", new BigDecimal("180.00"), 45, medicines,
                                Product.ProductType.MEDICINE);
                createProduct("Multivitamin", "Daily health supplement", new BigDecimal("450.00"), 50, medicines,
                                Product.ProductType.MEDICINE);

                createProduct("Toilet Paper - 12 Rolls", "Soft and strong", new BigDecimal("180.00"), 70, supplies,
                                Product.ProductType.SUPPLIES);
                createProduct("Hand Soap - 5 Pack", "Antibacterial soap", new BigDecimal("150.00"), 60, supplies,
                                Product.ProductType.SUPPLIES);
                createProduct("Dish Wash Liquid", "Grease cutting formula", new BigDecimal("120.00"), 55, supplies,
                                Product.ProductType.SUPPLIES);

                // Beauty Products
                createProduct("Lipstick - Red", "Long lasting matte lipstick", new BigDecimal("299.00"), 40,
                                beautyPersonalCare,
                                Product.ProductType.BEAUTY);
                createProduct("Foundation", "Medium coverage foundation", new BigDecimal("599.00"), 35,
                                beautyPersonalCare,
                                Product.ProductType.BEAUTY);
                createProduct("Mascara", "Volumizing mascara", new BigDecimal("399.00"), 45, beautyPersonalCare,
                                Product.ProductType.BEAUTY);
                createProduct("Nail Polish Set", "5 color nail polish set", new BigDecimal("450.00"), 30,
                                beautyPersonalCare,
                                Product.ProductType.BEAUTY);

                // Bath & Body Products
                createProduct("Body Wash", "Moisturizing body wash", new BigDecimal("250.00"), 60, beautyPersonalCare,
                                Product.ProductType.BATH_BODY);
                createProduct("Body Lotion", "Hydrating body lotion", new BigDecimal("320.00"), 50, beautyPersonalCare,
                                Product.ProductType.BATH_BODY);
                createProduct("Bath Bombs Set", "Relaxing bath bombs", new BigDecimal("499.00"), 25, beautyPersonalCare,
                                Product.ProductType.BATH_BODY);
                createProduct("Exfoliating Scrub", "Natural body scrub", new BigDecimal("280.00"), 40,
                                beautyPersonalCare,
                                Product.ProductType.BATH_BODY);

                // Hair Care Products
                createProduct("Shampoo - Anti-Dandruff", "Deep cleansing shampoo", new BigDecimal("350.00"), 55,
                                beautyPersonalCare,
                                Product.ProductType.HAIR_CARE);
                createProduct("Conditioner", "Smoothing conditioner", new BigDecimal("380.00"), 50, beautyPersonalCare,
                                Product.ProductType.HAIR_CARE);
                createProduct("Hair Oil", "Nourishing hair oil", new BigDecimal("299.00"), 45, beautyPersonalCare,
                                Product.ProductType.HAIR_CARE);
                createProduct("Hair Mask", "Deep conditioning mask", new BigDecimal("499.00"), 30, beautyPersonalCare,
                                Product.ProductType.HAIR_CARE);

                // Fragrances
                createProduct("Perfume - Floral", "Long lasting fragrance", new BigDecimal("899.00"), 20,
                                beautyPersonalCare,
                                Product.ProductType.FRAGRANCE);
                createProduct("Body Spray", "Fresh body spray", new BigDecimal("299.00"), 40, beautyPersonalCare,
                                Product.ProductType.FRAGRANCE);
                createProduct("Cologne", "Men's cologne", new BigDecimal("799.00"), 25, beautyPersonalCare,
                                Product.ProductType.FRAGRANCE);
                createProduct("Essential Oils Set", "Aromatherapy oils", new BigDecimal("599.00"), 30,
                                beautyPersonalCare,
                                Product.ProductType.FRAGRANCE);

                // Pet Care Products
                createProduct("Dog Food - Chicken 5kg", "Premium dry dog food", new BigDecimal("850.00"), 40, petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Puppy Treats", "Training treats for puppies", new BigDecimal("250.00"), 60, petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Cat Food - Tuna 3kg", "Nutritious cat food", new BigDecimal("650.00"), 35, petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Kitten Milk Replacer", "Milk formula for kittens", new BigDecimal("450.00"), 25, petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Pet Toy - Chew Bone", "Durable chew toy for dogs", new BigDecimal("180.00"), 50, petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Pet Collar - Adjustable", "Comfortable collar for dogs", new BigDecimal("299.00"), 45,
                                petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Pet Shampoo", "Gentle grooming shampoo for pets", new BigDecimal("320.00"), 40, petCare,
                                Product.ProductType.PET_CARE);
                createProduct("Pet Vitamin Supplement", "Daily health supplement for pets", new BigDecimal("399.00"),
                                30, petCare,
                                Product.ProductType.PET_CARE);

                // Baby Care Products
                createProduct("Baby Diapers - Pack of 40", "Ultra-soft diapers for newborns", new BigDecimal("599.00"),
                                80, babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Wipes - 80 Pack", "Gentle cleansing wipes", new BigDecimal("150.00"), 100, babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Formula Milk 400g", "Stage 1 infant formula", new BigDecimal("750.00"), 45,
                                babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Cereal - Rice", "First food cereal for babies", new BigDecimal("220.00"), 55,
                                babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Lotion", "Gentle moisturizing lotion", new BigDecimal("280.00"), 60, babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Oil - 200ml", "Nourishing baby massage oil", new BigDecimal("199.00"), 70, babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Bottle Set", "BPA-free feeding bottle set", new BigDecimal("450.00"), 40, babyCare,
                                Product.ProductType.BABY_CARE);
                createProduct("Baby Teether - Silicone", "Safe teething toy for babies", new BigDecimal("180.00"), 50,
                                babyCare,
                                Product.ProductType.BABY_CARE);

                // Personal Care Products
                createProduct("Toothpaste - Whitening", "Advanced whitening toothpaste", new BigDecimal("120.00"), 90,
                                personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Toothbrush - Soft Bristle", "Gentle cleaning toothbrush", new BigDecimal("80.00"), 100,
                                personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Mouthwash - Mint", "Fresh breath oral rinse", new BigDecimal("180.00"), 60, personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Face Cream - SPF 30", "Daily moisturizer with sunscreen", new BigDecimal("350.00"), 45,
                                personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Sunscreen Lotion SPF 50", "UV protection moisturizer", new BigDecimal("420.00"), 40,
                                personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Razor - 5 Blade", "Premium shaving razor", new BigDecimal("250.00"), 50, personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Shaving Cream", "Smooth shaving cream for men", new BigDecimal("180.00"), 55,
                                personalCare,
                                Product.ProductType.PERSONAL_CARE);
                createProduct("Deodorant Roll-On", "48-hour antiperspirant protection", new BigDecimal("199.00"), 70,
                                personalCare,
                                Product.ProductType.PERSONAL_CARE);

                // Home Care Products
                createProduct("Floor Cleaner - Lemon", "Disinfecting floor cleaner", new BigDecimal("180.00"), 60,
                                homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Mop Refill Pads", "Microfiber mop refills", new BigDecimal("250.00"), 40, homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Laundry Detergent - 2kg", "Tough stain remover detergent", new BigDecimal("350.00"), 50,
                                homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Fabric Softener", "Fresh scent fabric softener", new BigDecimal("220.00"), 45, homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Dish Sponge - 6 Pack", "Heavy-duty kitchen sponges", new BigDecimal("99.00"), 80,
                                homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Kitchen Foil Roll", "Aluminum foil for kitchen use", new BigDecimal("130.00"), 55,
                                homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Air Freshener Spray", "Long-lasting room freshener", new BigDecimal("199.00"), 65,
                                homeCare,
                                Product.ProductType.HOME_CARE);
                createProduct("Scented Candle - Lavender", "Relaxing aromatic candle", new BigDecimal("350.00"), 30,
                                homeCare,
                                Product.ProductType.HOME_CARE);

                // Snacks
                createProduct("Potato Chips - Classic", "Crunchy salted potato chips", new BigDecimal("50.00"), 100,
                                snacks,
                                Product.ProductType.SNACK);
                createProduct("Popcorn - Butter", "Microwave butter popcorn", new BigDecimal("80.00"), 80, snacks,
                                Product.ProductType.SNACK);
                createProduct("Mixed Nuts - 500g", "Premium roasted mixed nuts", new BigDecimal("450.00"), 40, snacks,
                                Product.ProductType.SNACK);
                createProduct("Almonds - 250g", "California almonds", new BigDecimal("320.00"), 50, snacks,
                                Product.ProductType.SNACK);
                createProduct("Digestive Biscuits", "Whole wheat biscuits", new BigDecimal("60.00"), 90, snacks,
                                Product.ProductType.SNACK);
                createProduct("Chocolate Chip Cookies", "Freshly baked cookies", new BigDecimal("120.00"), 70, snacks,
                                Product.ProductType.SNACK);
                createProduct("Dark Chocolate Bar", "70% cocoa dark chocolate", new BigDecimal("180.00"), 55, snacks,
                                Product.ProductType.SNACK);
                createProduct("Toffee Assortment", "Mixed sweet toffees", new BigDecimal("99.00"), 60, snacks,
                                Product.ProductType.SNACK);

                // Beverages
                createProduct("Green Tea - 25 Bags", "Organic green tea bags", new BigDecimal("220.00"), 60, beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Instant Coffee - 200g", "Premium instant coffee", new BigDecimal("350.00"), 50,
                                beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Orange Juice - 1L", "100% pure orange juice", new BigDecimal("150.00"), 70, beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Mango Smoothie Mix", "Tropical fruit smoothie mix", new BigDecimal("280.00"), 40,
                                beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Cola - 2L Bottle", "Refreshing carbonated cola", new BigDecimal("80.00"), 90, beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Sparkling Water - 1L", "Natural sparkling mineral water", new BigDecimal("60.00"), 80,
                                beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Protein Shake - Chocolate", "High protein health drink", new BigDecimal("499.00"), 35,
                                beverages,
                                Product.ProductType.BEVERAGE);
                createProduct("Energy Drink - 500ml", "Instant energy boost drink", new BigDecimal("120.00"), 65,
                                beverages,
                                Product.ProductType.BEVERAGE);

                System.out.println("✅ Initial data loaded successfully!");
        }

        private void createProduct(String name, String description, BigDecimal price, int stock,
                        Category category, Product.ProductType type) {
                Product product = Product.builder()
                                .name(name)
                                .description(description)
                                .price(price)
                                .stockQuantity(stock)
                                .category(category)
                                .active(true)
                                .type(type)
                                .build();
                productRepository.save(product);
        }

        private void addBeautyProductsIfMissing() {
                // Check if beauty category exists
                Category beautyPersonalCare = categoryRepository.findByName("Beauty Personal Care")
                                .orElse(null);
                if (beautyPersonalCare == null) {
                        beautyPersonalCare = Category.builder()
                                        .name("Beauty Personal Care")
                                        .description("Beauty and personal care products")
                                        .build();
                        categoryRepository.save(beautyPersonalCare);
                }

                // Check if beauty products exist
                boolean hasBeautyProducts = productRepository.findAll().stream()
                                .anyMatch(p -> p.getType() == Product.ProductType.BEAUTY
                                                || p.getType() == Product.ProductType.BATH_BODY
                                                || p.getType() == Product.ProductType.HAIR_CARE
                                                || p.getType() == Product.ProductType.FRAGRANCE);

                if (!hasBeautyProducts) {
                        // Beauty Products
                        createProduct("Lipstick - Red", "Long lasting matte lipstick", new BigDecimal("299.00"), 40,
                                        beautyPersonalCare, Product.ProductType.BEAUTY);
                        createProduct("Foundation", "Medium coverage foundation", new BigDecimal("599.00"), 35,
                                        beautyPersonalCare, Product.ProductType.BEAUTY);
                        createProduct("Mascara", "Volumizing mascara", new BigDecimal("399.00"), 45,
                                        beautyPersonalCare, Product.ProductType.BEAUTY);
                        createProduct("Nail Polish Set", "5 color nail polish set", new BigDecimal("450.00"), 30,
                                        beautyPersonalCare, Product.ProductType.BEAUTY);

                        // Bath & Body Products
                        createProduct("Body Wash", "Moisturizing body wash", new BigDecimal("250.00"), 60,
                                        beautyPersonalCare, Product.ProductType.BATH_BODY);
                        createProduct("Body Lotion", "Hydrating body lotion", new BigDecimal("320.00"), 50,
                                        beautyPersonalCare, Product.ProductType.BATH_BODY);
                        createProduct("Bath Bombs Set", "Relaxing bath bombs", new BigDecimal("499.00"), 25,
                                        beautyPersonalCare, Product.ProductType.BATH_BODY);
                        createProduct("Exfoliating Scrub", "Natural body scrub", new BigDecimal("280.00"), 40,
                                        beautyPersonalCare, Product.ProductType.BATH_BODY);

                        // Hair Care Products
                        createProduct("Shampoo - Anti-Dandruff", "Deep cleansing shampoo", new BigDecimal("350.00"),
                                        55, beautyPersonalCare, Product.ProductType.HAIR_CARE);
                        createProduct("Conditioner", "Smoothing conditioner", new BigDecimal("380.00"), 50,
                                        beautyPersonalCare, Product.ProductType.HAIR_CARE);
                        createProduct("Hair Oil", "Nourishing hair oil", new BigDecimal("299.00"), 45,
                                        beautyPersonalCare, Product.ProductType.HAIR_CARE);
                        createProduct("Hair Mask", "Deep conditioning mask", new BigDecimal("499.00"), 30,
                                        beautyPersonalCare, Product.ProductType.HAIR_CARE);

                        // Fragrances
                        createProduct("Perfume - Floral", "Long lasting fragrance", new BigDecimal("899.00"), 20,
                                        beautyPersonalCare, Product.ProductType.FRAGRANCE);
                        createProduct("Body Spray", "Fresh body spray", new BigDecimal("299.00"), 40,
                                        beautyPersonalCare, Product.ProductType.FRAGRANCE);
                        createProduct("Cologne", "Men's cologne", new BigDecimal("799.00"), 25, beautyPersonalCare,
                                        Product.ProductType.FRAGRANCE);
                        createProduct("Essential Oils Set", "Aromatherapy oils", new BigDecimal("599.00"), 30,
                                        beautyPersonalCare, Product.ProductType.FRAGRANCE);

                        System.out.println("✅ Beauty products added successfully!");
                }

                // Add Pet Care products if missing
                addCategoryProductsIfMissing("Pet Care", "Pet food, accessories and health products",
                                Product.ProductType.PET_CARE, new String[][] {
                                                { "Dog Food - Chicken 5kg", "Premium dry dog food", "850.00", "40" },
                                                { "Puppy Treats", "Training treats for puppies", "250.00", "60" },
                                                { "Cat Food - Tuna 3kg", "Nutritious cat food", "650.00", "35" },
                                                { "Kitten Milk Replacer", "Milk formula for kittens", "450.00", "25" },
                                                { "Pet Toy - Chew Bone", "Durable chew toy for dogs", "180.00", "50" },
                                                { "Pet Collar - Adjustable", "Comfortable collar for dogs", "299.00",
                                                                "45" },
                                                { "Pet Shampoo", "Gentle grooming shampoo for pets", "320.00", "40" },
                                                { "Pet Vitamin Supplement", "Daily health supplement for pets",
                                                                "399.00", "30" },
                                });

                // Add Baby Care products if missing
                addCategoryProductsIfMissing("Baby Care", "Baby essentials, food and care products",
                                Product.ProductType.BABY_CARE, new String[][] {
                                                { "Baby Diapers - Pack of 40", "Ultra-soft diapers for newborns",
                                                                "599.00", "80" },
                                                { "Baby Wipes - 80 Pack", "Gentle cleansing wipes", "150.00", "100" },
                                                { "Baby Formula Milk 400g", "Stage 1 infant formula", "750.00", "45" },
                                                { "Baby Cereal - Rice", "First food cereal for babies", "220.00",
                                                                "55" },
                                                { "Baby Lotion", "Gentle moisturizing lotion", "280.00", "60" },
                                                { "Baby Oil", "Nourishing baby oil", "199.00", "70" },
                                                { "Baby Soap - Gentle", "Mild cleansing baby soap", "120.00", "80" },
                                                { "Baby Bottle - 250ml", "BPA-free feeding bottle", "350.00", "50" },
                                });

                // Add Personal Care products if missing
                addCategoryProductsIfMissing("Personal Care", "Oral care, skin care and grooming products",
                                Product.ProductType.PERSONAL_CARE, new String[][] {
                                                { "Toothpaste - Whitening", "Advanced whitening toothpaste", "150.00",
                                                                "80" },
                                                { "Toothbrush - Soft", "Ergonomic soft bristle toothbrush", "80.00",
                                                                "100" },
                                                { "Mouthwash - Mint", "Antibacterial mouthwash", "220.00", "60" },
                                                { "Face Cream - SPF30", "Moisturizing sunscreen face cream", "350.00",
                                                                "50" },
                                                { "Razor - 5 Blade", "Precision shaving razor", "299.00", "45" },
                                                { "Shaving Cream", "Smooth shaving cream for men", "180.00", "55" },
                                                { "Deodorant Roll-On", "48-hour antiperspirant protection", "199.00",
                                                                "70" },
                                });

                // Add Home Care products if missing
                addCategoryProductsIfMissing("Home Care", "Cleaning, laundry and home essentials",
                                Product.ProductType.HOME_CARE, new String[][] {
                                                { "Floor Cleaner - Lemon", "Disinfecting floor cleaner", "180.00",
                                                                "60" },
                                                { "Mop Refill Pads", "Microfiber mop refills", "250.00", "40" },
                                                { "Laundry Detergent - 2kg", "Tough stain remover detergent", "350.00",
                                                                "50" },
                                                { "Fabric Softener", "Fresh scent fabric softener", "220.00", "45" },
                                                { "Dish Sponge - 6 Pack", "Heavy-duty kitchen sponges", "99.00", "80" },
                                                { "Kitchen Foil Roll", "Aluminum foil for kitchen use", "130.00",
                                                                "55" },
                                                { "Air Freshener Spray", "Long-lasting room freshener", "199.00",
                                                                "65" },
                                                { "Scented Candle - Lavender", "Relaxing aromatic candle", "350.00",
                                                                "30" },
                                });

                // Add Snack products if missing
                addCategoryProductsIfMissing("Snacks", "Chips, nuts, biscuits and chocolates",
                                Product.ProductType.SNACK, new String[][] {
                                                { "Potato Chips - Classic", "Crunchy salted potato chips", "50.00",
                                                                "100" },
                                                { "Almonds - 250g", "Premium California almonds", "350.00", "50" },
                                                { "Cashew Nuts - 200g", "Roasted and salted cashews", "320.00", "45" },
                                                { "Peanut Butter - 500g", "Creamy peanut butter", "280.00", "55" },
                                                { "Digestive Biscuits", "Whole wheat digestive biscuits", "60.00",
                                                                "90" },
                                                { "Chocolate Cookies", "Double chocolate chip cookies", "120.00",
                                                                "70" },
                                                { "Dark Chocolate Bar", "70% cocoa dark chocolate", "150.00", "60" },
                                                { "Toffee Pack", "Assorted toffee candies", "80.00", "80" },
                                });

                // Add Beverage products if missing
                addCategoryProductsIfMissing("Beverages", "Tea, coffee, juices and health drinks",
                                Product.ProductType.BEVERAGE, new String[][] {
                                                { "Green Tea - 25 Bags", "Organic green tea bags", "220.00", "60" },
                                                { "Instant Coffee - 200g", "Premium instant coffee", "350.00", "50" },
                                                { "Herbal Tea - Chamomile", "Relaxing herbal tea", "280.00", "40" },
                                                { "Orange Juice - 1L", "100% pure orange juice", "150.00", "70" },
                                                { "Mango Smoothie Mix", "Tropical fruit smoothie mix", "280.00", "40" },
                                                { "Cola - 2L Bottle", "Refreshing carbonated cola", "80.00", "90" },
                                                { "Protein Shake - Chocolate", "High protein health drink", "499.00",
                                                                "35" },
                                                { "Energy Drink - 500ml", "Instant energy boost drink", "120.00",
                                                                "65" },
                                });
        }

        private void addCategoryProductsIfMissing(String categoryName, String categoryDesc,
                        Product.ProductType type, String[][] products) {
                boolean hasProducts = productRepository.findAll().stream()
                                .anyMatch(p -> p.getType() == type);
                if (!hasProducts) {
                        Category category = categoryRepository.findByName(categoryName).orElse(null);
                        if (category == null) {
                                category = Category.builder()
                                                .name(categoryName)
                                                .description(categoryDesc)
                                                .build();
                                categoryRepository.save(category);
                        }
                        for (String[] prod : products) {
                                createProduct(prod[0], prod[1], new BigDecimal(prod[2]),
                                                Integer.parseInt(prod[3]), category, type);
                        }
                        System.out.println("✅ " + categoryName + " products added successfully!");
                }
        }
}
