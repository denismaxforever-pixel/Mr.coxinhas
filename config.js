/* ==================================================================
   MR. COXINHA - COXINHA DO CARECA
   ESTE É O ÚNICO ARQUIVO QUE VOCÊ PRECISA EDITAR.

   Dicas rápidas:
   - Preço sempre com PONTO, não vírgula:  7.5  (e não 7,5)
   - Texto sempre entre aspas:  "Coxinha de Frango"
   - Cada item termina com vírgula depois da chave:  },
   - Depois de salvar, atualize a página no navegador (F5).
   ================================================================== */

/* ---------- 1) DADOS DA LOJA ---------- */
const LOJA = {
  nome: "Mr. Coxinha",
  subtitulo: "Coxinha do Careca",
  whatsapp: "5596991211736",       // 55 + DDD + número, só números. Os pedidos chegam neste WhatsApp.
  endereco: "Av. 7 de Setembro, nº 2186 - Centro, Santana-AP",
  logo: "img/logo.png",            // troque o arquivo dentro da pasta img para mudar a logo
  banner: "img/capa.jpeg",         // foto de capa (também dentro da pasta img)
  pedidoMinimo: 15,                // em R$ (0 = sem pedido mínimo)
  tempoEntrega: "30 - 60 min",
  tempoRetirada: "30 - 60 min",
  aceitaEntrega: true,             // true = sim, false = não
  aceitaRetirada: true,
  chavePix: "",                    // se preencher, aparece para o cliente quando escolher Pix
  pagamentos: ["Pix", "Cartão de crédito", "Cartão de débito", "Dinheiro"],

  // Taxa de entrega por bairro. EDITE com os seus bairros e valores (estes são exemplos).
  bairros: [
    { nome: "Centro", taxa: 3 },
    { nome: "Outro bairro (combinar)", taxa: 5 },
  ],

  // Horário da LOJA FÍSICA. 0 = domingo, 1 = segunda ... 6 = sábado.
  // Use null no dia em que a loja não abre.
  horarios: {
    0: ["15:00", "22:00"],
    1: ["15:00", "22:00"],
    2: ["15:00", "22:00"],
    3: ["15:00", "22:00"],
    4: ["15:00", "22:00"],
    5: ["15:00", "22:00"],
    6: ["15:00", "22:00"],
  },

  // Pedidos pelo site 24h?
  // true  = o cliente pode pedir a qualquer hora (fora do horário, o pedido fica "agendado")
  // false = só aceita pedido dentro do horário acima
  pedidosSempre: true,

  // Texto mostrado quando o cliente entra fora do horário da loja
  avisoForaHorario: "Nossa loja física abre às 15h e fecha às 22h. Você pode fazer o pedido agora e ele será confirmado quando abrirmos.",

  fecharAgora: false,              // true = fecha a loja na hora (ex: acabou o estoque)
};

/* ---------- 2) ADICIONAIS REUTILIZÁVEIS (opcional) ---------- */
const MOLHOS = [
  { nome: "Molho de alho", preco: 2 },
  { nome: "Molho picante", preco: 2 },
  { nome: "Catupiry extra", preco: 3 },
];

/* ---------- 3) CARDÁPIO ----------
   Os itens abaixo são EXEMPLOS. Troque pelos seus produtos e preços.

   Para ADICIONAR um item: copie um bloco inteiro { ... }, cole embaixo e mude os dados.
   Para REMOVER: apague o bloco inteiro.
   Para ADICIONAR uma categoria: copie um bloco { categoria: "...", itens: [ ... ] },

   Campos de cada item:
     id          -> nome único, sem espaço (ex: "cox-frango"). Não repita.
     nome        -> nome que o cliente vê
     descricao   -> texto curto
     preco       -> valor com ponto (ex: 7.5)
     precoAntigo -> (opcional) preço riscado, para promoção
     emoji       -> aparece quando não tem foto
     foto        -> (opcional) caminho da foto, ex: "img/coxinha.jpg"
     adicionais  -> (opcional) lista de extras, ex: MOLHOS
     esgotado    -> true para marcar como esgotado
*/
const CARDAPIO = [
  {
    categoria: "Salgados fritos",
    itens: [
      { id: "cox-frango", nome: "Mini Coxinhas de Frango", descricao: "15 unidades. Massa leve e crocante, recheio de frango desfiado temperado.", preco: 7.5, foto: "img/combo.jpeg", adicionais: MOLHOS },
      { id: "risole", nome: "Mini Risole de Presunto e Queijo", descricao: "15 unidades. Massa crocante com presunto e queijo derretido.", preco: 7.5, foto: "img/travesseiro.jpeg", adicionais: MOLHOS },
      { id: "kibe", nome: "Mini Enroladinho de Salsicha", descricao: "15 unidades. Trigo e salsicha, frito na hora.", preco: 7.5, foto: "img/salsicha.jpeg", adicionais: MOLHOS },
    ],
  },

  {
    categoria: "kits de salgados",
    itens: [
      { id: "mini-100", nome: "100 Mini Salgados", descricao: "Mini salgados sortidos (coxinha, risole, kibe e bolinha de queijo).", preco: 50, precoAntigo: 60, emoji: "🎉", foto: "img/centosalgados.jpeg" },
      { id: "mini-50", nome: "50 Mini Salgados", descricao: "Mini salgados sortidos, ótimo para reuniões.", preco: 25, emoji: "🥳", foto: "img/salgados25.jpeg" },
      { id: "mini-25", nome: "25 Mini Salgados", descricao: "Mini salgados sortidos. Encomende com antecedência.", preco: 12.5, emoji: "🥳", foto: "img/combo.jpeg" },
    ],
  },
  {
    categoria: "Bebidas",
    itens: [
      { id: "refri-lata", nome: "Refrigerante Lata 350ml", descricao: "Informe o sabor nas observações.", preco: 6, emoji: "🥤", foto: "img/refri.jpeg" },
      { id: "refri-2l", nome: "Refrigerante 2 Litros", descricao: "Informe o sabor nas observações.", preco: 14, emoji: "🧃", foto: "" },
      { id: "suco-cupuacu", nome: "Suco de Cupuaçu 500ml", descricao: "Polpa natural, gelado.", preco: 9, emoji: "🍹", foto: "" },
      { id: "agua", nome: "Água Mineral 500ml", descricao: "Sem gás.", preco: 3, emoji: "💧", foto: "" },
    ],
  },
];
