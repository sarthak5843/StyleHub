package com.stylehub.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CouponRequest {

    @NotBlank(message = "Coupon code is required")
    private String code;

    private String description;

    @NotNull(message = "Discount percent is required")
    private Double discountPercent;

    private boolean firstTimeOnly = false;

    private LocalDateTime expiryDate;
}
