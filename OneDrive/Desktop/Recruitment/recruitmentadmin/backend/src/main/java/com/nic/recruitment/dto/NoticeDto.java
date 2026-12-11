package com.nic.recruitment.dto;

import java.time.LocalDate;
import java.util.List;

public record NoticeDto(
    Long id,
    String advertisementNo,
    String titleHi,
    String titleEn,
    String categories,
    LocalDate publicationDate,
    LocalDate publicationEndDate,
    Boolean isActive,
    List<NoticeLinkDto> links
) {}