package com.stylehub.backend.service;

import com.stylehub.backend.dto.CouponRequest;
import com.stylehub.backend.dto.CouponValidateResponse;
import com.stylehub.backend.model.Coupon;
import com.stylehub.backend.repository.CouponRepository;
import com.stylehub.backend.repository.OrderRepository;
import com.stylehub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CouponService {

    private final CouponRepository couponRepository;
    private final OrderRepository orderRepository;
    private final UserRepository userRepository;

    public Coupon createCoupon(CouponRequest request) {
        if (couponRepository.findByCodeIgnoreCase(request.getCode()).isPresent()) {
            throw new RuntimeException("Coupon code already exists");
        }
        Coupon coupon = new Coupon();
        coupon.setCode(request.getCode().toUpperCase());
        coupon.setDescription(request.getDescription());
        coupon.setDiscountPercent(request.getDiscountPercent());
        coupon.setFirstTimeOnly(request.isFirstTimeOnly());
        coupon.setExpiryDate(request.getExpiryDate());
        return couponRepository.save(coupon);
    }

    public List<Coupon> getAllCoupons() {
        return couponRepository.findAll();
    }

    public void deleteCoupon(Long id) {
        couponRepository.deleteById(id);
    }

    public void toggleCoupon(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Coupon not found"));
        coupon.setActive(!coupon.isActive());
        couponRepository.save(coupon);
    }

    // Validate coupon for a specific user
    public CouponValidateResponse validateCoupon(String code, String email) {
        Coupon coupon = couponRepository.findByCodeIgnoreCase(code)
                .orElse(null);

        if (coupon == null) return CouponValidateResponse.failure("Invalid coupon code");
        if (!coupon.isActive()) return CouponValidateResponse.failure("This coupon is no longer active");
        if (coupon.getExpiryDate() != null && coupon.getExpiryDate().isBefore(LocalDateTime.now())) {
            return CouponValidateResponse.failure("This coupon has expired");
        }

        // Check first time only restriction
        if (coupon.isFirstTimeOnly()) {
            Long userId = userRepository.findByEmail(email)
                    .orElseThrow(() -> new RuntimeException("User not found")).getId();
            long orderCount = orderRepository.findByUserId(userId).size();
            if (orderCount > 0) {
                return CouponValidateResponse.failure("This coupon is only for first-time orders");
            }
        }

        return CouponValidateResponse.success(
                coupon.getCode(),
                coupon.getDiscountPercent(),
                coupon.getDescription() != null ? coupon.getDescription() : coupon.getDiscountPercent() + "% off applied!"
        );
    }

    // Check if user is eligible for first time coupon
    public boolean isFirstTimeUser(String email) {
        Long userId = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found")).getId();
        return orderRepository.findByUserId(userId).isEmpty();
    }
}
