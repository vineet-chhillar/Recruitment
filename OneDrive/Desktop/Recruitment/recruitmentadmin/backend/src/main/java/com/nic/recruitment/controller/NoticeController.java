
package com.nic.recruitment.controller;

import com.nic.recruitment.dto.NoticeDto;
import com.nic.recruitment.dto.EmployeeDto;
import com.nic.recruitment.dto.NoticeRequest;
import com.nic.recruitment.service.MasterDataService;
import com.nic.recruitment.service.NoticeService;

import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import com.nic.recruitment.dto.CategoryMasterDto;
import com.nic.recruitment.dto.LinkMasterDto;

@RestController
@RequestMapping("/api/notices")
public class NoticeController {

    private final NoticeService noticeService;

    private final MasterDataService masterDataService;

   public NoticeController(
        NoticeService noticeService,
        MasterDataService masterDataService) {

    this.noticeService = noticeService;
    this.masterDataService = masterDataService;
}

@GetMapping("/master/categories")
public ResponseEntity<List<CategoryMasterDto>> getCategories() {

    return ResponseEntity.ok(
        masterDataService.getCategories()
    );
}

@GetMapping("/master/links")
public ResponseEntity<List<LinkMasterDto>> getLinkMaster() {

    return ResponseEntity.ok(
        masterDataService.getLinks()
    );
}
// Public recruitment page: only currently valid notices
@GetMapping
public ResponseEntity<List<NoticeDto>> getPublicNotices() {

    System.out.println("Fetching public notices...");

    return ResponseEntity.ok(
        noticeService.getPublicNotices()
    );
}

// Admin page: all notices, including expired notices
@GetMapping("/admin")
public ResponseEntity<List<NoticeDto>> getAllNoticesForAdmin() {

    return ResponseEntity.ok(
        noticeService.getAllNoticesForAdmin()
    );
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

    //@GetMapping("/admin")
//public ResponseEntity<List<NoticeDto>> getAllNoticesForAdmin() {

  //  return ResponseEntity.ok(
    //    noticeService.getAllNoticesForAdmin()
    //);
//}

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
 System.out.println("Updating notice with ID: " + id);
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
