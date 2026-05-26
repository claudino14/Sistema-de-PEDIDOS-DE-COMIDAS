/**
 * Sistema de Carrinho de Compras
 * Sistema de Pedidos de Comida Online
 */

const Cart = {
    // Chave para localStorage
    STORAGE_KEY: 'foodOrderCart',
    
    // Itens do carrinho
    items: [],
    
    /**
     * Inicializar carrinho
     */
    init: function() {
        this.loadCart();
        this.updateCartCount();
        this.setupEventListeners();
    },
    
    /**
     * Carregar carrinho do localStorage
     */
    loadCart: function() {
        const saved = localStorage.getItem(this.STORAGE_KEY);
        if (saved) {
            try {
                this.items = JSON.parse(saved);
            } catch (e) {
                this.items = [];
            }
        }
    },
    
    /**
     * Salvar carrinho no localStorage
     */
    saveCart: function() {
        localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.items));
        this.updateCartCount();
    },
    
    /**
     * Adicionar item ao carrinho
     */
    addItem: function(product, quantity = 1) {
        // Verificar se o item já existe no carrinho
        const existingItem = this.items.find(item => item.id === product.id);
        
        if (existingItem) {
            // Aumentar quantidade
            existingItem.quantity += quantity;
        } else {
            // Adicionar novo item
            this.items.push({
                id: product.id,
                name: product.name,
                price: parseFloat(product.price),
                image: product.image_url,
                restaurant_id: product.restaurant_id,
                restaurant_name: product.restaurant_name,
                quantity: quantity,
                special_instructions: ''
            });
        }
        
        this.saveCart();
        I18n.showToast(I18n.t('item_added'), 'success');
    },
    
    /**
     * Remover item do carrinho
     */
    removeItem: function(productId) {
        this.items = this.items.filter(item => item.id !== productId);
        this.saveCart();
        I18n.showToast(I18n.t('item_removed'), 'success');
    },
    
    /**
     * Atualizar quantidade de um item
     */
    updateQuantity: function(productId, quantity) {
        const item = this.items.find(item => item.id === productId);
        if (item) {
            if (quantity <= 0) {
                this.removeItem(productId);
            } else {
                item.quantity = quantity;
                this.saveCart();
            }
        }
    },
    
    /**
     * Limpar carrinho
     */
    clearCart: function() {
        this.items = [];
        this.saveCart();
    },
    
    /**
     * Obter subtotal do carrinho
     */
    getSubtotal: function() {
        return this.items.reduce((total, item) => {
            return total + (item.price * item.quantity);
        }, 0);
    },
    
    /**
     * Obter quantidade total de itens
     */
    getTotalItems: function() {
        return this.items.reduce((total, item) => {
            return total + item.quantity;
        }, 0);
    },
    
    /**
     * Atualizar contador do carrinho
     */
    updateCartCount: function() {
        const cartCount = document.getElementById('cartCount');
        if (cartCount) {
            const count = this.getTotalItems();
            cartCount.textContent = count;
            cartCount.style.display = count > 0 ? 'inline-block' : 'none';
        }
    },
    
    /**
     * Configurar event listeners
     */
    setupEventListeners: function() {
        // Botões de adicionar ao carrinho
        document.querySelectorAll('.btn-add-cart').forEach(button => {
            button.addEventListener('click', (e) => {
                const productId = button.getAttribute('data-id');
                const productName = button.getAttribute('data-name');
                const productPrice = button.getAttribute('data-price');
                const productImage = button.getAttribute('data-image');
                const restaurantId = button.getAttribute('data-restaurant-id');
                const restaurantName = button.getAttribute('data-restaurant-name');
                
                if (productId) {
                    this.addItem({
                        id: productId,
                        name: productName,
                        price: productPrice,
                        image_url: productImage,
                        restaurant_id: restaurantId,
                        restaurant_name: restaurantName
                    });
                }
            });
        });
    },
    
    /**
     * Renderizar itens do carrinho
     */
    renderCartItems: function() {
        const cartItemsContainer = document.getElementById('cartItems');
        if (!cartItemsContainer) return;
        
        if (this.items.length === 0) {
            cartItemsContainer.innerHTML = `
                <div class="text-center" style="padding: 40px;">
                    <i class="fas fa-shopping-cart" style="font-size: 4rem; color: var(--text-secondary); margin-bottom: 20px;"></i>
                    <h3>${I18n.t('cart_empty')}</h3>
                    <a href="menu.html" class="btn btn-primary mt-3">${I18n.t('view_menu')}</a>
                </div>
            `;
            return;
        }
        
        let html = '';
        this.items.forEach(item => {
            html += `
                <div class="cart-item" data-id="${item.id}">
                    <div class="cart-item-image">
                        <img src="${item.image}" alt="${item.name}">
                    </div>
                    <div class="cart-item-info">
                        <h4>${item.name}</h4>
                        <p class="restaurant-name">${item.restaurant_name}</p>
                        <p class="cart-item-price">${this.formatPrice(item.price)}</p>
                    </div>
                    <div class="cart-item-quantity">
                        <button class="qty-btn" onclick="Cart.updateQuantity(${item.id}, ${item.quantity - 1})">
                            <i class="fas fa-minus"></i>
                        </button>
                        <span class="qty-value">${item.quantity}</span>
                        <button class="qty-btn" onclick="Cart.updateQuantity(${item.id}, ${item.quantity + 1})">
                            <i class="fas fa-plus"></i>
                        </button>
                    </div>
                    <div class="cart-item-total">
                        ${this.formatPrice(item.price * item.quantity)}
                    </div>
                    <button class="cart-item-remove" onclick="Cart.removeItem(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            `;
        });
        
        cartItemsContainer.innerHTML = html;
    },
    
    /**
     * Renderizar resumo do carrinho
     */
    renderCartSummary: function() {
        const cartSummary = document.getElementById('cartSummary');
        if (!cartSummary) return;
        
        const subtotal = this.getSubtotal();
        const deliveryFee = 5.00; // Valor fixo de entrega
        const total = subtotal + deliveryFee;
        
        cartSummary.innerHTML = `
            <h3>${I18n.t('cart_title')}</h3>
            <div class="summary-row">
                <span>${I18n.t('subtotal')}:</span>
                <span>${this.formatPrice(subtotal)}</span>
            </div>
            <div class="summary-row">
                <span>${I18n.t('delivery')}:</span>
                <span>${this.formatPrice(deliveryFee)}</span>
            </div>
            <div class="summary-total">
                <span>${I18n.t('total')}:</span>
                <span>${this.formatPrice(total)}</span>
            </div>
            <button class="btn btn-primary btn-block" onclick="Cart.goToCheckout()" ${this.items.length === 0 ? 'disabled' : ''}>
                ${I18n.t('checkout')}
            </button>
            <a href="menu.html" class="btn btn-outline btn-block mt-2">
                ${I18n.t('continue_shopping')}
            </a>
        `;
    },
    
    /**
     * Ir para checkout
     */
    goToCheckout: function() {
        if (this.items.length === 0) {
            I18n.showToast('Seu carrinho está vazio', 'warning');
            return;
        }
        
        if (!Auth.isLoggedIn()) {
            I18n.showToast('Faça login para finalizar o pedido', 'warning');
            Auth.showLoginModal();
            return;
        }
        
        window.location.href = 'checkout.html';
    },
    
    /**
     * Formatador de moeda
     */
    formatPrice: function(price) {
        return 'R$ ' + parseFloat(price).toFixed(2).replace('.', ',');
    },
    
    /**
     * Renderizar carrinho completo
     */
    render: function() {
        this.renderCartItems();
        this.renderCartSummary();
    }
};

// Inicializar ao carregar a página
document.addEventListener('DOMContentLoaded', () => {
    Cart.init();
});
