/* Lógica da loja. Os dados (loja e cardápio) vêm do arquivo config.js */
const $ = s => document.querySelector(s);
const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const CHAVE_CARRINHO = "mrcoxinha_sacola", CHAVE_CLIENTE = "mrcoxinha_cliente";

const ITENS = {};
CARDAPIO.forEach(c => c.itens.forEach(i => (ITENS[i.id] = i)));

let carrinho = lerLS(CHAVE_CARRINHO, []);
let cliente = lerLS(CHAVE_CLIENTE, {});
let tipo = "entrega";
let observer;

function lerLS(k, padrao) { try { return JSON.parse(localStorage.getItem(k)) ?? padrao; } catch { return padrao; } }
function salvarLS(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }

/* ---------- Horário ---------- */
function horarioHoje() { return LOJA.horarios[new Date().getDay()]; }
function aberto() {
  if (LOJA.fecharAgora) return false;
  const h = horarioHoje();
  if (!h) return false;
  const d = new Date(), min = d.getHours() * 60 + d.getMinutes();
  const [a, f] = h.map(t => { const [x, y] = t.split(":"); return +x * 60 + +y; });
  return f > a ? min >= a && min < f : min >= a || min < f;
}
/* Pode fazer pedido pelo site agora? (24h quando pedidosSempre = true) */
function pedidosAbertos() { return !LOJA.fecharAgora && (LOJA.pedidosSempre || aberto()); }

/* ---------- Topo ---------- */
function renderTopo() {
  document.title = `${LOJA.nome} - ${LOJA.subtitulo}`;
  if (LOJA.banner) $("#banner").style.backgroundImage = `url("${LOJA.banner}"), linear-gradient(135deg,#C2271D,#F0A30A)`;
  $("#logo").innerHTML = LOJA.logo ? `<img src="${esc(LOJA.logo)}" alt="Logo ${esc(LOJA.nome)}">` : "🍗";
  $("#nome").textContent = LOJA.nome;
  $("#sub").textContent = LOJA.subtitulo;
  const st = $("#status"), h = horarioHoje(), ab = aberto(), av = $("#avisoHorario");
  st.className = "status" + (ab ? "" : " fechado");
  if (LOJA.fecharAgora) st.textContent = "Fechado no momento";
  else if (ab) st.textContent = `Loja aberta agora${h ? " · fecha às " + h[1] : ""}`;
  else st.textContent = h ? `Loja fechada · abre às ${h[0]}` : "Loja fechada hoje";
  if (av) { av.textContent = LOJA.avisoForaHorario || ""; av.hidden = ab || !pedidosAbertos(); }
  const infos = [];
  if (LOJA.pedidoMinimo) infos.push(`Pedido mínimo <b>${brl(LOJA.pedidoMinimo)}</b>`);
  if (LOJA.aceitaEntrega) infos.push(`Entrega <b>${esc(LOJA.tempoEntrega)}</b>`);
  if (LOJA.aceitaRetirada) infos.push(`Retirada <b>${esc(LOJA.tempoRetirada)}</b>`);
  $("#infos").innerHTML = infos.map(i => `<li>${i}</li>`).join("");
  $("#rodape").textContent = `${LOJA.nome} · ${LOJA.endereco}`;
}

/* ---------- Cardápio ---------- */
function renderAbas() {
  $("#abas").innerHTML = CARDAPIO.map((c, i) => `<button data-aba="${i}">${esc(c.categoria)}</button>`).join("");
}
function card(i) {
  const img = i.foto ? `<img src="${esc(i.foto)}" alt="${esc(i.nome)}" loading="lazy">` : esc(i.emoji || "🍗");
  const antigo = i.precoAntigo ? `<s>${brl(i.precoAntigo)}</s>` : "";
  return `<article class="item ${i.esgotado ? "esgotado" : ""}" data-id="${esc(i.id)}" tabindex="0">
    <div><h3>${esc(i.nome)}</h3><p>${esc(i.descricao)}</p><span class="preco">${brl(i.preco)}${antigo}</span></div>
    <div class="item-img">${img}</div></article>`;
}
function renderCardapio(filtro = "") {
  const t = filtro.trim().toLowerCase();
  $("#cardapio").innerHTML = CARDAPIO.map((c, ci) => {
    const itens = c.itens.filter(i => !t || `${i.nome} ${i.descricao}`.toLowerCase().includes(t));
    return itens.length ? `<section class="cat" id="cat-${ci}" data-ci="${ci}"><h2>${esc(c.categoria)}</h2>${itens.map(card).join("")}</section>` : "";
  }).join("") || `<p class="vazio">Nenhum item encontrado. Tente outra palavra.</p>`;
  observer?.disconnect();
  observer = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) document.querySelectorAll(".abas button").forEach(b => b.classList.toggle("ativa", b.dataset.aba === e.target.dataset.ci));
  }), { rootMargin: "-25% 0px -70% 0px" });
  document.querySelectorAll(".cat").forEach(s => observer.observe(s));
}

/* ---------- Modal do produto ---------- */
function abrir(el) { $("#overlay").hidden = false; el.hidden = false; document.body.style.overflow = "hidden"; }
function fecharTudo() { ["#overlay", "#modal", "#gaveta"].forEach(s => ($(s).hidden = true)); document.body.style.overflow = ""; }

function abrirProduto(id) {
  const i = ITENS[id];
  if (!i || i.esgotado) return;
  let qtd = 1;
  const extras = i.adicionais || [];
  const img = i.foto ? `<img src="${esc(i.foto)}" alt="${esc(i.nome)}">` : esc(i.emoji || "🍗");
  $("#modal").innerHTML = `
    <button class="fechar" data-fechar aria-label="Fechar">×</button>
    <div class="modal-img">${img}</div>
    <div class="corpo">
      <h2>${esc(i.nome)}</h2><p class="desc">${esc(i.descricao)}</p><span class="preco">${brl(i.preco)}</span>
      ${extras.length ? `<div class="grupo"><h4>Adicionais</h4>${extras.map((e, k) => `<label class="opcao"><input type="checkbox" value="${k}"><span>${esc(e.nome)}</span><span>+ ${brl(e.preco)}</span></label>`).join("")}</div>` : ""}
      <div class="grupo"><h4>Observações</h4><textarea id="obs" maxlength="200" placeholder="Ex: sem cebola, sabor do refrigerante..."></textarea></div>
    </div>
    <div class="rodape-acao">
      <div class="qtd-ctrl"><button id="menos" aria-label="Diminuir">−</button><span id="q">1</span><button id="mais" aria-label="Aumentar">+</button></div>
      <button class="btn" id="add"><span>Adicionar</span><strong id="tot"></strong></button>
    </div>`;
  const sel = () => [...document.querySelectorAll("#modal input:checked")].map(c => extras[+c.value]);
  const unit = () => i.preco + sel().reduce((s, e) => s + e.preco, 0);
  const atualiza = () => { $("#q").textContent = qtd; $("#tot").textContent = brl(unit() * qtd); };
  $("#menos").onclick = () => { qtd = Math.max(1, qtd - 1); atualiza(); };
  $("#mais").onclick = () => { qtd = Math.min(50, qtd + 1); atualiza(); };
  $("#modal").onchange = atualiza;
  $("#add").onclick = () => {
    const ex = sel(), obs = $("#obs").value.trim();
    const key = [i.id, ex.map(e => e.nome).join("|"), obs].join("::");
    const existente = carrinho.find(c => c.key === key);
    if (existente) existente.qtd += qtd;
    else carrinho.push({ key, id: i.id, nome: i.nome, unit: unit(), qtd, extras: ex.map(e => e.nome), obs });
    salvarCarrinho(); fecharTudo(); toast(`${i.nome} adicionado à sacola`);
  };
  atualiza(); abrir($("#modal"));
}

/* ---------- Sacola ---------- */
const subtotal = () => carrinho.reduce((s, c) => s + c.unit * c.qtd, 0);
const qtdTotal = () => carrinho.reduce((s, c) => s + c.qtd, 0);
function salvarCarrinho() { salvarLS(CHAVE_CARRINHO, carrinho); renderBarra(); }
function renderBarra() {
  $("#barraCarrinho").hidden = !carrinho.length;
  $("#barraQtd").textContent = qtdTotal();
  $("#barraTotal").textContent = brl(subtotal());
}
function taxaAtual() {
  if (tipo !== "entrega") return 0;
  const b = LOJA.bairros.find(b => b.nome === ($("#bairro")?.value || ""));
  return b ? b.taxa : 0;
}

function abrirSacola() {
  if (!carrinho.length) return;
  const pag = LOJA.pagamentos;
  $("#gaveta").innerHTML = `
    <header><h2>Sua sacola</h2><button class="fechar" data-fechar aria-label="Fechar">×</button></header>
    <div class="corpo">
      <div id="lista"></div>
      <div class="resumo" id="resumo"></div>
      ${pedidosAbertos() && !aberto() ? `<div class="nota">${esc(LOJA.avisoForaHorario || "")}</div>` : ""}
      <div class="form">
        <h3>Como você quer receber?</h3>
        <div class="tipos">
          ${LOJA.aceitaEntrega ? `<label><input type="radio" name="tipo" value="entrega" ${tipo === "entrega" ? "checked" : ""}><span>Entrega</span></label>` : ""}
          ${LOJA.aceitaRetirada ? `<label><input type="radio" name="tipo" value="retirada" ${tipo === "retirada" ? "checked" : ""}><span>Retirar na loja</span></label>` : ""}
        </div>
        <h3>Seus dados</h3>
        <div class="campo"><label for="cNome">Nome</label><input id="cNome" autocomplete="name" value="${esc(cliente.nome)}"></div>
        <div class="campo"><label for="cTel">Telefone (WhatsApp)</label><input id="cTel" type="tel" inputmode="tel" autocomplete="tel" placeholder="(96) 99999-9999" value="${esc(cliente.tel)}"></div>
        <div id="blocoEntrega">
          <div class="campo"><label for="bairro">Bairro</label><select id="bairro"><option value="">Selecione</option>${LOJA.bairros.map(b => `<option value="${esc(b.nome)}" ${cliente.bairro === b.nome ? "selected" : ""}>${esc(b.nome)} (${brl(b.taxa)})</option>`).join("")}</select></div>
          <div class="campo"><label for="rua">Rua e número</label><input id="rua" autocomplete="street-address" value="${esc(cliente.rua)}"></div>
          <div class="campo"><label for="ref">Complemento / ponto de referência</label><input id="ref" value="${esc(cliente.ref)}"></div>
        </div>
        <h3>Pagamento</h3>
        <div class="campo"><select id="pag">${pag.map(p => `<option>${esc(p)}</option>`).join("")}</select></div>
        <div id="blocoPag"></div>
        <button class="btn verde" id="enviar" style="width:100%;margin-top:14px">Enviar pedido pelo WhatsApp</button>
        <p class="aviso" id="aviso"></p>
      </div>
    </div>`;
  renderLista(); atualizaForm();
  $("#gaveta").onchange = e => {
    if (e.target.name === "tipo") tipo = e.target.value;
    atualizaForm(); renderResumo();
  };
  $("#enviar").onclick = enviarPedido;
  abrir($("#gaveta"));
}

function renderLista() {
  if (!carrinho.length) { fecharTudo(); return; }
  $("#lista").innerHTML = carrinho.map((c, n) => `
    <div class="linha-item"><div><strong>${esc(c.nome)}</strong>
      ${c.extras.length ? `<small>+ ${c.extras.map(esc).join(", ")}</small>` : ""}${c.obs ? `<small>Obs: ${esc(c.obs)}</small>` : ""}
      <span class="preco">${brl(c.unit * c.qtd)}</span></div>
      <div class="qtd-ctrl"><button data-q="${n}" data-d="-1" aria-label="Diminuir">−</button><span>${c.qtd}</span><button data-q="${n}" data-d="1" aria-label="Aumentar">+</button></div>
    </div>`).join("");
  renderResumo();
}
function renderResumo() {
  const taxa = taxaAtual(), sub = subtotal();
  $("#resumo").innerHTML = `<div><span>Subtotal</span><span>${brl(sub)}</span></div>
    ${tipo === "entrega" ? `<div><span>Taxa de entrega</span><span>${taxa ? brl(taxa) : "escolha o bairro"}</span></div>` : ""}
    <div class="total"><span>Total</span><span>${brl(sub + taxa)}</span></div>`;
}
function atualizaForm() {
  $("#blocoEntrega").hidden = tipo !== "entrega";
  const p = $("#pag").value;
  let h = "";
  if (p === "Pix" && LOJA.chavePix) h = `<div class="nota">Chave Pix: <b>${esc(LOJA.chavePix)}</b><br>Envie o comprovante no WhatsApp após o pedido.</div>`;
  if (p === "Dinheiro") h = `<div class="campo"><label for="troco">Troco para quanto? (opcional)</label><input id="troco" inputmode="decimal" placeholder="Ex: 50"></div>`;
  $("#blocoPag").innerHTML = h;
}
$("#gaveta").addEventListener("change", e => { if (e.target.id === "pag") atualizaForm(); });

function enviarPedido() {
  const v = id => ($(id)?.value || "").trim();
  const aviso = m => { $("#aviso").textContent = m; };
  if (!pedidosAbertos()) return aviso(LOJA.fecharAgora ? "A loja não está recebendo pedidos no momento. Tente mais tarde." : "A loja está fechada no momento. Volte no horário de funcionamento.");
  if (LOJA.pedidoMinimo && subtotal() < LOJA.pedidoMinimo) return aviso(`O pedido mínimo é ${brl(LOJA.pedidoMinimo)}.`);
  if (!v("#cNome")) return aviso("Informe seu nome.");
  if (v("#cTel").replace(/\D/g, "").length < 10) return aviso("Informe um telefone válido com DDD.");
  if (tipo === "entrega" && (!v("#bairro") || !v("#rua"))) return aviso("Informe o bairro e a rua com número para a entrega.");

  cliente = { nome: v("#cNome"), tel: v("#cTel"), bairro: v("#bairro"), rua: v("#rua"), ref: v("#ref") };
  salvarLS(CHAVE_CLIENTE, cliente);

  const agendado = !aberto();
  const taxa = taxaAtual(), total = subtotal() + taxa, pag = v("#pag"), numero = Math.floor(1000 + Math.random() * 9000);
  const L = [`*Novo pedido #${numero} - ${LOJA.nome}*`];
  if (agendado) L.push("*PEDIDO AGENDADO* (feito com a loja fechada, confirmar quando abrir)");
  L.push("", `*Cliente:* ${cliente.nome}`, `*Telefone:* ${cliente.tel}`,
    `*Tipo:* ${tipo === "entrega" ? "Entrega" : "Retirada na loja"}`);
  if (tipo === "entrega") L.push(`*Endereço:* ${cliente.rua} - ${cliente.bairro}${cliente.ref ? ` (${cliente.ref})` : ""}`);
  L.push("", "*Itens:*");
  carrinho.forEach(c => {
    L.push(`${c.qtd}x ${c.nome} - ${brl(c.unit * c.qtd)}`);
    if (c.extras.length) L.push(`   + ${c.extras.join(", ")}`);
    if (c.obs) L.push(`   Obs: ${c.obs}`);
  });
  L.push("", `Subtotal: ${brl(subtotal())}`);
  if (tipo === "entrega") L.push(`Taxa de entrega: ${brl(taxa)}`);
  L.push(`*Total: ${brl(total)}*`, "", `*Pagamento:* ${pag}${pag === "Dinheiro" && v("#troco") ? ` (troco para R$ ${v("#troco")})` : ""}`);

  window.open(`https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(L.join("\n"))}`, "_blank");
  carrinho = []; salvarCarrinho(); fecharTudo();
  toast(agendado ? "Pedido agendado! Vamos confirmar quando a loja abrir." : "Pedido enviado! Aguarde a confirmação no WhatsApp.");
}

/* ---------- Utilidades ---------- */
let tt;
function toast(msg) {
  const t = $("#toast"); t.textContent = msg; t.classList.add("mostra");
  clearTimeout(tt); tt = setTimeout(() => t.classList.remove("mostra"), 2600);
}

/* ---------- Eventos ---------- */
document.addEventListener("click", e => {
  const item = e.target.closest(".item");
  if (item) return abrirProduto(item.dataset.id);
  const aba = e.target.closest("[data-aba]");
  if (aba) { $("#busca").value = ""; renderCardapio(); return document.getElementById("cat-" + aba.dataset.aba)?.scrollIntoView(); }
  if (e.target.closest("[data-fechar]") || e.target === $("#overlay")) return fecharTudo();
  const q = e.target.closest("[data-q]");
  if (q) {
    const c = carrinho[+q.dataset.q]; c.qtd += +q.dataset.d;
    if (c.qtd <= 0) carrinho.splice(+q.dataset.q, 1);
    salvarCarrinho(); return renderLista();
  }
  if (e.target.closest("#barraCarrinho")) abrirSacola();
});
document.addEventListener("keydown", e => {
  if (e.key === "Escape") fecharTudo();
  if (e.key === "Enter" && e.target.classList?.contains("item")) abrirProduto(e.target.dataset.id);
});
$("#busca").addEventListener("input", e => renderCardapio(e.target.value));

/* ---------- Início ---------- */
if (!LOJA.aceitaEntrega) tipo = "retirada";
carrinho = carrinho.filter(c => ITENS[c.id] && !ITENS[c.id].esgotado);
renderTopo(); renderAbas(); renderCardapio(); renderBarra();
setInterval(renderTopo, 60000);

/* Se veio da página inicial com ?item=ID, já abre o produto escolhido */
const itemLink = new URLSearchParams(location.search).get("item");
if (itemLink) { abrirProduto(itemLink); history.replaceState(null, "", location.pathname); }
