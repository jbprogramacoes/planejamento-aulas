import { initializeApp } from "https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js";
import { 
  getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy 
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyDua2X2X1bUq-0m89xwrmJxUWgfpoi_b3Q",
  authDomain: "site-neide-variedades-v2.firebaseapp.com",
  projectId: "site-neide-variedades-v2",
  storageBucket: "site-neide-variedades-v2.firebasestorage.app",
  messagingSenderId: "1053473214457",
  appId: "1:1053473214457:web:a1c1f512eed4964ec0f728",
  measurementId: "G-PZMJL9D1XX"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const planosRef = collection(db, "planos_aula");


const form = document.getElementById("form-plano");
const listaPlanos = document.getElementById("lista-planos");
const filtroInput = document.getElementById("filtro");
let todosPlanos = [];

// Salvar ou Atualizar Plano
form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const id = document.getElementById("plano-id").value;
  const dadosPlano = {
    escola: document.getElementById("escola").value,
    professor: document.getElementById("professor").value,
    data: document.getElementById("data").value,
    disciplina: document.getElementById("disciplina").value,
    turma: document.getElementById("turma").value,
    duracao: document.getElementById("duracao").value,
    tema: document.getElementById("tema").value,
    bncc: document.getElementById("bncc").value,
    objetivos: document.getElementById("objetivos").value,
    conteudo: document.getElementById("conteudo").value,
    metodologia: document.getElementById("metodologia").value,
    recursos: document.getElementById("recursos").value,
    avaliacao: document.getElementById("avaliacao").value,
    observacoes: document.getElementById("observacoes").value,
    atualizadoEm: new Date().toISOString()
  };

  try {
    if (id) {
      await updateDoc(doc(db, "planos_aula", id), dadosPlano);
      alert("Plano atualizado com sucesso!");
    } else {
      await addDoc(planosRef, dadosPlano);
      alert("Plano salvo no Firebase!");
    }
    limparFormulario();
  } catch (erro) {
    console.error("Erro ao salvar:", erro);
    alert("Erro ao salvar. Verifique as regras do Firestore.");
  }
});

// Escutar mudanças em tempo real no Firestore
const q = query(planosRef, orderBy("data", "desc"));
onSnapshot(q, (snapshot) => {
  todosPlanos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  renderizarPlanos(todosPlanos);
});

// Renderizar cards na tela
function renderizarPlanos(lista) {
  listaPlanos.innerHTML = "";
  if (lista.length === 0) {
    listaPlanos.innerHTML = "<p>Nenhum plano encontrado.</p>";
    return;
  }

  lista.forEach(plano => {
    const div = document.createElement("div");
    div.className = "plano-item";
    div.innerHTML = `
      <h3>${plano.tema}</h3>
      <p><strong>Disciplina:</strong> ${plano.disciplina} | <strong>Turma:</strong> ${plano.turma}</p>
      <p><strong>Data:</strong> ${plano.data.split("-").reverse().join("/")}</p>
      <p><strong>BNCC:</strong> ${plano.bncc || "Não informado"}</p>
      <div class="plano-item-acoes">
        <button class="btn-editar" data-id="${plano.id}">Abrir / Editar</button>
        <button class="btn-excluir" data-id="${plano.id}">Excluir</button>
      </div>
    `;
    listaPlanos.appendChild(div);
  });

  // Eventos dos botões Editar e Excluir
  document.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", () => carregarParaEdicao(btn.dataset.id));
  });

  document.querySelectorAll(".btn-excluir").forEach(btn => {
    btn.addEventListener("click", () => excluirPlano(btn.dataset.id));
  });
}

// Carregar dados no formulário para editar ou imprimir
function carregarParaEdicao(id) {
  const plano = todosPlanos.find(p => p.id === id);
  if (!plano) return;

  document.getElementById("plano-id").value = plano.id;
  document.getElementById("escola").value = plano.escola;
  document.getElementById("professor").value = plano.professor;
  document.getElementById("data").value = plano.data;
  document.getElementById("disciplina").value = plano.disciplina;
  document.getElementById("turma").value = plano.turma;
  document.getElementById("duracao").value = plano.duracao;
  document.getElementById("tema").value = plano.tema;
  document.getElementById("bncc").value = plano.bncc;
  document.getElementById("objetivos").value = plano.objetivos;
  document.getElementById("conteudo").value = plano.conteudo;
  document.getElementById("metodologia").value = plano.metodologia;
  document.getElementById("recursos").value = plano.recursos;
  document.getElementById("avaliacao").value = plano.avaliacao;
  document.getElementById("observacoes").value = plano.observacoes;

  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Excluir plano
async function excluirPlano(id) {
  if (confirm("Tem certeza que deseja excluir este plano?")) {
    await deleteDoc(doc(db, "planos_aula", id));
  }
}

// Limpar formulário
function limparFormulario() {
  form.reset();
  document.getElementById("plano-id").value = "";
}
document.getElementById("btn-limpar").addEventListener("click", limparFormulario);

// Filtro de busca
filtroInput.addEventListener("input", (e) => {
  const termo = e.target.value.toLowerCase();
  const filtrados = todosPlanos.filter(p => 
    p.tema.toLowerCase().includes(termo) ||
    p.disciplina.toLowerCase().includes(termo) ||
    p.turma.toLowerCase().includes(termo)
  );
  renderizarPlanos(filtrados);
});
