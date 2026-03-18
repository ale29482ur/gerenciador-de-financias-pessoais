// === OBJETO SALDO ===
let saldo = { valor: 0 };
let saldo_id = document.getElementById('saldo'); // Certifique-se de que o ID no seu HTML é 'saldo'

// === TRANSACOES SALVAS ===
let transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];

// === ÍNDICE DAS TRANSAÇÕES ===
let indice = 0;

// === GRÁFICO ===
const ctx = document.getElementById('myChart');
let categorias = [];
let valores = [];

let myChart = new Chart(ctx, {
  type: 'pie',
  data: {
    labels: categorias,
    datasets: [{
      label: 'Despesas (R$)',
      data: valores,
      backgroundColor: [],
      borderColor: '#fff',
      borderWidth: 2
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
      tooltip: {
        callbacks: {
          label: function(context) {
            let label = context.label || '';
            let value = context.raw || 0;
            let total = context.chart._metasets[context.datasetIndex].total;
            let percent = ((Math.abs(value) / total) * 100).toFixed(1);
            return `${label}: R$ ${Math.abs(value).toFixed(2)} (${percent}%)`;
          }
        }
      }
    }
  }
});

// === FUNÇÃO DE COR ALEATÓRIA ===
function corAleatoria() {
  return '#' + Math.floor(Math.random() * 16777215).toString(16);
}

// === FUNÇÃO PARA RENDERIZAR CARDS ===
function renderizarCards() {
  let transactions_id = document.querySelectorAll('.transactions');
  
  // Limpa categorias e valores para recalcular o gráfico corretamente
  categorias = [];
  valores = [];
  myChart.data.datasets[0].backgroundColor = [];

  transacoes.forEach((transacao, i) => {
    // Renderiza cards (apenas as transações mais recentes, dependendo do seu HTML)
    if (i < transactions_id.length) {
      transactions_id[i].classList.add('transactions-formatation');
      
      // ⚠️ Usando Math.abs() para exibir o valor sempre POSITIVO no card
      const valorExibicao = Math.abs(transacao.valor).toFixed(2);
      
      transactions_id[i].innerHTML = `
        <small class="titulo">
          <div class="bola">
            <img src="source/img/transaction (1).png">
          </div>
          <div class="titulo-trans">Transferência Monetária</div>
        </small>
        <div class="main-detalhes">
          <small class="titulo1">${transacao.titulo}</small>
          <small class="categoria">${transacao.categoria}</small>
          <small class="valor">R$${valorExibicao}</small>
        </div>
      `;
    }

    // Atualiza gráfico SOMENTE com SAÍDAS/DESPESAS (assumindo que o gráfico de pizza é de despesas)
    if (transacao.tipo === 'Saida') {
        let catIndex = categorias.indexOf(transacao.categoria);
        // Usa Math.abs() para somar no gráfico
        let valorAbsoluto = Math.abs(transacao.valor); 

        if (catIndex === -1) {
          categorias.push(transacao.categoria);
          valores.push(valorAbsoluto);
          myChart.data.datasets[0].backgroundColor.push(corAleatoria());
        } else {
          valores[catIndex] += valorAbsoluto;
        }
    }
  });

  myChart.data.labels = categorias;
  myChart.data.datasets[0].data = valores;
  myChart.update();

  indice = transacoes.length;
}

// === FUNÇÃO PARA CALCULAR SALDO ===
function atualizarSaldo() {
  // ✅ Cálculo correto: 100 + (-30) = 70
  let total = transacoes.reduce((acc, t) => acc + t.valor, 0); 
  saldo.valor = total;
  saldo_id.textContent = `R$ ${saldo.valor.toFixed(2)}`;
}

// === BOTÃO DE ADICIONAR TRANSACAO ===
document.getElementById('button-id').addEventListener('click', function() {
  let titulo_id = document.getElementById('titulotransaction').value.trim().toUpperCase();
  let valor_id = parseFloat(document.getElementById('titulovalor').value.trim());
  let categoria_id = document.getElementById('titulocategoria').value.trim();
  let tipo_id = document.getElementById('tipo-transacao');

  categoria_id = categoria_id.charAt(0).toUpperCase() + categoria_id.slice(1).toLowerCase();

  // === VALIDAÇÕES ===
  if (!titulo_id || isNaN(valor_id) || !categoria_id) {
    alert('Preencha todos os campos corretamente!');
    return;
  }
  if (!isNaN(titulo_id)) {
    alert('Digite o título com caracteres.');
    return;
  }
  if (!isNaN(categoria_id)) {
    alert('Digite a categoria com caracteres.');
    return;
  }
  if(tipo_id.selectecIndex === 0 || tipo_id.value === '' || tipo_id.value === "Tipo da transação"){
    alert('Selecione o tipo de transação.')
    return
  }

  // === DEFINE VALOR NEGATIVO PARA SAÍDA ===
  if (tipo_id.value === 'Saida') {
    // Garante que o valor salvo seja negativo para saídas
    valor_id = -Math.abs(valor_id); 
  } else {
    valor_id = Math.abs(valor_id);
  }
  

  // === ADICIONA TRANSACAO AO ARRAY ===
  let novaTransacao = {
    titulo: titulo_id,
    valor: valor_id,
    categoria: categoria_id,
    tipo: tipo_id.value,
    data: new Date().toLocaleDateString('pt-BR')
  };
  transacoes.push(novaTransacao);
  localStorage.setItem('transacoes', JSON.stringify(transacoes));

  // === ATUALIZA SALDO ===
  atualizarSaldo();

  // === ATUALIZA CARDS E GRÁFICO ===
  renderizarCards();

  // === LIMPA INPUTS ===
  document.getElementById('titulotransaction').value = "";
  document.getElementById('titulovalor').value = "";
  document.getElementById('titulocategoria').value = "";
});

// === AO CARREGAR A PÁGINA ===
window.addEventListener('DOMContentLoaded', () => {
  renderizarCards();
  atualizarSaldo();
});