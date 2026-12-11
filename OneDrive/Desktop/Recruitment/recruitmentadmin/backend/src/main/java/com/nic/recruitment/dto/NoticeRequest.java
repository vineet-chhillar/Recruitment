package com.nic.recruitment.dto;

import tools.jackson.databind.JsonNode;
import java.time.LocalDate;

public record NoticeRequest(
    String advertisementNo,
    String titleHi,
    String titleEn,
    JsonNode categories,
    LocalDate publicationDate,
    LocalDate publicationEndDate,
    Boolean isActive
) {}