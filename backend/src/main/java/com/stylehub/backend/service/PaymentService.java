package com.stylehub.backend.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.razorpay.Utils;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.Map;

@Service
public class PaymentService {

    @Value("${razorpay.key.id}")
    private String keyId;

    @Value("${razorpay.key.secret}")
    private String keySecret;

    /**
     * Step 1: Create a Razorpay order
     * Frontend calls this to get an order ID before opening the payment popup
     * amount is in rupees - we convert to paise (1 rupee = 100 paise)
     */
    public Map<String, Object> createRazorpayOrder(double amountInRupees) throws RazorpayException {
        RazorpayClient client = new RazorpayClient(keyId, keySecret);

        JSONObject options = new JSONObject();
        // Round to avoid floating point issues - Razorpay needs whole number in paise
        int amountInPaise = (int) Math.round(amountInRupees * 100);
        options.put("amount", amountInPaise);
        options.put("currency", "INR");
        options.put("receipt", "stylehub_" + System.currentTimeMillis());
        options.put("payment_capture", 1);

        Order order = client.orders.create(options);

        return Map.of(
            "razorpayOrderId", order.get("id"),
            "amount",          order.get("amount"),
            "currency",        order.get("currency"),
            "keyId",           keyId  // frontend needs this to open the popup
        );
    }

    /**
     * Step 2: Verify payment signature
     * After user pays, Razorpay sends back 3 IDs
     * We verify the signature to confirm the payment is genuine (not fake)
     */
    public boolean verifyPayment(String razorpayOrderId, String razorpayPaymentId, String razorpaySignature) {
        try {
            JSONObject attributes = new JSONObject();
            attributes.put("razorpay_order_id",   razorpayOrderId);
            attributes.put("razorpay_payment_id",  razorpayPaymentId);
            attributes.put("razorpay_signature",   razorpaySignature);
            Utils.verifyPaymentSignature(attributes, keySecret);
            return true; // signature is valid - payment is real
        } catch (RazorpayException e) {
            return false; // signature mismatch - payment is fake or tampered
        }
    }
}
