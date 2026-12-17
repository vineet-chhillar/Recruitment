package com.nic.recruitment.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.FileAlreadyExistsException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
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
            "Please upload the PDF file."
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
        // Preserve the original filename.
        String fileName = Paths.get(
            originalName.replace("\\", "/")
        ).getFileName().toString();

        byte[] content = file.getBytes();

        // Validate PDF signature.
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

        Path target = uploadDirectory
            .resolve(fileName)
            .normalize();

        if (!target.startsWith(uploadDirectory.normalize())) {
            throw new IllegalArgumentException(
                "Invalid file path."
            );
        }

        // Do not overwrite an existing document.
        Files.write(
            target,
            content,
            StandardOpenOption.CREATE_NEW,
            StandardOpenOption.WRITE
        );

        return "/documents/" + fileName;

    } catch (FileAlreadyExistsException ex) {

        throw new IllegalArgumentException(
            "A file with this name already exists. " +
            "Please rename the PDF before uploading."
        );

    } catch (IOException ex) {

        throw new IllegalStateException(
            "Unable to store the uploaded PDF.",
            ex
        );
    }
}

}