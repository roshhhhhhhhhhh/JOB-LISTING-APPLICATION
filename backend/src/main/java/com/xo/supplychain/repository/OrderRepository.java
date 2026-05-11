package com.xo.supplychain.repository;

import com.xo.supplychain.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface OrderRepository extends JpaRepository<Order, Long> {

    List<Order> findByBuyerId(Long buyerId);

    List<Order> findBySupplierId(Long supplierId);

    long countByStatus(com.xo.supplychain.model.OrderStatus status);
}
