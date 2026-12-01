// js/storage.js

const STORAGE_KEY = "gerador_orcamento_dados";

/**
 * Salva o estado atual no localStorage.
 * @param {Object} dados - Objeto contendo os dados do formulário e itens.
 */
function salvarNoStorage(dados) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
    console.log("Rascunho salvo com sucesso.");
    return true;
  } catch (error) {
    console.error("Erro ao salvar no localStorage:", error);
    alert(
      "Não foi possível salvar o rascunho. Verifique o espaço do navegador.",
    );
    return false;
  }
}

/**
 * Carrega os dados do localStorage.
 * @returns {Object|null} - Retorna o objeto salvo ou null se não houver.
 */
function carregarDoStorage() {
  try {
    const dadosString = localStorage.getItem(STORAGE_KEY);
    return dadosString ? JSON.parse(dadosString) : null;
  } catch (error) {
    console.error("Erro ao carregar do localStorage:", error);
    return null;
  }
}

/**
 * Remove os dados do localStorage.
 */
function limparStorage() {
  localStorage.removeItem(STORAGE_KEY);
}
