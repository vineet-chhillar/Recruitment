package com.nic.recruitment.service;

import com.nic.recruitment.dto.LinkDetailsDto;
import com.nic.recruitment.dto.NoticeLinkDto;
import com.nic.recruitment.repository.NoticeRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;

@Service
public class LinkService {

    private final NoticeRepository noticeRepository;
    private final LinkFileStorageService fileStorageService;

    public LinkService(
            NoticeRepository noticeRepository,
            LinkFileStorageService fileStorageService) {

        this.noticeRepository = noticeRepository;
        this.fileStorageService = fileStorageService;
    }

    public List<NoticeLinkDto> getAdminLinks(Long noticeId) {

        if (!noticeRepository.existsNotice(noticeId)) {
            throw new IllegalArgumentException(
                "Notice not found with ID: " + noticeId
            );
        }

        return noticeRepository.findAllLinksForAdmin(noticeId);
    }

    public List<NoticeLinkDto> getExternalOptions() {
        return noticeRepository.findAllExternalLinks();
    }

    @Transactional
    public Long addLink(
            Long noticeId,
            String labelHi,
            String labelEn,
            String linkType,
            MultipartFile file,
            String href,
            LocalDate publicationDate,
            LocalDate publicationEndDate,
            Boolean isActive,
            String empCode) {

        validateNotice(noticeId);

        validateCommonFields(
            labelHi,
            labelEn,
            publicationDate,
            publicationEndDate
        );

        validateLinkType(linkType);

        String finalHref;

        if ("pdf".equals(linkType)) {

            if (file == null || file.isEmpty()) {
                throw new IllegalArgumentException(
                    "Please upload the PDF file."
                );
            }

            finalHref = fileStorageService.storePdf(file);

        } else {

    if (href == null || href.isBlank()) {
        throw new IllegalArgumentException(
            "Please select an existing external link."
        );
    }

    finalHref = href.trim();

    if (!noticeRepository.existsExternalLinkHref(finalHref)) {
        throw new IllegalArgumentException(
            "The selected external link does not exist."
        );
    }
}

        Boolean activeStatus =
            isActive == null ? Boolean.TRUE : isActive;

        Long linkId = noticeRepository.insertLink(
            noticeId,
            labelHi.trim(),
            labelEn.trim(),
            finalHref,
            linkType,
            publicationDate,
            publicationEndDate,
            activeStatus,
            empCode
        );

        noticeRepository.insertLinkAudit(
            linkId,
            noticeId,
            labelHi.trim(),
            labelEn.trim(),
            finalHref,
            linkType,
            publicationDate,
            publicationEndDate,
            activeStatus,
            empCode
        );

        return linkId;
    }

    @Transactional
    public void updateLink(
            Long linkId,
            String labelHi,
            String labelEn,
            MultipartFile file,
            String href,
            LocalDate publicationDate,
            LocalDate publicationEndDate,
            Boolean isActive,
            String empCode) {

        validateCommonFields(
            labelHi,
            labelEn,
            publicationDate,
            publicationEndDate
        );

        if (linkId == null || linkId <= 0) {
    throw new IllegalArgumentException("Invalid link ID.");
}

        if (isActive == null) {
            throw new IllegalArgumentException(
                "Link active status is required."
            );
        }

        LinkDetailsDto oldLink =
            noticeRepository.findLinkForUpdate(linkId);

        if (oldLink == null) {
            throw new IllegalArgumentException(
                "Link not found with ID: " + linkId
            );
        }

        String finalHref;

        if ("pdf".equals(oldLink.linkType())) {

            if (file != null && !file.isEmpty()) {
                finalHref = fileStorageService.storePdf(file);
            } else {
                finalHref = oldLink.href();
            }

        } else {

    if (href == null || href.isBlank()) {
        throw new IllegalArgumentException(
            "Please select an external link."
        );
    }

    finalHref = href.trim();

    if (!noticeRepository.existsExternalLinkHref(finalHref)) {
        throw new IllegalArgumentException(
            "The selected external link does not exist."
        );
    }
}

        int updatedRows = noticeRepository.updateLink(
            linkId,
            labelHi.trim(),
            labelEn.trim(),
            finalHref,
            publicationDate,
            publicationEndDate,
            isActive,
            empCode
        );

        if (updatedRows != 1) {
            throw new IllegalStateException(
                "Unable to update link with ID: " + linkId
            );
        }

        noticeRepository.insertLinkUpdateAudit(
            linkId,
            oldLink.oldData(),
            labelHi.trim(),
            labelEn.trim(),
            finalHref,
            publicationDate,
            publicationEndDate,
            isActive,
            empCode
        );
    }

    private void validateNotice(Long noticeId) {

        if (noticeId == null ||
                !noticeRepository.existsNotice(noticeId)) {

            throw new IllegalArgumentException(
                "Invalid advertisement selected."
            );
        }
    }

    private void validateCommonFields(
            String labelHi,
            String labelEn,
            LocalDate publicationDate,
            LocalDate publicationEndDate) {

        if (labelHi == null || labelHi.isBlank()) {
            throw new IllegalArgumentException(
                "Hindi label is required."
            );
        }

        if (labelEn == null || labelEn.isBlank()) {
            throw new IllegalArgumentException(
                "English label is required."
            );
        }

        if (publicationDate == null) {
            throw new IllegalArgumentException(
                "Publication date is required."
            );
        }

        if (publicationEndDate == null) {
            throw new IllegalArgumentException(
                "Publication end date is required."
            );
        }

        if (publicationEndDate.isBefore(publicationDate)) {
            throw new IllegalArgumentException(
                "Publication end date cannot be before publication date."
            );
        }
    }

    private void validateLinkType(String linkType) {

        if (!"pdf".equals(linkType) &&
                !"external".equals(linkType)) {

            throw new IllegalArgumentException(
                "Link type must be either pdf or external."
            );
        }
    }
}