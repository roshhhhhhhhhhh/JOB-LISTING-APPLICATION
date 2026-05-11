package com.xo.supplychain.controller;

import com.xo.supplychain.model.Product;
import com.xo.supplychain.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public List<Product> getAllProducts() {
        System.out.println("Request received: GET /api/products");
        return productService.getAllProducts();
    }

    @GetMapping("/mine")
    @PreAuthorize("hasRole('SUPPLIER')")
    public List<Product> getSupplierProducts(Authentication authentication) {
        System.out.println("Request received: GET /api/products/mine");
        return productService.getSupplierProducts(authentication.getName());
    }

    @PostMapping
    @PreAuthorize("hasRole('SUPPLIER')")
    public Product createProduct(@RequestBody Product product, Authentication authentication) {
        System.out.println("Request received: POST /api/products");
        return productService.createProduct(product, authentication.getName());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SUPPLIER')")
    public Product updateProduct(
            @PathVariable Long id,
            @RequestBody Product product,
            Authentication authentication
    ) {
        System.out.println("Request received: PUT /api/products/" + id);
        return productService.updateProduct(id, product, authentication.getName());
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SUPPLIER')")
    public void deleteProduct(@PathVariable Long id, Authentication authentication) {
        System.out.println("Request received: DELETE /api/products/" + id);
        productService.deleteProduct(id, authentication.getName());
    }
}
