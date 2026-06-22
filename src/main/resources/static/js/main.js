// Nisum Ollama RAG Demo — Landing Page JS

document.addEventListener('DOMContentLoaded', () => {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    const uploadStatus = document.getElementById('uploadStatus');
    const fileList = document.getElementById('fileList');

    let uploadedFiles = [];

    // Click to browse
    dropZone.addEventListener('click', () => fileInput.click());

    // File selected
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            uploadFile(e.target.files[0]);
        }
    });

    // Drag & drop
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });

    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });

    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        if (e.dataTransfer.files.length > 0) {
            uploadFile(e.dataTransfer.files[0]);
        }
    });

    async function uploadFile(file) {
        if (!file.name.endsWith('.pdf')) {
            showStatus('❌ Please upload a PDF file only.', 'error');
            return;
        }

        showStatus('⏳ Uploading and processing...', 'success');

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/documents/upload', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();

            if (response.ok) {
                showStatus(`✅ ${result.message}`, 'success');
                uploadedFiles.push(file.name);
                updateFileList();
            } else {
                showStatus(`❌ ${result.message || 'Upload failed'}`, 'error');
            }
        } catch (err) {
            showStatus(`❌ Error: ${err.message}`, 'error');
        }
    }

    function showStatus(message, type) {
        uploadStatus.textContent = message;
        uploadStatus.className = `status ${type}`;
        uploadStatus.classList.remove('hidden');
    }

    function updateFileList() {
        if (uploadedFiles.length === 0) {
            fileList.innerHTML = '<li class="empty">No documents uploaded yet</li>';
            return;
        }
        fileList.innerHTML = uploadedFiles.map(f => `<li>${f}</li>`).join('');
    }
});
