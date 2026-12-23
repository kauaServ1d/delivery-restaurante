# 🍔 Sabor & Brasa — Delivery de Restaurante

Sistema de delivery de restaurante feito com **HTML, CSS e JavaScript puro**, com **PHP + MySQL opcionais**. O restaurante "Sabor & Brasa" é fictício e foi criado para demonstração de portfólio.

O projeto funciona **sem servidor** (modo demo): é só abrir o `index.html` no navegador. Carrinho e pedidos ficam salvos no `localStorage` do próprio navegador — nenhum dado sai do aparelho e nenhum pedido real é enviado.

## ✨ Funcionalidades

### Loja (`index.html`)
- **Cardápio** com 20 itens, preços e descrições, organizados em categorias: Lanches, Pizzas, Pratos, Bebidas e Sobremesas
- **Busca** por nome ou descrição do prato (funciona sem acento)
- **Carrinho** lateral com quantidades (+/−), remoção de itens, subtotal, taxa de entrega e total
- **Entrega grátis** em pedidos acima de R$ 80, com barra de progresso mostrando quanto falta
- **Cupons de desconto** da demo:
  - `BEMVINDO10` — 10% de desconto
  - `SABOR15` — 15% de desconto em pedidos acima de R$ 60
- **Checkout** com nome, telefone, endereço, complemento, forma de pagamento (**Pix, cartão na entrega ou dinheiro**, com campo de troco) e observação do pedido, com validação dos campos obrigatórios
- **Acompanhamento do pedido** com linha do tempo de status: **recebido → preparando → saiu para entrega → entregue**, com avanço automático simulado (pode ser desligado para testar o painel manualmente)

### Painel do restaurante (`painel.html`)
- Lista de pedidos recebidos com itens, valores, dados do cliente, endereço, pagamento e observação
- **Estatísticas**: total de pedidos, em preparo, em entrega, entregues e faturamento da demo
- **Filtro por status** e botão para avançar o status de cada pedido (ou alterar para qualquer status)
- Botão para **gerar pedidos de exemplo** e para limpar os pedidos salvos
- Loja e painel se comunicam pelo `localStorage`: um pedido feito na loja aparece no painel, e a mudança de status no painel reflete no acompanhamento do cliente (inclusive entre abas abertas)

### Visual
- Layout **responsivo** para celular, tablet e computador
- Sem imagens externas: o visual usa apenas CSS (gradientes e sombras) e emojis, então nada quebra por link fora do ar

## 🛠️ Tecnologias

- HTML5
- CSS3 (Flexbox, Grid, animações e media queries)
- JavaScript puro (ES6+, `localStorage`)
- PHP 8 + MySQL — **opcional**, apenas para quem quiser ligar o projeto a um banco de dados real

## ▶️ Como rodar

### Modo demo (sem servidor) — recomendado para testar

1. Baixe ou clone este repositório.
2. Abra o arquivo `index.html` no navegador.

Pronto. Para ver o painel do restaurante, abra `painel.html` ou clique em "Painel do restaurante" no topo da loja.

> Dica: se preferir, você também pode servir a pasta com qualquer servidor estático, por exemplo `python -m http.server` ou a extensão Live Server do VS Code.

### Modo com PHP + MySQL (opcional)

O front-end não depende do PHP. A pasta `php/` traz uma API pronta para quem quiser evoluir o projeto e salvar os pedidos em um banco de dados de verdade:

1. Instale um ambiente com PHP e MySQL, como o [XAMPP](https://www.apachefriends.org/pt_br/index.html).
2. Importe o arquivo `sql/database.sql` no MySQL (ex.: pelo phpMyAdmin). Ele cria o banco `delivery_restaurante`, as tabelas (`categorias`, `produtos`, `cupons`, `pedidos` e `pedido_itens`) e já insere o cardápio e os cupons da demo.
3. Ajuste os dados de conexão em `php/config.php` (ou use as variáveis de ambiente `DB_HOST`, `DB_NAME`, `DB_USER` e `DB_PASSWORD`). **Nunca publique senhas reais em repositório público.**
4. Coloque a pasta do projeto no servidor (ex.: `htdocs` do XAMPP) e acesse pelo navegador.
5. Para ligar o front-end à API, troque as funções de `js/store.js` por chamadas `fetch()` para `php/api.php`. Endpoints disponíveis:
   - `GET php/api.php?action=produtos` — lista categorias e produtos
   - `GET php/api.php?action=pedidos` — lista os pedidos
   - `POST php/api.php?action=pedidos` — cria um pedido (JSON)
   - `PATCH php/api.php?action=pedidos&id=1` — atualiza o status (JSON: `{"status": "preparando"}`)

A API recalcula subtotal, desconto, taxa de entrega e total no servidor a partir dos preços do banco, sem confiar nos valores enviados pelo navegador.

## 📁 Estrutura de pastas

```text
delivery-restaurante/
├── index.html          # Loja: cardápio, carrinho, checkout e acompanhamento
├── painel.html         # Painel do restaurante: pedidos e status
├── css/
│   └── style.css       # Estilos responsivos (celular, tablet e computador)
├── js/
│   ├── data.js         # Cardápio, categorias, cupons e status dos pedidos
│   ├── store.js        # Carrinho, totais, cupom e pedidos (localStorage)
│   ├── app.js          # Lógica da loja
│   └── painel.js       # Lógica do painel do restaurante
├── php/                # (Opcional) API em PHP
│   ├── config.php      # Conexão com o MySQL (PDO)
│   └── api.php         # Endpoints de produtos e pedidos
├── sql/
│   └── database.sql    # (Opcional) Criação do banco e dados iniciais
└── README.md
```

## 👤 Autor

**Kauã Silva de Souza Levino** — Técnico em Desenvolvimento de Sistemas

- GitHub: https://github.com/kauaServ1d
- LinkedIn: https://www.linkedin.com/in/kauã-silva-de-souza-levino-679a1b322
