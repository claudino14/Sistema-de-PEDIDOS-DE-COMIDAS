/**
 * Sistema de Autenticação
 * Login, Registro, Logout e Recuperação de Senha
 * Sistema de Pedidos de Comida Online
 */

const Auth = {
    // URL da API
    apiUrl: '../backend/api/',
    
    /**
     * Inicializar sistema de autenticação
     */
    init: function() {
        this.setupEventListeners();
        this.checkAuthStatus();
    },
    
    /**
     * Configurar event listeners
     */
    setupEventListeners: function() {
        // Botão de login
        const loginBtn = document.getElementById('loginBtn');
        if (loginBtn) {
            loginBtn.addEventListener('click', () => this.showLoginModal());
        }
        
        // Fechar modal de login
        const closeLoginModal = document.getElementById('closeLoginModal');
        if (closeLoginModal) {
            closeLoginModal.addEventListener('click', () => this.hideLoginModal());
        }
        
        // Fechar modal ao clicar fora
        const loginModal = document.getElementById('loginModal');
        if (loginModal) {
            loginModal.addEventListener('click', (e) => {
                if (e.target === loginModal) {
                    this.hideLoginModal();
                }
            });
        }
        
        // Formulário de login
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }
        
        // Formulário de registro
        const registerForm = document.getElementById('registerForm');
        if (registerForm) {
            registerForm.addEventListener('submit', (e) => this.handleRegister(e));
        }
        
        // Botão de logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.handleLogout());
        }
    },
    
    /**
     * Verificar status de autenticação
     */
    checkAuthStatus: function() {
        const user = this.getCurrentUser();
        const loginBtn = document.getElementById('loginBtn');
        const userInfo = document.getElementById('userInfo');
        const userName = document.getElementById('userName');
        const ordersLink = document.getElementById('ordersLink');
        const adminLink = document.getElementById('adminLink');
        
        if (user) {
            // Usuário está logado
            if (loginBtn) loginBtn.style.display = 'none';
            if (userInfo) userInfo.style.display = 'flex';
            if (userName) userName.textContent = user.name;
            if (ordersLink) ordersLink.style.display = 'flex';
            
            // Verificar se é admin
            if (user.user_type === 'admin') {
                if (adminLink) adminLink.style.display = 'flex';
            }
        } else {
            // Usuário não está logado
            if (loginBtn) loginBtn.style.display = 'block';
            if (userInfo) userInfo.style.display = 'none';
            if (ordersLink) ordersLink.style.display = 'none';
            if (adminLink) adminLink.style.display = 'none';
        }
    },
    
    /**
     * Obter usuário atual do localStorage
     */
    getCurrentUser: function() {
        const user = localStorage.getItem('currentUser');
        return user ? JSON.parse(user) : null;
    },
    
    /**
     * Mostrar modal de login
     */
    showLoginModal: function() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.add('active');
        }
    },
    
    /**
     * Esconder modal de login
     */
    hideLoginModal: function() {
        const modal = document.getElementById('loginModal');
        if (modal) {
            modal.classList.remove('active');
        }
    },
    
    /**
     * Lidar com login
     */
    handleLogin: async function(e) {
        e.preventDefault();
        
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        if (!email || !password) {
            I18n.showToast(I18n.t('error_required'), 'error');
            return;
        }
        
        try {
            const response = await fetch(this.apiUrl + 'auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'login',
                    email: email,
                    password: password
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                // Salvar usuário no localStorage
                localStorage.setItem('currentUser', JSON.stringify(data.user));
                
                I18n.showToast(I18n.t('login_success'), 'success');
                this.hideLoginModal();
                this.checkAuthStatus();
                
                // Redirecionar se necessário
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1000);
            } else {
                I18n.showToast(data.message || I18n.t('error_login'), 'error');
            }
        } catch (error) {
            console.error('Login error:', error);
            I18n.showToast(I18n.t('error_network'), 'error');
        }
    },
    
    /**
     * Lidar com registro
     */
    handleRegister: async function(e) {
        e.preventDefault();
        
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const phone = document.getElementById('registerPhone').value;
        const address = document.getElementById('registerAddress').value;
        const city = document.getElementById('registerCity').value;
        
        // Validações
        if (!name || !email || !password) {
            I18n.showToast(I18n.t('error_required'), 'error');
            return;
        }
        
        if (password !== confirmPassword) {
            I18n.showToast('As senhas não coincidem', 'error');
            return;
        }
        
        if (password.length < 6) {
            I18n.showToast('A senha deve ter pelo menos 6 caracteres', 'error');
            return;
        }
        
        try {
            const response = await fetch(this.apiUrl + 'auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'register',
                    name: name,
                    email: email,
                    password: password,
                    phone: phone,
                    address: address,
                    city: city
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                I18n.showToast(I18n.t('register_success'), 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
            } else {
                I18n.showToast(data.message || I18n.t('error_generic'), 'error');
            }
        } catch (error) {
            console.error('Register error:', error);
            I18n.showToast(I18n.t('error_network'), 'error');
        }
    },
    
    /**
     * Lidar com logout
     */
    handleLogout: function() {
        // Remover usuário do localStorage
        localStorage.removeItem('currentUser');
        
        I18n.showToast(I18n.t('logout_success'), 'success');
        this.checkAuthStatus();
        
        // Redirecionar para home
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1000);
    },
    
    /**
     * Recuperar senha
     */
    forgotPassword: async function(email) {
        if (!email) {
            I18n.showToast(I18n.t('error_required'), 'error');
            return;
        }
        
        try {
            const response = await fetch(this.apiUrl + 'auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'forgot_password',
                    email: email
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                I18n.showToast('Link de recuperação enviado para seu e-mail', 'success');
            } else {
                I18n.showToast(data.message || I18n.t('error_generic'), 'error');
            }
        } catch (error) {
            console.error('Forgot password error:', error);
            I18n.showToast(I18n.t('error_network'), 'error');
        }
    },
    
    /**
     * Redefinir senha
     */
    resetPassword: async function(token, newPassword, confirmPassword) {
        if (newPassword !== confirmPassword) {
            I18n.showToast('As senhas não coincidem', 'error');
            return false;
        }
        
        if (newPassword.length < 6) {
            I18n.showToast('A senha deve ter pelo menos 6 caracteres', 'error');
            return false;
        }
        
        try {
            const response = await fetch(this.apiUrl + 'auth.php', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    action: 'reset_password',
                    token: token,
                    password: newPassword
                })
            });
            
            const data = await response.json();
            
            if (data.success) {
                I18n.showToast('Senha redefinida com sucesso!', 'success');
                setTimeout(() => {
                    window.location.href = 'login.html';
                }, 1500);
                return true;
            } else {
                I18n.showToast(data.message || I18n.t('error_generic'), 'error');
                return false;
            }
        } catch (error) {
            console.error('Reset password error:', error);
            I18n.showToast(I18n.t('error_network'), 'error');
            return false;
        }
    },
    
    /**
     * Verificar se usuário está logado
     */
    isLoggedIn: function() {
        return this.getCurrentUser() !== null;
    },
    
    /**
     * Verificar se usuário é admin
     */
    isAdmin: function() {
        const user = this.getCurrentUser();
        return user && user.user_type === 'admin';
    }
};

// Inicializar ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    Auth.init();
});
