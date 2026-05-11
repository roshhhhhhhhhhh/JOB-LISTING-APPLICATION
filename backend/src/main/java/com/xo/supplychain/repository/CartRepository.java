package com.xo.supplychain.repository;

import com.xo.supplychain.model.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CartRepository extends JpaRepository<CartItem, Long> {

    List<CartItem> findByBuyerId(Long buyerId);

    void deleteByBuyerId(Long buyerId);

    Optional<CartItem> findByProductIdAndBuyerId(Long productId, Long buyerId);

    Optional<CartItem> findByBuyerIdAndProductId(Long buyerId, Long productId);
}
