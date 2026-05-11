package com.xo.supplychain.service;

import com.xo.supplychain.dto.OrderRequest;
import com.xo.supplychain.dto.OrderStatusUpdateRequest;
import com.xo.supplychain.model.CartItem;
import com.xo.supplychain.model.Notification;
import com.xo.supplychain.model.Order;
import com.xo.supplychain.model.OrderStatus;
import com.xo.supplychain.model.Product;
import com.xo.supplychain.model.Role;
import com.xo.supplychain.model.User;
import com.xo.supplychain.repository.CartRepository;
import com.xo.supplychain.repository.NotificationRepository;
import com.xo.supplychain.repository.OrderRepository;
import com.xo.supplychain.repository.ProductRepository;
import com.xo.supplychain.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;

    @Transactional
    public Order placeOrder(OrderRequest request, String authenticatedEmail) {
        validateOrderRequest(request);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));
        validateAvailableQuantity(request.getQuantity(), product.getQuantity());

        Long resolvedBuyerId = resolveBuyerId(request.getBuyerId(), authenticatedEmail);
        User buyer = userRepository.findById(resolvedBuyerId)
                .orElseThrow(() -> new IllegalArgumentException("Buyer not found."));

        Order savedOrder = orderRepository.save(buildOrder(product, buyer, request.getQuantity()));

        product.setQuantity(product.getQuantity() - request.getQuantity());
        productRepository.save(product);

        cartRepository.findByBuyerIdAndProductId(resolvedBuyerId, product.getId())
                .ifPresent(cartRepository::delete);

        createSupplierNotification(savedOrder, buyer, product);
        return savedOrder;
    }

    public List<Order> getBuyerOrders(Long buyerId) {
        return orderRepository.findByBuyerId(buyerId);
    }

    public List<Order> getBuyerOrdersForAuthenticatedUser(Long buyerId, String authenticatedEmail) {
        return getBuyerOrders(resolveBuyerId(buyerId, authenticatedEmail));
    }

    public List<Order> getSupplierOrders(Long supplierId) {
        return orderRepository.findBySupplierId(supplierId);
    }

    public List<Order> getSupplierOrdersForAuthenticatedUser(Long supplierId, String authenticatedEmail) {
        return getSupplierOrders(resolveSupplierId(supplierId, authenticatedEmail));
    }

    @Transactional
    public void checkout(Long buyerId, List<CartItem> cartItems, String authenticatedEmail) {
        Long resolvedBuyerId = resolveBuyerId(buyerId, authenticatedEmail);
        User buyer = userRepository.findById(resolvedBuyerId)
                .orElseThrow(() -> new IllegalArgumentException("Buyer not found."));
        List<CartItem> sourceItems = (cartItems == null || cartItems.isEmpty())
                ? cartRepository.findByBuyerId(resolvedBuyerId)
                : cartItems;

        if (sourceItems.isEmpty()) {
            throw new IllegalArgumentException("Cart is empty.");
        }

        List<Order> orders = sourceItems.stream()
                .map(item -> buildOrderFromCartItem(item, buyer))
                .toList();

        List<Order> savedOrders = orderRepository.saveAll(orders);
        cartRepository.deleteByBuyerId(resolvedBuyerId);

        savedOrders.forEach(order -> {
            Product product = productRepository.findById(order.getProductId())
                    .orElseThrow(() -> new IllegalArgumentException("Product not found."));
            createSupplierNotification(order, buyer, product);
        });
    }

    @Transactional
    public Order updateSupplierOrderStatus(
            Long orderId,
            OrderStatusUpdateRequest request,
            String authenticatedEmail
    ) {
        if (request == null || request.getStatus() == null) {
            throw new IllegalArgumentException("Order status is required.");
        }

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found."));
        Long supplierId = resolveSupplierId(order.getSupplierId(), authenticatedEmail);

        if (!supplierId.equals(order.getSupplierId())) {
            throw new IllegalArgumentException("You cannot manage another supplier's order.");
        }

        order.setStatus(request.getStatus());
        order.setUpdatedAt(LocalDateTime.now());

        if (request.getStatus() == OrderStatus.SHIPPED &&
                (order.getTrackingNumber() == null || order.getTrackingNumber().isBlank())) {
            order.setTrackingNumber("XO-" + order.getId() + "-" + System.currentTimeMillis());
        }

        Order savedOrder = orderRepository.save(order);
        notifyBuyerAboutOrderStatus(savedOrder);
        return savedOrder;
    }

    private Long resolveBuyerId(Long buyerId, String authenticatedEmail) {
        User buyer = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated buyer not found."));

        if (buyer.getRole() != Role.BUYER) {
            throw new IllegalArgumentException("Only buyers can place orders.");
        }

        if (buyerId != null && buyerId > 0 && !buyerId.equals(buyer.getId())) {
            throw new IllegalArgumentException("You cannot access another buyer's orders.");
        }

        return buyer.getId();
    }

    private Long resolveSupplierId(Long supplierId, String authenticatedEmail) {
        User supplier = userRepository.findByEmail(authenticatedEmail)
                .orElseThrow(() -> new IllegalArgumentException("Authenticated supplier not found."));

        if (supplier.getRole() != Role.SUPPLIER) {
            throw new IllegalArgumentException("Only suppliers can access supplier orders.");
        }

        if (supplierId != null && supplierId > 0 && !supplierId.equals(supplier.getId())) {
            throw new IllegalArgumentException("You cannot access another supplier's orders.");
        }

        return supplier.getId();
    }

    private Order buildOrderFromCartItem(CartItem cartItem, User buyer) {
        Product product = productRepository.findById(cartItem.getProductId())
                .orElseThrow(() -> new IllegalArgumentException("Product not found."));

        if (cartItem.getQuantity() == null || cartItem.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero.");
        }

        validateAvailableQuantity(cartItem.getQuantity(), product.getQuantity());

        product.setQuantity(product.getQuantity() - cartItem.getQuantity());
        productRepository.save(product);
        return buildOrder(product, buyer, cartItem.getQuantity());
    }

    private Order buildOrder(Product product, User buyer, Integer quantity) {
        Order order = new Order();
        order.setProduct(product);
        order.setBuyer(buyer);
        order.setSupplier(product.getSupplier());
        order.setQuantity(quantity);
        order.setUnitPrice(product.getPrice());
        order.setTotalPrice(product.getPrice() * quantity);
        order.setProductName(product.getName());
        order.setBuyerName(buyer.getName());
        order.setSupplierName(product.getSupplierName());
        order.setDeliveryAddress(
                buyer.getAddress() == null || buyer.getAddress().isBlank()
                        ? "Buyer address to be confirmed."
                        : buyer.getAddress()
        );
        order.setStatus(OrderStatus.PENDING);
        order.setCreatedAt(LocalDateTime.now());
        order.setUpdatedAt(LocalDateTime.now());
        return order;
    }

    private void validateOrderRequest(OrderRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Order payload is required.");
        }

        if (request.getProductId() == null) {
            throw new IllegalArgumentException("Product ID is required.");
        }

        if (request.getQuantity() == null || request.getQuantity() <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero.");
        }
    }

    private void validateAvailableQuantity(Integer requestedQuantity, int availableQuantity) {
        if (requestedQuantity > availableQuantity) {
            throw new IllegalArgumentException("Requested quantity exceeds available stock.");
        }
    }

    private void createSupplierNotification(Order order, User buyer, Product product) {
        Notification notification = new Notification();
        notification.setUser(order.getSupplier());
        notification.setTitle("New order placed");
        notification.setMessage(
                buyer.getName() + " placed an order for " + product.getName() + " (Qty " + order.getQuantity() + ")."
        );
        notification.setType("ORDER_CREATED");
        notification.setIsRead(false);
        notification.setRelatedOrder(order);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    private void notifyBuyerAboutOrderStatus(Order order) {
        Notification notification = new Notification();
        notification.setUser(order.getBuyer());
        notification.setTitle("Order status updated");
        notification.setMessage(
                "Order #" + order.getId() + " for " + order.getProductName() + " is now " + order.getStatus() + "."
        );
        notification.setType("ORDER_STATUS");
        notification.setIsRead(false);
        notification.setRelatedOrder(order);
        notification.setCreatedAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }
}
