package com.xo.supplychain.service;

import com.xo.supplychain.model.Order;
import com.xo.supplychain.model.OrderStatus;
import com.xo.supplychain.model.Product;
import com.xo.supplychain.model.Role;
import com.xo.supplychain.model.User;
import com.xo.supplychain.repository.OrderRepository;
import com.xo.supplychain.repository.ProductRepository;
import com.xo.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import net.datafaker.Faker;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.TimeUnit;

@Service
@RequiredArgsConstructor
@Slf4j
public class DatabaseSeederService {

    private static final int TARGET_BUYERS = 250;
    private static final int TARGET_SUPPLIERS = 325;
    private static final int TARGET_PRODUCTS = 700;
    private static final int TARGET_ORDERS = 420;

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    private final Faker faker = new Faker(new Locale("en-IN"));
    private final Random random = new Random(42L);

    @Transactional
    public void seedIfDatabaseIsEmpty() {
        if (shouldSkipSeeding()) {
            log.info("Skipping database seed because marketplace data already exists.");
            return;
        }

        log.info("Starting marketplace database seed for users, products, and orders.");

        List<User> buyers = persistInBatches(generateBuyers(TARGET_BUYERS), userRepository, "buyers");
        List<User> suppliers = persistInBatches(generateSuppliers(TARGET_SUPPLIERS), userRepository, "suppliers");
        List<Product> products = persistInBatches(generateProducts(suppliers, TARGET_PRODUCTS), productRepository, "products");
        List<Order> orders = persistInBatches(generateOrders(buyers, suppliers, products, TARGET_ORDERS), orderRepository, "orders");

        log.info(
                "Marketplace seed completed. buyers={}, suppliers={}, products={}, orders={}",
                buyers.size(),
                suppliers.size(),
                products.size(),
                orders.size()
        );
    }

    public Map<String, Object> getSeedSummary() {
        return Map.of(
                "buyers", userRepository.countByRole(Role.BUYER),
                "suppliers", userRepository.countByRole(Role.SUPPLIER),
                "products", productRepository.count(),
                "orders", orderRepository.count()
        );
    }

    private boolean shouldSkipSeeding() {
        return userRepository.count() > 0
                || productRepository.count() > 0
                || orderRepository.count() > 0;
    }

    private List<User> generateBuyers(int count) {
        List<User> buyers = new ArrayList<>(count);
        buyers.add(buildBuyer(
                "Demo Buyer",
                "buyer@xo-marketplace.com",
                "+91-9000000001",
                "Procurement Tower, Bengaluru, Karnataka",
                "XO Retail Procurement"
        ));

        for (int index = 1; index < count; index++) {
            String fullName = faker.name().fullName();
            buyers.add(buildBuyer(
                    fullName,
                    uniqueEmail("buyer", index),
                    uniquePhone("+91-98", index),
                    faker.address().streetAddress() + ", " + faker.address().cityName() + ", India",
                    random.nextBoolean() ? faker.company().name() : null
            ));
        }
        return buyers;
    }

    private List<User> generateSuppliers(int count) {
        List<User> suppliers = new ArrayList<>(count);
        suppliers.add(buildSupplier(
                "Demo Supplier",
                "supplier@xo-marketplace.com",
                "+91-9000000002",
                "Industrial Estate, Pune, Maharashtra",
                "XO Industrial Supply Co.",
                "SUP-DEMO-001"
        ));

        for (int index = 1; index < count; index++) {
            String companyName = faker.company().name() + " " + supplierSuffix(index);
            suppliers.add(buildSupplier(
                    faker.name().fullName(),
                    uniqueEmail("supplier", index),
                    uniquePhone("+91-97", index),
                    faker.address().streetAddress() + ", " + faker.address().cityName() + ", India",
                    companyName,
                    "GSTIN-" + String.format(Locale.ROOT, "%05d", index)
            ));
        }

        return suppliers;
    }

    private List<Product> generateProducts(List<User> suppliers, int count) {
        List<String> productTypes = buildProductTypes();
        Map<Long, Integer> supplierProductCounts = new HashMap<>();
        List<Product> products = new ArrayList<>(count);

        for (int index = 0; index < count; index++) {
            User supplier = selectSupplierForNextProduct(suppliers, supplierProductCounts);
            String category = productTypes.get(index % productTypes.size());
            String productName = buildProductName(category, index);

            Product product = new Product();
            product.setName(productName);
            product.setCategory(category);
            product.setDescription(buildProductDescription(category));
            product.setPrice(randomPrice(index));
            product.setQuantity(40 + random.nextInt(460));
            product.setSupplier(supplier);
            product.setSupplierName(displaySupplierName(supplier));
            product.setSku("XO-SKU-" + String.format(Locale.ROOT, "%05d", index + 1));
            product.setImageUrl(buildImageUrl(productName));
            product.setMinOrderQuantity(1 + random.nextInt(5));
            product.setCreatedAt(randomPastDate(90));

            products.add(product);
            supplierProductCounts.merge(supplier.getId(), 1, Integer::sum);
        }

        return products;
    }

    private List<Order> generateOrders(
            List<User> buyers,
            List<User> suppliers,
            List<Product> products,
            int count
    ) {
        List<Order> orders = new ArrayList<>(count);
        List<Product> productPool = new ArrayList<>(products);
        productPool.sort(Comparator.comparing(Product::getId));
        OrderStatus[] statuses = OrderStatus.values();

        for (int index = 0; index < count; index++) {
            Product product = productPool.get(random.nextInt(productPool.size()));
            User buyer = buyers.get(random.nextInt(buyers.size()));
            User supplier = product.getSupplier() != null
                    ? product.getSupplier()
                    : suppliers.get(random.nextInt(suppliers.size()));

            int maxQuantity = Math.max(1, Math.min(product.getQuantity(), 12));
            int quantity = Math.max(1, random.nextInt(maxQuantity) + 1);
            OrderStatus status = statuses[random.nextInt(statuses.length)];
            LocalDateTime createdAt = randomPastDate(60);

            Order order = new Order();
            order.setProduct(product);
            order.setBuyer(buyer);
            order.setSupplier(supplier);
            order.setQuantity(quantity);
            order.setUnitPrice(product.getPrice());
            order.setTotalPrice(roundCurrency(product.getPrice() * quantity));
            order.setProductName(product.getName());
            order.setBuyerName(buyer.getName());
            order.setSupplierName(displaySupplierName(supplier));
            order.setDeliveryAddress(buyer.getAddress());
            order.setStatus(status);
            order.setTrackingNumber(status == OrderStatus.SHIPPED || status == OrderStatus.DELIVERED
                    ? "XO-TRACK-" + String.format(Locale.ROOT, "%06d", index + 1)
                    : null);
            order.setCreatedAt(createdAt);
            order.setUpdatedAt(createdAt.plusDays(random.nextInt(10)));

            orders.add(order);
        }

        return orders;
    }

    private User buildBuyer(
            String fullName,
            String email,
            String phoneNumber,
            String address,
            String companyName
    ) {
        User user = new User();
        user.setName(fullName);
        user.setEmail(email);
        user.setPhoneNumber(phoneNumber);
        user.setPassword(passwordEncoder.encode("Password@123"));
        user.setRole(Role.BUYER);
        user.setAddress(address);
        user.setCompanyName(companyName);
        user.setBusinessId("BUYER-" + faker.number().digits(6));
        user.setCreatedAt(randomPastDate(180));
        return user;
    }

    private User buildSupplier(
            String contactName,
            String email,
            String phoneNumber,
            String address,
            String companyName,
            String businessId
    ) {
        User user = new User();
        user.setName(contactName);
        user.setEmail(email);
        user.setPhoneNumber(phoneNumber);
        user.setPassword(passwordEncoder.encode("Password@123"));
        user.setRole(Role.SUPPLIER);
        user.setAddress(address);
        user.setCompanyName(companyName);
        user.setBusinessId(businessId);
        user.setCreatedAt(randomPastDate(240));
        return user;
    }

    private User selectSupplierForNextProduct(List<User> suppliers, Map<Long, Integer> supplierProductCounts) {
        List<User> eligibleSuppliers = suppliers.stream()
                .filter(supplier -> supplierProductCounts.getOrDefault(supplier.getId(), 0) < 25)
                .toList();

        List<User> source = eligibleSuppliers.isEmpty() ? suppliers : eligibleSuppliers;
        User selectedSupplier = source.get(0);
        int lowestCount = supplierProductCounts.getOrDefault(selectedSupplier.getId(), 0);

        for (User supplier : source) {
            int currentCount = supplierProductCounts.getOrDefault(supplier.getId(), 0);
            if (currentCount < lowestCount) {
                selectedSupplier = supplier;
                lowestCount = currentCount;
            }
        }

        return selectedSupplier;
    }

    private String buildProductName(String category, int index) {
        String prefix = faker.commerce().material();
        return prefix + " " + category + " Lot " + ((index % 15) + 1);
    }

    private String buildProductDescription(String category) {
        return "Enterprise-grade " + category.toLowerCase(Locale.ROOT) +
                " designed for repeat procurement cycles, warehouse distribution, and supplier-backed fulfillment with reliable lead times.";
    }

    private double randomPrice(int index) {
        double base = 150 + random.nextInt(4750) + (index % 17) * 13.5;
        return roundCurrency(base);
    }

    private double roundCurrency(double value) {
        return BigDecimal.valueOf(value).setScale(2, RoundingMode.HALF_UP).doubleValue();
    }

    private String buildImageUrl(String label) {
        String safeLabel = label.replace(" ", "+");
        return "https://placehold.co/720x520/E2E8F0/0F172A?text=" + safeLabel;
    }

    private String uniqueEmail(String prefix, int index) {
        return prefix + index + "@xo-marketplace.com";
    }

    private String uniquePhone(String prefix, int index) {
        return prefix + String.format(Locale.ROOT, "%08d", index);
    }

    private String displaySupplierName(User supplier) {
        return supplier.getCompanyName() != null && !supplier.getCompanyName().isBlank()
                ? supplier.getCompanyName()
                : supplier.getName();
    }

    private String supplierSuffix(int index) {
        String[] suffixes = {"Private Limited", "Industries", "Traders", "Exports", "Supply Chain LLP"};
        return suffixes[index % suffixes.length];
    }

    private LocalDateTime randomPastDate(int maxDaysBack) {
        return LocalDateTime.now()
                .minusDays(random.nextInt(Math.max(1, maxDaysBack)) + 1L)
                .minusHours(random.nextInt(23))
                .minusMinutes(random.nextInt(59))
                .minusSeconds(random.nextInt(59));
    }

    private List<String> buildProductTypes() {
        String[] groups = {
                "Industrial Machinery", "Textiles", "Electronics", "Medical Supplies", "Raw Materials",
                "Chemicals", "Packaging", "Construction", "Agriculture", "Automotive",
                "Wholesale Food", "Logistics", "Safety Equipment", "Energy Systems"
        };
        String[][] variants = {
                {"CNC Systems", "Hydraulic Presses", "Conveyor Units", "Air Compressors", "Pumping Skids"},
                {"Cotton Fabric Rolls", "Polyester Yarn", "Technical Uniforms", "Industrial Canvas", "Protective Linens"},
                {"PLC Controllers", "Sensor Modules", "Power Supplies", "Circuit Boards", "Warehouse Tablets"},
                {"Surgical Gloves", "Diagnostic Kits", "Sterile Drapes", "Infusion Sets", "Hospital Consumables"},
                {"Steel Coils", "Copper Sheets", "Rubber Granules", "Aluminum Billets", "Resin Pellets"},
                {"Industrial Solvents", "Water Treatment Agents", "Adhesive Compounds", "Cleaning Reagents", "Paint Additives"},
                {"Corrugated Boxes", "Stretch Film", "Tamper Labels", "Foam Inserts", "Bulk Sacks"},
                {"Cement Mixes", "Insulation Boards", "Roof Panels", "Steel Fasteners", "Scaffolding Parts"},
                {"Irrigation Pipes", "Fertilizer Blends", "Feed Supplements", "Crop Covers", "Seed Storage Bins"},
                {"Brake Assemblies", "Engine Filters", "Drive Belts", "Bearing Kits", "Battery Components"},
                {"Edible Oils", "Dry Grain Lots", "Spice Packs", "Frozen Bulk Packs", "Beverage Concentrates"},
                {"Shipping Crates", "Warehouse Pallets", "Cargo Straps", "Barcode Labels", "Fleet Tracking Kits"},
                {"Protective Helmets", "Respirator Masks", "Fire Blankets", "Safety Harnesses", "Reflective Vests"},
                {"Solar Inverters", "Battery Cabinets", "EV Charging Components", "Smart Meters", "Thermal Controllers"}
        };

        List<String> productTypes = new ArrayList<>();
        for (int groupIndex = 0; groupIndex < groups.length; groupIndex++) {
            for (String variant : variants[groupIndex]) {
                productTypes.add(groups[groupIndex] + " - " + variant);
            }
        }
        return productTypes;
    }

    private <T> List<T> persistInBatches(
            List<T> items,
            org.springframework.data.jpa.repository.JpaRepository<T, Long> repository,
            String label
    ) {
        final int batchSize = 100;
        List<T> persisted = new ArrayList<>(items.size());

        for (int start = 0; start < items.size(); start += batchSize) {
            int end = Math.min(start + batchSize, items.size());
            List<T> batch = items.subList(start, end);
            persisted.addAll(repository.saveAll(batch));
            repository.flush();
            log.info("Inserted {} batch: {}-{} of {}", label, start + 1, end, items.size());
        }

        return persisted;
    }
}
