package com.example.ai_demo.controller;

import com.example.ai_demo.service.DocumentIngestionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentIngestionService ingestionService;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadPdf(@RequestParam("file") MultipartFile file) {
        try {
            DocumentIngestionService.IngestionResult result = ingestionService.ingestPdf(file);
            return ResponseEntity.ok(new ApiResponse("success",
                    String.format("✅ '%s' ingested — %d pages → %d chunks stored.",
                            result.filename(), result.pages(), result.chunks())));
        } catch (Exception e) {
            return ResponseEntity.internalServerError()
                    .body(new ApiResponse("error", "Failed: " + e.getMessage()));
        }
    }

    @GetMapping("/list")
    public List<String> listDocuments() {
        return ingestionService.getUploadedDocuments();
    }

    public record ApiResponse(String status, String message) {}
}
