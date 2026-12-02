// ========================================
// Consultas conectadas à API real (CRUD)
// ========================================
const CONFIG_CONSULTAS_CRUD = {
    alunos: {
        titulo: "Consulta de Alunos",
        api: true,
        endpoint: "/alunos",
        colunas: [
            { label: "Nome", campo: "nomeAluno" },
            { label: "CPF", campo: "cpfAluno" },
            { label: "E-mail", campo: "emailAluno" },
            { label: "Telefone", campo: "telefoneAluno" }
        ]
    },
    instrutores: {
        titulo: "Consulta de Instrutores",
        api: true,
        endpoint: "/instrutores",
        colunas: [
            { label: "Nome", campo: "nomeInstrutor" },
            { label: "CPF", campo: "cpfInstrutor" },
            { label: "E-mail", campo: "emailInstrutor" },
            { label: "Telefone", campo: "telefoneInstrutor" },
            { label: "Área", campo: "areaInstrutor" }
        ]
    },
    salas: {
        titulo: "Consulta de Salas",
        api: true,
        endpoint: "/salas",
        colunas: [
            { label: "Nome", campo: "nomeSala" },
            { label: "Capacidade", campo: "capacidadeSala" },
            { label: "Tipo", campo: "tipoAula" },
            { label: "Bloco/Andar", campo: "blocoandarAula" }
        ]
    },
    cursos: {
        titulo: "Consulta de Cursos",
        api: true,
        endpoint: "/cursos",
        colunas: [
            { label: "Nome do curso", campo: "nomeCurso" },
            { label: "Modalidade", campo: "modalidadeCurso" },
            { label: "Carga horária (h)", campo: "cargahorariaCurso" }
        ]
    },
    turmas: {
        titulo: "Consulta de Turmas",
        api: true,
        endpoint: "/turmas",
        colunas: [
            { label: "Código", campo: "codigoTurma" },
            { label: "Turno", campo: "turnoTurma" },
            { label: "Início", campo: "datainicioTurma" },
            { label: "Fim", campo: "datafimTurma" }
        ]
    },
    modalidades: {
        titulo: "Consulta de Modalidades",
        api: false,
        dados: () => DB.modalidades,
        colunas: [{ label: "Nome", campo: "nome" }]
    },
    areas: {
        titulo: "Consulta de Áreas",
        api: false,
        dados: () => DB.areas,
        colunas: [{ label: "Nome", campo: "nome" }]
    },
    feriados: {
        titulo: "Consulta de Feriados",
        api: false,
        dados: () => DB.feriados,
        colunas: [
            { label: "Data", campo: "data" },
            { label: "Descrição", campo: "descricao" }
        ]
    },
    atividades: {
        titulo: "Consulta de Atividades",
        api: false,
        dados: () => DB.atividades,
        colunas: [
            { label: "Nome", campo: "nome" },
            { label: "Turma", campo: "turma" },
            { label: "Data", campo: "data" }
        ]
    }
};

// ========================================
// Consultas com dados MOCK (ainda não conectadas à API real)
// ========================================
const CONFIG_CONSULTAS_MOCK = {
    "instrutor-calendario": {
        titulo: "Calendário do Instrutor",
        colunas: ["Instrutor", "Turma", "Turno"],
        linhas: () => DB.turmas.map(t => [t.instrutor, t.nome, t.turno])
    },
    "sala-calendario": {
        titulo: "Calendário de Sala",
        colunas: ["Sala", "Turma", "Turno"],
        linhas: () => DB.turmas.map(t => [t.sala, t.nome, t.turno])
    },
    "materias-turma": {
        titulo: "Matérias por Turma",
        colunas: ["Turma", "Curso", "Disciplina"],
        linhas: () => DB.turmas.map(t => [t.nome, t.curso, DB.disciplinas[0]?.nome ?? "—"])
    },
    "materias-lancar": {
        titulo: "Matérias a Lançar",
        colunas: ["Turma", "Disciplina", "Situação"],
        linhas: () => DB.turmas.map(t => [t.nome, DB.disciplinas[1]?.nome ?? "—", "Pendente"])
    },
    programacao: {
        titulo: "Programação de Turmas",
        colunas: ["Turma", "Curso", "Início", "Turno"],
        linhas: () => DB.turmas.map(t => [t.nome, t.curso, "—", t.turno])
    },
    ocorrencias: {
        titulo: "Ocorrências",
        colunas: ["Turma", "Data", "Descrição"],
        linhas: () => DB.ocorrencias.map(o => [o.turma, formatarData(o.data), o.descricao])
    }
};

document.addEventListener("DOMContentLoaded", () => {
    Sessao.exigirLogin();
    preencherTopbar();

    const botoes = document.querySelectorAll(".consulta-menu");
    const area = document.getElementById("areaConsulta");

    botoes.forEach(botao => {
        botao.addEventListener("click", () => {
            botoes.forEach(b => b.classList.remove("ativo"));
            botao.classList.add("ativo");

            const tipo = botao.dataset.consulta;

            if (tipo === "aulas") {
                renderizarConsultaAulas(area);
            } else if (CONFIG_CONSULTAS_CRUD[tipo]) {
                renderizarConsultaCrud(tipo, area);
            } else {
                renderizarConsultaMock(tipo, area);
            }
        });
    });
});

// ========================================
// Consulta de AULAS (dados reais da API), com filtro combinado:
// Curso, Matéria, Turma, Modalidade, Instrutor, Sala e Data.
// Todos os campos são opcionais e combináveis entre si — dá pra
// usar só um, vários juntos, ou nenhum (lista tudo).
// ========================================
async function renderizarConsultaAulas(area) {
    area.innerHTML = `<p>Carregando aulas...</p>`;

    let instrutores = [];
    let salas = [];
    let cursos = [];
    let materias = [];
    let turmas = [];

    try {
        [instrutores, salas, cursos, materias, turmas] = await Promise.all([
            apiFetch("/instrutores?per_page=100").then(r => r.data ?? r),
            apiFetch("/salas?per_page=100").then(r => r.data ?? r),
            apiFetch("/cursos?per_page=100").then(r => r.data ?? r),
            apiFetch("/materias?per_page=100").then(r => r.data ?? r),
            apiFetch("/turmas?per_page=100").then(r => r.data ?? r)
        ]);
    } catch (erro) {
        // Se não conseguir carregar os filtros, a consulta ainda
        // funciona, só fica sem as opções nesses selects.
    }

    // Modalidade não é uma tabela própria, é um campo do Curso
    // (modalidadeCurso). Por isso o select de modalidade é montado a
    // partir dos valores únicos que já vieram na lista de cursos.
    const modalidades = [...new Set(cursos.map(c => c.modalidadeCurso).filter(Boolean))];

    area.innerHTML = `
        <div class="consulta-header">
            <h2>Consulta de Aulas</h2>
            <div class="consulta-filtro">
                <select id="filtroCurso">
                    <option value="">Todos os cursos</option>
                    ${cursos.map(c => `<option value="${c.idCurso}">${c.nomeCurso}</option>`).join("")}
                </select>

                <select id="filtroMateria">
                    <option value="">Todas as matérias</option>
                    ${materias.map(m => `<option value="${m.idMateria}">${m.nomeMateria}</option>`).join("")}
                </select>

                <select id="filtroTurma">
                    <option value="">Todas as turmas</option>
                    ${turmas.map(t => `<option value="${t.idTurma}">${t.codigoTurma}</option>`).join("")}
                </select>

                <select id="filtroModalidade">
                    <option value="">Todas as modalidades</option>
                    ${modalidades.map(m => `<option value="${m}">${m}</option>`).join("")}
                </select>

                <select id="filtroInstrutor">
                    <option value="">Todos os instrutores</option>
                    ${instrutores.map(i => `<option value="${i.idInstrutor}">${i.nomeInstrutor}</option>`).join("")}
                </select>

                <select id="filtroSala">
                    <option value="">Todas as salas</option>
                    ${salas.map(s => `<option value="${s.idSala}">${s.nomeSala}</option>`).join("")}
                </select>

                <input type="date" id="filtroData" title="Filtrar por data">

                <button type="button" id="btnLimparFiltros" class="btn-secundario">Limpar filtros</button>
            </div>
        </div>
        <table class="consulta-tabela" id="tabelaConsulta">
            <thead>
                <tr>
                    <th>Curso</th>
                    <th>Matéria</th>
                    <th>Turma</th>
                    <th>Modalidade</th>
                    <th>Instrutor</th>
                    <th>Sala</th>
                    <th>Data</th>
                </tr>
            </thead>
            <tbody id="corpoTabelaAulas">
                <tr><td colspan="7">Carregando...</td></tr>
            </tbody>
        </table>
    `;

    const idsFiltros = [
        "filtroCurso", "filtroMateria", "filtroTurma",
        "filtroModalidade", "filtroInstrutor", "filtroSala", "filtroData"
    ];

    idsFiltros.forEach(id => {
        document.getElementById(id).addEventListener("change", () => buscarAulasFiltradas());
    });

    document.getElementById("btnLimparFiltros").addEventListener("click", () => {
        idsFiltros.forEach(id => { document.getElementById(id).value = ""; });
        buscarAulasFiltradas();
    });

    buscarAulasFiltradas();
}

async function buscarAulasFiltradas() {
    const corpo = document.getElementById("corpoTabelaAulas");
    if (!corpo) return;

    const cursoId = document.getElementById("filtroCurso").value;
    const materiaId = document.getElementById("filtroMateria").value;
    const turmaId = document.getElementById("filtroTurma").value;
    const modalidade = document.getElementById("filtroModalidade").value;
    const instrutorId = document.getElementById("filtroInstrutor").value;
    const salaId = document.getElementById("filtroSala").value;
    const data = document.getElementById("filtroData").value;

    const parametros = new URLSearchParams();
    if (cursoId) parametros.set("curso_id", cursoId);
    if (materiaId) parametros.set("materia_id", materiaId);
    if (turmaId) parametros.set("turma_id", turmaId);
    if (modalidade) parametros.set("modalidade", modalidade);
    if (instrutorId) parametros.set("instrutor_id", instrutorId);
    if (salaId) parametros.set("sala_id", salaId);
    if (data) parametros.set("data", data);

    corpo.innerHTML = `<tr><td colspan="7">Buscando...</td></tr>`;

    try {
        const resposta = await apiFetch("/aulas?" + parametros.toString());
        const aulas = resposta.data ?? resposta;

        if (!aulas.length) {
            corpo.innerHTML = `<tr><td colspan="7">Nenhuma aula encontrada com esses filtros.</td></tr>`;
            return;
        }

        corpo.innerHTML = aulas.map(a => `
            <tr>
                <td>${a.curso ?? "—"}</td>
                <td>${a.materia ?? "—"}</td>
                <td>${a.turma ?? "—"}</td>
                <td>${a.modalidade ?? "—"}</td>
                <td>${(a.instrutores ?? []).join(", ") || "—"}</td>
                <td>${(a.salas ?? []).join(", ") || "—"}</td>
                <td>${a.dataAula ? formatarData(a.dataAula) : "—"}</td>
            </tr>
        `).join("");

    } catch (erro) {
        corpo.innerHTML = `<tr><td colspan="7">Não foi possível carregar as aulas.</td></tr>`;
    }
}

// ========================================
// Consultas conectadas à API (Alunos, Instrutores, Salas, Cursos,
// Turmas) e as que ainda são mock (Modalidades, Áreas, Feriados,
// Atividades) — mesmo padrão do Cadastro, só que sem formulário.
// ========================================
async function renderizarConsultaCrud(tipo, area) {
    const config = CONFIG_CONSULTAS_CRUD[tipo];
    if (!config) return;

    area.innerHTML = `<p>Carregando...</p>`;

    let registros = [];
    let erroCarregar = "";

    try {
        if (config.api) {
            const resposta = await apiFetch(config.endpoint + "?per_page=100");
            registros = resposta.data ?? resposta;
        } else {
            registros = config.dados();
        }
    } catch (erro) {
        erroCarregar = "Não foi possível carregar os dados do servidor.";
    }

    area.innerHTML = `
        <div class="consulta-header">
            <h2>${config.titulo}</h2>
            <div class="consulta-filtro">
                <input type="search" id="filtroConsulta" placeholder="Filtrar resultados...">
            </div>
        </div>
        ${erroCarregar ? `<p class="erro-campo" style="color:#e74c3c;">${erroCarregar}</p>` : ""}
        <table class="consulta-tabela" id="tabelaConsulta">
            <thead>
                <tr>${config.colunas.map(c => `<th>${c.label}</th>`).join("")}</tr>
            </thead>
            <tbody>
                ${registros.length
                    ? registros.map(r => `<tr>${config.colunas.map(c => `<td>${r[c.campo] ?? "—"}</td>`).join("")}</tr>`).join("")
                    : `<tr><td colspan="${config.colunas.length}">Nenhum registro encontrado.</td></tr>`}
            </tbody>
        </table>
    `;

    document.getElementById("filtroConsulta").addEventListener("input", (e) => {
        const termo = e.target.value.trim().toLowerCase();
        document.querySelectorAll("#tabelaConsulta tbody tr").forEach(tr => {
            tr.style.display = tr.textContent.toLowerCase().includes(termo) ? "" : "none";
        });
    });
}

// ========================================
// Consultas antigas (dados mock), sem mudanças de comportamento
// ========================================
function renderizarConsultaMock(tipo, area) {
    const config = CONFIG_CONSULTAS_MOCK[tipo];
    if (!config) return;

    const linhas = config.linhas();

    area.innerHTML = `
        <div class="consulta-header">
            <h2>${config.titulo}</h2>
            <div class="consulta-filtro">
                <input type="search" id="filtroConsulta" placeholder="Filtrar resultados...">
            </div>
        </div>
        <table class="consulta-tabela" id="tabelaConsulta">
            <thead>
                <tr>${config.colunas.map(c => `<th>${c}</th>`).join("")}</tr>
            </thead>
            <tbody>
                ${linhas.length
                    ? linhas.map(linha => `<tr>${linha.map(v => `<td>${v}</td>`).join("")}</tr>`).join("")
                    : `<tr><td colspan="${config.colunas.length}">Nenhum registro encontrado.</td></tr>`}
            </tbody>
        </table>
    `;

    document.getElementById("filtroConsulta").addEventListener("input", (e) => {
        const termo = e.target.value.trim().toLowerCase();
        document.querySelectorAll("#tabelaConsulta tbody tr").forEach(tr => {
            tr.style.display = tr.textContent.toLowerCase().includes(termo) ? "" : "none";
        });
    });
}

function formatarData(dataISO) {
    const [ano, mes, dia] = dataISO.split("-");
    return `${dia}/${mes}/${ano}`;
}