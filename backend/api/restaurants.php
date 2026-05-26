<?php
/**
 * API de Restaurantes
 * CRUD de Restaurantes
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
 * Classe de Restaurantes
 */
class RestaurantsAPI {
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
                $this->listRestaurants();
                break;
            case 'get':
                $id = getParam('id');
                $this->getRestaurant($id);
                break;
            case 'search':
                $query = getParam('q', '');
                $this->searchRestaurants($query);
                break;
            case 'categories':
                $this->getCategories();
                break;
            default:
                sendJSON(['success' => false, 'message' => 'Ação inválida'], 400);
        }
    }
    
    /**
     * Listar restaurantes
     */
    private function listRestaurants() {
        $status = getParam('status', 'active');
        $city = getParam('city', '');
        $category = getParam('category', '');
        $limit = getParam('limit', 20);
        $offset = getParam('offset', 0);
        
        $sql = "SELECT * FROM restaurants WHERE 1=1";
        $params = [];
        
        if ($status) {
            $sql .= " AND status = ?";
            $params[] = $status;
        }
        
        if ($city) {
            $sql .= " AND city = ?";
            $params[] = $city;
        }
        
        if ($category) {
            $sql .= " AND cuisine_type = ?";
            $params[] = $category;
        }
        
        $sql .= " ORDER BY rating DESC LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;
        
        $restaurants = $this->db->query($sql, $params);
        
        sendJSON([
            'success' => true,
            'restaurants' => $restaurants,
            'count' => count($restaurants)
        ]);
    }
    
    /**
     * Obter restaurante por ID
     */
    private function getRestaurant($id) {
        if (empty($id)) {
            sendJSON(['success' => false, 'message' => 'ID do restaurante é obrigatório'], 400);
        }
        
        $sql = "SELECT * FROM restaurants WHERE id = ?";
        $restaurants = $this->db->query($sql, [$id]);
        
        if (empty($restaurants)) {
            sendJSON(['success' => false, 'message' => 'Restaurante não encontrado'], 404);
        }
        
        sendJSON([
            'success' => true,
            'restaurant' => $restaurants[0]
        ]);
    }
    
    /**
     * Buscar restaurantes
     */
    private function searchRestaurants($query) {
        if (empty($query)) {
            sendJSON(['success' => false, 'message' => 'Termo de busca é obrigatório'], 400);
        }
        
        $searchTerm = "%{$query}%";
        $sql = "SELECT * FROM restaurants 
                WHERE name LIKE ? OR description LIKE ? OR cuisine_type LIKE ?
                AND status = 'active'
                ORDER BY rating DESC LIMIT 20";
        
        $restaurants = $this->db->query($sql, [$searchTerm, $searchTerm, $searchTerm]);
        
        sendJSON([
            'success' => true,
            'restaurants' => $restaurants,
            'count' => count($restaurants)
        ]);
    }
    
    /**
     * Obter categorias
     */
    private function getCategories() {
        $sql = "SELECT DISTINCT cuisine_type FROM restaurants WHERE status = 'active' ORDER BY cuisine_type";
        $categories = $this->db->query($sql);
        
        sendJSON([
            'success' => true,
            'categories' => $categories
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
        
        $name = sanitize($input['name'] ?? '');
        $description = sanitize($input['description'] ?? '');
        $cuisine_type = sanitize($input['cuisine_type'] ?? '');
        $address = sanitize($input['address'] ?? '');
        $city = sanitize($input['city'] ?? '');
        $phone = sanitize($input['phone'] ?? '');
        $email = sanitize($input['email'] ?? '');
        $image_url = sanitize($input['image_url'] ?? '');
        $rating = floatval($input['rating'] ?? 0);
        $delivery_time_min = intval($input['delivery_time_min'] ?? 30);
        $delivery_time_max = intval($input['delivery_time_max'] ?? 60);
        $delivery_fee = floatval($input['delivery_fee'] ?? 0);
        $status = sanitize($input['status'] ?? 'active');
        
        // Validações
        if (empty($name) || empty($cuisine_type)) {
            sendJSON(['success' => false, 'message' => 'Nome e tipo de culinária são obrigatórios'], 400);
        }
        
        $sql = "INSERT INTO restaurants 
                (name, description, cuisine_type, address, city, phone, email, image_url, 
                 rating, delivery_time_min, delivery_time_max, delivery_fee, status)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        
        $affected = $this->db->execute($sql, [
            $name, $description, $cuisine_type, $address, $city, $phone, $email, $image_url,
            $rating, $delivery_time_min, $delivery_time_max, $delivery_fee, $status
        ]);
        
        if ($affected) {
            $restaurantId = $this->db->lastInsertId();
            
            sendJSON([
                'success' => true,
                'message' => 'Restaurante criado com sucesso',
                'id' => $restaurantId
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao criar restaurante'], 500);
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
            sendJSON(['success' => false, 'message' => 'ID do restaurante é obrigatório'], 400);
        }
        
        $name = sanitize($input['name'] ?? '');
        $description = sanitize($input['description'] ?? '');
        $cuisine_type = sanitize($input['cuisine_type'] ?? '');
        $address = sanitize($input['address'] ?? '');
        $city = sanitize($input['city'] ?? '');
        $phone = sanitize($input['phone'] ?? '');
        $email = sanitize($input['email'] ?? '');
        $image_url = sanitize($input['image_url'] ?? '');
        $rating = floatval($input['rating'] ?? 0);
        $delivery_time_min = intval($input['delivery_time_min'] ?? 30);
        $delivery_time_max = intval($input['delivery_time_max'] ?? 60);
        $delivery_fee = floatval($input['delivery_fee'] ?? 0);
        $status = sanitize($input['status'] ?? 'active');
        
        $sql = "UPDATE restaurants SET 
                name = ?, description = ?, cuisine_type = ?, address = ?, city = ?, 
                phone = ?, email = ?, image_url = ?, rating = ?, 
                delivery_time_min = ?, delivery_time_max = ?, delivery_fee = ?, status = ?
                WHERE id = ?";
        
        $affected = $this->db->execute($sql, [
            $name, $description, $cuisine_type, $address, $city, $phone, $email, $image_url,
            $rating, $delivery_time_min, $delivery_time_max, $delivery_fee, $status, $id
        ]);
        
        if ($affected) {
            sendJSON([
                'success' => true,
                'message' => 'Restaurante atualizado com sucesso'
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao atualizar restaurante'], 500);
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
            sendJSON(['success' => false, 'message' => 'ID do restaurante é obrigatório'], 400);
        }
        
        $sql = "DELETE FROM restaurants WHERE id = ?";
        $affected = $this->db->execute($sql, [$id]);
        
        if ($affected) {
            sendJSON([
                'success' => true,
                'message' => 'Restaurante excluído com sucesso'
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao excluir restaurante'], 500);
        }
    }
}

// Processar requisição
$restaurantsAPI = new RestaurantsAPI();
$restaurantsAPI->handleRequest();
?>
