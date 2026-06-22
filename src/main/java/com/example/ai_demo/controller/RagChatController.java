package com.example.ai_demo.controller;

import com.example.ai_demo.service.RagChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/rag")
@RequiredArgsConstructor
public class RagChatController {

    private final RagChatService ragChatService;

    @GetMapping("/ask")
    public ChatResponse ask(@RequestParam String question) {
        String answer = ragChatService.askQuestion(question);
        return new ChatResponse(question, answer, true);
    }

    @GetMapping("/ask-raw")
    public String askRaw(@RequestParam String question) {
        return ragChatService.askQuestion(question);
    }

    public record ChatResponse(String question, String answer, boolean ragEnabled) {}
}

