document.addEventListener('DOMContentLoaded', () => {
    const loginBtn = document.getElementById('loginBtn');
    const adminPassword = document.getElementById('adminPassword');
    const authCard = document.getElementById('authCard');
    const dashboardCard = document.getElementById('dashboardCard');
    const messagesContainer = document.getElementById('messagesContainer');
    const errorMsg = document.getElementById('errorMsg');
    const logoutBtn = document.getElementById('logoutBtn');

    // Check if already logged in (using localStorage for simple MVP)
    const savedToken = localStorage.getItem('dedal_admin_token');
    if (savedToken) {
        fetchMessages(savedToken);
    }

    loginBtn.addEventListener('click', () => {
        const password = adminPassword.value.trim();
        if (!password) {
            errorMsg.textContent = 'Por favor, ingresa la contraseña.';
            return;
        }

        loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Validando...';
        loginBtn.disabled = true;

        fetchMessages(password, true);
    });

    // Enter key support
    adminPassword.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            loginBtn.click();
        }
    });

    logoutBtn.addEventListener('click', () => {
        localStorage.removeItem('dedal_admin_token');
        dashboardCard.classList.add('hidden');
        authCard.classList.remove('hidden');
        adminPassword.value = '';
        errorMsg.textContent = '';
        messagesContainer.innerHTML = '<div class="loading-spinner"><i class="fas fa-spinner fa-spin"></i> Cargando mensajes...</div>';
    });

    async function fetchMessages(token, isLogin = false) {
        try {
            const response = await fetch('/api/messages', {
                method: 'GET',
                headers: {
                    'Authorization': token
                }
            });

            const data = await response.json();

            if (response.ok && data.success) {
                // Save token so we don't have to login every refresh
                localStorage.setItem('dedal_admin_token', token);

                // Switch view
                authCard.classList.add('hidden');
                dashboardCard.classList.remove('hidden');

                renderMessages(data.messages);
            } else {
                throw new Error(data.error || 'Contraseña incorrecta');
            }
        } catch (error) {
            if (isLogin) {
                errorMsg.textContent = 'Contraseña incorrecta, inténtalo de nuevo.';
                loginBtn.innerHTML = 'Acceder';
                loginBtn.disabled = false;
            } else {
                // If saved token was invalid
                localStorage.removeItem('dedal_admin_token');
            }
        }
    }

    function renderMessages(messages) {
        if (!messages || messages.length === 0) {
            messagesContainer.innerHTML = '<p class="no-messages"><i class="fas fa-envelope-open-text"></i> No hay mensajes por el momento.</p>';
            return;
        }

        let html = '';
        messages.forEach(msg => {
            const dateObj = new Date(msg.date);
            const formattedDate = dateObj.toLocaleDateString('es-MX', {
                weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
                hour: '2-digit', minute: '2-digit'
            });

            html += `
                <div class="message-card">
                    <div class="msg-header">
                        <h4><i class="fas fa-user-circle"></i> ${escapeHtml(msg.nombre)}</h4>
                        <span class="msg-date">${formattedDate}</span>
                    </div>
                    <a href="mailto:${escapeHtml(msg.email)}" class="msg-email"><i class="fas fa-envelope"></i> ${escapeHtml(msg.email)}</a>
                    <div class="msg-body">
                        <p>${escapeHtml(msg.mensaje).replace(/\n/g, '<br>')}</p>
                    </div>
                </div>
            `;
        });

        messagesContainer.innerHTML = html;
    }

    // Utility to prevent XSS
    function escapeHtml(unsafe) {
        return (unsafe || '').toString()
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
