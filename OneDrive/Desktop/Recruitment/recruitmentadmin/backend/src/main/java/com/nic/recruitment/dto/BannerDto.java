package com.nic.recruitment.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record BannerDto(
    Long id,
    String messageEn,
    String messageHi,
    String linkUrl,
    LocalDate publicationDate,
    LocalDate publicationEndDate,
    Boolean isActive,
    Integer displayOrder,
    String createdBy,
    LocalDateTime createdAt,
    String updatedBy,
    LocalDateTime updatedAt
) {
}