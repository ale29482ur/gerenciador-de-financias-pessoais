// ==========================================================
// VARIÁVEIS GLOBAIS
// ==========================================================
let saldo_id = document.getElementById('saldo-atual');
let get_transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];

// ==========================================================
// FUNÇÃO DE ATUALIZAÇÃO DO SALDO
// ==========================================================
function atualizarSaldo(novoSaldo) {
  saldo_id.textContent = `R$ ${novoSaldo.toFixed(2)}`;
}

// ==========================================================
// FUNÇÃO PRINCIPAL DE RENDERIZAÇÃO
// ==========================================================
function rendenizar() {
  let cards_id = document.getElementById('cards-detalhes');
  cards_id.innerHTML = '';

  let totalEntradas = 0;
  let totalSaidas = 0;

  get_transacoes.forEach((t, index) => {
    // Garante que tipo esteja normalizado
    const tipo = t.tipo ? t.tipo.trim().toLowerCase() : "";
    const valorTransacao = Number(t.valor) || 0;
    const valorExibicao = Math.abs(valorTransacao).toFixed(2);

    // Cria card visual
    let div = document.createElement('div');
    div.classList.add('card-layout', tipo);

    div.innerHTML = `
      <div class="icon-transaction">
        <div class="bola">
          <img src="source/img/transaction (1).png" alt="Ícone de Transação">
        </div>
      </div>
      <div class="titulo-categoria">
        <strong class="titulo">${t.titulo}</strong>
        <strong class="categoria">${t.categoria}</strong>
      </div>
      <div class="valor-data">
        <strong class="valor ${tipo}">R$ ${valorExibicao}</strong>
        <strong class="data">${t.data}</strong>
      </div>
      <img class="trash-icon" src="source/img/trash.png" alt="Excluir">
    `;
    cards_id.appendChild(div);

    // Cálculo de entradas e saídas corrigido
    if (tipo === "entrada") {
      totalEntradas += valorTransacao;
    } else if (tipo === "saida" || tipo === "saída") {
      totalSaidas += Math.abs(valorTransacao);
    } else {
      console.warn(`⚠️ Tipo de transação desconhecido:`, t);
    }

    // Botão de exclusão
    div.querySelector('.trash-icon').addEventListener('click', () => {
      let removida = get_transacoes.splice(index, 1);
      localStorage.setItem('transacoes', JSON.stringify(get_transacoes));

      rendenizar();

      document.getElementById('toast-msg').textContent =
        `Transação "${removida[0].titulo}" foi removida!`;
      let toastEl = document.getElementById('toast-remocao');
      let toast = new bootstrap.Toast(toastEl);
      toast.show();
    });
  });

  // Atualiza totais e saldo final
  document.getElementById('entradas').textContent = `R$ ${totalEntradas.toFixed(2)}`;
  document.getElementById('saidas').textContent = `R$ ${totalSaidas.toFixed(2)}`;
  atualizarSaldo(totalEntradas - totalSaidas);
}

// ==========================================================
// GRÁFICO COM CHART.JS
// ==========================================================
document.addEventListener("DOMContentLoaded", () => {
  const ctx = document.getElementById('graficoFinanceiro').getContext('2d');
  let transacoes = JSON.parse(localStorage.getItem('transacoes')) || [];

  let entradasPorData = {};
  let saidasPorData = {};

  transacoes.forEach(t => {
    const tipo = t.tipo ? t.tipo.trim().toLowerCase() : "";
    const data = t.data;
    const valor = Number(t.valor) || 0;

    if (!entradasPorData[data]) entradasPorData[data] = 0;
    if (!saidasPorData[data]) saidasPorData[data] = 0;

    if (tipo === "entrada") {
      entradasPorData[data] += valor;
    } else if (tipo === "saida" || tipo === "saída") {
      saidasPorData[data] += Math.abs(valor);
    }
  });

  const datasOrdenadas = Object.keys({ ...entradasPorData, ...saidasPorData }).sort();
  const valoresEntradas = datasOrdenadas.map(d => entradasPorData[d] || 0);
  const valoresSaidas = datasOrdenadas.map(d => saidasPorData[d] || 0);

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: datasOrdenadas,
      datasets: [
        {
          label: "Entradas",
          data: valoresEntradas,
          borderColor: "green",
          backgroundColor: "rgba(0, 128, 0, 0.2)",
          fill: true,
          tension: 0.3
        },
        {
          label: "Saídas",
          data: valoresSaidas,
          borderColor: "red",
          backgroundColor: "rgba(255, 0, 0, 0.2)",
          fill: true,
          tension: 0.3
        }
      ]
    },
    options: {
      responsive: true,
      plugins: {
        title: { display: true, text: "Evolução Financeira por Data" },
        legend: { position: "bottom" }
      },
      scales: {
        y: { beginAtZero: true, title: { display: true, text: "Valores (R$)" } },
        x: { title: { display: true, text: "Data" } }
      }
    }
  });

  rendenizar();
});
