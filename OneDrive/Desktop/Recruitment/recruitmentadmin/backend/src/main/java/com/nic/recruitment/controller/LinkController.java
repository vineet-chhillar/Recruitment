package com.nic.recruitment.controller;

import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.dto.NoticeLinkDto;
import com.nic.recruitment.service.LinkService;

import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class LinkController {

    private final LinkService linkService;

    public LinkController(LinkService linkService) {
        this.linkService = linkService;
    }

    private EmployeeDto getEmployee(Authentication authentication) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof EmployeeDto employee)) {
            return null;
        }

        return employee;
    }

    // All links for a selected advertisement, including inactive links.
    @GetMapping("/notices/{noticeId}/links/admin")
    public ResponseEntity<?> getAdminLinks(
            @PathVariable Long noticeId) {

        try {
            return ResponseEntity.ok(
                linkService.getAdminLinks(noticeId)
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }

    // All existing external links, including inactive and expired links.
    @GetMapping("/links/external-options")
    public ResponseEntity<List<NoticeLinkDto>> getExternalOptions() {

        return ResponseEntity.ok(
            linkService.getExternalOptions()
        );
    }

    // Add PDF or external link.
    @PostMapping(
        value = "/notices/{noticeId}/links",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> addLink(
            @PathVariable Long noticeId,

            @RequestParam String labelHi,
            @RequestParam String labelEn,
            @RequestParam String linkType,

            @RequestParam(required = false)
            MultipartFile file,

            @RequestParam(required = false)
            String href,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate publicationDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate publicationEndDate,

            @RequestParam(required = false)
            Boolean isActive,

            Authentication authentication) {

        EmployeeDto employee = getEmployee(authentication);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

if (file != null && !file.isEmpty()) {
    System.out.println("========== PDF UPLOAD DEBUG ==========");
    System.out.println("Original filename: " + file.getOriginalFilename());
    System.out.println("Content type: " + file.getContentType());
    System.out.println("File size: " + file.getSize());
    System.out.println("======================================");
}

        try {
            Long linkId = linkService.addLink(
                noticeId,
                labelHi,
                labelEn,
                linkType,
                file,
                href,
                publicationDate,
                publicationEndDate,
                isActive,
                employee.empCode()
            );

            return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of(
                    "message", "Link added successfully.",
                    "id", linkId
                ));

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }

    // Update an existing link. Link type and notice association remain fixed.
    @PutMapping(
        value = "/links/{linkId}",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<?> updateLink(
            @PathVariable Long linkId,

            @RequestParam String labelHi,
            @RequestParam String labelEn,

            @RequestParam(required = false)
            MultipartFile file,

            @RequestParam(required = false)
            String href,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate publicationDate,

            @RequestParam
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE)
            LocalDate publicationEndDate,

            @RequestParam Boolean isActive,

            Authentication authentication) {

        EmployeeDto employee = getEmployee(authentication);

        if (employee == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

        try {
            linkService.updateLink(
                linkId,
                labelHi,
                labelEn,
                file,
                href,
                publicationDate,
                publicationEndDate,
                isActive,
                employee.empCode()
            );

            return ResponseEntity.ok(
                Map.of("message", "Link updated successfully.")
            );

        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }
}