package com.stylehub.backend.controller;

import com.stylehub.backend.dto.CouponRequest;
import com.stylehub.backend.dto.CouponValidateResponse;
import com.stylehub.backend.model.Coupon;
import com.stylehub.backend.service.CouponService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/coupons")
@RequiredArgsConstructor
public class CouponController {

    private final CouponService couponService;

    // POST /api/coupons - admin creates coupon
    @PostMapping
    public ResponseEntity<Coupon> createCoupon(@Valid @RequestBody CouponRequest request) {
        return ResponseEntity.ok(couponService.createCoupon(request));
    }

    // GET /api/coupons - admin gets all coupons
    @GetMapping
    public ResponseEntity<List<Coupon>> getAllCoupons() {
        return ResponseEntity.ok(couponService.getAllCoupons());
    }

    // DELETE /api/coupons/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseEntity.ok("Coupon deleted");
    }

    // PUT /api/coupons/{id}/toggle - enable/disable coupon
    @PutMapping("/{id}/toggle")
    public ResponseEntity<String> toggleCoupon(@PathVariable Long id) {
        couponService.toggleCoupon(id);
        return ResponseEntity.ok("Coupon status updated");
    }

    // POST /api/coupons/validate - user validates a coupon code
    @PostMapping("/validate")
    public ResponseEntity<CouponValidateResponse> validateCoupon(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(
                couponService.validateCoupon(body.get("code"), userDetails.getUsername())
        );
    }

    // GET /api/coupons/first-time-check - check if user is first time
    @GetMapping("/first-time-check")
    public ResponseEntity<Map<String, Boolean>> firstTimeCheck(
            @AuthenticationPrincipal UserDetails userDetails) {
        boolean isFirstTime = couponService.isFirstTimeUser(userDetails.getUsername());
        return ResponseEntity.ok(Map.of("isFirstTimeUser", isFirstTime));
    }
}
