package com.xo.supplychain.service;

import com.xo.supplychain.model.Notification;
import com.xo.supplychain.model.Order;
import com.xo.supplychain.model.OrderStatus;
import com.xo.supplychain.model.Product;
import com.xo.supplychain.model.Role;
import com.xo.supplychain.model.User;
import com.xo.supplychain.repository.NotificationRepository;
import com.xo.supplychain.repository.OrderRepository;
import com.xo.supplychain.repository.ProductRepository;
import com.xo.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final NotificationRepository notificationRepository;

    public Map<String, Object> getBuyerDashboard(String authenticatedEmail) {
        User buyer = getAuthenticatedUser(authenticatedEmail, Role.BUYER);
        List<Order> orders = orderRepository.findByBuyerId(buyer.getId());
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(buyer.getId());

        return Map.of(
                "message", "Buyer dashboard data fetched successfully.",
                "role", buyer.getRole().name(),
                "user", buyer.getName(),
                "userId", buyer.getId(),
                "companyName", buyer.getCompanyName() == null ? "" : buyer.getCompanyName(),
                "stats", Map.of(
                        "orders", orders.size(),
                        "pendingOrders", orders.stream().filter(order -> order.getStatus() == OrderStatus.PENDING).count(),
                        "notifications", notifications.stream().filter(notification -> Boolean.FALSE.equals(notification.getIsRead())).count()
                )
        );
    }

    public Map<String, Object> getSupplierDashboard(String authenticatedEmail) {
        User supplier = getAuthenticatedUser(authenticatedEmail, Role.SUPPLIER);
        List<Product> products = productRepository.findBySupplierId(supplier.getId());
        List<Order> orders = orderRepository.findBySupplierId(supplier.getId());
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(supplier.getId());

        return Map.of(
                "message", "Supplier dashboard data fetched successfully.",
                "role", supplier.getRole().name(),
                "user", supplier.getName(),
                "userId", supplier.getId(),
                "companyName", supplier.getCompanyName() == null ? supplier.getName() : supplier.getCompanyName(),
                "stats", Map.of(
                        "products", products.size(),
                        "orders", orders.size(),
                        "pendingOrders", orders.stream().filter(order -> order.getStatus() == OrderStatus.PENDING).count(),
                        "notifications", notifications.stream().filter(notification -> Boolean.FALSE.equals(notification.getIsRead())).count()
                )
        );
    }

    private User getAuthenticatedUser(String authenticatedEmail, Role role) {
        User user = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated user not found."));

        if (user.getRole() != role) {
            throw new IllegalArgumentException("You do not have access to this dashboard.");
        }

        return user;
    }
}
