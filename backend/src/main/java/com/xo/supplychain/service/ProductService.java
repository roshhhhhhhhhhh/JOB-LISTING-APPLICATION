package com.xo.supplychain.service;

import com.xo.supplychain.model.Product;
import com.xo.supplychain.model.Role;
import com.xo.supplychain.model.User;
import com.xo.supplychain.repository.ProductRepository;
import com.xo.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductService {

    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public List<Product> getSupplierProducts(String authenticatedEmail) {
        User supplier = getAuthenticatedSupplier(authenticatedEmail);
        return productRepository.findBySupplierId(supplier.getId());
    }

    public Product createProduct(Product product, String authenticatedEmail) {
        User supplier = getAuthenticatedSupplier(authenticatedEmail);
        validateProduct(product);
        product.setSupplier(supplier);
        product.setSupplierName(getDisplaySupplierName(supplier));
        product.setSku(resolveSku(product));
        product.setMinOrderQuantity(resolveMinOrderQuantity(product));
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product updatedProduct, String authenticatedEmail) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        User supplier = getAuthenticatedSupplier(authenticatedEmail);

        if (!supplier.getId().equals(product.getSupplierId())) {
            throw new IllegalArgumentException("You can update only your own products.");
        }

        validateProduct(updatedProduct);
        product.setName(updatedProduct.getName());
        product.setDescription(updatedProduct.getDescription());
        product.setQuantity(updatedProduct.getQuantity());
        product.setPrice(updatedProduct.getPrice());
        product.setSupplier(supplier);
        product.setSupplierName(getDisplaySupplierName(supplier));
        product.setSku(resolveSku(updatedProduct));
        product.setCategory(updatedProduct.getCategory());
        product.setImageUrl(updatedProduct.getImageUrl());
        product.setMinOrderQuantity(resolveMinOrderQuantity(updatedProduct));

        return productRepository.save(product);
    }

    public void deleteProduct(Long id, String authenticatedEmail) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        User supplier = getAuthenticatedSupplier(authenticatedEmail);

        if (!supplier.getId().equals(product.getSupplierId())) {
            throw new IllegalArgumentException("You can delete only your own products.");
        }

        productRepository.delete(product);
    }

    private void validateProduct(Product product) {
        if (product == null) {
            throw new IllegalArgumentException("Product payload is required.");
        }

        if (product.getName() == null || product.getName().isBlank()) {
            throw new IllegalArgumentException("Product name is required.");
        }

        if (product.getDescription() == null || product.getDescription().isBlank()) {
            throw new IllegalArgumentException("Product description is required.");
        }

        if (product.getCategory() == null || product.getCategory().isBlank()) {
            throw new IllegalArgumentException("Product category is required.");
        }

        if (product.getPrice() <= 0) {
            throw new IllegalArgumentException("Product price must be greater than zero.");
        }

        if (product.getQuantity() < 0) {
            throw new IllegalArgumentException("Product quantity cannot be negative.");
        }
    }

    private String resolveSku(Product product) {
        String rawSku = product.getSku() == null ? "" : product.getSku().trim().toUpperCase();
        if (rawSku.isBlank()) {
            throw new IllegalArgumentException("Product SKU is required.");
        }

        productRepository.findBySku(rawSku).ifPresent(existing -> {
            if (product.getId() == null || !existing.getId().equals(product.getId())) {
                throw new IllegalArgumentException("Product SKU must be unique.");
            }
        });

        return rawSku;
    }

    private Integer resolveMinOrderQuantity(Product product) {
        Integer minOrderQuantity = product.getMinOrderQuantity();
        if (minOrderQuantity == null || minOrderQuantity <= 0) {
            return 1;
        }
        return minOrderQuantity;
    }

    private User getAuthenticatedSupplier(String authenticatedEmail) {
        User supplier = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated supplier not found."));

        if (supplier.getRole() != Role.SUPPLIER) {
            throw new IllegalArgumentException("Only suppliers can manage products.");
        }

        return supplier;
    }

    private String getDisplaySupplierName(User supplier) {
        return supplier.getCompanyName() != null && !supplier.getCompanyName().isBlank()
                ? supplier.getCompanyName()
                : supplier.getName();
    }
}
