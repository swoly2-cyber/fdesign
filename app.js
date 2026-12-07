const $ = (id) => document.getElementById(id);

const storageKey = "fdorcamento";
const money = (value) => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value || 0);

function formatDateInput(value) {
  if (!value) return "--/--/----";
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

function calcular() {
  let subtotal = 0;
  document.querySelectorAll("#itens tr").forEach((row) => {
    const qtd = Number(row.querySelector(".item-qtd").value) || 0;
    const preco = Number(row.querySelector(".item-preco").value) || 0;
    const total = qtd * preco;
    subtotal += total;
    row.querySelector(".item-total").textContent = money(total);
  });

  const desconto = Math.max(0, Number($("desconto").value) || 0);
  $("subtotal").textContent = money(subtotal);
  $("previewDesconto").textContent = money(desconto);
  $("total").textContent = money(Math.max(0, subtotal - desconto));
  salvar();
}

function adicionarItem(item = {}) {
  const template = $("itemTemplate").content.cloneNode(true);
  const row = template.querySelector("tr");
  row.querySelector(".item-desc").value = item.descricao || "";
  row.querySelector(".item-qtd").value = item.quantidade ?? 1;
  row.querySelector(".item-un").value = item.unidade || "un";
  row.querySelector(".item-preco").value = item.preco ?? 0;
  row.querySelector(".remove").addEventListener("click", () => { row.remove(); calcular(); });
  row.querySelectorAll("input").forEach((input) => input.addEventListener("input", calcular));
  $("itens").appendChild(template);
  calcular();
}

function salvar() {
  const itens = [...document.querySelectorAll("#itens tr")].map((row) => ({
    descricao: row.querySelector(".item-desc").value,
    quantidade: row.querySelector(".item-qtd").value,
    unidade: row.querySelector(".item-un").value,
    preco: row.querySelector(".item-preco").value
  }));
  const dados = {
    numero: $("numero").value,
    data: $("data").value,
    cliente: $("cliente").value,
    telefone: $("telefone").value,
    endereco: $("endereco").value,
    titulo: $("titulo").value,
    observacoes: $("observacoes").value,
    validade: $("validade").value,
    desconto: $("desconto").value,
    itens
  };
  localStorage.setItem(storageKey, JSON.stringify(dados));
}

function carregar() {
  const dados = JSON.parse(localStorage.getItem(storageKey) || "null");
  if (!dados) return;
  ["numero", "data", "cliente", "telefone", "endereco", "titulo", "observacoes", "validade", "desconto"].forEach((id) => {
    if (dados[id] !== undefined) $(id).value = dados[id];
  });
  $("itens").replaceChildren();
  (dados.itens?.length ? dados.itens : [{}]).forEach(adicionarItem);
  atualizarPreview();
}

function atualizarPreview() {
  $("previewTitulo").textContent = $("titulo").value || "Novo projeto";
  $("previewNumero").textContent = $("numero").value || "ORC-0001";
  $("previewData").textContent = formatDateInput($("data").value);
}

function iniciar() {
  const hoje = new Date();
  const dataLocal = new Date(hoje.getTime() - hoje.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("data").value = dataLocal;

  ["numero", "titulo", "desconto", "data"].forEach((id) => {
    $(id).addEventListener("input", () => { atualizarPreview(); calcular(); });
  });
  ["cliente", "telefone", "endereco", "observacoes", "validade"].forEach((id) => $(id).addEventListener("input", salvar));

  $("btnAdicionar").addEventListener("click", () => adicionarItem());
  $("btnImprimir").addEventListener("click", () => window.print());
  $("btnNovo").addEventListener("click", () => {
    if (!confirm("Criar novo orçamento? Os dados atuais serão substituídos.")) return;
    localStorage.removeItem(storageKey);
    location.reload();
  });

  const inputImagem = $("imagem");
  const dropzone = $("dropzone");
  inputImagem.addEventListener("change", () => mostrarImagens(inputImagem.files));

  ["dragenter", "dragover"].forEach((evento) => dropzone.addEventListener(evento, (e) => { e.preventDefault(); dropzone.classList.add("drag"); }));
  ["dragleave", "drop"].forEach((evento) => dropzone.addEventListener(evento, (e) => { e.preventDefault(); dropzone.classList.remove("drag"); }));
  dropzone.addEventListener("drop", (e) => mostrarImagens(e.dataTransfer.files));

  carregar();
  if (!$("itens").children.length) adicionarItem({ descricao: "Estrutura em metalon 25×25", quantidade: 1, unidade: "un", preco: 0 });
  atualizarPreview();
  calcular();
}

function mostrarImagens(files) {
  [...files].filter((file) => file.type.startsWith("image/")).forEach((file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = document.createElement("img");
      img.src = reader.result;
      img.alt = file.name;
      $("galeria").appendChild(img);
    };
    reader.readAsDataURL(file);
  });
}

iniciar();
