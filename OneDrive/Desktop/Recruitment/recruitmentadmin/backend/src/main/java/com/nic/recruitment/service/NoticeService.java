
package com.nic.recruitment.service;

import com.nic.recruitment.dto.NoticeDto;
import com.nic.recruitment.dto.NoticeLinkDto;
import com.nic.recruitment.repository.NoticeRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import com.nic.recruitment.dto.NoticeRequest;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NoticeService {

    private final NoticeRepository noticeRepository;

    public NoticeService(NoticeRepository noticeRepository) {
        this.noticeRepository = noticeRepository;
    }

 public List<NoticeDto> getPublicNotices() {

    System.out.println("Fetching public notices from repository...");
    List<NoticeDto> notices =
        noticeRepository.findVisibleNotices();

    if (notices.isEmpty()) {
        return List.of();
    }

    List<Long> noticeIds = notices.stream()
        .map(NoticeDto::id)
        .toList();

    List<NoticeLinkDto> links =
        noticeRepository.findVisibleLinks(noticeIds);

    Map<Long, List<NoticeLinkDto>> linksByNotice =
        links.stream().collect(
            Collectors.groupingBy(NoticeLinkDto::noticeId)
        );

    return notices.stream()
        .map(notice -> new NoticeDto(
            notice.id(),
            notice.advertisementNo(),
            notice.titleHi(),
            notice.titleEn(),
            notice.categories(),
            notice.publicationDate(),
            notice.publicationEndDate(),
            notice.isActive(),
            linksByNotice.getOrDefault(
                notice.id(),
                List.of()
            )
        ))
        .toList();
}
@Transactional
public Long addNotice(
        NoticeRequest request,
        String empCode) {

    validateNoticeRequest(request);

    if (noticeRepository.existsAdvertisementNo(
            request.advertisementNo(),
            null)) {

        throw new IllegalArgumentException(
            "Advertisement Number already exists. Please enter a unique number."
        );
    }

    Long noticeId =
        noticeRepository.insertNotice(request, empCode);

    // Audit entry is part of the same transaction.
    noticeRepository.insertNoticeAudit(
        noticeId,
        request,
        empCode
    );

    return noticeId;
}
@Transactional
public void updateNotice(
        Long noticeId,
        NoticeRequest request,
        String empCode) {

    validateNoticeRequest(request);
if (request.isActive() == null) {
    throw new IllegalArgumentException(
        "Notice active status is required."
    );
}
    // Lock the existing row and capture its previous values.
    String oldData =
        noticeRepository.findNoticeForUpdate(noticeId);

    if (oldData == null) {
        throw new IllegalArgumentException(
            "Notice not found with ID: " + noticeId
        );
    }

    if (oldData == null)
         {
          throw new IllegalArgumentException("Notice not found with ID: " + noticeId);
         }

// Check duplicate advertisement number, excluding this notice.
if (noticeRepository.existsAdvertisementNo(
        request.advertisementNo(),
        noticeId)) {

    throw new IllegalArgumentException(
        "Advertisement Number already exists. Please enter a unique number."
    );
}

    // Update only the notice record.
    int updatedRows = noticeRepository.updateNotice(
        noticeId,
        request,
        empCode
    );

    if (updatedRows != 1) {
        throw new IllegalStateException(
            "Unable to update notice with ID: " + noticeId
        );
    }

    // Record old and new values in the same transaction.
    noticeRepository.insertNoticeUpdateAudit(
        noticeId,
        oldData,
        request,
        empCode
    );
}
public List<NoticeDto> getAllNoticesForAdmin() {

    List<NoticeDto> notices =
        noticeRepository.findAllNoticesForAdmin();

    if (notices.isEmpty()) {
        return List.of();
    }

    List<Long> noticeIds = notices.stream()
        .map(NoticeDto::id)
        .toList();

    List<NoticeLinkDto> links =
        noticeRepository.findAllLinksForAdmin(noticeIds);

    Map<Long, List<NoticeLinkDto>> linksByNotice =
        links.stream().collect(
            Collectors.groupingBy(NoticeLinkDto::noticeId)
        );

        //
System.out.println("Admin notices count: " + notices.size());

 noticeIds = notices.stream()
    .map(NoticeDto::id)
    .toList();

System.out.println("Notice IDs: " + noticeIds);

links =
    noticeRepository.findAllLinksForAdmin(noticeIds);

System.out.println("Admin links count: " + links.size());
        //
    return notices.stream()
        .map(notice -> new NoticeDto(
            notice.id(),
            notice.advertisementNo(),
            notice.titleHi(),
            notice.titleEn(),
            notice.categories(),
            notice.publicationDate(),
            notice.publicationEndDate(),
            notice.isActive(),
            linksByNotice.getOrDefault(
                notice.id(),
                List.of()
            )
        ))
        .toList();
}
private void validateNoticeRequest(NoticeRequest request) {

    if (request == null) {
        throw new IllegalArgumentException(
            "Notice details are required."
        );
    }

    if (request.advertisementNo() == null ||
        request.advertisementNo().isBlank()) {

    throw new IllegalArgumentException(
        "Advertisement Number is mandatory."
    );
}

    if (request.titleEn() == null ||
            request.titleEn().isBlank()) {
        throw new IllegalArgumentException(
            "English notice title is required."
        );
    }

    if (request.titleHi() == null ||
            request.titleHi().isBlank()) {
        throw new IllegalArgumentException(
            "Hindi notice title is required."
        );
    }

    if (request.publicationDate() == null) {
        throw new IllegalArgumentException(
            "Publication start date is required."
        );
    }

    if (request.publicationEndDate() != null &&
            request.publicationEndDate()
                .isBefore(request.publicationDate())) {
        throw new IllegalArgumentException(
            "Publication end date cannot be before start date."
        );
    }

    if (request.categories() != null &&
            !request.categories().isArray()) {
        throw new IllegalArgumentException(
            "Categories must be a JSON array."
        );
    }
}
}
