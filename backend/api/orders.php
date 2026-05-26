<?php
/**
 * API de Pedidos
 * CRUD de Pedidos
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
 * Classe de Pedidos
 */
class OrdersAPI {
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
                $this->listOrders();
                break;
            case 'get':
                $id = getParam('id');
                $this->getOrder($id);
                break;
            case 'my_orders':
                $this->getMyOrders();
                break;
            case 'stats':
                $this->getOrderStats();
                break;
            default:
                sendJSON(['success' => false, 'message' => 'Ação inválida'], 400);
        }
    }
    
    /**
     * Listar pedidos (admin)
     */
    private function listOrders() {
        // Verificar permissão de admin
        if (!isLoggedIn() || !isAdmin()) {
            sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
        }
        
        $status = getParam('status', '');
        $restaurantId = getParam('restaurant_id', '');
        $limit = getParam('limit', 50);
        $offset = getParam('offset', 0);
        
        $sql = "SELECT o.*, u.name as user_name, u.email as user_email, r.name as restaurant_name
                FROM orders o
                LEFT JOIN users u ON o.user_id = u.id
                LEFT JOIN restaurants r ON o.restaurant_id = r.id
                WHERE 1=1";
        $params = [];
        
        if ($status) {
            $sql .= " AND o.order_status = ?";
            $params[] = $status;
        }
        
        if ($restaurantId) {
            $sql .= " AND o.restaurant_id = ?";
            $params[] = $restaurantId;
        }
        
        $sql .= " ORDER BY o.created_at DESC LIMIT ? OFFSET ?";
        $params[] = $limit;
        $params[] = $offset;
        
        $orders = $this->db->query($sql, $params);
        
        sendJSON([
            'success' => true,
            'orders' => $orders,
            'count' => count($orders)
        ]);
    }
    
    /**
     * Obter pedido por ID
     */
    private function getOrder($id) {
        if (empty($id)) {
            sendJSON(['success' => false, 'message' => 'ID do pedido é obrigatório'], 400);
        }
        
        $sql = "SELECT o.*, u.name as user_name, u.email as user_email, u.phone as user_phone,
                r.name as restaurant_name, r.phone as restaurant_phone
                FROM orders o
                LEFT JOIN users u ON o.user_id = u.id
                LEFT JOIN restaurants r ON o.restaurant_id = r.id
                WHERE o.id = ?";
        $orders = $this->db->query($sql, [$id]);
        
        if (empty($orders)) {
            sendJSON(['success' => false, 'message' => 'Pedido não encontrado'], 404);
        }
        
        $order = $orders[0];
        
        // Verificar permissão
        if (!isAdmin() && (!isLoggedIn() || $_SESSION['user_id'] != $order['user_id'])) {
            sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
        }
        
        // Obter itens do pedido
        $itemsSql = "SELECT * FROM order_items WHERE order_id = ?";
        $items = $this->db->query($itemsSql, [$id]);
        
        $order['items'] = $items;
        
        sendJSON([
            'success' => true,
            'order' => $order
        ]);
    }
    
    /**
     * Obter meus pedidos
     */
    private function getMyOrders() {
        if (!isLoggedIn()) {
            sendJSON(['success' => false, 'message' => 'Não autenticado'], 401);
        }
        
        $userId = $_SESSION['user_id'];
        $status = getParam('status', '');
        $limit = getParam('limit', 20);
        
        $sql = "SELECT o.*, r.name as restaurant_name
                FROM orders o
                LEFT JOIN restaurants r ON o.restaurant_id = r.id
                WHERE o.user_id = ?";
        $params = [$userId];
        
        if ($status) {
            $sql .= " AND o.order_status = ?";
            $params[] = $status;
        }
        
        $sql .= " ORDER BY o.created_at DESC LIMIT ?";
        $params[] = $limit;
        
        $orders = $this->db->query($sql, $params);
        
        sendJSON([
            'success' => true,
            'orders' => $orders,
            'count' => count($orders)
        ]);
    }
    
    /**
     * Obter estatísticas de pedidos
     */
    private function getOrderStats() {
        // Verificar permissão de admin
        if (!isLoggedIn() || !isAdmin()) {
            sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
        }
        
        $stats = [];
        
        // Total de pedidos
        $sql = "SELECT COUNT(*) as total FROM orders";
        $result = $this->db->query($sql);
        $stats['total'] = $result[0]['total'];
        
        // Pedidos por status
        $sql = "SELECT order_status, COUNT(*) as count FROM orders GROUP BY order_status";
        $result = $this->db->query($sql);
        foreach ($result as $row) {
            $stats['by_status'][$row['order_status']] = $row['count'];
        }
        
        // Faturamento total
        $sql = "SELECT SUM(total) as revenue FROM orders WHERE order_status != 'cancelled'";
        $result = $this->db->query($sql);
        $stats['revenue'] = $result[0]['revenue'] ?? 0;
        
        // Pedidos hoje
        $sql = "SELECT COUNT(*) as total FROM orders WHERE DATE(created_at) = CURDATE()";
        $result = $this->db->query($sql);
        $stats['today'] = $result[0]['total'];
        
        sendJSON([
            'success' => true,
            'stats' => $stats
        ]);
    }
    
    /**
     * Lidar com POST (criar pedido)
     */
    private function handlePost() {
        if (!isLoggedIn()) {
            sendJSON(['success' => false, 'message' => 'Não autenticado'], 401);
        }
        
        $input = getRequestBody();
        
        $userId = $_SESSION['user_id'];
        $restaurantId = intval($input['restaurant_id'] ?? 0);
        $customerName = sanitize($input['customer_name'] ?? '');
        $customerPhone = sanitize($input['customer_phone'] ?? '');
        $deliveryAddress = sanitize($input['delivery_address'] ?? '');
        $city = sanitize($input['city'] ?? '');
        $subtotal = floatval($input['subtotal'] ?? 0);
        $deliveryFee = floatval($input['delivery_fee'] ?? 0);
        $total = floatval($input['total'] ?? 0);
        $paymentMethod = sanitize($input['payment_method'] ?? 'cash');
        $specialInstructions = sanitize($input['special_instructions'] ?? '');
        $items = $input['items'] ?? [];
        
        // Validações
        if (empty($restaurantId) || empty($customerName) || empty($deliveryAddress) || empty($items)) {
            sendJSON(['success' => false, 'message' => 'Dados do pedido incompletos'], 400);
        }
        
        if (count($items) === 0) {
            sendJSON(['success' => false, 'message' => 'Carrinho vazio'], 400);
        }
        
        // Gerar número do pedido
        $orderNumber = generateOrderNumber();
        
        // Calcular tempo estimado de entrega
        $restaurantSql = "SELECT delivery_time_min, delivery_time_max FROM restaurants WHERE id = ?";
        $restaurant = $this->db->query($restaurantSql, [$restaurantId]);
        
        $minTime = $restaurant[0]['delivery_time_min'] ?? 30;
        $maxTime = $restaurant[0]['delivery_time_max'] ?? 60;
        $estimatedDelivery = calculateEstimatedDelivery($minTime, $maxTime);
        
        try {
            // Iniciar transação
            $this->db->beginTransaction();
            
            // Criar pedido
            $sql = "INSERT INTO orders 
                    (user_id, restaurant_id, order_number, customer_name, customer_phone, 
                     delivery_address, city, subtotal, delivery_fee, total, payment_method, 
                     special_instructions, estimated_delivery_time, order_status)
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
            
            $affected = $this->db->execute($sql, [
                $userId, $restaurantId, $orderNumber, $customerName, $customerPhone,
                $deliveryAddress, $city, $subtotal, $deliveryFee, $total, $paymentMethod,
                $specialInstructions, $estimatedDelivery['datetime'], 'pending'
            ]);
            
            if (!$affected) {
                throw new Exception('Erro ao criar pedido');
            }
            
            $orderId = $this->db->lastInsertId();
            
            // Inserir itens do pedido
            foreach ($items as $item) {
                $productId = intval($item['id'] ?? 0);
                $productName = sanitize($item['name'] ?? '');
                $quantity = intval($item['quantity'] ?? 1);
                $unitPrice = floatval($item['price'] ?? 0);
                $itemSubtotal = $unitPrice * $quantity;
                $itemInstructions = sanitize($item['special_instructions'] ?? '');
                
                $itemSql = "INSERT INTO order_items 
                            (order_id, product_id, product_name, quantity, unit_price, subtotal, special_instructions)
                            VALUES (?, ?, ?, ?, ?, ?, ?)";
                
                $itemAffected = $this->db->execute($itemSql, [
                    $orderId, $productId, $productName, $quantity, $unitPrice, $itemSubtotal, $itemInstructions
                ]);
                
                if (!$itemAffected) {
                    throw new Exception('Erro ao criar item do pedido');
                }
            }
            
            // Commit transação
            $this->db->commit();
            
            sendJSON([
                'success' => true,
                'message' => 'Pedido realizado com sucesso',
                'order_id' => $orderId,
                'order_number' => $orderNumber
            ]);
            
        } catch (Exception $e) {
            $this->db->rollback();
            sendJSON(['success' => false, 'message' => $e->getMessage()], 500);
        }
    }
    
    /**
     * Lidar com PUT (atualizar pedido)
     */
    private function handlePut() {
        $input = getRequestBody();
        $id = intval($input['id'] ?? 0);
        
        if (empty($id)) {
            sendJSON(['success' => false, 'message' => 'ID do pedido é obrigatório'], 400);
        }
        
        // Verificar permissão
        if (!isAdmin()) {
            if (!isLoggedIn()) {
                sendJSON(['success' => false, 'message' => 'Não autenticado'], 401);
            }
            
            // Usuário comum só pode cancelar seu próprio pedido
            $orderSql = "SELECT user_id, order_status FROM orders WHERE id = ?";
            $order = $this->db->query($orderSql, [$id]);
            
            if (empty($order)) {
                sendJSON(['success' => false, 'message' => 'Pedido não encontrado'], 404);
            }
            
            if ($_SESSION['user_id'] != $order[0]['user_id']) {
                sendJSON(['success' => false, 'message' => 'Acesso negado'], 403);
            }
            
            // Só pode cancelar pedidos pendentes
            if ($order[0]['order_status'] !== 'pending') {
                sendJSON(['success' => false, 'message' => 'Não é possível alterar este pedido'], 400);
            }
        }
        
        $orderStatus = sanitize($input['order_status'] ?? '');
        $paymentStatus = sanitize($input['payment_status'] ?? '');
        $actualDeliveryTime = sanitize($input['actual_delivery_time'] ?? null);
        
        $sql = "UPDATE orders SET";
        $params = [];
        $updates = [];
        
        if (!empty($orderStatus)) {
            $updates[] = "order_status = ?";
            $params[] = $orderStatus;
        }
        
        if (!empty($paymentStatus)) {
            $updates[] = "payment_status = ?";
            $params[] = $paymentStatus;
        }
        
        if ($actualDeliveryTime !== null) {
            $updates[] = "actual_delivery_time = ?";
            $params[] = $actualDeliveryTime;
        }
        
        if (empty($updates)) {
            sendJSON(['success' => false, 'message' => 'Nenhum campo para atualizar'], 400);
        }
        
        $sql .= " " . implode(', ', $updates) . " WHERE id = ?";
        $params[] = $id;
        
        $affected = $this->db->execute($sql, $params);
        
        if ($affected) {
            sendJSON([
                'success' => true,
                'message' => 'Pedido atualizado com sucesso'
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao atualizar pedido'], 500);
        }
    }
}

// Processar requisição
$ordersAPI = new OrdersAPI();
$ordersAPI->handleRequest();
?>
