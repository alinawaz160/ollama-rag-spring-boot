package com.example.ai_demo.config;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class ChatClientConfig {

    @Bean
    public ChatClient chatClient(ChatClient.Builder builder) {
        return builder
                .defaultSystem("""
                    You are a helpful internal policy assistant for Nisum.
                    Answer questions based ONLY on the provided document context.
                    If the answer is not in the documents, say:
                    "I don't have that information in the uploaded documents."
                    Be concise and cite the source document when possible.
                """)
                .build();
    }
}