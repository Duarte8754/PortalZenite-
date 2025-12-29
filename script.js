let alunos = JSON.parse(localStorage.getItem("alunos")) || [];
let alunoLogado = null;
let adminSelecionado = null;

function salvar() {
    localStorage.setItem("alunos", JSON.stringify(alunos));
}

function gerarCodigo() {
    return Math.floor(10000000 + Math.random() * 90000000);
}

/* INSCRIÇÃO */
function registrarAluno() {
    const aluno = {
        codigo: gerarCodigo(),
        senha: "4321",
        nome: nome.value,
        email: email.value,
        telefone: telefone.value,
        whatsapp: whatsapp.value,
        classe: classe.value,
        periodo: document.getElementById("periodo").value,
        disciplinas: disciplinas.value.split(","),
        cidade: cidade.value,
        pai: pai.value,
        mae: mae.value,
        dataNascimento: dataNascimento.value,
        status: "Ativo",
        matricula: false,
        divida: 0,
        historicoDividas: [],
        parcelas: [],
        notas: {},
        pagamentos: [],
        mensagens: []
    };

    // Turma aleatória
    let turmas10 = ['A','B','C'];
    let turmas11_12 = ['A','B','C'];
    if (aluno.classe === "10ª Classe") {
        aluno.turma = turmas10[Math.floor(Math.random() * turmas10.length)];
    } else {
        aluno.turma = turmas11_12[Math.floor(Math.random() * turmas11_12.length)];
    }

    alunos.push(aluno);
    salvar();
    alert("Inscrição feita com sucesso a sua senha é 4321, guarde a sua senha e o seu Código e não compartinha. Código de aluno: " + aluno.codigo);
}

/* LOGIN */
function loginAluno() {
    alunoLogado = alunos.find(a => a.codigo == loginCodigo.value && a.senha == loginSenha.value);
    if (!alunoLogado) return alert("Login inválido");
    areaAluno.classList.remove("hidden");
    atualizarAluno();
    menuAluno("perfil");
}

function logoutAluno() {
    alunoLogado = null;
    areaAluno.classList.add("hidden");
}

function loginAdmin() {
    if (adminEmail.value === "adminzenite@email.com" && adminSenha.value === "zenite2007") {
        areaAdmin.classList.remove("hidden");
        listarAlunos();
    } else alert("Se errar mais 1 vez vou acionar alarm de intruzo");
}

function logoutAdmin() {
    areaAdmin.classList.add("hidden");
}

/* BLOQUEIO AUTOMÁTICO */
function verificarBloqueio(aluno) {
    aluno.status = aluno.divida > 0 ? "Suspenso" : "Ativo";
}

/* ÁREA DO ALUNO */
function atualizarAluno() {
    stMatricula.innerText = alunoLogado.matricula ? "Confirmada" : "Pendente";
    stPagamento.innerText = alunoLogado.divida > 0 ? "Inregular" : "Regular";
    stAluno.innerText = alunoLogado.status;
    inputDividaAluno.value = alunoLogado.divida;

    if (alunoLogado.divida > 0) {
        caixaDivida.style.background = "#ffcccc";
        caixaDivida.innerText = "DÍVIDA: " + alunoLogado.divida + " MT";
    } else {
        caixaDivida.style.background = "#ccffcc";
        caixaDivida.innerText = "SEM DÍVIDAS";
    }
}

function menuAluno(secao) {
    let html = "";

    if (secao === "perfil") {
        html = `<p>Nome: ${alunoLogado.nome}</p><p>Código: ${alunoLogado.codigo}</p><p>Turma: ${alunoLogado.turma}</p>`;
    }

    if (secao === "notas") {
        if (alunoLogado.status === "Suspenso") {
            html = "Siatema inregular contacte a secretaria. Notas bloqueadas.";
        } else {
            for (let n in alunoLogado.notas) {
                html += `<p>${n}: ${alunoLogado.notas[n]}</p>`;
            }
        }
    }

    if (secao === "extrato") {
        alunoLogado.pagamentos.forEach(p=>{
            html += `<p>${p.mes} - ${p.dataHora}</p>`;
        });
    }

    if (secao === "historicoDivida") {
        html = "<h3>Histórico de Dívidas</h3>";
        alunoLogado.historicoDividas.forEach(h=>{
            html += `<p>${h.data} - ${h.valor} MT</p>`;
        });
    }

    if (secao === "parcelas") {
        html = "<h3>Parcelamento</h3>";
        alunoLogado.parcelas.forEach(p=>{
            html += `<p>Parcela ${p.parcela}: ${p.valor} MT - ${p.paga ? "Paga" : "Pendente"}</p>`;
        });
    }

    if (secao === "mensagens") {
        html = alunoLogado.mensagens.join("<br>");
    }

    conteudoAluno.innerHTML = html;
}

/* ADMIN */
function listarAlunos() {
    let html = `<table>
        <tr>
            <th>Código</th>
            <th>Nome</th>
            <th>Status</th>
            <th>Turma</th>
            <th>periodo</th>
            <th>Gerir</th>
        </tr>`;
    
    alunos.forEach((a, i) => {
        html += `<tr>
            <td>${a.codigo}</td>
            <td>${a.nome}</td>
            <td>${a.status}</td>
            <td>${a.turma}</td>
          <td>${a.periodo}</td>
            <td><button onclick="selecionar(${i})">Gerir</button></td>
        </tr>`;
    });
    
    html += `</table>`;
    listaAlunos.innerHTML = html;
}

function selecionar(i) {
    adminSelecionado = i;
    acoesAdmin.innerHTML = `
        <button onclick="verFormulario()">Ver Formulário</button>
        <button onclick="confirmarMatricula()">Confirmar Matrícula</button>
        <button onclick="editarDivida()">Editar Dívida</button>
        <button onclick="criarParcelamento()">Parcelar Dívida</button>
        <button onclick="confirmarPagamento()">Confirmar Pagamento</button>
        <button onclick="lancarNota()">Lançar Nota</button>
        <button onclick="enviarMensagem()">Enviar Mensagem</button>
        <button onclick="suspender()">Suspender</button>
        <button onclick="ativar()">Ativo</button>
        <button onclick="eliminarAluno()">Eliminar Aluno</button>
    `;
}

/* FUNÇÕES ADMIN */
function confirmarMatricula() {
    alunos[adminSelecionado].matricula = true;
    salvar();
}

function editarDivida() {
    const valor = Number(prompt("Novo valor da dívida:"));
    alunos[adminSelecionado].divida = valor;
    alunos[adminSelecionado].historicoDividas.push({
        valor,
        data: new Date().toLocaleString()
    });
    verificarBloqueio(alunos[adminSelecionado]);
    salvar();
}

function criarParcelamento() {
    const total = alunos[adminSelecionado].divida;
    const qtd = Number(prompt("Número de parcelas:"));
    alunos[adminSelecionado].parcelas = [];
    for (let i=1;i<=qtd;i++) {
        alunos[adminSelecionado].parcelas.push({
            parcela:i,
            valor: total/qtd,
            paga:false
        });
    }
    salvar();
}

function confirmarPagamento() {
    const mes = prompt("Mês pago:");
    const dataHora = new Date().toLocaleString();
    alunos[adminSelecionado].pagamentos.push({mes,dataHora});
    alunos[adminSelecionado].divida = 0;
    verificarBloqueio(alunos[adminSelecionado]);
    salvar();
}

function lancarNota() {
    const d = prompt("Disciplina:");
    const t = prompt("Trimestre:");
    const n = prompt("Nota:");
    alunos[adminSelecionado].notas[`${d} (${t})`] = n;
    salvar();
}

function enviarMensagem() {
    const msg = prompt("Mensagem:");
    alunos[adminSelecionado].mensagens.push(msg);
    salvar();
}

function suspender() {
    alunos[adminSelecionado].status = "Suspenso";
    salvar();
}

function ativar() {
    alunos[adminSelecionado].status = "Ativo";
    salvar();
}

function eliminarAluno() {
    if (confirm(`Deseja realmente eliminar o aluno ${alunos[adminSelecionado].nome}?`)) {
        alunos.splice(adminSelecionado, 1);
        salvar();
        listarAlunos();
        acoesAdmin.innerHTML = "";
        alert("Aluno eliminado com sucesso!");
    }
}

function verFormulario() {
    const a = alunos[adminSelecionado];
    acoesAdmin.innerHTML = `
        <h3>Formulário de Inscrição</h3>
        <p><b>Nome:</b> ${a.nome}</p>
        <p><b>Email:</b> ${a.email}</p>
        <p><b>Telefone:</b> ${a.telefone}</p>
        <p><b>WhatsApp:</b> ${a.whatsapp}</p>
        <p><b>Classe:</b> ${a.classe}</p>
        <p><b>Turma:</b> ${a.turma}</p>
        <p><b>Disciplinas:</b> ${a.disciplinas.join(", ")}</p>
        <p><b>Cidade:</b> ${a.cidade}</p>
        <p><b>Pai:</b> ${a.pai}</p>
        <p><b>Mãe:</b> ${a.mae}</p>
        <p><b>Data Nascimento:</b> ${a.dataNascimento}</p>
        <p><b>Código:</b> ${a.codigo}</p>
        <p><b>Status:</b> ${a.status}</p>
        <p><b>Dívida:</b> ${a.divida} MT</p>
    `;
}