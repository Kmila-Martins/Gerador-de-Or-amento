// js/app.js

const formatarMoeda = (valor) => {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(valor);
};

const DOM = {
  inputs: {
    empresa: document.getElementById("empresa"),
    cnpj: document.getElementById("cnpj"),
    cliente: document.getElementById("cliente"),
    emailCliente: document.getElementById("email-cliente"),
    logo: document.getElementById("logo"),
    validaTotal: document.getElementById("valida-total"),
  },
  previews: {
    empresa: document.getElementById("preview-empresa"),
    cnpj: document.getElementById("preview-cnpj"),
    cliente: document.getElementById("preview-cliente"),
    email: document.getElementById("preview-email"),
    logo: document.getElementById("preview-logo"),
    tabela: document.getElementById("preview-tabela-itens"),
    total: document.getElementById("preview-total-geral"),
    data: document.getElementById("preview-data"),
  },
  itensContainer: document.getElementById("itens-container"),
  botoes: {
    addItem: document.getElementById("btn-add-item"),
    salvar: document.getElementById("btn-salvar"),
    print: document.getElementById("btn-print"),
    dadosTeste: document.getElementById("btn-dados-teste"),
    limpar: document.getElementById("btn-limpar"),
  },
};

let logoBase64 = "";

function configurarReatividade() {
  DOM.inputs.empresa.addEventListener("input", (e) => {
    DOM.previews.empresa.textContent = e.target.value || "Nome da Empresa";
  });
  DOM.inputs.cnpj.addEventListener("input", (e) => {
    DOM.previews.cnpj.textContent = `CNPJ: ${e.target.value || "00.000.000/0001-00"}`;
  });
  DOM.inputs.cliente.addEventListener("input", (e) => {
    DOM.previews.cliente.textContent = e.target.value || "Nome do Cliente";
  });
  DOM.inputs.emailCliente.addEventListener("input", (e) => {
    DOM.previews.email.textContent = e.target.value || "joao@email.com";
  });
  DOM.inputs.logo.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        logoBase64 = event.target.result;
        DOM.previews.logo.innerHTML = `<img src="${logoBase64}" alt="Logo da Empresa">`;
      };
      reader.readAsDataURL(file);
    }
  });
}

let itemCount = 0;

function criarLinhaItem(descricao = "", qtd = 1, valor = 0) {
  itemCount++;
  const id = `item-${itemCount}`;
  const div = document.createElement("div");
  div.className = "item-row";
  div.id = id;
  div.innerHTML = `
        <input type="text" class="item-desc" placeholder="Descrição do serviço" value="${descricao}" required aria-label="Descrição do serviço">
        <input type="number" class="item-qtd" placeholder="Qtd" value="${qtd}" min="1" step="1" required aria-label="Quantidade">
        <input type="number" class="item-valor" placeholder="Valor Unit." value="${valor}" min="0" step="0.01" required aria-label="Valor unitário">
        <span class="item-total" aria-live="polite">R$ 0,00</span>
        <button type="button" class="btn-remove" title="Remover" aria-label="Remover item">×</button>
    `;
  DOM.itensContainer.appendChild(div);

  const inputsItem = {
    desc: div.querySelector(".item-desc"),
    qtd: div.querySelector(".item-qtd"),
    valor: div.querySelector(".item-valor"),
    total: div.querySelector(".item-total"),
  };

  const atualizarItem = () => {
    const q = parseFloat(inputsItem.qtd.value) || 0;
    const v = parseFloat(inputsItem.valor.value) || 0;
    inputsItem.total.textContent = formatarMoeda(q * v);
    atualizarTabelaPreview();
  };

  inputsItem.desc.addEventListener("input", atualizarTabelaPreview);
  inputsItem.qtd.addEventListener("input", atualizarItem);
  inputsItem.valor.addEventListener("input", atualizarItem);

  div.querySelector(".btn-remove").addEventListener("click", () => {
    div.remove();
    atualizarTabelaPreview();
  });

  atualizarTabelaPreview();
  return div;
}

function atualizarTabelaPreview() {
  const rows = DOM.itensContainer.querySelectorAll(".item-row");
  DOM.previews.tabela.innerHTML = "";
  let totalGeral = 0;

  rows.forEach((row) => {
    const desc = row.querySelector(".item-desc").value || "Serviço";
    const qtd = parseFloat(row.querySelector(".item-qtd").value) || 0;
    const valor = parseFloat(row.querySelector(".item-valor").value) || 0;
    const total = qtd * valor;
    totalGeral += total;

    const tr = document.createElement("tr");
    tr.innerHTML = `
            <td>${desc}</td>
            <td>${qtd}</td>
            <td>${formatarMoeda(valor)}</td>
            <td>${formatarMoeda(total)}</td>
        `;
    DOM.previews.tabela.appendChild(tr);
  });

  DOM.previews.total.innerHTML = `<strong>${formatarMoeda(totalGeral)}</strong>`;
  DOM.previews.data.textContent = new Date().toLocaleDateString("pt-BR");
  DOM.inputs.validaTotal.value = totalGeral;
}

function coletarDadosParaSalvar() {
  const itens = Array.from(
    DOM.itensContainer.querySelectorAll(".item-row"),
  ).map((row) => ({
    desc: row.querySelector(".item-desc").value,
    qtd: row.querySelector(".item-qtd").value,
    valor: row.querySelector(".item-valor").value,
  }));

  return {
    empresa: DOM.inputs.empresa.value,
    cnpj: DOM.inputs.cnpj.value,
    cliente: DOM.inputs.cliente.value,
    emailCliente: DOM.inputs.emailCliente.value,
    logo: logoBase64,
    itens: itens,
  };
}

function salvarRascunho() {
  const dados = coletarDadosParaSalvar();
  const sucesso = salvarNoStorage(dados);
  if (sucesso) {
    const btn = DOM.botoes.salvar;
    const textoOriginal = btn.textContent;
    btn.textContent = "✓ Salvo!";
    setTimeout(() => (btn.textContent = textoOriginal), 2000);
  }
}

function carregarRascunho() {
  const dados = carregarDoStorage();
  if (!dados) return;

  DOM.inputs.empresa.value = dados.empresa || "";
  DOM.inputs.cnpj.value = dados.cnpj || "";
  DOM.inputs.cliente.value = dados.cliente || "";
  DOM.inputs.emailCliente.value = dados.emailCliente || "";

  DOM.inputs.empresa.dispatchEvent(new Event("input"));
  DOM.inputs.cnpj.dispatchEvent(new Event("input"));
  DOM.inputs.cliente.dispatchEvent(new Event("input"));
  DOM.inputs.emailCliente.dispatchEvent(new Event("input"));

  if (dados.logo) {
    logoBase64 = dados.logo;
    DOM.previews.logo.innerHTML = `<img src="${logoBase64}" alt="Logo da Empresa">`;
  }

  DOM.itensContainer.innerHTML = "";
  itemCount = 0;
  if (dados.itens && dados.itens.length > 0) {
    dados.itens.forEach((item) =>
      criarLinhaItem(item.desc, item.qtd, item.valor),
    );
  } else {
    criarLinhaItem();
  }
}

function validarEImprimir() {
  const cliente = DOM.inputs.cliente.value.trim();
  const total = parseFloat(DOM.inputs.validaTotal.value);
  const temItensValidos = Array.from(
    DOM.itensContainer.querySelectorAll(".item-row"),
  ).some((row) => {
    const v = parseFloat(row.querySelector(".item-valor").value) || 0;
    return v > 0;
  });

  if (!cliente) {
    alert("Por favor, preencha o nome do cliente antes de gerar o PDF.");
    DOM.inputs.cliente.focus();
    return;
  }
  if (!temItensValidos || total <= 0) {
    alert("Adicione pelo menos um item com valor maior que zero.");
    return;
  }
  window.print();
}

function preencherDadosDeTeste() {
  DOM.itensContainer.innerHTML = "";
  itemCount = 0;

  DOM.inputs.empresa.value = "TechSolutions Ltda";
  DOM.inputs.cnpj.value = "12.345.678/0001-99";
  DOM.inputs.cliente.value = "João da Silva";
  DOM.inputs.emailCliente.value = "joao.silva@email.com";

  DOM.inputs.empresa.dispatchEvent(new Event("input"));
  DOM.inputs.cnpj.dispatchEvent(new Event("input"));
  DOM.inputs.cliente.dispatchEvent(new Event("input"));
  DOM.inputs.emailCliente.dispatchEvent(new Event("input"));

  criarLinhaItem("Desenvolvimento de Website", 1, 2500.0);
  criarLinhaItem("Manutenção Mensal", 3, 150.0);
  criarLinhaItem("Hospedagem (Anual)", 1, 400.0);

  DOM.inputs.logo.value = "";
  logoBase64 = "";
  DOM.previews.logo.innerHTML = `<span class="placeholder-logo">Logo</span>`;
}

function limparTudo() {
  if (
    !confirm(
      "Tem certeza que deseja limpar todos os dados? O rascunho salvo também será apagado.",
    )
  ) {
    return;
  }

  // Limpa inputs
  DOM.inputs.empresa.value = "";
  DOM.inputs.cnpj.value = "";
  DOM.inputs.cliente.value = "";
  DOM.inputs.emailCliente.value = "";
  DOM.inputs.logo.value = "";
  logoBase64 = "";

  // Reseta previews
  DOM.previews.empresa.textContent = "Nome da Empresa";
  DOM.previews.cnpj.textContent = "CNPJ: 00.000.000/0001-00";
  DOM.previews.cliente.textContent = "Nome do Cliente";
  DOM.previews.email.textContent = "joao@email.com";
  DOM.previews.logo.innerHTML = `<span class="placeholder-logo">Logo</span>`;

  // Limpa itens
  DOM.itensContainer.innerHTML = "";
  itemCount = 0;
  criarLinhaItem();

  // Limpa storage
  limparStorage();

  // Feedback
  const btn = DOM.botoes.limpar;
  const textoOriginal = btn.textContent;
  btn.textContent = "✓ Limpo!";
  setTimeout(() => (btn.textContent = textoOriginal), 2000);
}

function init() {
  configurarReatividade();

  DOM.botoes.addItem.addEventListener("click", () => criarLinhaItem());
  DOM.botoes.salvar.addEventListener("click", salvarRascunho);
  DOM.botoes.print.addEventListener("click", validarEImprimir);
  DOM.botoes.dadosTeste.addEventListener("click", preencherDadosDeTeste);
  DOM.botoes.limpar.addEventListener("click", limparTudo);

  const dadosSalvos = carregarDoStorage();
  if (dadosSalvos) {
    carregarRascunho();
  } else {
    criarLinhaItem();
  }
}

document.addEventListener("DOMContentLoaded", init);
