# 🚀 Guia de Instalação - FoodOrder

Este guia vai te ajudar a configurar o projeto passo a passo.

## 📋 Pré-requisitos

Você precisa ter instalado no seu computador:

1. **XAMPP** (recomendado para iniciantes)
   - Download: https://www.apachefriends.org/
   - Contém: Apache (servidor web), MySQL (banco de dados), PHP

2. **OU** separadamente:
   - PHP 7.4+
   - MySQL 5.7+
   - Servidor Apache ou Nginx

## 🔧 Passo a Passo

### Passo 1: Instalar XAMPP

1. Baixe o XAMPP no site oficial
2. Execute o instalador
3. Siga as instruções de instalação
4. Após instalar, abra o XAMPP Control Panel

### Passo 2: Iniciar os Serviços

1. No XAMPP Control Panel, clique em **Start** em:
   - Apache (servidor web)
   - MySQL (banco de dados)

2. Aguarde ficar em verde (funcionando)

### Passo 3: Copiar os Arquivos do Projeto

1. Vá para a pasta do XAMPP:
   - Windows: `C:\xampp\htdocs\`
   - Linux: `/opt/lampp/htdocs/`
   - Mac: `/Applications/XAMPP/htdocs/`

2. Crie uma pasta chamada `foodorder`
3. Copie todos os arquivos do projeto para dentro desta pasta

### Passo 4: Criar o Banco de Dados

**Opção A: Usando phpMyAdmin (mais fácil)**

1. Abra o navegador e acesse: `http://localhost/phpmyadmin`
2. Clique na aba **Importar**
3. Clique em **Escolher Arquivo**
4. Selecione o arquivo: `database/schema.sql`
5. Clique em **Executar**

**Opção B: Usando o MySQL Command Line**

```bash
# No terminal/CMD:
mysql -u root -p
# (aperte Enter se não tiver senha)

# No MySQL:
CREATE DATABASE food_ordering_system;
exit;

# Importe o schema:
mysql -u root -p food_ordering_system < caminho/para/schema.sql
```

### Passo 5: Configurar o Banco de Dados (se necessário)

Edite o arquivo: `backend/config/database.php`

Verifique as configurações:
```php
define('DB_HOST', 'localhost');
define('DB_NAME', 'food_ordering_system');
define('DB_USER', 'root');
define('DB_PASS', '');  // Deixe vazio se não tiver senha
```

### Passo 6: Acessar o Sistema

Abra o navegador e acesse:

```
http://localhost/foodorder/frontend/
```

Ou, se usou outro nome para a pasta:
```
http://localhost/NOME_DA_PASTA/frontend/
```

## ✅ Testando o Sistema

### Login de Demonstração

**Administrador:**
- E-mail: `admin@foodorder.com`
- Senha: `admin123`

**Cliente:**
- E-mail: `joao.silva@email.com`
- Senha: `cliente123`

### Testes Sugeridos

1. **Como Cliente:**
   - [ ] Faça login com conta de cliente
   - [ ] Navegue pelo cardápio
   - [ ] Adicione produtos ao carrinho
   - [ ] Faça um pedido
   - [ ] Visualize seus pedidos

2. **Como Administrador:**
   - [ ] Faça login com conta de admin
   - [ ] Acesse o painel administrativo
   - [ ] Visualize as estatísticas
   - [ ] Exporte relatórios em CSV

## 🔧 Solução de Problemas

### Erro: "Erro de conexão com o banco de dados"

**Solução:**
1. Verifique se o MySQL está rodando no XAMPP
2. Verifique as credenciais no `backend/config/database.php`
3. Confirme que o banco de dados foi criado

### Erro: "Página não encontrada (404)"

**Solução:**
1. Verifique se a pasta do projeto está dentro de `htdocs`
2. Verifique se o Apache está rodando
3. Tente acessar: `http://localhost/` para verificar se o Apache funciona

### Erro: "Permissão negada"

**Solução:**
- No Linux/Mac, dê permissão:
  ```bash
  sudo chown -R $USER:$USER /opt/lampp/htdocs/foodorder
  ```

### Erro: "API não responde"

**Solução:**
1. Verifique se o PHP está instalado corretamente
2. Acesse `http://localhost/foodorder/backend/api/auth.php` para testar
3. Verifique os logs de erro do Apache

### Erro: "CORS Error" no console do navegador

**Solução:**
- Isso é normal durante o desenvolvimento
- Os headers CORS já estão configurados nos arquivos PHP
- Se persistir, verifique se está acessando pelo domínio correto

## 📚 Próximos Passos

Após a instalação, sugiro:

1. **Estudar a estrutura do código:**
   - Comece pelo `frontend/index.html`
   - Veja como o JavaScript chama a API
   - Analise os endpoints PHP

2. **Personalizar o projeto:**
   - Mude as cores em `frontend/css/style.css`
   - Adicione novos restaurantes no banco de dados
   - Crie novos produtos

3. **Aprimorar funcionalidades:**
   - Adicione validações extras
   - Implemente upload de imagens
   - Adicione sistema de avaliações

## 📞 Precisa de Ajuda?

Se encontrar algum problema:

1. Verifique os logs de erro:
   - Apache: `xampp/apache/logs/error.log`
   - MySQL: `xampp/mysql/data/error.log`

2. Ative o modo debug no PHP:
   - Adicione no topo dos arquivos PHP:
   ```php
   error_reporting(E_ALL);
   ini_set('display_errors', 1);
   ```

3. Consulte o arquivo `README.md` para mais informações

## 🎉 Parabéns!

Se chegou até aqui, você já tem o sistema funcionando!

Agora é estudar, testar e aprender cada parte do código.

Boa sorte! 🚀
