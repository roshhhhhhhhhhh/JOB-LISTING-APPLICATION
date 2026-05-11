package com.xo.supplychain.controller;

import com.xo.supplychain.model.CartItem;
import com.xo.supplychain.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @PostMapping
    @PreAuthorize("hasRole('BUYER')")
    public CartItem addItem(@RequestBody CartItem request, Authentication authentication) {
        System.out.println("Request received: POST /api/cart");
        return cartService.addItem(request, authentication.getName());
    }

    @GetMapping("/{buyerId}")
    @PreAuthorize("hasRole('BUYER')")
    public List<CartItem> getItems(@PathVariable Long buyerId, Authentication authentication) {
        System.out.println("Request received: GET /api/cart/" + buyerId);
        return cartService.getItems(buyerId, authentication.getName());
    }

    @GetMapping("/check")
    @PreAuthorize("hasRole('BUYER')")
    public Map<String, Boolean> checkItem(
            @RequestParam Long productId,
            @RequestParam Long buyerId,
            Authentication authentication
    ) {
        System.out.println("Request received: GET /api/cart/check");
        return cartService.checkItem(productId, buyerId, authentication.getName());
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<CartItem> updateQuantity(
            @PathVariable Long id,
            @RequestBody CartItem request,
            Authentication authentication
    ) {
        System.out.println("Request received: PUT /api/cart/" + id);
        CartItem updatedItem = cartService.updateQuantity(id, request, authentication.getName());
        return updatedItem == null ? ResponseEntity.noContent().build() : ResponseEntity.ok(updatedItem);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('BUYER')")
    public void removeItem(@PathVariable Long id, Authentication authentication) {
        System.out.println("Request received: DELETE /api/cart/" + id);
        cartService.removeItem(id, authentication.getName());
    }
}
