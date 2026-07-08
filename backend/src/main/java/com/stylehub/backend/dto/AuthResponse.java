package com.stylehub.backend.dto;

import lombok.AllArgsConstructor;
import lombok.Data;

// This is what we send back to frontend after successful login
@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private String email;
    private String fullName;
    private String role;
    private String address;
}
