const visor = document.getElementById('visor');
// IMPORTANTE: Adicione o id="btn-ac" no seu botão AC do HTML para isso funcionar
const btnAC = document.getElementById('btn-ac'); 

let valorAtual = '0';
let valorAnterior = null;
let operacaoPendente = null;
let aguardandoSegundoNumero = false;

// Função central que cuida de atualizar a tela de forma limpa
function atualizarVisor() {
    // Transforma o ponto interno em vírgula para o padrão brasileiro
    visor.value = valorAtual.replace('.', ',');

    // Reduz a fonte dinamicamente se o número for muito grande (Igual ao iOS)
    if (valorAtual.length > 6 && valorAtual.length <= 8) {
        visor.style.fontSize = '3.5rem';
    } else if (valorAtual.length > 8) {
        visor.style.fontSize = '2.6rem';
    } else {
        visor.style.fontSize = '4.5rem';
    }

    // Altera o texto do botão de limpar entre "AC" e "C"
    if (btnAC) {
        btnAC.textContent = (valorAtual === '0' && !valorAnterior) ? 'AC' : 'C';
    }
}

// Chame esta função nos botões numéricos (0 a 9)
function pressionarNumero(num) {
    if (aguardandoSegundoNumero) {
        valorAtual = num;
        aguardandoSegundoNumero = false;
    } else {
        if (valorAtual === '0') {
            valorAtual = num;
        } else if (valorAtual.length < 9) { // Limite padrão de dígitos do iPhone em pé
            valorAtual += num;
        }
    }
    removerDestaqueOperadores();
    atualizarVisor();
}

// Chame esta função no botão da vírgula/ponto
function adicionarPonto() {
    if (aguardandoSegundoNumero) {
        valorAtual = '0.';
        aguardandoSegundoNumero = false;
        atualizarVisor();
        return;
    }
    if (!valorAtual.includes('.')) {
        valorAtual += '.';
        atualizarVisor();
    }
}

// Chame esta função nos botões: +, -, *, /
// Passe o operador matemático e o evento para destacar o botão clicado
function definirOperador(operador, elementoBotao) {
    removerDestaqueOperadores();
    if (elementoBotao) elementoBotao.classList.add('ativo');

    if (operacaoPendente && !aguardandoSegundoNumero) {
        executarCalculo();
    }
    
    valorAnterior = parseFloat(valorAtual);
    operacaoPendente = operador;
    aguardandoSegundoNumero = true;
}

function executarCalculo() {
    const numAnterior = valorAnterior;
    const numAtual = parseFloat(valorAtual);

    if (isNaN(numAnterior) || isNaN(numAtual)) return;

    let resultado = 0;
    switch (operacaoPendente) {
        case '+': resultado = numAnterior + numAtual; break;
        case '-': resultado = numAnterior - numAtual; break;
        case '*': resultado = numAnterior * numAtual; break;
        case '/': 
            resultado = numAtual === 0 ? 'Erro' : numAnterior / numAtual; 
            break;
    }

    if (resultado !== 'Erro') {
        // Remove dízimas periódicas absurdas do JavaScript (ex: 0.1 + 0.2 = 0.300000004)
        resultado = Number(resultado.toFixed(8));
        
        // Se o resultado passar de 9 dígitos, vira notação científica igual ao iOS
        if (resultado.toString().length > 9) {
            resultado = resultado.toExponential(4);
        }
    }

    valorAtual = resultado.toString();
    operacaoPendente = null;
    valorAnterior = null;
}

// Chame esta função no botão de igual (=)
function calcular() {
    if (!operacaoPendente) return;
    executarCalculo();
    aguardandoSegundoNumero = false;
    removerDestaqueOperadores();
    atualizarVisor();
}

// Chame esta função no botão AC / C
function limparVisor() {
    valorAtual = '0';
    valorAnterior = null;
    operacaoPendente = null;
    aguardandoSegundoNumero = false;
    removerDestaqueOperadores();
    atualizarVisor();
}

// Chame esta função no botão de +/-
function inverterSinal() {
    if (valorAtual !== '0' && valorAtual !== 'Erro') {
        valorAtual = (parseFloat(valorAtual) * -1).toString();
        atualizarVisor();
    }
}

// Chame esta função no botão de %
function porcentagem() {
    if (valorAtual !== '0' && valorAtual !== 'Erro') {
        valorAtual = (parseFloat(valorAtual) / 100).toString();
        atualizarVisor();
    }
}

function removerDestaqueOperadores() {
    document.querySelectorAll('.operador').forEach(btn => btn.classList.remove('ativo'));
}

// Inicializa a tela com o "0" padrão do iPhone
atualizarVisor();
