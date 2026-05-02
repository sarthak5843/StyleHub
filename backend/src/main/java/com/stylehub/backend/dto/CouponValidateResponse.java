package com.stylehub.backend.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class CouponValidateResponse {
    private boolean valid;
    private String message;
    private Double discountPercent;
    private String code;

    public static CouponValidateResponse success(String code, Double discountPercent, String message) {
        CouponValidateResponse r = new CouponValidateResponse();
        r.valid = true;
        r.code = code;
        r.discountPercent = discountPercent;
        r.message = message;
        return r;
    }

    public static CouponValidateResponse failure(String message) {
        CouponValidateResponse r = new CouponValidateResponse();
        r.valid = false;
        r.message = message;
        return r;
    }
}
