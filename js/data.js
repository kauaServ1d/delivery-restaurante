/* Cardápio e cupons da demonstração.
   Em um uso real, estes dados viriam do banco de dados (ver php/ e sql/). */

const CATEGORIES = [
  { id: "todos", label: "🍽️ Todos" },
  { id: "lanches", label: "🍔 Lanches" },
  { id: "pizzas", label: "🍕 Pizzas" },
  { id: "pratos", label: "🍛 Pratos" },
  { id: "bebidas", label: "🥤 Bebidas" },
  { id: "sobremesas", label: "🍰 Sobremesas" }
];

const MENU_ITEMS = [
  // Lanches
  { id: 1, name: "Burger da Casa", category: "lanches", emoji: "🍔", price: 32.9, tag: "Mais pedido",
    description: "Blend 180g, queijo cheddar, alface, tomate e molho especial no pão brioche.",
    gradient: "linear-gradient(135deg,#ffe3c2,#ffb37a)" },
  { id: 2, name: "Burger Duplo Bacon", category: "lanches", emoji: "🥓", price: 42.9, tag: "",
    description: "Dois blends, bacon crocante, queijo prato e maionese defumada.",
    gradient: "linear-gradient(135deg,#ffd9c2,#ff9d7a)" },
  { id: 3, name: "Sanduíche de Frango Crocante", category: "lanches", emoji: "🍗", price: 28.9, tag: "",
    description: "Filé de frango empanado, alface, tomate e molho de mostarda e mel.",
    gradient: "linear-gradient(135deg,#fff3c2,#ffd97a)" },
  { id: 4, name: "Batata Frita Rústica", category: "lanches", emoji: "🍟", price: 18.9, tag: "Para acompanhar",
    description: "Batatas rústicas com páprica e sal grosso. Serve 2 pessoas.",
    gradient: "linear-gradient(135deg,#fff0b3,#ffc46b)" },

  // Pizzas
  { id: 5, name: "Pizza Margherita", category: "pizzas", emoji: "🍕", price: 49.9, tag: "Clássica",
    description: "Molho de tomate, mussarela, manjericão fresco e azeite. 8 fatias.",
    gradient: "linear-gradient(135deg,#ffd6c2,#ff8f6b)" },
  { id: 6, name: "Pizza Calabresa", category: "pizzas", emoji: "🌶️", price: 54.9, tag: "",
    description: "Calabresa fatiada, cebola, mussarela e orégano. 8 fatias.",
    gradient: "linear-gradient(135deg,#ffc9c2,#ff7a6b)" },
  { id: 7, name: "Pizza Quatro Queijos", category: "pizzas", emoji: "🧀", price: 59.9, tag: "",
    description: "Mussarela, parmesão, gorgonzola e catupiry. 8 fatias.",
    gradient: "linear-gradient(135deg,#fff3c2,#ffcf7a)" },
  { id: 8, name: "Pizza Portuguesa", category: "pizzas", emoji: "🫒", price: 57.9, tag: "",
    description: "Presunto, ovo, cebola, ervilha, azeitona e mussarela. 8 fatias.",
    gradient: "linear-gradient(135deg,#e6f2c2,#b5d97a)" },

  // Pratos
  { id: 9, name: "Parmegiana de Frango", category: "pratos", emoji: "🍛", price: 38.9, tag: "Mais pedido",
    description: "Frango empanado com molho de tomate e queijo, arroz branco e fritas.",
    gradient: "linear-gradient(135deg,#ffe0c2,#ffab7a)" },
  { id: 10, name: "Strogonoff de Carne", category: "pratos", emoji: "🥘", price: 36.9, tag: "",
    description: "Cubos de carne no molho cremoso, arroz branco e batata palha.",
    gradient: "linear-gradient(135deg,#f2dcc2,#d9a97a)" },
  { id: 11, name: "Risoto de Cogumelos", category: "pratos", emoji: "🍄", price: 44.9, tag: "Vegetariano",
    description: "Arroz arbóreo, cogumelos salteados, parmesão e manteiga de ervas.",
    gradient: "linear-gradient(135deg,#e8e0c2,#c2b57a)" },
  { id: 12, name: "Salada Caesar com Frango", category: "pratos", emoji: "🥗", price: 29.9, tag: "Leve",
    description: "Alface americana, frango grelhado, croutons, parmesão e molho caesar.",
    gradient: "linear-gradient(135deg,#d9f2c2,#9ad97a)" },

  // Bebidas
  { id: 13, name: "Refrigerante Lata 350ml", category: "bebidas", emoji: "🥤", price: 6.9, tag: "",
    description: "Sabores variados, geladinho. Informe o sabor na observação.",
    gradient: "linear-gradient(135deg,#c2e8ff,#7ac2ff)" },
  { id: 14, name: "Suco Natural de Laranja 500ml", category: "bebidas", emoji: "🍊", price: 12.9, tag: "Natural",
    description: "Feito na hora, sem açúcar adicionado.",
    gradient: "linear-gradient(135deg,#ffe3b3,#ffb84d)" },
  { id: 15, name: "Milkshake de Chocolate 400ml", category: "bebidas", emoji: "🍫", price: 19.9, tag: "",
    description: "Sorvete de chocolate batido com calda e chantilly.",
    gradient: "linear-gradient(135deg,#e6cdb3,#b98a5e)" },
  { id: 16, name: "Água Mineral 500ml", category: "bebidas", emoji: "💧", price: 4.9, tag: "",
    description: "Com ou sem gás. Informe na observação do pedido.",
    gradient: "linear-gradient(135deg,#d6f2ff,#a3ddff)" },

  // Sobremesas
  { id: 17, name: "Bolo de Chocolate", category: "sobremesas", emoji: "🍰", price: 16.9, tag: "",
    description: "Fatia generosa com cobertura de brigadeiro.",
    gradient: "linear-gradient(135deg,#f2d6e6,#d99ac2)" },
  { id: 18, name: "Pudim de Leite", category: "sobremesas", emoji: "🍮", price: 14.9, tag: "Caseiro",
    description: "Pudim lisinho com calda de caramelo, receita da casa.",
    gradient: "linear-gradient(135deg,#fff0c2,#ffd97a)" },
  { id: 19, name: "Açaí 500ml", category: "sobremesas", emoji: "🫐", price: 24.9, tag: "",
    description: "Açaí batido com banana, granola e leite ninho.",
    gradient: "linear-gradient(135deg,#d6c2f2,#9a7ad9)" },
  { id: 20, name: "Brownie com Sorvete", category: "sobremesas", emoji: "🍨", price: 21.9, tag: "",
    description: "Brownie quentinho com uma bola de sorvete de creme.",
    gradient: "linear-gradient(135deg,#e6d6c2,#c2a37a)" }
];

/* Cupons da demo: percentual de desconto e valor mínimo do subtotal. */
const COUPONS = {
  BEMVINDO10: { percent: 10, minSubtotal: 0, description: "10% de desconto" },
  SABOR15: { percent: 15, minSubtotal: 60, description: "15% de desconto em pedidos acima de R$ 60" }
};

const DELIVERY_FEE = 6.9;
const FREE_DELIVERY_FROM = 80;

const ORDER_STATUSES = [
  { id: "recebido", label: "Recebido", emoji: "🧾" },
  { id: "preparando", label: "Preparando", emoji: "👨‍🍳" },
  { id: "saiu", label: "Saiu para entrega", emoji: "🛵" },
  { id: "entregue", label: "Entregue", emoji: "✅" }
];
