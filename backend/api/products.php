<?php
/**
 * API de Produtos
 * CRUD de Produtos/Pratos
 * Sistema de Pedidos de Comida Online
 */

// Headers
header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// Lidar com pré-flight CORS
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Incluir arquivos necessários
require_once '../config/database.php';
require_once '../includes/functions.php';

/**
 * Classe de Produtos
 */
class ProductsAPI {
    private $db;
    
    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }
    
    /**
     * Processar requisição
     */
    public function handleRequest() {
        $method = $_SERVER['REQUEST_METHOD'];
        
        switch ($method) {
            case 'GET':
                $this->handleGet();
                break;
            case 'POST':
                $this->handlePost();
                break;
            case 'PUT':
                $this->handlePut();
                break;
            case 'DELETE':
                $this->handleDelete();
                break;
            default:
                sendJSON(['success' => false, 'message' => 'Método não permitido'], 405);
        }
    }
    
    /**
     * Lidar com GET
     */
    private function handleGet() {
        $action = getParam('action', 'list');
        
        switch ($action) {
            case 'list':
                $this->listProducts();
                break;
            case 'get':
                $id = getParam('id');
                $this->getProduct($id);
                break;
            case 'featured':
                $limit = getParam('limit', 8);
                $this->getFeaturedProducts($limit);
                break;
            case 'by_restaurant':
                $restaurantId = getParam('restaurant_id');
                $this->getProductsByRestaurant($restaurantId);
                break;
            case 'search':
                $query = getParam('q', '');
                $this->searchProducts($query);
                break;
            default:
                sendJSON(['success' => false, 'message' => 'Ação inválida'], 400);
        }
    }
    
    /**
     * Listar produtos
     */
    private function listProducts() {
        $restaurantId = getParam('restaurant_id', '');
        $category = getParam('category', '');
        $available = getParam('available', '');
        $vegetarian = getParam('vegetarian', '');
        $spicy = getParam('spicy', '');
        $limit = getParam('limit', 50);
        $offset = getParam('offset', 0);
        
        $sql = "SELECT p.*, r.name as restaurant_name 
                FROM products p 
                LEFT JOIN restaurants r ON p.restaurant_id = r.id 
                WHERE 1=1";
        $params = [];
        
        if ($restaurantId) {
            $sql .= " AND p.restaurant_id = ?";
            $params[] = $restaurantId;
        }
        
        if ($category) {
            $sql .= " AND p.category = ?";
            $params[] = $category;
        }
        
        if ($available !== '') {
            $sql .= " AND p.is_available = ?";
            $params[] = $available === 'true' ? 1 : 0;
        }
        
        if ($vegetarian !== '') {
            $sql .= " AND p.is_vegetarian = ?";
            $params[] = $vegetarian === 'true' ? 1 : 0;
        }
        
        if ($spicy !== '') {
            $sql .= " AND p.is_spicy = ?";
            $params[] = $spicy === 'true' ? 1 : 0;
        }
        
        $sql .= " ORDER BY p.name LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;
        
        $products = $this->db->query($sql, $params);
        
        sendJSON([
            'success' => true,
            'products' => $products,
            'count' => count($products)
        ]);
    }
    
    /**
     * Obter produto por ID
     */
    private function getProduct($id) {
        if (empty($id)) {
            sendJSON(['success' => false, 'message' => 'ID do produto é obrigatório'], 400);
        }
        
        $sql = "SELECT p.*, r.name as restaurant_name 
                FROM products p 
                LEFT JOIN restaurants r ON p.restaurant_id = r.id 
                WHERE p.id = ?";
        $products = $this->db->query($sql, [$id]);
        
        if (empty($products)) {
            sendJSON(['success' => false, 'message' => 'Produto não encontrado'], 404);
        }
        
        sendJSON([
            'success' => true,
            'product' => $products[0]
        ]);
    }
    
    /**
     * Obter produtos em destaque
     */
    private function getFeaturedProducts($limit) {
        $sql = "SELECT p.*, r.name as restaurant_name 
                FROM products p 
                LEFT JOIN restaurants r ON p.restaurant_id = r.id 
                WHERE p.is_available = 1 
                ORDER BY RAND() 
                LIMIT ?";
        
        $products = $this->db->query($sql, [$limit]);
        
        sendJSON([
            'success' => true,
            'products' => $products,
            'count' => count($products)
        ]);
    }
    
    /**
     * Obter produtos por restaurante
     */
    private function getProductsByRestaurant($restaurantId) {
        if (empty($restaurantId)) {
            sendJSON(['success' => false, 'message' => 'ID do restaurante é obrigatório'], 400);
        }
        
        $sql = "SELECT p.*, r.name as restaurant_name 
                FROM products p 
                LEFT JOIN restaurants r ON p.restaurant_id = r.id 
                WHERE p.restaurant_id = ? 
                ORDER BY p.category, p.name";
        
        $products = $this->db->query($sql, [$restaurantId]);
        
        sendJSON([
            'success' => true,
            'products' => $products,
            'count' => count($products)
        ]);
    }
    
    /**
     * Buscar produtos
     */
    private function searchProducts($query) {
        if (empty($query)) {
            sendJSON(['success' => false, 'message' => 'Termo de busca é obrigatório'], 400);
        }
        
        $searchTerm = "%{$query}%";
        $sql = "SELECT p.*, r.name as restaurant_name 
                FROM products p 
                LEFT JOIN restaurants r ON p.restaurant_id = r.id 
                WHERE (p.name LIKE ? OR p.description LIKE ?) 
                AND p.is_available = 1
                ORDER BY p.name 
                LIMIT 20";
        
        $products = $this->db->query($sql, [$searchTerm, $searchTerm]);
        
        sendJSON([
            'success' => true,
            'products' => $products,
            'count' => count($products)
        ]);
    }
    
    /**
     * Lidar com POST (criar)
     */
    private function handlePost() {
        // Verificar permissão de admin
        if (!isLoggedIn() || !isAdmin()) {
            sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
        }
        
        $input = getRequestBody();
        
        $restaurant_id = intval($input['restaurant_id'] ?? 0);
        $name = sanitize($input['name'] ?? '');
        $description = sanitize($input['description'] ?? '');
        $category = sanitize($input['category'] ?? '');
        $price = floatval($input['price'] ?? 0);
        $image_url = sanitize($input['image_url'] ?? '');
        $preparation_time = intval($input['preparation_time'] ?? 20);
        $is_vegetarian = isset($input['is_vegetarian']) ? (bool)$input['is_vegetarian'] : false;
        $is_spicy = isset($input['is_spicy']) ? (bool)$input['is_spicy'] : false;
        $is_available = isset($input['is_available']) ? (bool)$input['is_available'] : true;
        
        // Validações
        if (empty($restaurant_id) || empty($name) || empty($price)) {
            sendJSON(['success' => false, 'message' => 'Restaurante, nome e preço são obrigatórios'], 400);
        }
        
        $sql = "INSERT INTO products 
                (restaurant_id, name, description, category, price, image_url, 
                 preparation_time, is_vegetarian, is_spicy, is_available)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $affected = $this->db->execute($sql, [
            $restaurant_id, $name, $description, $category, $price, $image_url,
            $preparation_time, $is_vegetarian ? 1 : 0, $is_spicy ? 1 : 0, $is_available ? 1 : 0
        ]);
        
        if ($affected) {
            $productId = $this->db->lastInsertId();
            
            sendJSON([
                'success' => true,
                'message' => 'Produto criado com sucesso',
                'id' => $productId
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao criar produto'], 500);
        }
    }
    
    /**
     * Lidar com PUT (atualizar)
     */
    private function handlePut() {
        // Verificar permissão de admin
        if (!isLoggedIn() || !isAdmin()) {
            sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
        }
        
        $input = getRequestBody();
        $id = intval($input['id'] ?? 0);
        
        if (empty($id)) {
            sendJSON(['success' => false, 'message' => 'ID do produto é obrigatório'], 400);
        }
        
        $restaurant_id = intval($input['restaurant_id'] ?? 0);
        $name = sanitize($input['name'] ?? '');
        $description = sanitize($input['description'] ?? '');
        $category = sanitize($input['category'] ?? '');
        $price = floatval($input['price'] ?? 0);
        $image_url = sanitize($input['image_url'] ?? '');
        $preparation_time = intval($input['preparation_time'] ?? 20);
        $is_vegetarian = isset($input['is_vegetarian']) ? (bool)$input['is_vegetarian'] : false;
        $is_spicy = isset($input['is_spicy']) ? (bool)$input['is_spicy'] : false;
        $is_available = isset($input['is_available']) ? (bool)$input['is_available'] : true;
        
        $sql = "UPDATE products SET 
                restaurant_id = ?, name = ?, description = ?, category = ?, price = ?, 
                image_url = ?, preparation_time = ?, is_vegetarian = ?, is_spicy = ?, is_available = ?
                WHERE id = ?";
        
        $affected = $this->db->execute($sql, [
            $restaurant_id, $name, $description, $category, $price, $image_url,
            $preparation_time, $is_vegetarian ? 1 : 0, $is_spicy ? 1 : 0, $is_available ? 1 : 0, $id
        ]);
        
        if ($affected) {
            sendJSON([
                'success' => true,
                'message' => 'Produto atualizado com sucesso'
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao atualizar produto'], 500);
        }
    }
    
    /**
     * Lidar com DELETE (excluir)
     */
    private function handleDelete() {
        // Verificar permissão de admin
        if (!isLoggedIn() || !isAdmin()) {
            sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
        }
        
        $id = getParam('id');
        
        if (empty($id)) {
            sendJSON(['success' => false, 'message' => 'ID do produto é obrigatório'], 400);
        }
        
        $sql = "DELETE FROM products WHERE id = ?";
        $affected = $this->db->execute($sql, [$id]);
        
        if ($affected) {
            sendJSON([
                'success' => true,
                'message' => 'Produto excluído com sucesso'
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao excluir produto'], 500);
        }
    }
}

// Processar requisição
$productsAPI = new ProductsAPI();
$productsAPI->handleRequest();
?>
