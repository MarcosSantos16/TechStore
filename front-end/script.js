const API_BASE_URL = 'http://localhost:3000'; 
const produtosGrid = document.getElementById('produtos-grid');
const formInscricao = document.getElementById('form-inscricao');
const emailInput = document.getElementById('email-inscrito');
const statusMessage = document.getElementById('mensagem-status');

function criarCardProduto(produto) {
    const card = document.createElement('div');
    card.classList.add('card-produto');

    const precoFormatado = produto.preco.toLocaleString('pt-BR', { 
        style: 'currency', 
        currency: 'BRL' 
    });

    card.innerHTML = `
        <img 
            src="${produto.imagem}" 
            alt="${produto.nome}" 
            class="card-produto-imagem"
        >
        <div>
            <h3>${produto.nome}</h3>
            <p>${produto.descricao}</p>
        </div>
        <div class="produto-info-bottom">
            <span class="produto-preco">${precoFormatado}</span>
            <button class="btn-detalhes">Detalhes</button>
        </div>
    `;

    const btnDetalhes = card.querySelector('.btn-detalhes');
    btnDetalhes.addEventListener('click', () => exibirDetalhes(produto)); 

    return card;
}

async function carregarProdutos() {
    try {
        const response = await fetch(`${API_BASE_URL}/api/produtos`);
        if (!response.ok) {
            throw new Error(`Erro de rede: ${response.status}`);
        }
        
        const produtos = await response.json();
        
        produtosGrid.innerHTML = ''; 
        
        produtos.forEach(produto => {
            const card = criarCardProduto(produto);
            produtosGrid.appendChild(card);
        });

    } catch (error) {
        productosGrid.innerHTML = '<p> Erro ao carregar os produtos. Verifique se o backend está rodando!</p>';
    }
}

function validarEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function exibirStatus(mensagem, sucesso) {
    statusMessage.textContent = mensagem;
    statusMessage.className = sucesso ? 'mensagem-sucesso' : 'mensagem-erro';
    statusMessage.style.display = 'block';

    setTimeout(() => {
        statusMessage.style.display = 'none';
        statusMessage.textContent = '';
        statusMessage.className = '';
    }, 5000);
}

async function handleInscricao(event) {
    event.preventDefault();
    
    const email = emailInput.value.trim();

    if (email === "") {
        exibirStatus("O campo de e-mail não pode estar vazio. Por favor, preencha-o.", false);
        return;
    }

    if (!validarEmail(email)) {
        exibirStatus("Por favor, insira um e-mail em um formato válido (ex: email@dominio.com).", false);
        return;
    }

    const btn = formInscricao.querySelector('button');
    btn.disabled = true;
    btn.textContent = 'Inscrevendo...';

    try {
        const response = await fetch(`${API_BASE_URL}/api/inscricao`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ email_inscrito: email }),
        });

        const data = await response.json();

        if (response.ok && data.sucesso) {
            exibirStatus(data.mensagem || "Inscrição realizada com sucesso!", true);
            emailInput.value = '';
        } else {
            exibirStatus(data.mensagem || "Erro desconhecido ao tentar inscrever.", false);
        }

    } catch (error) {
        exibirStatus("Erro de conexão com o servidor. Tente novamente mais tarde.", false);
    } finally {
        btn.disabled = false;
        btn.textContent = 'Inscrever';
    }
}

document.addEventListener('DOMContentLoaded', carregarProdutos);
formInscricao.addEventListener('submit', handleInscricao);