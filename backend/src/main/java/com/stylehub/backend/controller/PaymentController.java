package com.stylehub.backend.controller;

import com.stylehub.backend.dto.OrderRequest;
import com.stylehub.backend.dto.OrderResponse;
import com.stylehub.backend.service.OrderService;
import com.stylehub.backend.service.PaymentService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/payment")
@RequiredArgsConstructor
public class PaymentController {

    private final PaymentService paymentService;
    private final OrderService   orderService;

    /**
     * POST /api/payment/create-order
     * Frontend sends the total amount
     * We create a Razorpay order and return the order ID + key
     * Frontend uses this to open the Razorpay payment popup
     */
    @PostMapping("/create-order")
    public ResponseEntity<Map<String, Object>> createOrder(@RequestBody Map<String, Object> body) {
        try {
            double amount = Double.parseDouble(body.get("amount").toString());
            if (amount <= 0) {
                return ResponseEntity.badRequest().body(Map.of("error", "Invalid amount: " + amount));
            }
            Map<String, Object> razorpayOrder = paymentService.createRazorpayOrder(amount);
            return ResponseEntity.ok(razorpayOrder);
        } catch (Exception e) {
            // Log the real error so we can see it in backend console
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage() != null ? e.getMessage() : "Failed to create payment order"));
        }
    }

    /**
     * POST /api/payment/verify
     * After user pays, frontend sends the 3 IDs from Razorpay
     * We verify the signature, then save the order to our database
     */
    @PostMapping("/verify")
    public ResponseEntity<?> verifyAndPlaceOrder(
            @RequestBody Map<String, Object> body,
            @AuthenticationPrincipal UserDetails userDetails) {

        String razorpayOrderId  = body.get("razorpayOrderId").toString();
        String razorpayPaymentId = body.get("razorpayPaymentId").toString();
        String razorpaySignature = body.get("razorpaySignature").toString();

        // Verify the payment is genuine
        boolean isValid = paymentService.verifyPayment(razorpayOrderId, razorpayPaymentId, razorpaySignature);

        if (!isValid) {
            return ResponseEntity.badRequest().body(Map.of("error", "Payment verification failed"));
        }

        // Payment is real - now save the order to our database
        try {
            // Extract the order data from the request body
            @SuppressWarnings("unchecked")
            OrderRequest orderRequest = buildOrderRequest(body);
            OrderResponse savedOrder = orderService.placeOrder(userDetails.getUsername(), orderRequest);

            return ResponseEntity.ok(Map.of(
                "success",          true,
                "order",            savedOrder,
                "razorpayPaymentId", razorpayPaymentId
            ));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // Helper: extract OrderRequest fields from the request body map
    @SuppressWarnings("unchecked")
    private OrderRequest buildOrderRequest(Map<String, Object> body) {
        OrderRequest req = new OrderRequest();
        req.setShippingAddress(body.get("shippingAddress").toString());

        Object couponCode = body.get("couponCode");
        req.setCouponCode(couponCode != null ? couponCode.toString() : null);

        java.util.List<Map<String, Object>> rawItems =
                (java.util.List<Map<String, Object>>) body.get("orderItems");

        java.util.List<OrderRequest.OrderItemRequest> items = rawItems.stream().map(item -> {
            OrderRequest.OrderItemRequest ir = new OrderRequest.OrderItemRequest();
            ir.setProductId(Long.parseLong(item.get("productId").toString()));
            ir.setQuantity(Integer.parseInt(item.get("quantity").toString()));
            ir.setSelectedSize(item.get("selectedSize") != null ? item.get("selectedSize").toString() : null);
            ir.setPriceAtPurchase(new java.math.BigDecimal(item.get("priceAtPurchase").toString()));
            return ir;
        }).toList();

        req.setOrderItems(items);
        return req;
    }
}
