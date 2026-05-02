package com.stylehub.backend.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
public class OrderRequest {
    private String shippingAddress;
    private String couponCode; // optional
    private List<OrderItemRequest> orderItems;

    @Data
    public static class OrderItemRequest {
        private Long productId;
        private Integer quantity;
        private String selectedSize;
        private BigDecimal priceAtPurchase;
    }
}
