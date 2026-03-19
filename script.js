let ingredientesAtuais = [];
let receitasSalvas = JSON.parse(localStorage.getItem('receitas')) || [];

// Renderiza o histórico ao abrir a página
window.onload = atualizarInterfaceHistorico;

function adicionarIngrediente() {
    const nome = document.getElementById('insumo').value;
    
    // Pega o valor do input (ex: "5,50"), limpa os pontos e troca vírgula por ponto
    let precoRaw = document.getElementById('precoCompra').value;
    const preco = parseFloat(precoRaw.replace(/\./g, "").replace(",", "."));
    
    const total = parseFloat(document.getElementById('qtdComprada').value);
    const usada = parseFloat(document.getElementById('qtdUsada').value);

    if (nome && !isNaN(preco) && total && usada) {
        const custo = (preco / total) * usada;
        ingredientesAtuais.push({ nome, preco, total, usada, custo });
        renderizarListaTemp();
        limparCamposIngrediente();
    }
}

function renderizarListaTemp() {
    const lista = document.getElementById('listaTemp');
    lista.innerHTML = ingredientesAtuais.map((ing, index) => `
        <li>
            ${ing.nome}: R$ ${ing.custo.toFixed(2)} 
            <button onclick="removerIngrediente(${index})">x</button>
        </li>
    `).join('');
}

function salvarReceitaCompleta() {
    const nome = document.getElementById('nomeProduto').value;
    const taxaFixa = parseFloat(document.getElementById('taxaFixa').value) || 0;
    const margem = parseFloat(document.getElementById('margemLucro').value) || 35;

    if (!nome || ingredientesAtuais.length === 0) return alert("Preencha o nome e adicione itens!");

    const custoInsumos = ingredientesAtuais.reduce((acc, item) => acc + item.custo, 0);
    const custoTotal = custoInsumos * (1 + (taxaFixa / 100));
    const precoVenda = custoTotal * (1 + (margem / 100));

    const novaReceita = {
        id: Date.now(),
        nome,
        ingredientes: [...ingredientesAtuais],
        taxaFixa,
        margem,
        custoTotal,
        precoVenda
    };

    receitasSalvas.push(novaReceita);
    localStorage.setItem('receitas', JSON.stringify(receitasSalvas));
    
    // Resetar campos
    ingredientesAtuais = [];
    document.getElementById('nomeProduto').value = '';
    renderizarListaTemp();
    atualizarInterfaceHistorico();
}

function atualizarInterfaceHistorico() {
    const container = document.getElementById('historicoReceitas');
    container.innerHTML = receitasSalvas.map(rec => `
        <div class="receita-item">
            <strong>${rec.nome}</strong>
            <p>Preço de Venda: R$ ${rec.precoVenda.toFixed(2)}</p>
            <button onclick="editarReceita(${rec.id})">Editar/Ver</button>
            <button onclick="deletarReceita(${rec.id})">Excluir</button>
        </div>
    `).join('');
}

function editarReceita(id) {
    const receita = receitasSalvas.find(r => r.id === id);
    document.getElementById('nomeProduto').value = receita.nome;
    document.getElementById('taxaFixa').value = receita.taxaFixa;
    document.getElementById('margemLucro').value = receita.margem;
    ingredientesAtuais = receita.ingredientes;
    
    // Remove a versão antiga para "sobrescrever" ao salvar
    deletarReceita(id);
    renderizarListaTemp();
}

let idParaExcluir = null;

function deletarReceita(id) {
    // Abre o modal e guarda o ID que ela quer apagar
    idParaExcluir = id;
    document.getElementById('modalConfirmacao').style.display = 'flex';
    
    // Configura o botão de "Sim" para apagar esse ID específico
    document.getElementById('confirmarExclusaoBtn').onclick = function() {
        receitasSalvas = receitasSalvas.filter(r => r.id !== idParaExcluir);
        localStorage.setItem('receitas', JSON.stringify(receitasSalvas));
        atualizarInterfaceHistorico();
        fecharModal();
    };
}

function fecharModal() {
    document.getElementById('modalConfirmacao').style.display = 'none';
    idParaExcluir = null;
}

function removerIngrediente(index) {
    ingredientesAtuais.splice(index, 1);
    renderizarListaTemp();
}

function limparCamposIngrediente() {
    document.getElementById('insumo').value = '';
    document.getElementById('precoCompra').value = '';
    document.getElementById('qtdComprada').value = '';
    document.getElementById('qtdUsada').value = '';
}
// Função para formatar o valor enquanto ela digita
function configurarMascaras() {
    const camposMoeda = [document.getElementById('precoCompra')];
    
    camposMoeda.forEach(input => {
        input.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, ""); // Remove tudo que não é número
            
            // Transforma em decimal (ex: 150 -> 1.50)
            value = (value / 100).toFixed(2) + "";
            
            // Substitui ponto por vírgula para exibição brasileira
            value = value.replace(".", ",");
            
            // Adiciona separador de milhar se necessário
            value = value.replace(/(\d)(\d{3}),/g, "$1.$2,");
            
            e.target.value = value;
        });
    });
}

// Chame essa função quando a página carregar
window.addEventListener('load', configurarMascaras);