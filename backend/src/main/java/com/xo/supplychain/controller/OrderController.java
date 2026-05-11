package com.xo.supplychain.controller;

import com.xo.supplychain.dto.CheckoutRequest;
import com.xo.supplychain.dto.OrderRequest;
import com.xo.supplychain.dto.OrderStatusUpdateRequest;
import com.xo.supplychain.model.Order;
import com.xo.supplychain.service.OrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    @PostMapping
    @PreAuthorize("hasRole('BUYER')")
    public Order placeOrder(@RequestBody OrderRequest request, Authentication authentication) {
        System.out.println("Request received: POST /api/orders");
        return orderService.placeOrder(request, authentication.getName());
    }

    @PostMapping("/checkout")
    @PreAuthorize("hasRole('BUYER')")
    public ResponseEntity<Map<String, Object>> checkout(
            @RequestBody CheckoutRequest request,
            Authentication authentication
    ) {
        System.out.println("Request received: POST /api/orders/checkout");
        orderService.checkout(request.getBuyerId(), request.getItems(), authentication.getName());
        return ResponseEntity.ok(Map.of("message", "Order placed successfully."));
    }

    @GetMapping
    @PreAuthorize("hasRole('BUYER')")
    public List<Order> getAuthenticatedBuyerOrders(Authentication authentication) {
        System.out.println("Request received: GET /api/orders");
        return orderService.getBuyerOrdersForAuthenticatedUser(null, authentication.getName());
    }

    @GetMapping("/buyer/{buyerId}")
    @PreAuthorize("hasRole('BUYER')")
    public List<Order> getBuyerOrders(@PathVariable Long buyerId, Authentication authentication) {
        System.out.println("Request received: GET /api/orders/buyer/" + buyerId);
        return orderService.getBuyerOrdersForAuthenticatedUser(buyerId, authentication.getName());
    }

    @GetMapping("/supplier/{supplierId}")
    @PreAuthorize("hasRole('SUPPLIER')")
    public List<Order> getSupplierOrders(@PathVariable Long supplierId, Authentication authentication) {
        System.out.println("Request received: GET /api/orders/supplier/" + supplierId);
        return orderService.getSupplierOrdersForAuthenticatedUser(supplierId, authentication.getName());
    }

    @PutMapping("/{orderId}/status")
    @PreAuthorize("hasRole('SUPPLIER')")
    public Order updateOrderStatus(
            @PathVariable Long orderId,
            @RequestBody OrderStatusUpdateRequest request,
            Authentication authentication
    ) {
        System.out.println("Request received: PUT /api/orders/" + orderId + "/status");
        return orderService.updateSupplierOrderStatus(orderId, request, authentication.getName());
    }
}
