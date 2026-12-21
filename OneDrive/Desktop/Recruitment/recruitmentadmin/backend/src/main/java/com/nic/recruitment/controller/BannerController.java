package com.nic.recruitment.controller;

import com.nic.recruitment.dto.BannerDto;
import com.nic.recruitment.dto.BannerRequest;
import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.service.BannerService;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/banners")
public class BannerController {

    private final BannerService bannerService;

    public BannerController(BannerService bannerService) {
        this.bannerService = bannerService;
    }

    // Public recruitment page:
    // Only active banners within publication dates
    @GetMapping
    public ResponseEntity<List<BannerDto>> getPublicBanners() {

        return ResponseEntity.ok(
            bannerService.getPublicBanners()
        );
    }

    // Admin page:
    // All banners, including inactive and expired
    @GetMapping("/admin")
    public ResponseEntity<List<BannerDto>> getAllBannersForAdmin() {

        return ResponseEntity.ok(
            bannerService.getAllBannersForAdmin()
        );
    }

    // Add banner
    @PostMapping
    public ResponseEntity<?> addBanner(
        @RequestBody BannerRequest request,
        Authentication authentication
    ) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof EmployeeDto employee)) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

        try {

            Long bannerId = bannerService.addBanner(
                request,
                employee.empCode()
            );

            return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                    "message", "Banner added successfully.",
                    "id", bannerId
                ));

        } catch (IllegalArgumentException ex) {

            return ResponseEntity
                .badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }

    // Update banner
    @PutMapping("/{id}")
    public ResponseEntity<?> updateBanner(
        @PathVariable Long id,
        @RequestBody BannerRequest request,
        Authentication authentication
    ) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof EmployeeDto employee)) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

        try {

            bannerService.updateBanner(
                id,
                request,
                employee.empCode()
            );

            return ResponseEntity.ok(
                Map.of("message", "Banner updated successfully.")
            );

        } catch (IllegalArgumentException ex) {

            return ResponseEntity
                .badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }
}