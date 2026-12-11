
package com.nic.recruitment.dto;

import java.time.LocalDate;

public record NoticeLinkDto(
    Long id,
    Long noticeId,
    String labelHi,
    String labelEn,
    String href,
    String type,
    LocalDate publicationDate,
    LocalDate publicationEndDate
) {}
