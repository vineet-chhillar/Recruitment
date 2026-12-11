package com.nic.recruitment.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class LinkFileStorageService {

    private final Path uploadDirectory;

    public LinkFileStorageService(
            
        @Value("${recruitment.files.link-upload-dir}")
            
            String uploadDirectory) {

        this.uploadDirectory = Path.of(uploadDirectory)
            .toAbsolutePath()
            .normalize();
    }

    public String storePdf(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException(
                "Please upload a PDF file."
            );
        }

        String originalName = file.getOriginalFilename();

        if (originalName == null ||
                !originalName.toLowerCase().endsWith(".pdf")) {

            throw new IllegalArgumentException(
                "Only PDF files are allowed."
            );
        }

        try {
            byte[] content = file.getBytes();

            // Check the actual PDF signature.
            if (content.length < 5 ||
                    content[0] != '%' ||
                    content[1] != 'P' ||
                    content[2] != 'D' ||
                    content[3] != 'F' ||
                    content[4] != '-') {

                throw new IllegalArgumentException(
                    "The uploaded file is not a valid PDF."
                );
            }

            Files.createDirectories(uploadDirectory);

            String fileName =
                UUID.randomUUID() + ".pdf";

            Path target = uploadDirectory
                .resolve(fileName)
                .normalize();

            if (!target.startsWith(uploadDirectory)) {
                throw new IllegalArgumentException(
                    "Invalid file path."
                );
            }

            Files.write(target, content);

            //return "/recruitment-files/links/" + fileName;
            return "/documents/" + fileName;
                   

        } catch (IOException ex) {
            throw new IllegalStateException(
                "Unable to store the uploaded PDF.",
                ex
            );
        }
    }
}