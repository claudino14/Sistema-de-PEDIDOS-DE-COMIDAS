# 🍕 FoodOrder - Sistema de Pedidos de Comida Online

Sistema completo de pedidos de comida online desenvolvido com HTML, CSS, PHP puro e MySQL.

## 📋 Funcionalidades

### Para Clientes
- ✅ Registro e Login de usuários
- ✅ Navegação por restaurantes e categorias
- ✅ Busca de produtos e restaurantes
- ✅ Carrinho de compras
- ✅ Finalização de pedido (checkout)
- ✅ Histórico de pedidos
- ✅ Cancelamento de pedidos pendentes

### Para Administradores
- ✅ Painel de controle com estatísticas
- ✅ Gerenciamento de restaurantes (CRUD)
- ✅ Gerenciamento de produtos (CRUD)
- ✅ Gerenciamento de pedidos
- ✅ Exportação de relatórios em CSV

### Recursos Técnicos
- ✅ Sistema de autenticação completo
- ✅ Banco de dados relacional com 7 tabelas
- ✅ API RESTful em PHP
- ✅ Interface responsiva (mobile-first)
- ✅ Modo claro e escuro
- ✅ Suporte a múltiplos idiomas (PT/EN)
- ✅ Exportação de dados (CSV)
- ✅ Separação de responsabilidades (MVC-like)

## 🗂️ Estrutura do Projeto

```
projeto-pedidos-comida/
├── frontend/                 # Frontend HTML/CSS/JS
│   ├── css/                  # Estilos
│   │   ├── style.css         # Estilos principais
│   │   ├── dark.css          # Modo escuro
│   │   └── responsive.css    # Responsividade
│   ├── js/                   # JavaScript
│   │   ├── i18n.js           # Internacionalização
│   │   ├── auth.js           # Autenticação
│   │   ├── cart.js           # Carrinho
│   │   └── main.js           # Lógica principal
│   ├── admin/                # Painel admin
│   ├── index.html            # Página inicial
│   ├── login.html            # Login
│   ├── register.html         # Registro
│   ├── menu.html             # Cardápio
│   ├── cart.html             # Carrinho
│   ├── checkout.html         # Checkout
│   └── orders.html           # Meus Pedidos
├── backend/                  # Backend PHP
│   ├── config/
│   │   └── database.php      # Configuração BD
│   ├── includes/
│   │   └── functions.php     # Funções utilitárias
│   ├── api/                  # Endpoints API
│   │   ├── auth.php          # Autenticação
│   │   ├── restaurants.php   # Restaurantes
│   │   ├── products.php      # Produtos
│   │   ├── orders.php        # Pedidos
│   │   └── export.php        # Exportação
│   └── exports/              # Arquivos exportados
└── database/
    └── schema.sql            # Schema do banco de dados
```

## 🛠️ Instalação

### Pré-requisitos
- PHP 7.4 ou superior
- MySQL 5.7 ou superior
- Servidor web (Apache/Nginx) ou XAMPP/WAMP

### Passos

1. **Clonar ou copiar os arquivos**
   ```bash
   cp -r projeto-pedidos-comida /var/www/html/
   ```

2. **Criar o banco de dados**
   ```bash
   mysql -u root -p < projeto-pedidos-comida/database/schema.sql
   ```

3. **Configurar conexão com banco de dados**
   - Editar `backend/config/database.php`
   - Ajustar credenciais se necessário

4. **Acessar o sistema**
   ```
   http://localhost/projeto-pedidos-comida/frontend/
   ```

## 🔐 Contas de Demonstração

### Administrador
- **E-mail:** admin@foodorder.com
- **Senha:** admin123

### Cliente
- **E-mail:** joao.silva@email.com
- **Senha:** cliente123

## 📊 Banco de Dados

### Tabelas

1. **users** - Usuários do sistema
   - Tipos: customer (cliente) e admin (administrador)

2. **restaurants** - Restaurantes cadastrados

3. **products** - Produtos/Pratos dos restaurantes

4. **orders** - Pedidos realizados

5. **order_items** - Itens de cada pedido

6. **favorites** - Restaurantes favoritos dos usuários

7. **reviews** - Avaliações dos usuários

## 🎨 Recursos de Interface

### Modo Claro/Escuro
- Botão no header para alternar entre temas
- Preferência salva no localStorage

### Internacionalização
- Suporte a Português (PT) e Inglês (EN)
- Tradução dinâmica sem recarregar a página
- Preferência salva no localStorage

### Responsividade
- Design mobile-first
- Menu hamburger para dispositivos móveis
- Grids responsivos para produtos e restaurantes

## 🔌 API Endpoints

### Autenticação
- `POST /api/auth.php` - Login, registro, logout

### Restaurantes
- `GET /api/restaurants.php?action=list` - Listar restaurantes
- `GET /api/restaurants.php?action=get&id=X` - Obter restaurante
- `POST /api/restaurants.php` - Criar restaurante (admin)
- `PUT /api/restaurants.php` - Atualizar restaurante (admin)
- `DELETE /api/restaurants.php?id=X` - Excluir restaurante (admin)

### Produtos
- `GET /api/products.php?action=list` - Listar produtos
- `GET /api/products.php?action=featured` - Produtos em destaque
- `GET /api/products.php?action=search&q=X` - Buscar produtos
- `POST /api/products.php` - Criar produto (admin)

### Pedidos
- `GET /api/orders.php?action=my_orders` - Meus pedidos
- `GET /api/orders.php?action=list` - Todos pedidos (admin)
- `POST /api/orders.php` - Criar pedido
- `PUT /api/orders.php` - Atualizar pedido

### Exportação
- `GET /api/export.php?action=orders&format=csv` - Exportar pedidos
- `GET /api/export.php?action=products&format=csv` - Exportar produtos
- `GET /api/export.php?action=revenue&format=csv` - Relatório de faturamento

## 📝 Desenvolvimento

### Estrutura de Código

**Frontend:**
- Separação entre HTML, CSS e JavaScript
- Componentes reutilizáveis
- Módulos JavaScript organizados por funcionalidade

**Backend:**
- Separation of Concerns: config, includes, api
- Classes para cada entidade (AuthAPI, RestaurantsAPI, etc.)
- Funções utilitárias centralizadas
- Preparated statements para segurança

### Boas Práticas Implementadas
- ✅ SQL Injection prevention (PDO prepared statements)
- ✅ XSS prevention (htmlspecialchars)
- ✅ Password hashing (password_hash)
- ✅ CORS headers
- ✅ JSON responses padronizadas
- ✅ Tratamento de erros

## 🚀 Próximos Passos (Sugestões)

- [ ] Integração com API de pagamento
- [ ] Sistema de avaliações e comentários
- [ ] Notificações por e-mail
- [ ] Upload de imagens para produtos
- [ ] API de geolocalização
- [ ] App mobile (React Native/Flutter)
- [ ] WebSockets para tempo real
- [ ] Sistema de cupons de desconto

## 👨‍💻 Autor

Desenvolvido como projeto educacional para aprendizado de:
- HTML5 semântico
- CSS3 (Flexbox, Grid, Variáveis)
- JavaScript ES6+
- PHP puro (sem frameworks)
- MySQL e PDO
- Arquitetura RESTful

## 📄 Licença

Projeto educacional - Uso livre para fins de aprendizado.

---

**Dúvidas?** Abra uma issue ou entre em contato!
