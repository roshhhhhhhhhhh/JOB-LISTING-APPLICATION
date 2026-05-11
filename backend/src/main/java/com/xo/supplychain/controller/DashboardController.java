package com.xo.supplychain.controller;

import com.xo.supplychain.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/buyer")
    @PreAuthorize("hasRole('BUYER')")
    public Map<String, Object> buyerDashboard(Authentication authentication) {
        System.out.println("Request received: GET /api/dashboard/buyer");
        return dashboardService.getBuyerDashboard(authentication.getName());
    }

    @GetMapping("/supplier")
    @PreAuthorize("hasRole('SUPPLIER')")
    public Map<String, Object> supplierDashboard(Authentication authentication) {
        System.out.println("Request received: GET /api/dashboard/supplier");
        return dashboardService.getSupplierDashboard(authentication.getName());
    }
}
