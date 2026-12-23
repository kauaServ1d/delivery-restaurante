<?php
/**
 * API opcional em PHP + MySQL (não é usada pelo modo demo).
 *
 * Endpoints:
 *   GET    api.php?action=produtos           -> lista categorias e produtos
 *   GET    api.php?action=pedidos            -> lista pedidos (mais recentes primeiro)
 *   POST   api.php?action=pedidos            -> cria um pedido (JSON no corpo)
 *   PATCH  api.php?action=pedidos&id=1       -> atualiza o status (JSON: {"status":"preparando"})
 *
 * Para ativar: importe sql/database.sql no MySQL, ajuste php/config.php
 * e rode o projeto em um servidor com PHP (ex.: XAMPP/Apache).
 * Depois, troque as funções de js/store.js por chamadas fetch() para esta API.
 */

declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');

require_once __DIR__ . '/config.php';

const STATUS_VALIDOS = ['recebido', 'preparando', 'saiu', 'entregue'];
const PAGAMENTOS_VALIDOS = ['Pix', 'Cartão', 'Dinheiro'];
const TAXA_ENTREGA = 6.90;
const ENTREGA_GRATIS_A_PARTIR_DE = 80.00;

function responder(mixed $dados, int $codigo = 200): never
{
    http_response_code($codigo);
    echo json_encode($dados, JSON_UNESCAPED_UNICODE);
    exit;
}

function corpoJson(): array
{
    $bruto = file_get_contents('php://input');
    $dados = json_decode($bruto ?: '', true);
    return is_array($dados) ? $dados : [];
}

try {
    $pdo = getConnection();
} catch (PDOException $e) {
    responder(['erro' => 'Não foi possível conectar ao banco de dados. Verifique php/config.php.'], 500);
}

$action = $_GET['action'] ?? '';
$metodo = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($action === 'produtos' && $metodo === 'GET') {
        $categorias = $pdo->query('SELECT id, nome, slug FROM categorias ORDER BY id')->fetchAll();
        $produtos = $pdo->query(
            'SELECT p.id, p.nome, p.descricao, p.preco, p.emoji, c.slug AS categoria
             FROM produtos p
             JOIN categorias c ON c.id = p.categoria_id
             WHERE p.ativo = 1
             ORDER BY p.id'
        )->fetchAll();
        responder(['categorias' => $categorias, 'produtos' => $produtos]);
    }

    if ($action === 'pedidos' && $metodo === 'GET') {
        $pedidos = $pdo->query('SELECT * FROM pedidos ORDER BY criado_em DESC')->fetchAll();

        $stmtItens = $pdo->prepare(
            'SELECT pi.quantidade, pi.preco_unitario, p.nome, p.emoji
             FROM pedido_itens pi
             JOIN produtos p ON p.id = pi.produto_id
             WHERE pi.pedido_id = :pedido_id'
        );
        foreach ($pedidos as &$pedido) {
            $stmtItens->execute(['pedido_id' => $pedido['id']]);
            $pedido['itens'] = $stmtItens->fetchAll();
        }
        responder(['pedidos' => $pedidos]);
    }

    if ($action === 'pedidos' && $metodo === 'POST') {
        $dados = corpoJson();
        $nome = trim((string)($dados['nome'] ?? ''));
        $telefone = trim((string)($dados['telefone'] ?? ''));
        $endereco = trim((string)($dados['endereco'] ?? ''));
        $complemento = trim((string)($dados['complemento'] ?? ''));
        $pagamento = (string)($dados['pagamento'] ?? 'Pix');
        $observacao = trim((string)($dados['observacao'] ?? ''));
        $cupomCodigo = strtoupper(trim((string)($dados['cupom'] ?? '')));
        $itens = $dados['itens'] ?? [];

        if ($nome === '' || $endereco === '' || !is_array($itens) || count($itens) === 0) {
            responder(['erro' => 'Informe nome, endereço e pelo menos um item.'], 422);
        }
        if (!in_array($pagamento, PAGAMENTOS_VALIDOS, true)) {
            responder(['erro' => 'Forma de pagamento inválida.'], 422);
        }

        // Busca os preços reais no banco (nunca confie no preço vindo do navegador).
        $stmtProduto = $pdo->prepare('SELECT id, preco FROM produtos WHERE id = :id AND ativo = 1');
        $subtotal = 0.0;
        $linhas = [];
        foreach ($itens as $item) {
            $produtoId = (int)($item['produto_id'] ?? 0);
            $quantidade = max(1, (int)($item['quantidade'] ?? 1));
            $stmtProduto->execute(['id' => $produtoId]);
            $produto = $stmtProduto->fetch();
            if (!$produto) {
                responder(['erro' => "Produto {$produtoId} não encontrado."], 422);
            }
            $preco = (float)$produto['preco'];
            $subtotal += $preco * $quantidade;
            $linhas[] = ['produto_id' => $produtoId, 'quantidade' => $quantidade, 'preco' => $preco];
        }

        // Cupom de desconto (opcional).
        $desconto = 0.0;
        if ($cupomCodigo !== '') {
            $stmtCupom = $pdo->prepare(
                'SELECT percentual, subtotal_minimo FROM cupons WHERE codigo = :codigo AND ativo = 1'
            );
            $stmtCupom->execute(['codigo' => $cupomCodigo]);
            $cupom = $stmtCupom->fetch();
            if ($cupom && $subtotal >= (float)$cupom['subtotal_minimo']) {
                $desconto = $subtotal * ((float)$cupom['percentual'] / 100);
            }
        }

        $taxaEntrega = ($subtotal - $desconto) >= ENTREGA_GRATIS_A_PARTIR_DE ? 0.0 : TAXA_ENTREGA;
        $total = max(0.0, $subtotal - $desconto + $taxaEntrega);

        $pdo->beginTransaction();
        $stmtPedido = $pdo->prepare(
            'INSERT INTO pedidos
                (nome_cliente, telefone, endereco, complemento, pagamento, observacao,
                 cupom, subtotal, desconto, taxa_entrega, total, status)
             VALUES
                (:nome, :telefone, :endereco, :complemento, :pagamento, :observacao,
                 :cupom, :subtotal, :desconto, :taxa_entrega, :total, :status)'
        );
        $stmtPedido->execute([
            'nome' => $nome,
            'telefone' => $telefone,
            'endereco' => $endereco,
            'complemento' => $complemento,
            'pagamento' => $pagamento,
            'observacao' => $observacao,
            'cupom' => $cupomCodigo !== '' && $desconto > 0 ? $cupomCodigo : null,
            'subtotal' => $subtotal,
            'desconto' => $desconto,
            'taxa_entrega' => $taxaEntrega,
            'total' => $total,
            'status' => 'recebido',
        ]);
        $pedidoId = (int)$pdo->lastInsertId();

        $stmtItem = $pdo->prepare(
            'INSERT INTO pedido_itens (pedido_id, produto_id, quantidade, preco_unitario)
             VALUES (:pedido_id, :produto_id, :quantidade, :preco)'
        );
        foreach ($linhas as $linha) {
            $stmtItem->execute([
                'pedido_id' => $pedidoId,
                'produto_id' => $linha['produto_id'],
                'quantidade' => $linha['quantidade'],
                'preco' => $linha['preco'],
            ]);
        }
        $pdo->commit();

        responder(['id' => $pedidoId, 'status' => 'recebido', 'total' => $total], 201);
    }

    if ($action === 'pedidos' && $metodo === 'PATCH') {
        $id = (int)($_GET['id'] ?? 0);
        $status = (string)(corpoJson()['status'] ?? '');
        if ($id <= 0 || !in_array($status, STATUS_VALIDOS, true)) {
            responder(['erro' => 'Informe um id válido e um status válido.'], 422);
        }
        $stmt = $pdo->prepare('UPDATE pedidos SET status = :status WHERE id = :id');
        $stmt->execute(['status' => $status, 'id' => $id]);
        if ($stmt->rowCount() === 0) {
            responder(['erro' => 'Pedido não encontrado.'], 404);
        }
        responder(['id' => $id, 'status' => $status]);
    }

    responder(['erro' => 'Rota não encontrada.'], 404);
} catch (Throwable $e) {
    if ($pdo->inTransaction()) {
        $pdo->rollBack();
    }
    responder(['erro' => 'Erro interno ao processar a solicitação.'], 500);
}
