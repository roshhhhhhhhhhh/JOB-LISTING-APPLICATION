package com.xo.supplychain.dto;

import com.xo.supplychain.model.Role;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class SignupRequest {
    private String name;
    private String email;
    private String password;
    private String phoneNumber;
    private String address;
    private String companyName;
    private String businessId;
    private Role role;
}
