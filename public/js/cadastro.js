const CONFIG_CADASTROS = {

        alunos: {
        titulo: "Alunos",
        api: true,
        endpoint: "/alunos",
        idField: "idAluno",
        campos: [
            { id: "nomeAluno", label: "Nome completo", tipo: "text" },
            { id: "cpfAluno", label: "CPF (somente números)", tipo: "text" },
            { id: "emailAluno", label: "E-mail", tipo: "email" },
            { id: "telefoneAluno", label: "Telefone", tipo: "text" },
            { id: "senhaAluno", label: "Senha (opcional, mín. 8 caracteres)", tipo: "password", opcional: true, ocultarTabela: true }
        ]
    },
    
    
    
    cursos: {
        titulo: "Cursos",
        api: true,
        endpoint: "/cursos",
        idField: "idCurso",
        campos: [
            { id: "nomeCurso", label: "Nome do curso", tipo: "text" },
            { id: "modalidadeCurso", label: "Modalidade", tipo: "text" },
            { id: "cargahorariaCurso", label: "Carga horária (h)", tipo: "number" }
        ]
    },
    instrutores: {
        titulo: "Instrutores",
        api: true,
        endpoint: "/instrutores",
        idField: "idInstrutor",
        campos: [
            { id: "nomeInstrutor", label: "Nome completo", tipo: "text" },
            { id: "cpfInstrutor", label: "CPF (somente números)", tipo: "text" },
            { id: "emailInstrutor", label: "E-mail", tipo: "email" },
            { id: "telefoneInstrutor", label: "Telefone", tipo: "text" },
            { id: "areaInstrutor", label: "Área", tipo: "text" },
            { id: "senhaInstrutor", label: "Senha (opcional, mín. 8 caracteres)", tipo: "password", opcional: true, ocultarTabela: true }
        ]
    },
    salas: {
        titulo: "Salas",
        api: true,
        endpoint: "/salas",
        idField: "idSala",
        campos: [
            { id: "nomeSala", label: "Nome da sala", tipo: "text" },
            { id: "capacidadeSala", label: "Capacidade", tipo: "number" },
            { id: "tipoAula", label: "Tipo", tipo: "text" },
            { id: "blocoandarAula", label: "Bloco/Andar", tipo: "text" }
        ]
    },
    modalidades: {
        titulo: "Modalidades",
        campos: [{ id: "nome", label: "Nome da modalidade", tipo: "text" }]
    },
    areas: {
        titulo: "Áreas",
        campos: [{ id: "nome", label: "Nome da área", tipo: "text" }]
    },
    turmas: {
        titulo: "Turmas",
        api: true,
        endpoint: "/turmas",
        idField: "idTurma",
        campos: [
            { id: "codigoTurma", label: "Código da turma", tipo: "number" },
            { id: "turnoTurma", label: "Turno", tipo: "text" },
            { id: "datainicioTurma", label: "Data de início", tipo: "date" },
            { id: "datafimTurma", label: "Data de fim", tipo: "date" }
        ]
    },
    materias: {
        titulo: "Matérias",
        api: true,
        endpoint: "/materias",
        idField: "idMateria",
        campos: [
            { id: "siglaMateria", label: "Sigla", tipo: "text", opcional: true },
            { id: "nomeMateria", label: "Nome da matéria", tipo: "text" },
            { id: "cargahorariaMateria", label: "Carga horária (HH:MM:SS)", tipo: "text", opcional: true },
            { id: "ementaMateria", label: "Ementa", tipo: "text", opcional: true }
        ]
    },
    aulas: {
        titulo: "Aulas",
        api: true,
        endpoint: "/aulas",
        idField: "idAula",
        campos: [
            {
                id: "Turma_idTurma", label: "Turma", tipo: "select", opcional: true,
                fonte: "/turmas", campoValor: "idTurma", campoTexto: "codigoTurma",
                exibirComo: "turma"
            },
            {
                id: "Materia_idMateria", label: "Matéria", tipo: "select", opcional: true,
                fonte: "/materias", campoValor: "idMateria", campoTexto: "nomeMateria",
                exibirComo: "materia"
            },
            { id: "dataAula", label: "Data", tipo: "date" },
            { id: "horarioinicioAula", label: "Horário de início", tipo: "time", opcional: true },
            { id: "horariofimAula", label: "Horário de fim", tipo: "time", opcional: true },
            { id: "tipoAula", label: "Tipo (ex.: Teórica, Prática)", tipo: "text", opcional: true }
        ]
    },
    feriados: {
        titulo: "Feriados",
        campos: [
            { id: "data", label: "Data", tipo: "date" },
            { id: "descricao", label: "Descrição", tipo: "text" }
        ]
    },
    atividades: {
        titulo: "Atividades",
        campos: [
            { id: "nome", label: "Nome da atividade", tipo: "text" },
            { id: "turma", label: "Turma", tipo: "text" },
            { id: "data", label: "Data", tipo: "date" }
        ]
    }
};

const CHAVE_STORAGE_CADASTRO = "netnucleo_cadastros";

document.addEventListener("DOMContentLoaded", () => {
    Sessao.exigirLogin();
    preencherTopbar();

    const botoes = document.querySelectorAll(".cad-menu");
    const area = document.getElementById("areaCadastro");

    botoes.forEach(botao => {
        botao.addEventListener("click", () => {
            botoes.forEach(b => b.classList.remove("ativo"));
            botao.classList.add("ativo");
            renderizarCadastro(botao.dataset.cadastro, area);
        });
    });
});

function obterDadosStorage() {
    const dados = localStorage.getItem(CHAVE_STORAGE_CADASTRO);
    return dados ? JSON.parse(dados) : {};
}

function salvarDadosStorage(dados) {
    localStorage.setItem(CHAVE_STORAGE_CADASTRO, JSON.stringify(dados));
}

function obterRegistrosLocais(tipo) {
    const storage = obterDadosStorage();
    if (storage[tipo]) return storage[tipo];
    return (DB[tipo] || []).slice();
}

async function carregarRegistros(tipo, config) {
    if (config.api) {
        const resposta = await apiFetch(config.endpoint);
        return (resposta && resposta.data) ? resposta.data : [];
    }
    return obterRegistrosLocais(tipo);
}

// Carrega, para cada campo do tipo "select" (ex.: Turma, Matéria de
// uma Aula), a lista de opções vindas da API, pra montar o <select>
// com nome em vez de pedir o ID de cabeça.
async function carregarOpcoesSelects(config) {
    const mapa = {};
    for (const campo of config.campos) {
        if (campo.tipo !== "select" || !campo.fonte) continue;
        try {
            const resposta = await apiFetch(campo.fonte + "?per_page=100");
            mapa[campo.id] = resposta.data ?? resposta;
        } catch (erro) {
            mapa[campo.id] = [];
        }
    }
    return mapa;
}

function gerarCampoFormulario(campo, opcoesPorCampo) {
    if (campo.tipo === "select") {
        const opcoes = opcoesPorCampo[campo.id] || [];
        return `
            <select id="campo_${campo.id}" name="${campo.id}" ${campo.opcional ? "" : "required"}>
                <option value="">Selecione...</option>
                ${opcoes.map(o => `<option value="${o[campo.campoValor]}">${o[campo.campoTexto]}</option>`).join("")}
            </select>
        `;
    }
    return `<input type="${campo.tipo}" id="campo_${campo.id}" name="${campo.id}" ${campo.opcional ? "" : "required"}>`;
}

async function renderizarCadastro(tipo, area) {
    const config = CONFIG_CADASTROS[tipo];
    if (!config || !area) return;

    area.innerHTML = `<p>Carregando...</p>`;

    let registros = [];
    let erroCarregar = "";
    let opcoesPorCampo = {};

    try {
        [registros, opcoesPorCampo] = await Promise.all([
            carregarRegistros(tipo, config),
            carregarOpcoesSelects(config)
        ]);
    } catch (erro) {
        erroCarregar = "Não foi possível carregar os dados do servidor.";
    }

    // idEmEdicao guarda o registro que está sendo editado no momento.
    // Enquanto for null, o formulário funciona no modo "cadastrar novo".
    let idEmEdicao = null;

    area.innerHTML = `
        <div class="cadastro-header">
            <h2>${config.titulo}</h2>
        </div>

        ${erroCarregar ? `<p class="erro-campo" style="color:#e74c3c;">${erroCarregar}</p>` : ""}
        <div id="mensagemCadastro"></div>

        <form class="cadastro-form" id="formCadastro">
            ${config.campos.map(c => `
                <div class="form-group">
                    <label for="campo_${c.id}">${c.label}</label>
                    ${gerarCampoFormulario(c, opcoesPorCampo)}
                </div>
            `).join("")}
            <div class="form-acoes">
                <button type="submit" class="btn-salvar">Adicionar</button>
                <button type="button" class="btn-cancelar-edicao" style="display:none;">Cancelar edição</button>
            </div>
        </form>

        <table class="cadastro-tabela" id="tabelaCadastro">
            <thead>
                <tr>
                    ${config.campos.filter(c => !c.ocultarTabela).map(c => `<th>${c.label}</th>`).join("")}
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
                ${gerarLinhasTabela(registros, config)}
            </tbody>
        </table>
    `;

    const form = document.getElementById("formCadastro");
    const botaoSalvar = form.querySelector(".btn-salvar");
    const botaoCancelar = form.querySelector(".btn-cancelar-edicao");
    const mensagemDiv = document.getElementById("mensagemCadastro");
    const idKey = config.api ? config.idField : "id";

    function entrarModoEdicao(registro) {
        idEmEdicao = registro[idKey];

        config.campos.forEach(c => {
            const campo = document.getElementById(`campo_${c.id}`);
            if (!campo) return;
            // Campo de senha nunca vem preenchido: deixar em branco
            // significa "manter a senha atual".
            campo.value = (c.tipo === "password") ? "" : (registro[c.id] ?? "");
        });

        botaoSalvar.textContent = "Salvar edição";
        botaoCancelar.style.display = "inline-block";
        mensagemDiv.innerHTML = "";
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    function sairModoEdicao() {
        idEmEdicao = null;
        form.reset();
        botaoSalvar.textContent = "Adicionar";
        botaoCancelar.style.display = "none";
    }

    botaoCancelar.addEventListener("click", sairModoEdicao);

    form.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        const formData = new FormData(evento.target);
        const dadosFormulario = {};
        config.campos.forEach(c => {
            let valor = formData.get(c.id);
            // Campo opcional (ex.: senha) deixado em branco não é enviado:
            // ao cadastrar, o back-end aplica a senha padrão; ao editar,
            // a senha atual é mantida.
            if (c.opcional && !valor) return;

            // O <input type="time"> manda "HH:MM" (sem segundos), mas a
            // API espera "HH:MM:SS" (formato H:i:s). Completa com ":00"
            // se faltar os segundos.
            if (c.tipo === "time" && valor && valor.length === 5) {
                valor += ":00";
            }

            dadosFormulario[c.id] = valor;
        });

        mensagemDiv.innerHTML = "";

        if (config.api) {
            botaoSalvar.disabled = true;
            botaoSalvar.textContent = "Salvando...";
            try {
                if (idEmEdicao) {
                    await apiFetch(`${config.endpoint}/${idEmEdicao}`, {
                        method: "PUT",
                        body: JSON.stringify(dadosFormulario)
                    });
                } else {
                    await apiFetch(config.endpoint, {
                        method: "POST",
                        body: JSON.stringify(dadosFormulario)
                    });
                }
                sairModoEdicao();
                renderizarCadastro(tipo, area);
            } catch (erro) {
                const dados = erro.dados;
                let texto = (dados && dados.message) || "Erro ao salvar. Confira os dados e tente de novo.";
                if (dados && dados.errors) {
                    texto = Object.values(dados.errors).flat().join(" ");
                }
                mensagemDiv.innerHTML = `<p class="erro-campo" style="color:#e74c3c;">${texto}</p>`;
                botaoSalvar.disabled = false;
                botaoSalvar.textContent = idEmEdicao ? "Salvar edição" : "Adicionar";
            }
            return;
        }

        const storage = obterDadosStorage();
        const listaAtual = obterRegistrosLocais(tipo);

        if (idEmEdicao) {
            const indice = listaAtual.findIndex(r => r.id === idEmEdicao);
            if (indice !== -1) {
                listaAtual[indice] = { ...listaAtual[indice], ...dadosFormulario };
            }
        } else {
            dadosFormulario.id = Date.now();
            listaAtual.push(dadosFormulario);
        }

        storage[tipo] = listaAtual;
        salvarDadosStorage(storage);

        sairModoEdicao();
        renderizarCadastro(tipo, area);
    });

    area.querySelectorAll(".btn-editar").forEach(botao => {
        botao.addEventListener("click", () => {
            const registro = registros.find(r => String(r[idKey]) === String(botao.dataset.id));
            if (registro) entrarModoEdicao(registro);
        });
    });

    area.querySelectorAll(".btn-excluir").forEach(botao => {
        botao.addEventListener("click", async () => {
            if (config.api) {
                const id = botao.dataset.id;
                try {
                    await apiFetch(`${config.endpoint}/${id}`, { method: "DELETE" });
                    renderizarCadastro(tipo, area);
                } catch (erro) {
                    alert("Não foi possível excluir esse registro.");
                }
                return;
            }

            const id = Number(botao.dataset.id);
            const storage = obterDadosStorage();
            const listaAtual = obterRegistrosLocais(tipo).filter(r => r.id !== id);
            storage[tipo] = listaAtual;
            salvarDadosStorage(storage);
            renderizarCadastro(tipo, area);
        });
    });
}

function gerarLinhasTabela(registros, config) {
    const camposTabela = config.campos.filter(c => !c.ocultarTabela);
    const idKey = config.api ? config.idField : "id";
    if (!registros.length) {
        return `<tr><td colspan="${camposTabela.length + 1}">Nenhum registro cadastrado.</td></tr>`;
    }
    return registros.map(registro => `
        <tr>
            ${camposTabela.map(c => `<td>${registro[c.exibirComo || c.id] ?? "—"}</td>`).join("")}
            <td>
                <button type="button" class="btn-editar" data-id="${registro[idKey]}">Editar</button>
                <button type="button" class="btn-excluir" data-id="${registro[idKey]}">Excluir</button>
            </td>
        </tr>
    `).join("");
}