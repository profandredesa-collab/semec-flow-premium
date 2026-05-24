
const SUPABASE_URL = "https://vioedwemjrwipeliguby.supabase.co";
const SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZpb2Vkd2VtanJ3aXBlbGlndWJ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk1OTk3NjUsImV4cCI6MjA5NTE3NTc2NX0.hHQEmue2-ggCFAFDpmpfcjk0G97Ok6noE-6YRE4Ms2c";

const client = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

async function login(){

  const email = document.getElementById('email').value;
  const senha = document.getElementById('senha').value;

  const { error } = await client.auth.signInWithPassword({
    email,
    password: senha
  });

  if(error){
    alert('Login inválido');
    return;
  }

  iniciarSistema();
}

async function logout(){
  await client.auth.signOut();
  location.reload();
}

async function verificarLogin(){

  const { data } = await client.auth.getSession();

  if(data.session){
    iniciarSistema();
  }
}

function iniciarSistema(){
  document.getElementById('loginTela').style.display = 'none';
  document.getElementById('app').style.display = 'block';
  carregar();
}

async function adicionar(){

  const titulo = document.getElementById('titulo').value;
  const descricao = document.getElementById('descricao').value;
  const responsavel = document.getElementById('responsavel').value;
  const prazo = document.getElementById('prazo').value;
  const prioridade = document.getElementById('prioridade').value;

  const { error } = await client
  .from('demandas')
  .insert([{
    titulo,
    descricao,
    responsavel,
    prazo,
    prioridade
  }]);

  if(error){
    alert('Erro ao salvar');
    console.log(error);
    return;
  }

  carregar();
}

async function carregar(){

  const busca = document.getElementById('busca').value.toLowerCase();

  const { data } = await client
  .from('demandas')
  .select('*')
  .order('id', { ascending:false });

  const lista = document.getElementById('lista');

  lista.innerHTML = '';

  let urgentes = 0;
  let atrasadas = 0;
  let concluidas = 0;

  const hoje = new Date();

  data.forEach(item => {

    if(busca && !item.titulo.toLowerCase().includes(busca)){
      return;
    }

    const prazo = item.prazo ? new Date(item.prazo) : null;

    const atrasada = prazo && prazo < hoje && item.status !== 'concluido';

    if(item.prioridade === 'urgente') urgentes++;
    if(atrasada) atrasadas++;
    if(item.status === 'concluido') concluidas++;

    const div = document.createElement('div');

    div.className = atrasada ? 'demanda atrasada' : 'demanda';

    div.innerHTML = `
      <h2>${item.titulo}</h2>
      <p>${item.descricao || ''}</p>

      <div class="tags">
        <span class="tag ${item.prioridade}">
          ${item.prioridade}
        </span>

        <span class="tag">
          ${item.responsavel || 'Sem responsável'}
        </span>
      </div>

      <div class="acoes">
        <button onclick="concluir(${item.id})">Concluir</button>
        <button onclick="excluirDemanda(${item.id})">Excluir</button>
      </div>
    `;

    lista.appendChild(div);
  });

  document.getElementById('totalUrgente').innerText = urgentes;
  document.getElementById('totalAtrasadas').innerText = atrasadas;
  document.getElementById('totalConcluidas').innerText = concluidas;
}

async function concluir(id){

  await client
  .from('demandas')
  .update({ status:'concluido' })
  .eq('id', id);

  carregar();
}

async function excluirDemanda(id){

  await client
  .from('demandas')
  .delete()
  .eq('id', id);

  carregar();
}

verificarLogin();
