package com.nic.recruitment.dto;

import java.time.LocalDate;

public record LinkDetailsDto(
    Long id,
    Long noticeId,
    String labelHi,
    String labelEn,
    String href,
    String linkType,
    LocalDate publicationDate,
    LocalDate publicationEndDate,
    Boolean isActive,
    String oldData
) {}