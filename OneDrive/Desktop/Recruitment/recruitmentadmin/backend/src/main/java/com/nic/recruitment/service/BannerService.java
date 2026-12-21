package com.nic.recruitment.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.nic.recruitment.dto.BannerDto;
import com.nic.recruitment.dto.BannerRequest;
import com.nic.recruitment.repository.BannerRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class BannerService {

    private final BannerRepository bannerRepository;

    private final ObjectMapper objectMapper = new ObjectMapper();

    public BannerService(BannerRepository bannerRepository) {
        this.bannerRepository = bannerRepository;
    }

    // Public banners
    public List<BannerDto> getPublicBanners() {

        return bannerRepository.findPublicBanners(
            LocalDate.now()
        );
    }

    // All banners for admin
    public List<BannerDto> getAllBannersForAdmin() {

        return bannerRepository.findAllBanners();
    }

    // Add banner
    @Transactional
    public Long addBanner(
        BannerRequest request,
        String empCode
    ) {

        validateRequest(request);

        boolean isActive = request.isActive() == null
            || request.isActive();

        int displayOrder = request.displayOrder() == null
            ? 0
            : request.displayOrder();

        Long bannerId = bannerRepository.insertBanner(
            request,
            empCode,
            isActive,
            displayOrder
        );

        BannerDto newBanner = bannerRepository.findById(bannerId)
            .orElseThrow(() -> new IllegalStateException(
                "Unable to retrieve the newly created banner."
            ));

        bannerRepository.insertAudit(
            empCode,
            "BANNER_ADD",
            bannerId,
            null,
            toJson(newBanner)
        );

        return bannerId;
    }

    // Update banner
    @Transactional
    public void updateBanner(
        Long id,
        BannerRequest request,
        String empCode
    ) {

        validateRequest(request);

        BannerDto oldBanner = bannerRepository.findByIdForUpdate(id)
    .orElseThrow(() -> new IllegalArgumentException(
        "Banner not found."
    ));

        boolean isActive = request.isActive() == null
            ? oldBanner.isActive()
            : request.isActive();

        int displayOrder = request.displayOrder() == null
            ? oldBanner.displayOrder()
            : request.displayOrder();

        int updated = bannerRepository.updateBanner(
            id,
            request,
            empCode,
            isActive,
            displayOrder
        );

        if (updated == 0) {
            throw new IllegalArgumentException("Banner not found.");
        }

        BannerDto newBanner = bannerRepository.findById(id)
            .orElseThrow(() -> new IllegalStateException(
                "Unable to retrieve the updated banner."
            ));

        String action = "BANNER_UPDATE";

        if (!oldBanner.isActive() && newBanner.isActive()) {
            action = "BANNER_ACTIVATE";
        } else if (oldBanner.isActive() && !newBanner.isActive()) {
            action = "BANNER_DEACTIVATE";
        }

        bannerRepository.insertAudit(
            empCode,
            action,
            id,
            toJson(oldBanner),
            toJson(newBanner)
        );
    }

    // Validation
    private void validateRequest(BannerRequest request) {

        if (request == null) {
            throw new IllegalArgumentException(
                "Banner details are required."
            );
        }

        if (request.messageEn() == null
                || request.messageEn().isBlank()) {

            throw new IllegalArgumentException(
                "English banner message is required."
            );
        }

        if (request.publicationDate() == null) {
            throw new IllegalArgumentException(
                "Publication start date is required."
            );
        }

        if (request.publicationEndDate() == null) {
            throw new IllegalArgumentException(
                "Publication end date is required."
            );
        }

        if (request.publicationEndDate()
                .isBefore(request.publicationDate())) {

            throw new IllegalArgumentException(
                "Publication end date cannot be earlier than start date."
            );
        }

        if (request.displayOrder() != null
                && request.displayOrder() < 0) {

            throw new IllegalArgumentException(
                "Display order cannot be negative."
            );
        }
    }

    // Convert banner data into JSON for audit logging
    private String toJson(BannerDto banner) {

        Map<String, Object> data = new LinkedHashMap<>();

        data.put("id", banner.id());
        data.put("message_en", banner.messageEn());
        data.put("message_hi", banner.messageHi());
        data.put("link_url", banner.linkUrl());

        data.put(
            "publication_date",
            banner.publicationDate() != null
                ? banner.publicationDate().toString()
                : null
        );

        data.put(
            "publication_end_date",
            banner.publicationEndDate() != null
                ? banner.publicationEndDate().toString()
                : null
        );

        data.put("is_active", banner.isActive());
        data.put("display_order", banner.displayOrder());
        data.put("created_by", banner.createdBy());
        data.put("created_at", banner.createdAt() != null
            ? banner.createdAt().toString()
            : null);
        data.put("updated_by", banner.updatedBy());
        data.put("updated_at", banner.updatedAt() != null
            ? banner.updatedAt().toString()
            : null);

        try {
            return objectMapper.writeValueAsString(data);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException(
                "Unable to create banner audit JSON.", ex
            );
        }
    }
}