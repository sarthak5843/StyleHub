package com.stylehub.backend.controller;

import com.stylehub.backend.model.User;
import com.stylehub.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/profile")
@RequiredArgsConstructor
public class ProfileController {

    private final UserRepository userRepository;

    // GET /api/profile - get logged in user's profile
    @GetMapping
    public ResponseEntity<Map<String, Object>> getProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(Map.of(
            "fullName", user.getFullName(),
            "email",    user.getEmail(),
            "phone",    user.getPhone()   != null ? user.getPhone()   : "",
            "address",  user.getAddress() != null ? user.getAddress() : "",
            "role",     user.getRole(),
            "createdAt", user.getCreatedAt().toString()
        ));
    }

    // PUT /api/profile - update logged in user's profile
    @PutMapping
    public ResponseEntity<Map<String, Object>> updateProfile(
            @RequestBody Map<String, String> body,
            @AuthenticationPrincipal UserDetails userDetails) {
        User user = userRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (body.containsKey("fullName") && !body.get("fullName").isBlank())
            user.setFullName(body.get("fullName"));
        if (body.containsKey("phone"))
            user.setPhone(body.get("phone"));
        if (body.containsKey("address"))
            user.setAddress(body.get("address"));

        userRepository.save(user);

        return ResponseEntity.ok(Map.of(
            "fullName", user.getFullName(),
            "email",    user.getEmail(),
            "phone",    user.getPhone()   != null ? user.getPhone()   : "",
            "address",  user.getAddress() != null ? user.getAddress() : "",
            "role",     user.getRole()
        ));
    }
}
