
package com.nic.recruitment.controller;

import com.nic.recruitment.dto.NoticeDto;
import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.dto.NoticeRequest;
import com.nic.recruitment.service.NoticeService;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notices")
public class NoticeController {

    private final NoticeService noticeService;

    public NoticeController(NoticeService noticeService) {
        this.noticeService = noticeService;
    }

    @GetMapping
    public ResponseEntity<List<NoticeDto>> getNotices() {

        List<NoticeDto> notices = noticeService.getNotices();

        return ResponseEntity.ok(notices);
    }

    @PostMapping
    public ResponseEntity<?> addNotice(
            @RequestBody NoticeRequest request,
            Authentication authentication) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof EmployeeDto employee)) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

        try {
            Long noticeId = noticeService.addNotice(
                request,
                employee.empCode()
            );

            return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(Map.of(
                    "message", "Notice added successfully.",
                    "id", noticeId
                ));

        } catch (IllegalArgumentException ex) {

            return ResponseEntity
                .badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/admin")
public ResponseEntity<List<NoticeDto>> getAllNoticesForAdmin() {

    return ResponseEntity.ok(
        noticeService.getAllNoticesForAdmin()
    );
}

    @PutMapping("/{id}")
    public ResponseEntity<?> updateNotice(
            @PathVariable Long id,
            @RequestBody NoticeRequest request,
            Authentication authentication) {

        if (authentication == null ||
                !(authentication.getPrincipal() instanceof EmployeeDto employee)) {

            return ResponseEntity
                .status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("message", "Not authenticated."));
        }

        try {
            noticeService.updateNotice(
                id,
                request,
                employee.empCode()
            );

            return ResponseEntity.ok(
                Map.of("message", "Notice updated successfully.")
            );

        } catch (IllegalArgumentException ex) {

            return ResponseEntity
                .badRequest()
                .body(Map.of("message", ex.getMessage()));
        }
    }
}
