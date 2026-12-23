-- ============================================================
-- Sabor & Brasa — Delivery (banco de dados OPCIONAL)
-- O modo demo funciona sem banco (localStorage).
-- Para usar com PHP/MySQL: importe este arquivo no MySQL
-- (ex.: phpMyAdmin do XAMPP) e ajuste php/config.php.
-- ============================================================

CREATE DATABASE IF NOT EXISTS delivery_restaurante
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE delivery_restaurante;

CREATE TABLE IF NOT EXISTS categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(80) NOT NULL,
  slug VARCHAR(80) NOT NULL UNIQUE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS produtos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT UNSIGNED NOT NULL,
  nome VARCHAR(120) NOT NULL,
  descricao VARCHAR(255) NOT NULL DEFAULT '',
  preco DECIMAL(10,2) NOT NULL,
  emoji VARCHAR(16) NOT NULL DEFAULT '🍽️',
  ativo TINYINT(1) NOT NULL DEFAULT 1,
  CONSTRAINT fk_produtos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS cupons (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(40) NOT NULL UNIQUE,
  percentual DECIMAL(5,2) NOT NULL,
  subtotal_minimo DECIMAL(10,2) NOT NULL DEFAULT 0,
  ativo TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pedidos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome_cliente VARCHAR(120) NOT NULL,
  telefone VARCHAR(30) NOT NULL DEFAULT '',
  endereco VARCHAR(255) NOT NULL,
  complemento VARCHAR(255) NOT NULL DEFAULT '',
  pagamento ENUM('Pix', 'Cartão', 'Dinheiro') NOT NULL DEFAULT 'Pix',
  observacao VARCHAR(500) NOT NULL DEFAULT '',
  cupom VARCHAR(40) NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  desconto DECIMAL(10,2) NOT NULL DEFAULT 0,
  taxa_entrega DECIMAL(10,2) NOT NULL DEFAULT 0,
  total DECIMAL(10,2) NOT NULL,
  status ENUM('recebido', 'preparando', 'saiu', 'entregue') NOT NULL DEFAULT 'recebido',
  criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  atualizado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pedido_itens (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT UNSIGNED NOT NULL,
  produto_id INT UNSIGNED NOT NULL,
  quantidade INT UNSIGNED NOT NULL DEFAULT 1,
  preco_unitario DECIMAL(10,2) NOT NULL,
  CONSTRAINT fk_itens_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  CONSTRAINT fk_itens_produto
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
) ENGINE=InnoDB;

-- Categorias (mesmas do cardápio em js/data.js)
INSERT INTO categorias (id, nome, slug) VALUES
  (1, 'Lanches', 'lanches'),
  (2, 'Pizzas', 'pizzas'),
  (3, 'Pratos', 'pratos'),
  (4, 'Bebidas', 'bebidas'),
  (5, 'Sobremesas', 'sobremesas')
ON DUPLICATE KEY UPDATE nome = VALUES(nome);

-- Produtos (mesmos itens e preços do modo demo)
INSERT INTO produtos (id, categoria_id, nome, descricao, preco, emoji) VALUES
  (1, 1, 'Burger da Casa', 'Blend 180g, queijo cheddar, alface, tomate e molho especial no pão brioche.', 32.90, '🍔'),
  (2, 1, 'Burger Duplo Bacon', 'Dois blends, bacon crocante, queijo prato e maionese defumada.', 42.90, '🥓'),
  (3, 1, 'Sanduíche de Frango Crocante', 'Filé de frango empanado, alface, tomate e molho de mostarda e mel.', 28.90, '🍗'),
  (4, 1, 'Batata Frita Rústica', 'Batatas rústicas com páprica e sal grosso. Serve 2 pessoas.', 18.90, '🍟'),
  (5, 2, 'Pizza Margherita', 'Molho de tomate, mussarela, manjericão fresco e azeite. 8 fatias.', 49.90, '🍕'),
  (6, 2, 'Pizza Calabresa', 'Calabresa fatiada, cebola, mussarela e orégano. 8 fatias.', 54.90, '🌶️'),
  (7, 2, 'Pizza Quatro Queijos', 'Mussarela, parmesão, gorgonzola e catupiry. 8 fatias.', 59.90, '🧀'),
  (8, 2, 'Pizza Portuguesa', 'Presunto, ovo, cebola, ervilha, azeitona e mussarela. 8 fatias.', 57.90, '🫒'),
  (9, 3, 'Parmegiana de Frango', 'Frango empanado com molho de tomate e queijo, arroz branco e fritas.', 38.90, '🍛'),
  (10, 3, 'Strogonoff de Carne', 'Cubos de carne no molho cremoso, arroz branco e batata palha.', 36.90, '🥘'),
  (11, 3, 'Risoto de Cogumelos', 'Arroz arbóreo, cogumelos salteados, parmesão e manteiga de ervas.', 44.90, '🍄'),
  (12, 3, 'Salada Caesar com Frango', 'Alface americana, frango grelhado, croutons, parmesão e molho caesar.', 29.90, '🥗'),
  (13, 4, 'Refrigerante Lata 350ml', 'Sabores variados, geladinho.', 6.90, '🥤'),
  (14, 4, 'Suco Natural de Laranja 500ml', 'Feito na hora, sem açúcar adicionado.', 12.90, '🍊'),
  (15, 4, 'Milkshake de Chocolate 400ml', 'Sorvete de chocolate batido com calda e chantilly.', 19.90, '🍫'),
  (16, 4, 'Água Mineral 500ml', 'Com ou sem gás.', 4.90, '💧'),
  (17, 5, 'Bolo de Chocolate', 'Fatia generosa com cobertura de brigadeiro.', 16.90, '🍰'),
  (18, 5, 'Pudim de Leite', 'Pudim lisinho com calda de caramelo, receita da casa.', 14.90, '🍮'),
  (19, 5, 'Açaí 500ml', 'Açaí batido com banana, granola e leite ninho.', 24.90, '🫐'),
  (20, 5, 'Brownie com Sorvete', 'Brownie quentinho com uma bola de sorvete de creme.', 21.90, '🍨')
ON DUPLICATE KEY UPDATE
  nome = VALUES(nome),
  descricao = VALUES(descricao),
  preco = VALUES(preco),
  emoji = VALUES(emoji);

-- Cupons da demo
INSERT INTO cupons (codigo, percentual, subtotal_minimo) VALUES
  ('BEMVINDO10', 10.00, 0.00),
  ('SABOR15', 15.00, 60.00)
ON DUPLICATE KEY UPDATE
  percentual = VALUES(percentual),
  subtotal_minimo = VALUES(subtotal_minimo);
