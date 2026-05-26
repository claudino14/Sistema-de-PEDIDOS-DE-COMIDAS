<?php
/**
 * API de Autenticação
 * Login, Registro, Logout e Recuperação de Senha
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

// Iniciar sessão
session_start();

/**
 * Classe de Autenticação
 */
class AuthAPI {
    private $db;
    
    public function __construct() {
        $database = new Database();
        $this->db = $database->connect();
    }
    
    /**
     * Processar requisição
     */
    public function handleRequest() {
        if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
            sendJSON(['success' => false, 'message' => 'Método não permitido'], 405);
        }
        
        // Obter dados do corpo da requisição
        $input = getRequestBody();
        $action = sanitize($input['action'] ?? '');
        
        switch ($action) {
            case 'login':
                $this->login($input);
                break;
            case 'register':
                $this->register($input);
                break;
            case 'logout':
                $this->logout();
                break;
            case 'forgot_password':
                $this->forgotPassword($input);
                break;
            case 'reset_password':
                $this->resetPassword($input);
                break;
            case 'get_user':
                $this->getUser();
                break;
            default:
                sendJSON(['success' => false, 'message' => 'Ação inválida'], 400);
        }
    }
    
    /**
     * Login
     */
    private function login($input) {
        $email = sanitize($input['email'] ?? '');
        $password = $input['password'] ?? '';
        
        // Validações
        if (empty($email) || empty($password)) {
            sendJSON(['success' => false, 'message' => 'E-mail e senha são obrigatórios'], 400);
        }
        
        if (!isValidEmail($email)) {
            sendJSON(['success' => false, 'message' => 'E-mail inválido'], 400);
        }
        
        // Buscar usuário no banco de dados
        $sql = "SELECT * FROM users WHERE email = ? AND status = 'active'";
        $users = $this->db->query($sql, [$email]);
        
        if (empty($users)) {
            sendJSON(['success' => false, 'message' => 'E-mail ou senha inválidos'], 401);
        }
        
        $user = $users[0];
        
        // Verificar senha
        if (!verifyPassword($password, $user['password'])) {
            sendJSON(['success' => false, 'message' => 'E-mail ou senha inválidos'], 401);
        }
        
        // Criar sessão
        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_name'] = $user['name'];
        $_SESSION['user_type'] = $user['user_type'];
        
        // Retornar dados do usuário (sem senha)
        unset($user['password']);
        
        sendJSON([
            'success' => true,
            'message' => 'Login realizado com sucesso',
            'user' => $user
        ]);
    }
    
    /**
     * Registro
     */
    private function register($input) {
        $name = sanitize($input['name'] ?? '');
        $email = sanitize($input['email'] ?? '');
        $password = $input['password'] ?? '';
        $phone = sanitize($input['phone'] ?? '');
        $address = sanitize($input['address'] ?? '');
        $city = sanitize($input['city'] ?? '');
        
        // Validações
        if (empty($name) || empty($email) || empty($password)) {
            sendJSON(['success' => false, 'message' => 'Nome, e-mail e senha são obrigatórios'], 400);
        }
        
        if (!isValidEmail($email)) {
            sendJSON(['success' => false, 'message' => 'E-mail inválido'], 400);
        }
        
        if (strlen($password) < 6) {
            sendJSON(['success' => false, 'message' => 'A senha deve ter pelo menos 6 caracteres'], 400);
        }
        
        // Verificar se e-mail já existe
        $sql = "SELECT id FROM users WHERE email = ?";
        $existing = $this->db->query($sql, [$email]);
        
        if (!empty($existing)) {
            sendJSON(['success' => false, 'message' => 'E-mail já cadastrado'], 409);
        }
        
        // Hash da senha
        $hashedPassword = hashPassword($password);
        
        // Inserir usuário
        $sql = "INSERT INTO users (name, email, password, phone, address, city, user_type) 
                VALUES (?, ?, ?, ?, ?, ?, 'customer')";
        
        $affected = $this->db->execute($sql, [
            $name, $email, $hashedPassword, $phone, $address, $city
        ]);
        
        if ($affected) {
            $userId = $this->db->lastInsertId();
            
            // Criar sessão
            $_SESSION['user_id'] = $userId;
            $_SESSION['user_email'] = $email;
            $_SESSION['user_name'] = $name;
            $_SESSION['user_type'] = 'customer';
            
            sendJSON([
                'success' => true,
                'message' => 'Registro realizado com sucesso',
                'user' => [
                    'id' => $userId,
                    'name' => $name,
                    'email' => $email,
                    'user_type' => 'customer'
                ]
            ]);
        } else {
            sendJSON(['success' => false, 'message' => 'Erro ao registrar usuário'], 500);
        }
    }
    
    /**
     * Logout
     */
    private function logout() {
        session_destroy();
        sendJSON([
            'success' => true,
            'message' => 'Logout realizado com sucesso'
        ]);
    }
    
    /**
     * Esqueci a senha
     */
    private function forgotPassword($input) {
        $email = sanitize($input['email'] ?? '');
        
        if (empty($email)) {
            sendJSON(['success' => false, 'message' => 'E-mail é obrigatório'], 400);
        }
        
        if (!isValidEmail($email)) {
            sendJSON(['success' => false, 'message' => 'E-mail inválido'], 400);
        }
        
        // Verificar se usuário existe
        $sql = "SELECT id FROM users WHERE email = ?";
        $users = $this->db->query($sql, [$email]);
        
        if (empty($users)) {
            // Para segurança, não informamos se o e-mail existe ou não
            sendJSON([
                'success' => true,
                'message' => 'Se o e-mail estiver cadastrado, você receberá um link de recuperação'
            ]);
            return;
        }
        
        // Gerar token de recuperação
        $token = bin2hex(random_bytes(32));
        $expiresAt = date('Y-m-d H:i:s', strtotime('+1 hour'));
        
        // TODO: Salvar token no banco e enviar e-mail
        // Por enquanto, simulamos o envio
        
        sendJSON([
            'success' => true,
            'message' => 'Se o e-mail estiver cadastrado, você receberá um link de recuperação'
        ]);
    }
    
    /**
     * Redefinir senha
     */
    private function resetPassword($input) {
        $token = sanitize($input['token'] ?? '');
        $password = $input['password'] ?? '';
        
        if (empty($token) || empty($password)) {
            sendJSON(['success' => false, 'message' => 'Token e senha são obrigatórios'], 400);
        }
        
        if (strlen($password) < 6) {
            sendJSON(['success' => false, 'message' => 'A senha deve ter pelo menos 6 caracteres'], 400);
        }
        
        // TODO: Validar token e atualizar senha
        // Por enquanto, simulamos
        
        sendJSON([
            'success' => true,
            'message' => 'Senha redefinida com sucesso'
        ]);
    }
    
    /**
     * Obter usuário atual
     */
    private function getUser() {
        if (!isLoggedIn()) {
            sendJSON(['success' => false, 'message' => 'Não autenticado'], 401);
        }
        
        $userId = $_SESSION['user_id'];
        
        $sql = "SELECT id, name, email, phone, address, city, user_type, created_at 
                FROM users WHERE id = ?";
        $users = $this->db->query($sql, [$userId]);
        
        if (empty($users)) {
            sendJSON(['success' => false, 'message' => 'Usuário não encontrado'], 404);
        }
        
        sendJSON([
            'success' => true,
            'user' => $users[0]
        ]);
    }
}

// Processar requisição
$authAPI = new AuthAPI();
$authAPI->handleRequest();
?>
