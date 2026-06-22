package com.example.ai_demo.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.client.advisor.QuestionAnswerAdvisor;
import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class RagChatService {

    private final ChatClient chatClient;
    private final VectorStore vectorStore;

    public String askQuestion(String question) {

        log.info("🔍 RAG Query: {}", question);

        return chatClient.prompt()
                .user(question)
                .advisors(advisor -> advisor
                        .param("vectorStore", vectorStore)
                )
                .advisors(List.of(
                        QuestionAnswerAdvisor.builder(vectorStore)
                                .searchRequest(
                                        SearchRequest.builder()
                                                .query(question)
                                                .topK(4)
                                                .build()
                                )
                                .build()
                ))
                .call()
                .content();
    }
}