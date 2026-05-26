<?php
/**
 * Configuração do Banco de Dados MySQL
 * Sistema de Pedidos de Comida Online
 */

// Configurações do banco de dados
define('DB_HOST', 'localhost');
define('DB_NAME', 'food_ordering_system');
define('DB_USER', 'root');
define('DB_PASS', '');
define('DB_CHARSET', 'utf8mb4');

// Criar classe de conexão PDO
class Database {
    private $host = DB_HOST;
    private $db_name = DB_NAME;
    private $username = DB_USER;
    private $password = DB_PASS;
    private $charset = DB_CHARSET;
    public $conn;
    public $error;

    /**
     * Conexão com o banco de dados
     */
    public function connect() {
        $this->conn = null;

        try {
            $dsn = "mysql:host=" . $this->host . ";dbname=" . $this->db_name . ";charset=" . $this->charset;
            $options = [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
                PDO::MYSQL_ATTR_INIT_COMMAND => "SET NAMES utf8mb4"
            ];

            $this->conn = new PDO($dsn, $this->username, $this->password, $options);
        } catch(PDOException $e) {
            $this->error = $e->getMessage();
            echo json_encode(['success' => false, 'message' => 'Erro de conexão com o banco de dados']);
            exit;
        }

        return $this->conn;
    }

    /**
     * Executar consulta SELECT
     */
    public function query($sql, $params = []) {
        try {
            $stmt = $this->conn->prepare($sql);
            $stmt->execute($params);
            return $stmt->fetchAll();
        } catch(PDOException $e) {
            $this->error = $e->getMessage();
            return false;
        }
    }

    /**
     * Executar consulta INSERT, UPDATE, DELETE
     */
    public function execute($sql, $params = []) {
        try {
            $stmt = $this->conn->prepare($sql);
            $stmt->execute($params);
            return $stmt->rowCount();
        } catch(PDOException $e) {
            $this->error = $e->getMessage();
            return false;
        }
    }

    /**
     * Obter último ID inserido
     */
    public function lastInsertId() {
        return $this->conn->lastInsertId();
    }

    /**
     * Iniciar transação
     */
    public function beginTransaction() {
        return $this->conn->beginTransaction();
    }

    /**
     * Commit transação
     */
    public function commit() {
        return $this->conn->commit();
    }

    /**
     * Rollback transação
     */
    public function rollback() {
        return $this->conn->rollback();
    }
}

// Função auxiliar para criar conexão
function getDB() {
    $database = new Database();
    return $database->connect();
}

// Função para criar tabela se não existir (para testes)
function setupDatabase() {
    $database = new Database();
    $conn = $database->connect();
    
    // Verificar se a tabela users existe
    $checkTable = $conn->query("SHOW TABLES LIKE 'users'");
    
    if ($checkTable->rowCount() == 0) {
        // Arquivo de schema está na pasta database/schema.sql
        return "Banco de dados configurado. Execute o script database/schema.sql para criar as tabelas.";
    }
    
    return "Banco de dados já está configurado.";
}
?>
