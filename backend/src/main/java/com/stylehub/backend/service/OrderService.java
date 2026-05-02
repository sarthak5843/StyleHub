package com.stylehub.backend.service;

import com.stylehub.backend.dto.CouponValidateResponse;
import com.stylehub.backend.dto.OrderRequest;
import com.stylehub.backend.dto.OrderResponse;
import com.stylehub.backend.model.*;
import com.stylehub.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
@RequiredArgsConstructor
public class OrderService {

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CouponService couponService;

    private OrderResponse toResponse(Order order) {
        OrderResponse res = new OrderResponse();
        res.setId(order.getId());
        res.setStatus(order.getStatus());
        res.setTotalAmount(order.getTotalAmount());
        res.setDiscountAmount(order.getDiscountAmount());
        res.setCouponCode(order.getCouponCode());
        res.setShippingAddress(order.getShippingAddress());
        res.setCreatedAt(order.getCreatedAt());
        res.setOrderItems(order.getOrderItems().stream().map(item -> {
            OrderResponse.OrderItemResponse ir = new OrderResponse.OrderItemResponse();
            ir.setProductId(item.getProduct().getId());
            ir.setProductName(item.getProduct().getName());
            ir.setQuantity(item.getQuantity());
            ir.setSelectedSize(item.getSelectedSize());
            ir.setPriceAtPurchase(item.getPriceAtPurchase());
            return ir;
        }).toList());
        return res;
    }

    public OrderResponse placeOrder(String email, OrderRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Order order = new Order();
        order.setUser(user);
        order.setShippingAddress(request.getShippingAddress());

        List<OrderItem> items = request.getOrderItems().stream().map(itemReq -> {
            Product product = productRepository.findById(itemReq.getProductId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            OrderItem item = new OrderItem();
            item.setOrder(order);
            item.setProduct(product);
            item.setQuantity(itemReq.getQuantity());
            item.setSelectedSize(itemReq.getSelectedSize());
            item.setPriceAtPurchase(itemReq.getPriceAtPurchase());
            return item;
        }).toList();

        order.setOrderItems(items);

        BigDecimal subtotal = items.stream()
                .map(i -> i.getPriceAtPurchase().multiply(BigDecimal.valueOf(i.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Apply coupon if provided
        if (request.getCouponCode() != null && !request.getCouponCode().isBlank()) {
            CouponValidateResponse couponResult = couponService.validateCoupon(request.getCouponCode(), email);
            if (couponResult.isValid()) {
                BigDecimal discountAmount = subtotal
                        .multiply(BigDecimal.valueOf(couponResult.getDiscountPercent() / 100))
                        .setScale(2, RoundingMode.HALF_UP);
                order.setDiscountAmount(discountAmount);
                order.setCouponCode(request.getCouponCode().toUpperCase());
                order.setTotalAmount(subtotal.subtract(discountAmount));
            } else {
                throw new RuntimeException(couponResult.getMessage());
            }
        } else {
            order.setTotalAmount(subtotal);
        }

        return toResponse(orderRepository.save(order));
    }

    public List<OrderResponse> getMyOrders(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return orderRepository.findByUserId(user.getId())
                .stream().map(this::toResponse).toList();
    }

    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream().map(this::toResponse).toList();
    }

    public OrderResponse updateStatus(Long id, String status) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        order.setStatus(status);
        return toResponse(orderRepository.save(order));
    }
}
