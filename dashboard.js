const usuarioLogado = localStorage.getItem("usuarioLogado");
if (!usuarioLogado) {
    window.location.href = "index.html";
}

const boasVindas = document.getElementById("boasVindas");
if (boasVindas && usuarioLogado) {
    boasVindas.textContent = `Olá, ${usuarioLogado}`;
}

const btnSair = document.getElementById("btnSair");
if (btnSair) {
    btnSair.addEventListener("click", function () {
        localStorage.removeItem("usuarioLogado");
        window.location.href = "index.html";
    });
}

function obterAlunos() {
    return JSON.parse(localStorage.getItem("alunos")) || [];
}

function salvarAlunos(lista) {
    localStorage.setItem("alunos", JSON.stringify(lista));
}

const totalAlunosEl = document.getElementById("totalAlunos");
if (totalAlunosEl) {
    totalAlunosEl.textContent = obterAlunos().length;
}

const formCadastro = document.getElementById("formCadastro");
if (formCadastro) {
    formCadastro.addEventListener("submit", function (event) {
        event.preventDefault();

        const matricula = document.getElementById("matricula").value.trim();
        const alunos = obterAlunos();
        const msg = document.getElementById("mensagemSucesso");

        const raExiste = alunos.some(
            aluno => aluno.matricula.toLowerCase() === matricula.toLowerCase()
        );

        if (raExiste) {
            msg.className = "mensagem-erro";
            msg.textContent = "Erro: Já existe um aluno cadastrado com este RA.";
            return;
        }

        const novoAluno = {
            id: Date.now(),
            nome: document.getElementById("nome").value.trim(),
            matricula: matricula,
            email: document.getElementById("email").value.trim(),
            curso: document.getElementById("curso").value,
            turma: document.getElementById("turma").value.trim()
        };

        alunos.push(novoAluno);
        salvarAlunos(alunos);

        formCadastro.reset();
        msg.className = "mensagem-sucesso";
        msg.textContent = "Aluno cadastrado com sucesso!";
        setTimeout(() => {
            msg.textContent = "";
        }, 3000);
    });
}

const cadastroDuplicado = document.getElementById("formCadastro");
if (formCadastro) {

}

const tabelaAlunos = document.getElementById("tabelaAlunos");
const buscaAluno = document.getElementById("buscaAluno");

function renderizarTabela(filtro = "") {
    if (!tabelaAlunos) return;

    const alunos = obterAlunos();
    const termo = filtro.toLowerCase();

    const filtrados = alunos.filter(aluno =>
        aluno.nome.toLowerCase().includes(termo) ||
        aluno.matricula.toLowerCase().includes(termo) ||
        aluno.curso.toLowerCase().includes(termo) ||
        aluno.turma.toLowerCase().includes(termo)
    );

    if (filtrados.length === 0) {
        tabelaAlunos.innerHTML = `
            <tr>
                <td colspan="5" class="vazio">Nenhum aluno encontrado.</td>
            </tr>
        `;
        return;
    }

    tabelaAlunos.innerHTML = filtrados.map(aluno => `
        <tr>
            <td>${aluno.matricula}</td>
            <td>${aluno.nome}</td>
            <td>${aluno.email}</td>
            <td>${aluno.curso}</td>
            <td>${aluno.turma}</td>
            <td>
                <button class="btn-excluir" onclick="excluirAluno(${aluno.id})">Excluir</button>
            </td>
        </tr>
    `).join("");
}

function excluirAluno(id) {
    const alunos = obterAlunos().filter(aluno => aluno.id !== id);
    salvarAlunos(alunos);
    renderizarTabela(buscaAluno ? buscaAluno.value : "");
}

if (tabelaAlunos) {
    renderizarTabela();
}

if (buscaAluno) {
    buscaAluno.addEventListener("input", function () {
        renderizarTabela(this.value);
    });
}

const totalBackupEl = document.getElementById("totalBackup");
const btnExportar = document.getElementById("btnExportar");
const btnImportar = document.getElementById("btnImportar");

function atualizarContadorBackup() {
    if (totalBackupEl) {
        totalBackupEl.textContent = obterAlunos().length;
    }
}

atualizarContadorBackup();

if (btnExportar) {
    btnExportar.addEventListener("click", function () {
        const alunos = obterAlunos();
        const jsonString = JSON.stringify(alunos, null, 2);
        const blob = new Blob([jsonString], { type: "application/json" });
        const url = URL.createObjectURL(blob);

        const linkDownload = document.createElement("a");
        linkDownload.href = url;
        linkDownload.download = "banco_alunos.json";
        document.body.appendChild(linkDownload);
        linkDownload.click();
        document.body.removeChild(linkDownload);
        URL.revokeObjectURL(url);
    });
}

if (btnImportar) {
    btnImportar.addEventListener("click", function () {
        const inputArquivo = document.getElementById("arquivoJson");
        const modo = document.getElementById("modoImportacao").value;
        const msg = document.getElementById("mensagemBackup");

        if (!inputArquivo.files || inputArquivo.files.length === 0) {
            msg.className = "mensagem-erro";
            msg.textContent = "Selecione um arquivo .json antes de importar.";
            return;
        }

        const arquivo = inputArquivo.files[0];
        const leitor = new FileReader();

        leitor.onload = function (evento) {
            try {
                const dadosImportados = JSON.parse(evento.target.result);

                if (!Array.isArray(dadosImportados)) {
                    throw new Error("O arquivo JSON deve conter uma lista de alunos.");
                }

                const estruturaValida = dadosImportados.every(
                    item => item && typeof item.nome === "string" && typeof item.matricula === "string"
                );

                if (!estruturaValida) {
                    throw new Error("Formato inválido: cada registro precisa ter 'nome' e 'matricula'.");
                }

                const baseAtual = modo === "substituir" ? [] : obterAlunos();
                const rasCadastrados = new Set(
                    baseAtual.map(aluno => aluno.matricula.trim().toLowerCase())
                );

                let adicionados = 0;
                let ignorados = 0;

                dadosImportados.forEach((item, index) => {
                    const raNormalizado = item.matricula.trim().toLowerCase();

                    if (rasCadastrados.has(raNormalizado)) {
                        ignorados++;
                        return;
                    }

                    rasCadastrados.add(raNormalizado);
                    baseAtual.push({
                        id: item.id || Date.now() + index,
                        nome: item.nome.trim(),
                        matricula: item.matricula.trim(),
                        email: (item.email || "").trim(),
                        curso: (item.curso || "").trim()
                    });
                    adicionados++;
                });

                salvarAlunos(baseAtual);
                atualizarContadorBackup();
                inputArquivo.value = "";

                msg.className = "mensagem-sucesso";
                msg.textContent = ignorados > 0
                    ? `Importação concluída: ${adicionados} aluno(s) carregado(s) e ${ignorados} ignorado(s) por RA duplicado.`
                    : `Importação concluída: ${adicionados} aluno(s) carregado(s) com sucesso!`;
            } catch (erro) {
                msg.className = "mensagem-erro";
                msg.textContent = `Erro ao ler o arquivo: ${erro.message}`;
            }
        };

        leitor.readAsText(arquivo);
    });
}