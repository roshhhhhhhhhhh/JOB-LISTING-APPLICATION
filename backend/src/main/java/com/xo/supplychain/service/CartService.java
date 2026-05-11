package com.xo.supplychain.service;

import com.xo.supplychain.model.CartItem;
import com.xo.supplychain.model.Product;
import com.xo.supplychain.model.Role;
import com.xo.supplychain.model.User;
import com.xo.supplychain.repository.CartRepository;
import com.xo.supplychain.repository.ProductRepository;
import com.xo.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class CartService {

    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    public CartItem addItem(CartItem request, String authenticatedEmail) {
        Product product = getProduct(request.getProductId());
        validateQuantity(request.getQuantity());
        Long buyerId = resolveBuyerId(request.getBuyerId(), authenticatedEmail);
        CartItem cartItem = cartRepository.findByProductIdAndBuyerId(request.getProductId(), buyerId)
                .orElseGet(CartItem::new);
        int nextQuantity = (cartItem.getId() == null ? 0 : cartItem.getQuantity()) + request.getQuantity();
        validateAvailableQuantity(nextQuantity, product.getQuantity());

        cartItem.setBuyerId(buyerId);
        cartItem.setProductId(request.getProductId());
        cartItem.setQuantity(nextQuantity);

        return cartRepository.save(cartItem);
    }

    public List<CartItem> getItems(Long buyerId, String authenticatedEmail) {
        return cartRepository.findByBuyerId(resolveBuyerId(buyerId, authenticatedEmail));
    }

    public Map<String, Boolean> checkItem(Long productId, Long buyerId, String authenticatedEmail) {
        Long resolvedBuyerId = resolveBuyerId(buyerId, authenticatedEmail);
        boolean exists = cartRepository.findByProductIdAndBuyerId(productId, resolvedBuyerId).isPresent();
        return Map.of("exists", exists);
    }

    public CartItem updateQuantity(Long id, CartItem request, String authenticatedEmail) {
        CartItem cartItem = cartRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found."));
        Product product = getProduct(cartItem.getProductId());

        Long buyerId = resolveBuyerId(null, authenticatedEmail);
        if (!buyerId.equals(cartItem.getBuyerId())) {
            throw new IllegalArgumentException("You cannot update another buyer's cart item.");
        }

        if (request.getQuantity() == null) {
            throw new IllegalArgumentException("Quantity is required.");
        }

        if (request.getQuantity() <= 0) {
            cartRepository.delete(cartItem);
            return null;
        }

        validateAvailableQuantity(request.getQuantity(), product.getQuantity());
        cartItem.setQuantity(request.getQuantity());
        return cartRepository.save(cartItem);
    }

    public void removeItem(Long id, String authenticatedEmail) {
        CartItem cartItem = cartRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Cart item not found."));

        Long buyerId = resolveBuyerId(null, authenticatedEmail);
        if (!buyerId.equals(cartItem.getBuyerId())) {
            throw new IllegalArgumentException("You cannot remove another buyer's cart item.");
        }

        cartRepository.delete(cartItem);
    }

    private Long resolveBuyerId(Long buyerId, String authenticatedEmail) {
        User buyer = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated buyer not found."));

        if (buyer.getRole() != Role.BUYER) {
            throw new IllegalArgumentException("Only buyers can manage carts.");
        }

        if (buyerId != null && buyerId > 0 && !buyerId.equals(buyer.getId())) {
            throw new IllegalArgumentException("You cannot access another buyer's cart.");
        }

        return buyer.getId();
    }

    private void validateQuantity(Integer quantity) {
        if (quantity == null || quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero.");
        }
    }

    private Product getProduct(Long productId) {
        if (productId == null) {
            throw new IllegalArgumentException("Product ID is required.");
        }

        return productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
    }

    private void validateAvailableQuantity(Integer requestedQuantity, int availableQuantity) {
        if (requestedQuantity > availableQuantity) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock.");
        }
    }
}
