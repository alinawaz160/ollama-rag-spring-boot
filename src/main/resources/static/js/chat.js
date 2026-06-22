// Nisum Ollama RAG Demo — Chat Interface JS

document.addEventListener('DOMContentLoaded', () => {
    loadDocuments();
});

document.addEventListener('DOMContentLoaded', () => {
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatMessages = document.getElementById('chatMessages');
    const ragToggle = document.getElementById('ragToggle');

    // Auto-resize textarea
    messageInput.addEventListener('input', () => {
        messageInput.style.height = 'auto';
        messageInput.style.height = Math.min(messageInput.scrollHeight, 120) + 'px';
    });

    // Send on Enter (Shift+Enter for new line)
    messageInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    sendBtn.addEventListener('click', sendMessage);
});

async function loadDocuments() {
    try {
        const response = await fetch('/api/documents/list');
        const docs = await response.json();

        const docList = document.getElementById('docList');

        if (!docs || docs.length === 0) {
            docList.innerHTML = '<li class="empty">No documents loaded</li>';
            return;
        }

        docList.innerHTML = docs.map(doc =>
            `<li class="doc-item">📄 ${doc}</li>`
        ).join('');

    } catch (error) {
        console.error('Failed to load documents:', error);
    }
}

function setQuestion(text) {
    const input = document.getElementById('messageInput');
    input.value = text;
    input.focus();
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 120) + 'px';
}

async function sendMessage() {
    const messageInput = document.getElementById('messageInput');
    const sendBtn = document.getElementById('sendBtn');
    const chatMessages = document.getElementById('chatMessages');
    const ragToggle = document.getElementById('ragToggle');

    const question = messageInput.value.trim();
    if (!question) return;

    // Add user message
    addMessage(question, 'user');
    messageInput.value = '';
    messageInput.style.height = 'auto';
    sendBtn.disabled = true;

    // Show typing indicator
    const typingId = addTypingIndicator();

    try {
        const endpoint = ragToggle.checked ? '/api/rag/ask' : '/api/rag/ask-raw';
        const response = await fetch(`${endpoint}?question=${encodeURIComponent(question)}`);

        if (!response.ok) throw new Error('Failed to get response');

        const data = await response.json();

        // Remove typing indicator
        removeTypingIndicator(typingId);

        // Add bot response
        const answer = data.answer || data;
        addMessage(answer, 'bot', ragToggle.checked);

    } catch (err) {
        removeTypingIndicator(typingId);
        addMessage(`❌ Error: ${err.message}. Make sure Ollama is running and documents are uploaded.`, 'bot');
    } finally {
        sendBtn.disabled = false;
    }
}

function addMessage(text, sender, ragEnabled = true) {
    const chatMessages = document.getElementById('chatMessages');

    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}-message`;

    const avatar = document.createElement('div');
    avatar.className = 'avatar';
    avatar.textContent = sender === 'user' ? '👤' : '🤖';

    const content = document.createElement('div');
    content.className = 'content';

    // Format text with basic markdown
    let formattedText = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code style="background:#f1f3f4;padding:2px 6px;border-radius:4px;font-size:0.9em;">$1</code>')
        .replace(/\n/g, '<br>');

    content.innerHTML = formattedText;

    if (sender === 'bot' && ragEnabled) {
        const ragBadge = document.createElement('div');
        ragBadge.style.cssText = 'margin-top:8px;font-size:0.75rem;color:#34a853;display:flex;align-items:center;gap:4px;';
        ragBadge.innerHTML = '📚 Answered using your documents';
        content.appendChild(ragBadge);
    }

    messageDiv.appendChild(avatar);
    messageDiv.appendChild(content);
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

function addTypingIndicator() {
    const chatMessages = document.getElementById('chatMessages');
    const id = 'typing-' + Date.now();

    const typingDiv = document.createElement('div');
    typingDiv.id = id;
    typingDiv.className = 'message bot-message typing';
    typingDiv.innerHTML = `
        <div class="avatar">🤖</div>
        <div class="content">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
        </div>
    `;

    chatMessages.appendChild(typingDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;

    return id;
}

function removeTypingIndicator(id) {
    const el = document.getElementById(id);
    if (el) el.remove();
}
