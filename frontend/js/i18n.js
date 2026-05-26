/**
 * Sistema de Internacionalização (i18n)
 * Suporte a múltiplos idiomas
 * Sistema de Pedidos de Comida Online
 */

const I18n = {
    // Idioma atual
    currentLang: 'pt',
    
    // Traduções
    translations: {
        pt: {
            // Navegação
            home: 'Início',
            menu: 'Cardápio',
            cart: 'Carrinho',
            orders: 'Pedidos',
            admin: 'Admin',
            search: 'Buscar',
            
            // Botões
            login: 'Entrar',
            register: 'Registrar',
            logout: 'Sair',
            submit: 'Enviar',
            cancel: 'Cancelar',
            confirm: 'Confirmar',
            delete: 'Excluir',
            edit: 'Editar',
            save: 'Salvar',
            add: 'Adicionar',
            view_all: 'Ver todos',
            view_menu: 'Ver Cardápio',
            get_started: 'Começar Agora',
            
            // Hero
            hero_title: 'Peça sua comida favorita agora!',
            hero_subtitle: 'Os melhores restaurantes entregando na sua porta',
            
            // Categorias
            categories: 'Categorias',
            italian: 'Italiana',
            american: 'Americana',
            japanese: 'Japonesa',
            healthy: 'Saudável',
            
            // Restaurantes
            restaurants: 'Restaurantes',
            delivery_time: 'min',
            delivery_fee: 'Entrega',
            
            // Pratos
            featured_dishes: 'Pratos em Destaque',
            price: 'Preço',
            quantity: 'Quantidade',
            vegetarian: 'Vegetariano',
            spicy: 'Picante',
            add_to_cart: 'Adicionar',
            
            // Carrinho
            cart_title: 'Seu Carrinho',
            cart_empty: 'Seu carrinho está vazio',
            subtotal: 'Subtotal',
            delivery: 'Entrega',
            total: 'Total',
            checkout: 'Finalizar Pedido',
            continue_shopping: 'Continuar Comprando',
            remove: 'Remover',
            
            // Checkout
            checkout_title: 'Finalizar Pedido',
            delivery_address: 'Endereço de Entrega',
            payment_method: 'Forma de Pagamento',
            payment_cash: 'Dinheiro',
            payment_card: 'Cartão',
            payment_pix: 'PIX',
            special_instructions: 'Instruções Especiais',
            place_order: 'Fazer Pedido',
            
            // Pedidos
            my_orders: 'Meus Pedidos',
            order_number: 'Pedido',
            order_date: 'Data',
            order_status: 'Status',
            order_details: 'Detalhes do Pedido',
            status_pending: 'Pendente',
            status_confirmed: 'Confirmado',
            status_preparing: 'Preparando',
            status_delivering: 'Saiu para Entrega',
            status_delivered: 'Entregue',
            status_cancelled: 'Cancelado',
            
            // Login/Registro
            email: 'E-mail',
            password: 'Senha',
            name: 'Nome',
            phone: 'Telefone',
            address: 'Endereço',
            city: 'Cidade',
            no_account: 'Não tem uma conta?',
            have_account: 'Já tem uma conta?',
            forgot_password: 'Esqueceu a senha?',
            reset_password: 'Redefinir Senha',
            
            // Admin
            dashboard: 'Painel de Controle',
            manage_restaurants: 'Gerenciar Restaurantes',
            manage_products: 'Gerenciar Produtos',
            manage_orders: 'Gerenciar Pedidos',
            users: 'Usuários',
            reports: 'Relatórios',
            export_data: 'Exportar Dados',
            
            // Como Funciona
            how_it_works: 'Como Funciona',
            step1_title: 'Escolha',
            step1_desc: 'Selecione seu restaurante e pratos favoritos',
            step2_title: 'Adicione',
            step2_desc: 'Adicione itens ao seu carrinho',
            step3_title: 'Pagamento',
            step3_desc: 'Escolha a forma de pagamento',
            step4_title: 'Receba',
            step4_desc: 'Aguarde a entrega na sua casa',
            
            // Footer
            footer_desc: 'O melhor sistema de pedidos de comida online da região.',
            quick_links: 'Links Rápidos',
            contact: 'Contato',
            all_rights: 'Todos os direitos reservados.',
            
            // Mensagens
            loading: 'Carregando...',
            error: 'Erro',
            success: 'Sucesso',
            item_added: 'Item adicionado ao carrinho!',
            item_removed: 'Item removido do carrinho!',
            order_placed: 'Pedido realizado com sucesso!',
            login_success: 'Login realizado com sucesso!',
            logout_success: 'Logout realizado com sucesso!',
            register_success: 'Registro realizado com sucesso!',
            update_success: 'Atualizado com sucesso!',
            
            // Erros
            error_generic: 'Ocorreu um erro. Tente novamente.',
            error_network: 'Erro de conexão. Verifique sua internet.',
            error_login: 'E-mail ou senha inválidos.',
            error_required: 'Este campo é obrigatório.',
            error_email: 'E-mail inválido.',
            error_min_length: 'Mínimo de {min} caracteres.',
            
            // Status
            active: 'Ativo',
            inactive: 'Inativo',
            closed: 'Fechado',
            available: 'Disponível',
            unavailable: 'Indisponível',
            
            // Outros
            description: 'Descrição',
            category: 'Categoria',
            status: 'Status',
            created_at: 'Criado em',
            updated_at: 'Atualizado em',
            rating: 'Avaliação',
            reviews: 'Avaliações',
            no_results: 'Nenhum resultado encontrado',
            try_again: 'Tentar novamente'
        },
        
        en: {
            // Navigation
            home: 'Home',
            menu: 'Menu',
            cart: 'Cart',
            orders: 'Orders',
            admin: 'Admin',
            search: 'Search',
            
            // Buttons
            login: 'Login',
            register: 'Register',
            logout: 'Logout',
            submit: 'Submit',
            cancel: 'Cancel',
            confirm: 'Confirm',
            delete: 'Delete',
            edit: 'Edit',
            save: 'Save',
            add: 'Add',
            view_all: 'View all',
            view_menu: 'View Menu',
            get_started: 'Get Started',
            
            // Hero
            hero_title: 'Order your favorite food now!',
            hero_subtitle: 'The best restaurants delivering to your door',
            
            // Categories
            categories: 'Categories',
            italian: 'Italian',
            american: 'American',
            japanese: 'Japanese',
            healthy: 'Healthy',
            
            // Restaurants
            restaurants: 'Restaurants',
            delivery_time: 'min',
            delivery_fee: 'Delivery',
            
            // Products
            featured_dishes: 'Featured Dishes',
            price: 'Price',
            quantity: 'Quantity',
            vegetarian: 'Vegetarian',
            spicy: 'Spicy',
            add_to_cart: 'Add to Cart',
            
            // Cart
            cart_title: 'Your Cart',
            cart_empty: 'Your cart is empty',
            subtotal: 'Subtotal',
            delivery: 'Delivery',
            total: 'Total',
            checkout: 'Checkout',
            continue_shopping: 'Continue Shopping',
            remove: 'Remove',
            
            // Checkout
            checkout_title: 'Checkout',
            delivery_address: 'Delivery Address',
            payment_method: 'Payment Method',
            payment_cash: 'Cash',
            payment_card: 'Card',
            payment_pix: 'PIX',
            special_instructions: 'Special Instructions',
            place_order: 'Place Order',
            
            // Orders
            my_orders: 'My Orders',
            order_number: 'Order',
            order_date: 'Date',
            order_status: 'Status',
            order_details: 'Order Details',
            status_pending: 'Pending',
            status_confirmed: 'Confirmed',
            status_preparing: 'Preparing',
            status_delivering: 'Out for Delivery',
            status_delivered: 'Delivered',
            status_cancelled: 'Cancelled',
            
            // Auth
            email: 'Email',
            password: 'Password',
            name: 'Name',
            phone: 'Phone',
            address: 'Address',
            city: 'City',
            no_account: "Don't have an account?",
            have_account: 'Already have an account?',
            forgot_password: 'Forgot password?',
            reset_password: 'Reset Password',
            
            // Admin
            dashboard: 'Dashboard',
            manage_restaurants: 'Manage Restaurants',
            manage_products: 'Manage Products',
            manage_orders: 'Manage Orders',
            users: 'Users',
            reports: 'Reports',
            export_data: 'Export Data',
            
            // How it works
            how_it_works: 'How It Works',
            step1_title: 'Choose',
            step1_desc: 'Select your restaurant and favorite dishes',
            step2_title: 'Add',
            step2_desc: 'Add items to your cart',
            step3_title: 'Payment',
            step3_desc: 'Choose payment method',
            step4_title: 'Receive',
            step4_desc: 'Wait for delivery to your home',
            
            // Footer
            footer_desc: 'The best online food ordering system in the region.',
            quick_links: 'Quick Links',
            contact: 'Contact',
            all_rights: 'All rights reserved.',
            
            // Messages
            loading: 'Loading...',
            error: 'Error',
            success: 'Success',
            item_added: 'Item added to cart!',
            item_removed: 'Item removed from cart!',
            order_placed: 'Order placed successfully!',
            login_success: 'Login successful!',
            logout_success: 'Logout successful!',
            register_success: 'Registration successful!',
            update_success: 'Updated successfully!',
            
            // Errors
            error_generic: 'An error occurred. Please try again.',
            error_network: 'Connection error. Check your internet.',
            error_login: 'Invalid email or password.',
            error_required: 'This field is required.',
            error_email: 'Invalid email.',
            error_min_length: 'Minimum {min} characters.',
            
            // Status
            active: 'Active',
            inactive: 'Inactive',
            closed: 'Closed',
            available: 'Available',
            unavailable: 'Unavailable',
            
            // Other
            description: 'Description',
            category: 'Category',
            status: 'Status',
            created_at: 'Created at',
            updated_at: 'Updated at',
            rating: 'Rating',
            reviews: 'Reviews',
            no_results: 'No results found',
            try_again: 'Try again'
        }
    },
    
    /**
     * Inicializar sistema i18n
     */
    init: function() {
        // Obter idioma salvo ou usar padrão
        const savedLang = localStorage.getItem('language') || 'pt';
        this.setLanguage(savedLang);
        
        // Configurar evento de alternância de idioma
        this.setupLanguageToggle();
    },
    
    /**
     * Definir idioma
     */
    setLanguage: function(lang) {
        if (this.translations[lang]) {
            this.currentLang = lang;
            localStorage.setItem('language', lang);
            document.documentElement.lang = lang;
            this.translatePage();
            this.updateLanguageButton();
        }
    },
    
    /**
     * Obter tradução
     */
    t: function(key) {
        return this.translations[this.currentLang][key] || key;
    },
    
    /**
     * Traduzir toda a página
     */
    translatePage: function() {
        // Traduzir elementos com atributo data-i18n
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            element.textContent = this.t(key);
        });
        
        // Traduzir placeholders
        document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
            const key = element.getAttribute('data-i18n-placeholder');
            element.placeholder = this.t(key);
        });
        
        // Traduzir títulos
        document.querySelectorAll('[data-i18n-title]').forEach(element => {
            const key = element.getAttribute('data-i18n-title');
            element.title = this.t(key);
        });
    },
    
    /**
     * Atualizar botão de idioma
     */
    updateLanguageButton: function() {
        const langBtn = document.getElementById('currentLang');
        if (langBtn) {
            langBtn.textContent = this.currentLang.toUpperCase();
        }
    },
    
    /**
     * Configurar alternância de idioma
     */
    setupLanguageToggle: function() {
        const langBtn = document.getElementById('langBtn');
        if (langBtn) {
            langBtn.addEventListener('click', () => {
                const newLang = this.currentLang === 'pt' ? 'en' : 'pt';
                this.setLanguage(newLang);
                this.showToast('Language changed to ' + newLang.toUpperCase());
            });
        }
    },
    
    /**
     * Mostrar toast de notificação
     */
    showToast: function(message, type = 'success') {
        const toast = document.getElementById('toast');
        if (toast) {
            toast.textContent = message;
            toast.className = 'toast show ' + type;
            setTimeout(() => {
                toast.className = 'toast';
            }, 3000);
        }
    }
};

// Inicializar ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    I18n.init();
});
