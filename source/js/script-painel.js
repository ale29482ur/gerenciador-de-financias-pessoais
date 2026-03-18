function novosaldo(){

input_id = document.getElementById('input-novosaldo')
valor = input_id.value
saldonumerico = Number(valor)
localStorage.getItem('saldo')
localStorage.setItem('saldo', saldonumerico)
document.getElementById('toast-msg').textContent = `A receita foi ajustada e seu saldo foi atualizado.`;
            let toastEl = document.getElementById('toast-remocao');
            let toast = new bootstrap.Toast(toastEl);
            toast.show();

 if(valor === ''){

    alert('Preencha o campo corretamente!')
   
 }
}
function resetgeral(){
   button_id = document.getElementById('button-reset')
   get_transacoes = localStorage.getItem('transacoes')


   localStorage.removeItem('transacoes')
   get_transacoes = []
   localStorage.setItem('saldo', 0)

   document.getElementById('toast-msg').textContent = `Reset concluído! Todas as transações foram apagadas e o saldo foi zerado.`;
            let toastEl = document.getElementById('toast-remocao');
            let toast = new bootstrap.Toast(toastEl);
            toast.show();

}
 