package com.nic.recruitment.dto;

import java.time.LocalDate;

public record BannerRequest(
    String messageEn,
    String messageHi,
    String linkUrl,
    LocalDate publicationDate,
    LocalDate publicationEndDate,
    Boolean isActive,
    Integer displayOrder
) {
}