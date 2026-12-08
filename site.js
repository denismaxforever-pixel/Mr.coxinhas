/* Página inicial: os dados vêm do arquivo config.js */

const $ = s => document.querySelector(s);
const brl = v => Number(v).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const DIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];

const combos = CARDAPIO.filter(c => /combo|festa/i.test(c.categoria)).flatMap(c => c.itens);
const salgados = CARDAPIO.filter(c => !/combo|festa|bebida/i.test(c.categoria)).flatMap(c => c.itens).slice(0, 6);

function horarioHoje() { return LOJA.horarios?.[new Date().getDay()]; }
function aberto() {
  if (LOJA.fecharAgora) return false;
  const h = horarioHoje();
  if (!h) return false;
  const d = new Date(), min = d.getHours() * 60 + d.getMinutes();
  const [a, f] = h.map(t => { const [x, y] = t.split(":"); return +x * 60 + +y; });
  return f > a ? min >= a && min < f : min >= a || min < f;
}
function fmtTel(n) {
  const d = String(n).replace(/\D/g, "").replace(/^55/, "");
  return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : n;
}
function linhasHorario() {
  const H = LOJA.horarios || {}, v = DIAS.map((_, i) => H[i] || null);
  if (v.every(h => h && h[0] === v[0][0] && h[1] === v[0][1])) return [`Todos os dias, das ${v[0][0]} às ${v[0][1]}`];
  return v.map((h, i) => `${DIAS[i]}: ${h ? `${h[0]} às ${h[1]}` : "fechado"}`);
}

function pedidosAbertos() { return !LOJA.fecharAgora && (LOJA.pedidosSempre || aberto()); }

function atualizarStatus() {
  const h = horarioHoje(), ab = aberto(), st = $("#status"), av = $("#avisoHorario");
  st.className = "status" + (ab ? "" : " fechado");
  if (LOJA.fecharAgora) st.textContent = "Fechado no momento";
  else if (ab) st.textContent = `Loja aberta agora · fecha às ${h[1]}`;
  else st.textContent = h ? `Loja fechada · abre às ${h[0]}` : "Loja fechada hoje";
  if (av) { av.textContent = LOJA.avisoForaHorario || ""; av.hidden = ab || !pedidosAbertos(); }
}

const card = (p, rotulo) => `
  <article class="card ${p.esgotado ? "esg" : ""}">
    <div class="card-img">${p.foto ? `<img src="${esc(p.foto)}" alt="${esc(p.nome)}" loading="lazy">` : esc(p.emoji || "🍗")}</div>
    <div class="card-txt"><h3>${esc(p.nome)}</h3><p>${esc(p.descricao)}</p>
      <div class="card-pe"><strong>${brl(p.preco)}${p.precoAntigo ? `<s>${brl(p.precoAntigo)}</s>` : ""}</strong>
        ${p.esgotado ? `<span class="esg-tag">Esgotado</span>` : `<a class="btn peq" href="cardapio.html?item=${encodeURIComponent(p.id)}">${rotulo}</a>`}
      </div></div>
  </article>`;

function render() {
  const zap = msg => `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`;

  $("#logo").innerHTML = LOJA.logo ? `<img src="${esc(LOJA.logo)}" alt="">` : "🍗";
  $("#nomeCab").textContent = LOJA.nome;
  atualizarStatus();

  $("#heroImg").innerHTML = LOJA.banner
    ? `<img src="${esc(LOJA.banner)}" alt="Fachada do ${esc(LOJA.nome)}">`
    : LOJA.logo ? `<img class="so-logo" src="${esc(LOJA.logo)}" alt="Logo ${esc(LOJA.nome)}">` : "";

  const msgPedido = `Olá! ${LOJA.nome}, gostaria de fazer o meu pedido.`;
  $("#zapHero").href = zap(msgPedido);
  $("#zapFlut").href = zap(msgPedido);
  $("#zapFesta").href = zap(`Olá! ${LOJA.nome}, gostaria de fazer uma encomenda para uma festa ou evento.`);

  $("#combos").hidden = !combos.length;
  $("#gradeCombos").innerHTML = combos.map(p => card(p, "Quero esse combo")).join("");
  $("#salgados").hidden = !salgados.length;
  $("#gradeSalgados").innerHTML = salgados.map(p => card(p, "Adicionar")).join("");

  $("#end").textContent = LOJA.endereco;
  $("#mapa").href = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(LOJA.endereco)}`;
  const linhas = linhasHorario();
  if (LOJA.pedidosSempre && !LOJA.fecharAgora) linhas.push("Pedidos pelo site: 24 horas");
  $("#horarios").innerHTML = linhas.map(l => `<li>${esc(l)}</li>`).join("");

  const ent = [];
  if (LOJA.aceitaEntrega) {
    ent.push(`Entrega: ${esc(LOJA.tempoEntrega)}`);
    if (LOJA.bairros?.length) ent.push(`Bairros: ${LOJA.bairros.map(b => `${esc(b.nome)} (${brl(b.taxa)})`).join(", ")}`);
  }
  if (LOJA.aceitaRetirada) ent.push(`Retirada na loja: ${esc(LOJA.tempoRetirada)}`);
  if (LOJA.pedidoMinimo) ent.push(`Pedido mínimo: ${brl(LOJA.pedidoMinimo)}`);
  $("#entrega").innerHTML = ent.map(l => `<li>${l}</li>`).join("");

  $("#nomeRod").textContent = `${LOJA.nome} - ${LOJA.subtitulo}`;
  $("#rodEnd").textContent = LOJA.endereco;
  $("#rodZap").textContent = fmtTel(LOJA.whatsapp);
  $("#rodZap").href = zap(msgPedido);
  $("#copy").textContent = `© ${new Date().getFullYear()} ${LOJA.nome}`;
}

render();
setInterval(atualizarStatus, 60000);
