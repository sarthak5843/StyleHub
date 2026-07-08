package com.stylehub.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Entity
@Table(name = "coupons")
public class Coupon {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String code;

    private String description;

    // Discount percentage e.g. 20 means 20% off
    @Column(nullable = false)
    private Double discountPercent;

    // If true, only users placing their first order can use this
    private boolean firstTimeOnly = false;

    private boolean active = true;

    // null means no expiry
    private LocalDateTime expiryDate;
}
