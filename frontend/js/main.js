/**
 * JavaScript Principal
 * Sistema de Pedidos de Comida Online
 */

const App = {
    // URLs da API
    apiUrl: '../backend/api/',
    
    /**
     * Inicializar aplicativo
     */
    init: function() {
        this.setupThemeToggle();
        this.setupMobileMenu();
        this.setupSearch();
        this.loadRestaurants();
        this.loadFeaturedProducts();
        this.setupCategoryFilters();
    },
    
    /**
     * Configurar alternância de tema (modo escuro/claro)
     */
    setupThemeToggle: function() {
        const themeBtn = document.getElementById('themeBtn');
        if (themeBtn) {
            // Verificar tema salvo
            const savedTheme = localStorage.getItem('theme');
            if (savedTheme === 'dark') {
                document.body.classList.add('dark-mode');
            }
            
            themeBtn.addEventListener('click', () => {
                document.body.classList.toggle('dark-mode');
                const isDark = document.body.classList.contains('dark-mode');
                localStorage.setItem('theme', isDark ? 'dark' : 'light');
                
                // Atualizar ícone
                const icon = themeBtn.querySelector('i');
                if (icon) {
                    icon.className = isDark ? 'fas fa-sun' : 'fas fa-moon';
                }
            });
        }
    },
    
    /**
     * Configurar menu mobile
     */
    setupMobileMenu: function() {
        const mobileMenuBtn = document.getElementById('mobileMenuBtn');
        const navMenu = document.getElementById('navMenu');
        
        if (mobileMenuBtn && navMenu) {
            mobileMenuBtn.addEventListener('click', () => {
                navMenu.classList.toggle('active');
                
                // Alternar ícone
                const icon = mobileMenuBtn.querySelector('i');
                if (icon) {
                    icon.className = navMenu.classList.contains('active') 
                        ? 'fas fa-times' 
                        : 'fas fa-bars';
                }
            });
        }
    },
    
    /**
     * Configurar busca
     */
    setupSearch: function() {
        const searchBtn = document.getElementById('searchBtn');
        const searchInput = document.getElementById('searchInput');
        
        if (searchBtn) {
            searchBtn.addEventListener('click', () => this.performSearch());
        }
        
        if (searchInput) {
            searchInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.performSearch();
                }
            });
        }
    },
    
    /**
     * Realizar busca
     */
    performSearch: function() {
        const searchInput = document.getElementById('searchInput');
        const query = searchInput ? searchInput.value.trim() : '';
        
        if (query) {
            // Redirecionar para página de menu com parâmetro de busca
            window.location.href = `menu.html?q=${encodeURIComponent(query)}`;
        }
    },
    
    /**
     * Carregar restaurantes
     */
    loadRestaurants: async function() {
        const container = document.getElementById('restaurantsGrid');
        if (!container) return;
        
        try {
            const response = await fetch(this.apiUrl + 'restaurants.php?action=list');
            const data = await response.json();
            
            if (data.success && data.restaurants.length > 0) {
                container.innerHTML = data.restaurants.map(restaurant => `
                    <div class="restaurant-card" data-id="${restaurant.id}">
                        <div class="restaurant-image">
                            <img src="${restaurant.image_url}" alt="${restaurant.name}">
                            ${restaurant.status === 'active' ? '<span class="restaurant-badge">Aberto</span>' : ''}
                        </div>
                        <div class="restaurant-info">
                            <h3>${restaurant.name}</h3>
                            <p>${restaurant.cuisine_type}</p>
                            <p>${restaurant.description.substring(0, 80)}...</p>
                            <div class="restaurant-meta">
                                <span class="restaurant-rating">
                                    <i class="fas fa-star"></i>
                                    ${restaurant.rating}
                                </span>
                                <span>
                                    <i class="fas fa-clock"></i>
                                    ${restaurant.delivery_time_min}-${restaurant.delivery_time_max} ${I18n.t('delivery_time')}
                                </span>
                                <span>
                                    <i class="fas fa-motorcycle"></i>
                                    ${I18n.formatCurrency(restaurant.delivery_fee)}
                                </span>
                            </div>
                        </div>
                    </div>
                `).join('');
            } else {
                container.innerHTML = '<p class="text-center">' + I18n.t('no_results') + '</p>';
            }
        } catch (error) {
            console.error('Error loading restaurants:', error);
            container.innerHTML = '<p class="text-center">' + I18n.t('error_generic') + '</p>';
        }
    },
    
    /**
     * Carregar produtos em destaque
     */
    loadFeaturedProducts: async function() {
        const container = document.getElementById('productsGrid');
        if (!container) return;
        
        try {
            const response = await fetch(this.apiUrl + 'products.php?action=featured&limit=8');
            const data = await response.json();
            
            if (data.success && data.products.length > 0) {
                container.innerHTML = data.products.map(product => `
                    <div class="product-card" data-id="${product.id}">
                        <div class="product-image">
                            <img src="${product.image_url}" alt="${product.name}">
                            <div class="product-badges">
                                ${product.is_vegetarian ? '<span class="badge badge-vegetarian">' + I18n.t('vegetarian') + '</span>' : ''}
                                ${product.is_spicy ? '<span class="badge badge-spicy">' + I18n.t('spicy') + '</span>' : ''}
                            </div>
                        </div>
                        <div class="product-info">
                            <h3>${product.name}</h3>
                            <p>${product.description}</p>
                            <div class="product-footer">
                                <span class="product-price">${I18n.formatCurrency(product.price)}</span>
                                <div class="product-actions">
                                    <button class="btn-add-cart" 
                                            data-id="${product.id}"
                                            data-name="${product.name}"
                                            data-price="${product.price}"
                                            data-image="${product.image_url}"
                                            data-restaurant-id="${product.restaurant_id}"
                                            data-restaurant-name="${product.restaurant_name}">
                                        <i class="fas fa-cart-plus"></i>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                `).join('');
                
                // Reconfigurar botões de adicionar ao carrinho
                this.setupAddToCartButtons();
            } else {
                container.innerHTML = '<p class="text-center">' + I18n.t('no_results') + '</p>';
            }
        } catch (error) {
            console.error('Error loading products:', error);
            container.innerHTML = '<p class="text-center">' + I18n.t('error_generic') + '</p>';
        }
    },
    
    /**
     * Configurar botões de adicionar ao carrinho
     */
    setupAddToCartButtons: function() {
        document.querySelectorAll('.btn-add-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const product = {
                    id: button.getAttribute('data-id'),
                    name: button.getAttribute('data-name'),
                    price: button.getAttribute('data-price'),
                    image_url: button.getAttribute('data-image'),
                    restaurant_id: button.getAttribute('data-restaurant-id'),
                    restaurant_name: button.getAttribute('data-restaurant-name')
                };
                
                Cart.addItem(product, 1);
            });
        });
    },
    
    /**
     * Configurar filtros de categoria
     */
    setupCategoryFilters: function() {
        const categoryCards = document.querySelectorAll('.category-card');
        
        categoryCards.forEach(card => {
            card.addEventListener('click', () => {
                const category = card.getAttribute('data-category');
                if (category) {
                    window.location.href = `menu.html?category=${category}`;
                }
            });
        });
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

// Extender I18n com formatador de moeda
I18n.formatCurrency = function(value) {
    return 'R$ ' + parseFloat(value).toFixed(2).replace('.', ',');
};

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});

// Carregar dados quando a página for carregada
window.addEventListener('load', () => {
    // Qualquer inicialização adicional
});
