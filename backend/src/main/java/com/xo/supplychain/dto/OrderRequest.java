package com.xo.supplychain.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import lombok.Getter;
import lombok.Setter;

@JsonIgnoreProperties(ignoreUnknown = true)
@Getter
@Setter
public class OrderRequest {
    private Long productId;
    private Long buyerId;
    private Long supplierId;
    private Integer quantity;
    private Double totalPrice;
}
