package com.xo.supplychain.dto;

import com.xo.supplychain.model.CartItem;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

@Getter
@Setter
public class CheckoutRequest {
    private Long buyerId;
    private List<CartItem> items;
}
