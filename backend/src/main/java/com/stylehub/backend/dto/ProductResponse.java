package com.stylehub.backend.dto;

import lombok.Data;
import java.math.BigDecimal;

// This is what we send back to frontend - clean response without unnecessary fields
@Data
public class ProductResponse {
    private Long id;
    private String name;
    private String description;
    private BigDecimal price;
    private Integer stock;
    private String imageUrl;
    private String brand;
    private String sizes;
    private String categoryName;
    private Long categoryId;
    private boolean active;
}
