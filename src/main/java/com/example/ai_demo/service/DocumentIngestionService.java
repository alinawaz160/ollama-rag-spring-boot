package com.example.ai_demo.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.document.Document;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.reader.pdf.PagePdfDocumentReader;
import org.springframework.ai.reader.pdf.config.PdfDocumentReaderConfig;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentIngestionService {

    private final VectorStore vectorStore;

    private static final int CHUNK_SIZE = 500;

    private final List<String> uploadedDocs = new ArrayList<>();

    public IngestionResult ingestPdf(MultipartFile file) throws IOException {
        String filename = file.getOriginalFilename();
        log.info("📄 Ingesting document: {}", filename);

        Path tempFile = Files.createTempFile("upload-", "-" + filename);
        uploadedDocs.add(filename);
        file.transferTo(tempFile);

        Resource resource = new org.springframework.core.io.FileSystemResource(tempFile);

        var config = PdfDocumentReaderConfig.builder().build();

        PagePdfDocumentReader reader = new PagePdfDocumentReader(resource, config);
        List<Document> documents = reader.get();

        TokenTextSplitter splitter = TokenTextSplitter.builder()
                .withChunkSize(CHUNK_SIZE)
                .build();

        List<Document> chunks = splitter.split(documents);

        chunks.forEach(chunk -> {
            chunk.getMetadata().put("source", filename);
        });

        vectorStore.add(chunks);

        Files.deleteIfExists(tempFile);

        log.info("✅ Stored {} chunks for {}", chunks.size(), filename);

        return new IngestionResult(filename, documents.size(), chunks.size());
    }

    public List<String> getUploadedDocuments() {
        return uploadedDocs;
    }

    public record IngestionResult(String filename, int pages, int chunks) {}
}