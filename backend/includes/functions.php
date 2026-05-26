<?php
/**
 * Funções Utilitárias
 * Sistema de Pedidos de Comida Online
 */

session_start();

/**
 * Enviar resposta JSON
 */
function sendJSON($data, $statusCode = 200) {
    http_response_code($statusCode);
    header('Content-Type: application/json');
    header('Access-Control-Allow-Origin: *');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization');
    echo json_encode($data);
    exit;
}

/**
 * Verificar se usuário está logado
 */
function isLoggedIn() {
    return isset($_SESSION['user_id']) && isset($_SESSION['user_email']);
}

/**
 * Verificar se usuário é admin
 */
function isAdmin() {
    return isset($_SESSION['user_type']) && $_SESSION['user_type'] === 'admin';
}

/**
 * Verificar permissão (admin ou dono do recurso)
 */
function hasPermission($userId = null) {
    if (isAdmin()) return true;
    if ($userId && isset($_SESSION['user_id']) && $_SESSION['user_id'] == $userId) return true;
    return false;
}

/**
 * Sanitizar entrada de dados
 */
function sanitize($data) {
    if (is_array($data)) {
        return array_map('sanitize', $data);
    }
    $data = trim($data);
    $data = stripslashes($data);
    $data = htmlspecialchars($data, ENT_QUOTES, 'UTF-8');
    return $data;
}

/**
 * Validar email
 */
function isValidEmail($email) {
    return filter_var($email, FILTER_VALIDATE_EMAIL);
}

/**
 * Validar telefone
 */
function isValidPhone($phone) {
    // Remover caracteres não numéricos
    $phone = preg_replace('/[^0-9]/', '', $phone);
    // Verificar se tem entre 10 e 11 dígitos
    return strlen($phone) >= 10 && strlen($phone) <= 11;
}

/**
 * Hash de senha
 */
function hashPassword($password) {
    return password_hash($password, PASSWORD_DEFAULT);
}

/**
 * Verificar senha
 */
function verifyPassword($password, $hash) {
    return password_verify($password, $hash);
}

/**
 * Gerar número de pedido único
 */
function generateOrderNumber() {
    return 'ORD-' . date('Ymd') . '-' . strtoupper(substr(uniqid(), -6));
}

/**
 * Formatar moeda (BRL)
 */
function formatCurrency($value) {
    return 'R$ ' . number_format($value, 2, ',', '.');
}

/**
 * Formatar data para display
 */
function formatDate($date, $format = 'd/m/Y H:i') {
    if (empty($date)) return '';
    $dateTime = new DateTime($date);
    return $dateTime->format($format);
}

/**
 * Calcular tempo estimado de entrega
 */
function calculateEstimatedDelivery($minMinutes, $maxMinutes) {
    $now = new DateTime();
    $estimatedMin = clone $now;
    $estimatedMax = clone $now;
    $estimatedMin->modify("+$minMinutes minutes");
    $estimatedMax->modify("+$maxMinutes minutes");
    
    return [
        'min' => $estimatedMin->format('H:i'),
        'max' => $estimatedMax->format('H:i'),
        'datetime' => $estimatedMax->format('Y-m-d H:i:s')
    ];
}

/**
 * Obter método HTTP da requisição
 */
function getRequestMethod() {
    return $_SERVER['REQUEST_METHOD'];
}

/**
 * Obter dados do corpo da requisição (JSON)
 */
function getRequestBody() {
    $json = file_get_contents('php://input');
    return json_decode($json, true) ?? [];
}

/**
 * Obter parâmetro GET
 */
function getParam($name, $default = null) {
    return $_GET[$name] ?? $default;
}

/**
 * Obter parâmetro POST
 */
function postParam($name, $default = null) {
    return $_POST[$name] ?? $default;
}

/**
 * Redirecionar para página
 */
function redirect($url) {
    header("Location: $url");
    exit;
}

/**
 * Carregar componente HTML
 */
function loadComponent($name, $data = []) {
    $componentPath = __DIR__ . '/../frontend/components/' . $name . '.php';
    if (file_exists($componentPath)) {
        extract($data);
        include $componentPath;
    }
}

/**
 * Tradução simples (i18n básico)
 */
function translate($key, $lang = 'pt') {
    $translations = [
        'pt' => [
            'welcome' => 'Bem-vindo',
            'login' => 'Entrar',
            'register' => 'Registrar',
            'logout' => 'Sair',
            'home' => 'Início',
            'menu' => 'Cardápio',
            'cart' => 'Carrinho',
            'orders' => 'Pedidos',
            'admin' => 'Administração',
            'search' => 'Buscar',
            'submit' => 'Enviar',
            'cancel' => 'Cancelar',
            'confirm' => 'Confirmar',
            'delete' => 'Excluir',
            'edit' => 'Editar',
            'save' => 'Salvar',
            'loading' => 'Carregando...',
            'error' => 'Erro',
            'success' => 'Sucesso',
            'email' => 'E-mail',
            'password' => 'Senha',
            'name' => 'Nome',
            'phone' => 'Telefone',
            'address' => 'Endereço',
            'city' => 'Cidade',
            'price' => 'Preço',
            'quantity' => 'Quantidade',
            'total' => 'Total',
            'subtotal' => 'Subtotal',
            'delivery' => 'Entrega',
            'payment' => 'Pagamento',
            'order' => 'Pedido',
            'restaurant' => 'Restaurante',
            'product' => 'Produto',
            'category' => 'Categoria',
            'description' => 'Descrição',
            'status' => 'Status',
            'created_at' => 'Criado em',
            'updated_at' 'Atualizado em',
        ],
        'en' => [
            'welcome' => 'Welcome',
            'login' => 'Login',
            'register' => 'Register',
            'logout' => 'Logout',
            'home' => 'Home',
            'menu' => 'Menu',
            'cart' => 'Cart',
            'orders' => 'Orders',
            'admin' => 'Administration',
            'search' => 'Search',
            'submit' => 'Submit',
            'cancel' => 'Cancel',
            'confirm' => 'Confirm',
            'delete' => 'Delete',
            'edit' => 'Edit',
            'save' => 'Save',
            'loading' => 'Loading...',
            'error' => 'Error',
            'success' => 'Success',
            'email' => 'Email',
            'password' => 'Password',
            'name' => 'Name',
            'phone' => 'Phone',
            'address' => 'Address',
            'city' => 'City',
            'price' => 'Price',
            'quantity' => 'Quantity',
            'total' => 'Total',
            'subtotal' => 'Subtotal',
            'delivery' => 'Delivery',
            'payment' => 'Payment',
            'order' => 'Order',
            'restaurant' => 'Restaurant',
            'product' => 'Product',
            'category' => 'Category',
            'description' => 'Description',
            'status' => 'Status',
            'created_at' => 'Created at',
            'updated_at' => 'Updated at',
        ]
    ];
    
    return $translations[$lang][$key] ?? $key;
}

/**
 * Obter linguagem do usuário
 */
function getUserLanguage() {
    $lang = $_COOKIE['language'] ?? 'pt';
    return in_array($lang, ['pt', 'en']) ? $lang : 'pt';
}

/**
 * Definir linguagem
 */
function setLanguage($lang) {
    if (in_array($lang, ['pt', 'en'])) {
        setcookie('language', $lang, time() + (86400 * 30), '/');
        return true;
    }
    return false;
}
?>
