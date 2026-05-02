package com.stylehub.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

// @Entity tells JPA this class maps to a database table
// @Data from Lombok auto-generates getters, setters, toString, equals
@Data
@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    // ROLE_USER = normal customer, ROLE_ADMIN = admin
    @Column(nullable = false)
    private String role = "ROLE_USER";

    private String phone;
    private String address;

    @Column(updatable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
