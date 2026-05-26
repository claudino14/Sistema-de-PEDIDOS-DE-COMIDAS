<?php
/**
 * API de Exportação de Relatórios
 * Exportar dados para CSV e PDF
 * Sistema de Pedidos de Comida Online
 */

// Headers
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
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
 * Classe de Exportação
 */
class ExportAPI {
    private $db;
    
    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }
    
    /**
     * Processar requisição
     */
    public function handleRequest() {
        // Verificar permissão de admin
        if (!isLoggedIn() || !isAdmin()) {
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Acesso negado']);
            exit;
        }
        
        $action = getParam('action', '');
        $format = getParam('format', 'csv');
        
        switch ($action) {
            case 'orders':
                $this->exportOrders($format);
                break;
            case 'products':
                $this->exportProducts($format);
                break;
            case 'restaurants':
                $this->exportRestaurants($format);
                break;
            case 'users':
                $this->exportUsers($format);
                break;
            case 'revenue':
                $this->exportRevenueReport($format);
                break;
            default:
                http_response_code(400);
                echo json_encode(['success' => false, 'message' => 'Ação inválida']);
        }
    }
    
    /**
     * Exportar pedidos para CSV
     */
    private function exportOrders($format) {
        $status = getParam('status', '');
        $startDate = getParam('start_date', '');
        $endDate = getParam('end_date', '');
        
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
        
        if ($startDate) {
            $sql .= " AND DATE(o.created_at) >= ?";
            $params[] = $startDate;
        }
        
        if ($endDate) {
            $sql .= " AND DATE(o.created_at) <= ?";
            $params[] = $endDate;
        }
        
        $sql .= " ORDER BY o.created_at DESC";
        
        $orders = $this->db->query($sql, $params);
        
        if ($format === 'csv') {
            $this->downloadCSV($orders, 'pedidos', ['order_number', 'user_name', 'restaurant_name', 'total', 'order_status', 'payment_method', 'created_at']);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Formato não suportado']);
        }
    }
    
    /**
     * Exportar produtos para CSV
     */
    private function exportProducts($format) {
        $sql = "SELECT p.*, r.name as restaurant_name
                FROM products p
                LEFT JOIN restaurants r ON p.restaurant_id = r.id
                ORDER BY r.name, p.name";
        
        $products = $this->db->query($sql);
        
        if ($format === 'csv') {
            $this->downloadCSV($products, 'produtos', ['name', 'restaurant_name', 'category', 'price', 'is_available', 'is_vegetarian', 'is_spicy']);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Formato não suportado']);
        }
    }
    
    /**
     * Exportar restaurantes para CSV
     */
    private function exportRestaurants($format) {
        $sql = "SELECT * FROM restaurants ORDER BY name";
        $restaurants = $this->db->query($sql);
        
        if ($format === 'csv') {
            $this->downloadCSV($restaurants, 'restaurantes', ['name', 'cuisine_type', 'city', 'rating', 'delivery_fee', 'status']);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Formato não suportado']);
        }
    }
    
    /**
     * Exportar usuários para CSV
     */
    private function exportUsers($format) {
        $sql = "SELECT id, name, email, phone, user_type, status, created_at FROM users ORDER BY created_at DESC";
        $users = $this->db->query($sql);
        
        if ($format === 'csv') {
            $this->downloadCSV($users, 'usuarios', ['name', 'email', 'phone', 'user_type', 'status', 'created_at']);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Formato não suportado']);
        }
    }
    
    /**
     * Exportar relatório de faturamento
     */
    private function exportRevenueReport($format) {
        $startDate = getParam('start_date', date('Y-m-01'));
        $endDate = getParam('end_date', date('Y-m-d'));
        
        // Faturamento por dia
        $sql = "SELECT DATE(created_at) as date, 
                       COUNT(*) as total_orders, 
                       SUM(total) as daily_revenue
                FROM orders 
                WHERE order_status != 'cancelled'
                AND DATE(created_at) BETWEEN ? AND ?
                GROUP BY DATE(created_at)
                ORDER BY date DESC";
        
        $dailyRevenue = $this->db->query($sql, [$startDate, $endDate]);
        
        // Faturamento por restaurante
        $sql = "SELECT r.name as restaurant_name,
                       COUNT(o.id) as total_orders,
                       SUM(o.total) as restaurant_revenue
                FROM orders o
                LEFT JOIN restaurants r ON o.restaurant_id = r.id
                WHERE o.order_status != 'cancelled'
                AND DATE(o.created_at) BETWEEN ? AND ?
                GROUP BY r.id, r.name
                ORDER BY restaurant_revenue DESC";
        
        $restaurantRevenue = $this->db->query($sql, [$startDate, $endDate]);
        
        // Resumo
        $sql = "SELECT COUNT(*) as total_orders,
                       SUM(total) as total_revenue,
                       AVG(total) as avg_order_value
                FROM orders 
                WHERE order_status != 'cancelled'
                AND DATE(created_at) BETWEEN ? AND ?";
        
        $summary = $this->db->query($sql, [$startDate, $endDate])[0] ?? [];
        
        if ($format === 'csv') {
            // Exportar resumo
            $csvData = [
                ['Relatório de Faturamento', ''],
                ['Período', "{$startDate} a {$endDate}"],
                [],
                ['Resumo'],
                ['Total de Pedidos', $summary['total_orders'] ?? 0],
                ['Faturamento Total', $summary['total_revenue'] ?? 0],
                ['Ticket Médio', $summary['avg_order_value'] ?? 0],
                [],
                ['Faturamento por Dia'],
                ['Data', 'Pedidos', 'Faturamento']
            ];
            
            foreach ($dailyRevenue as $row) {
                $csvData[] = [
                    $row['date'],
                    $row['total_orders'],
                    $row['daily_revenue']
                ];
            }
            
            $csvData[] = [];
            $csvData[] = ['Faturamento por Restaurante'];
            $csvData[] = ['Restaurante', 'Pedidos', 'Faturamento'];
            
            foreach ($restaurantRevenue as $row) {
                $csvData[] = [
                    $row['restaurant_name'],
                    $row['total_orders'],
                    $row['restaurant_revenue']
                ];
            }
            
            $this->downloadCSV($csvData, 'relatorio_faturamento', null, true);
        } else {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Formato não suportado']);
        }
    }
    
    /**
     * Download CSV
     */
    private function downloadCSV($data, $filename, $columns = null, $customData = false) {
        if (empty($data)) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Nenhum dado para exportar']);
            return;
        }
        
        // Configurar headers para download
        header('Content-Type: text/csv; charset=utf-8');
        header('Content-Disposition: attachment; filename="' . $filename . '_' . date('Y-m-d') . '.csv"');
        header('Pragma: no-cache');
        header('Expires: 0');
        
        // Criar stream de saída
        $output = fopen('php://output', 'w');
        
        // Adicionar BOM para Excel reconhecer acentos
        fprintf($output, chr(0xEF).chr(0xBB).chr(0xBF));
        
        // Se for dados customizados (array de arrays)
        if ($customData) {
            foreach ($data as $row) {
                fputcsv($output, $row);
            }
        } else {
            // Adicionar cabeçalho
            if ($columns) {
                $headers = [];
                foreach ($columns as $col) {
                    // Traduzir nomes das colunas
                    $headers[] = $this->translateColumn($col);
                }
                fputcsv($output, $headers);
            } else {
                // Usar chaves do primeiro registro
                fputcsv($output, array_keys($data[0]));
            }
            
            // Adicionar dados
            foreach ($data as $row) {
                if ($columns) {
                    $values = [];
                    foreach ($columns as $col) {
                        $values[] = $row[$col] ?? '';
                    }
                    fputcsv($output, $values);
                } else {
                    fputcsv($output, $row);
                }
            }
        }
        
        fclose($output);
        exit;
    }
    
    /**
     * Traduzir nomes de colunas
     */
    private function translateColumn($column) {
        $translations = [
            'id' => 'ID',
            'name' => 'Nome',
            'email' => 'E-mail',
            'phone' => 'Telefone',
            'price' => 'Preço',
            'total' => 'Total',
            'status' => 'Status',
            'created_at' => 'Criado em',
            'updated_at' => 'Atualizado em',
            'order_number' => 'Número do Pedido',
            'user_name' => 'Nome do Cliente',
            'user_email' => 'E-mail do Cliente',
            'restaurant_name' => 'Restaurante',
            'category' => 'Categoria',
            'is_available' => 'Disponível',
            'is_vegetarian' => 'Vegetariano',
            'is_spicy' => 'Picante',
            'cuisine_type' => 'Tipo de Culinária',
            'city' => 'Cidade',
            'rating' => 'Avaliação',
            'delivery_fee' => 'Taxa de Entrega',
            'payment_method' => 'Forma de Pagamento',
            'order_status' => 'Status do Pedido',
            'date' => 'Data',
            'total_orders' => 'Total de Pedidos',
            'daily_revenue' => 'Faturamento Diário',
            'restaurant_revenue' => 'Faturamento do Restaurante',
            'avg_order_value' => 'Ticket Médio',
            'revenue' => 'Faturamento'
        ];
        
        return $translations[$column] ?? $column;
    }
}

// Processar requisição
$exportAPI = new ExportAPI();
$exportAPI->handleRequest();
?>
