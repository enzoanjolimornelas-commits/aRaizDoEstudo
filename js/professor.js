document.addEventListener('DOMContentLoaded', () => {
    const NOMES_MODULOS = [
        '1. Sistema Decimal',
        '2. Soma e Subtração',
        '3. Multiplicação e Divisão',
        '4. Expressões Numéricas',
        '5. Frações e Decimais',
        '6. Potências e Raízes',
        '7. Múltiplos e Divisores',
        '8. Álgebra e Equações',
        '9. Equações do 2º Grau',
        '10. Geometria Plana',
        '11. Funções I',
        '12. Porcentagem'
    ];
    const TOTAL_MODULOS_PROF = NOMES_MODULOS.length;
    const TOTAL_QUESTOES_PROF = TOTAL_MODULOS_PROF * 20;

    const elCarregando = document.getElementById('prof-estado-carregando');
    const elLogin = document.getElementById('prof-estado-login');
    const elRestrito = document.getElementById('prof-estado-restrito');
    const elDashboard = document.getElementById('prof-dashboard');
    const elAcoesTopo = document.getElementById('prof-acoes-topo');
    const elEmailAtual = document.getElementById('prof-email-atual');

    const btnLoginGoogle = document.getElementById('btn-prof-login-google');
    const btnTentarNovamente = document.getElementById('btn-prof-tentar-novamente');
    const btnAtualizar = document.getElementById('btn-prof-atualizar');
    const btnExportarCsv = document.getElementById('btn-prof-exportar-csv');

    const elKpiTotalAlunos = document.getElementById('kpi-total-alunos');
    const elKpiAlunosAtivos = document.getElementById('kpi-alunos-ativos');
    const elKpiMediaArvore = document.getElementById('kpi-media-arvore');
    const elKpiMediaQuestoes = document.getElementById('kpi-media-questoes');
    const elKpiTotalModulos = document.getElementById('kpi-total-modulos');
    const elKpiArvoreCompleta = document.getElementById('kpi-arvore-completa');
    const elKpiMelhorNormal = document.getElementById('kpi-melhor-normal');
    const elKpiMelhorDificil = document.getElementById('kpi-melhor-dificil');
    const elUltimaAtualizacao = document.getElementById('prof-ultima-atualizacao');

    const elModulosStats = document.getElementById('prof-modulos-estatisticas');
    const elListaAlunos = document.getElementById('prof-lista-alunos');
    const elContagemFiltrados = document.getElementById('prof-contagem-filtrados');
    const inputBusca = document.getElementById('prof-busca-aluno');
    const selectStatus = document.getElementById('prof-filtro-status');
    const selectOrdenacao = document.getElementById('prof-ordenacao');

    let alunosCarregados = [];
    let carregandoDados = false;

    function exibirEstado(estado) {
        if (elCarregando) elCarregando.style.display = estado === 'carregando' ? 'flex' : 'none';
        if (elLogin) elLogin.style.display = estado === 'login' ? 'flex' : 'none';
        if (elRestrito) elRestrito.style.display = estado === 'restrito' ? 'flex' : 'none';
        if (elDashboard) elDashboard.style.display = estado === 'dashboard' ? 'flex' : 'none';
        if (elAcoesTopo) elAcoesTopo.style.display = estado === 'dashboard' ? 'flex' : 'none';
    }

    function formatarPercentual(valor) {
        const arred = Math.round(valor * 10) / 10;
        return Number.isInteger(arred) ? `${arred}%` : `${arred.toFixed(1).replace('.', ',')}%`;
    }

    function formatarDataHora(ms) {
        if (!ms) return 'Sem data';
        try {
            return new Intl.DateTimeFormat('pt-BR', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            }).format(new Date(ms));
        } catch (_) {
            return 'Sem data';
        }
    }

    function renderizarKpis() {
        const total = alunosCarregados.length;
        let ativos = 0;
        let somaPercentual = 0;
        let somaQuestoes = 0;
        let somaModulosConcluidos = 0;
        let arvoreCompleta = 0;

        let melhorNormal = { nivel: 0, nome: '' };
        let melhorDificil = { nivel: 0, nome: '' };

        alunosCarregados.forEach((aluno) => {
            const resumo = aluno.resumoArvore;
            if (resumo.questoesConcluidasTotal > 0 || aluno.velocidade.saveNormal > 1 || aluno.velocidade.saveDificil > 1) {
                ativos += 1;
            }
            somaPercentual += resumo.percentualArvore;
            somaQuestoes += resumo.questoesConcluidasTotal;
            somaModulosConcluidos += resumo.modulosConcluidos;
            if (resumo.modulosConcluidos >= resumo.totalModulos) {
                arvoreCompleta += 1;
            }
            if (aluno.velocidade.saveNormal > melhorNormal.nivel) {
                melhorNormal = { nivel: aluno.velocidade.saveNormal, nome: aluno.nome };
            }
            if (aluno.velocidade.saveDificil > melhorDificil.nivel) {
                melhorDificil = { nivel: aluno.velocidade.saveDificil, nome: aluno.nome };
            }
        });

        const mediaPerc = total > 0 ? somaPercentual / total : 0;
        const mediaQ = total > 0 ? Math.round(somaQuestoes / total) : 0;

        if (elKpiTotalAlunos) elKpiTotalAlunos.textContent = String(total);
        if (elKpiAlunosAtivos) elKpiAlunosAtivos.textContent = `${ativos} com atividade registrada`;
        if (elKpiMediaArvore) elKpiMediaArvore.textContent = formatarPercentual(mediaPerc);
        if (elKpiMediaQuestoes) elKpiMediaQuestoes.textContent = `${mediaQ} de ${TOTAL_QUESTOES_PROF} questões em média`;
        if (elKpiTotalModulos) elKpiTotalModulos.textContent = String(somaModulosConcluidos);
        if (elKpiArvoreCompleta) elKpiArvoreCompleta.textContent = `${arvoreCompleta} concluíram 100% da árvore`;

        if (elKpiMelhorNormal) {
            elKpiMelhorNormal.textContent = melhorNormal.nivel > 1
                ? `Normal: Nível ${melhorNormal.nivel}`
                : 'Normal: Nível —';
        }
        if (elKpiMelhorDificil) {
            const nomeNormal = melhorNormal.nivel > 1 ? ` (${melhorNormal.nome.split(' ')[0]})` : '';
            const textoDificil = melhorDificil.nivel > 1
                ? `Difícil: Nível ${melhorDificil.nivel} (${melhorDificil.nome.split(' ')[0]})`
                : 'Difícil: Nível —';
            elKpiMelhorDificil.textContent = `${textoDificil}${nomeNormal ? ' • Topo Normal:' + nomeNormal : ''}`;
        }
        if (elUltimaAtualizacao) {
            elUltimaAtualizacao.textContent = `Atualizado às ${new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`;
        }
    }

    function renderizarEstatisticasModulos() {
        if (!elModulosStats) return;
        elModulosStats.innerHTML = '';
        const totalAlunos = alunosCarregados.length;

        for (let m = 1; m <= TOTAL_MODULOS_PROF; m++) {
            const modId = `modulo${m}`;
            let somaQuestoesMod = 0;
            let concluiramMod = 0;

            alunosCarregados.forEach((aluno) => {
                const mod = aluno.resumoArvore.modulos[modId];
                if (mod) {
                    somaQuestoesMod += mod.concluidas;
                    if (mod.concluido) concluiramMod += 1;
                }
            });

            const mediaQuestoes = totalAlunos > 0 ? somaQuestoesMod / totalAlunos : 0;
            const percMedio = totalAlunos > 0 ? (mediaQuestoes / 20) * 100 : 0;

            const linha = document.createElement('div');
            linha.className = 'prof-mod-stat-linha';

            const topo = document.createElement('div');
            topo.className = 'prof-mod-stat-topo';

            const nomeEl = document.createElement('strong');
            nomeEl.textContent = NOMES_MODULOS[m - 1];

            const dadosEl = document.createElement('span');
            dadosEl.textContent = `${formatarPercentual(percMedio)} médio • ${concluiramMod}/${totalAlunos} concluíram`;

            topo.appendChild(nomeEl);
            topo.appendChild(dadosEl);

            const trilha = document.createElement('div');
            trilha.className = 'prof-mod-stat-trilha';
            const barra = document.createElement('div');
            barra.className = 'prof-mod-stat-barra';
            barra.style.width = `${Math.min(100, Math.max(0, percMedio))}%`;
            trilha.appendChild(barra);

            linha.appendChild(topo);
            linha.appendChild(trilha);
            elModulosStats.appendChild(linha);
        }
    }

    function obterAlunosFiltrados() {
        const termo = (inputBusca ? inputBusca.value : '').trim().toLowerCase();
        const status = selectStatus ? selectStatus.value : 'todos';
        const ordem = selectOrdenacao ? selectOrdenacao.value : 'progresso_desc';

        const filtrados = alunosCarregados.filter((aluno) => {
            if (termo) {
                const bateNome = aluno.nome.toLowerCase().includes(termo);
                const bateEmail = aluno.email.toLowerCase().includes(termo);
                if (!bateNome && !bateEmail) return false;
            }

            const resumo = aluno.resumoArvore;
            if (status === 'concluidos' && resumo.modulosConcluidos < resumo.totalModulos) return false;
            if (status === 'andamento' && (resumo.questoesConcluidasTotal === 0 || resumo.modulosConcluidos >= resumo.totalModulos)) return false;
            if (status === 'nao_iniciados' && resumo.questoesConcluidasTotal > 0) return false;

            return true;
        });

        filtrados.sort((a, b) => {
            switch (ordem) {
                case 'progresso_asc':
                    return a.resumoArvore.questoesConcluidasTotal - b.resumoArvore.questoesConcluidasTotal;
                case 'nome_asc':
                    return a.nome.localeCompare(b.nome, 'pt-BR');
                case 'normal_desc':
                    return (b.velocidade.saveNormal || 0) - (a.velocidade.saveNormal || 0);
                case 'dificil_desc':
                    return (b.velocidade.saveDificil || 0) - (a.velocidade.saveDificil || 0);
                case 'recente_desc':
                    return (b.atualizadoEmMs || 0) - (a.atualizadoEmMs || 0);
                case 'progresso_desc':
                default:
                    return b.resumoArvore.questoesConcluidasTotal - a.resumoArvore.questoesConcluidasTotal;
            }
        });

        return filtrados;
    }

    function renderizarListaAlunos() {
        if (!elListaAlunos) return;
        const lista = obterAlunosFiltrados();
        if (elContagemFiltrados) elContagemFiltrados.textContent = String(lista.length);
        elListaAlunos.innerHTML = '';

        if (lista.length === 0) {
            const vazio = document.createElement('p');
            vazio.className = 'prof-lista-vazia';
            vazio.textContent = alunosCarregados.length === 0
                ? 'Nenhum aluno autenticado ainda salvou progresso no Firestore.'
                : 'Nenhum aluno encontrado com os filtros selecionados.';
            elListaAlunos.appendChild(vazio);
            return;
        }

        lista.forEach((aluno) => {
            const resumo = aluno.resumoArvore;
            const card = document.createElement('article');
            card.className = 'prof-aluno-card';

            const topo = document.createElement('div');
            topo.className = 'prof-aluno-topo';

            const ident = document.createElement('div');
            ident.className = 'prof-aluno-identidade';

            const inicial = (aluno.nome && aluno.nome.trim()[0] ? aluno.nome.trim()[0] : 'A').toUpperCase();
            if (aluno.foto) {
                const img = document.createElement('img');
                img.className = 'prof-aluno-avatar';
                img.src = aluno.foto;
                img.alt = '';
                img.width = 40;
                img.height = 40;
                img.referrerPolicy = 'no-referrer';
                img.addEventListener('error', () => {
                    const span = document.createElement('span');
                    span.className = 'prof-aluno-avatar prof-aluno-avatar-inicial';
                    span.textContent = inicial;
                    img.replaceWith(span);
                });
                ident.appendChild(img);
            } else {
                const span = document.createElement('span');
                span.className = 'prof-aluno-avatar prof-aluno-avatar-inicial';
                span.textContent = inicial;
                ident.appendChild(span);
            }

            const textosIdent = document.createElement('div');
            textosIdent.className = 'prof-aluno-textos';
            const nomeEl = document.createElement('strong');
            nomeEl.textContent = aluno.nome;
            const emailEl = document.createElement('span');
            emailEl.textContent = aluno.email ? `${aluno.email} • Última atividade: ${formatarDataHora(aluno.atualizadoEmMs)}` : `Última atividade: ${formatarDataHora(aluno.atualizadoEmMs)}`;
            textosIdent.appendChild(nomeEl);
            textosIdent.appendChild(emailEl);
            ident.appendChild(textosIdent);

            const badgesVel = document.createElement('div');
            badgesVel.className = 'prof-aluno-recordes';

            const recNormalBadge = document.createElement('span');
            recNormalBadge.className = 'prof-badge-recorde normal';
            recNormalBadge.textContent = aluno.velocidade.saveNormal > 1
                ? `Normal: Nível ${aluno.velocidade.saveNormal}`
                : 'Normal: —';

            const recDificilBadge = document.createElement('span');
            recDificilBadge.className = 'prof-badge-recorde dificil';
            recDificilBadge.textContent = aluno.velocidade.saveDificil > 1
                ? `Difícil: Nível ${aluno.velocidade.saveDificil}`
                : 'Difícil: —';

            badgesVel.appendChild(recNormalBadge);
            badgesVel.appendChild(recDificilBadge);

            topo.appendChild(ident);
            topo.appendChild(badgesVel);

            const barraBox = document.createElement('div');
            barraBox.className = 'prof-aluno-progresso-box';

            const barraInfo = document.createElement('div');
            barraInfo.className = 'prof-aluno-progresso-info';
            const textoProg = document.createElement('span');
            textoProg.textContent = `${resumo.modulosConcluidos} de ${resumo.totalModulos} módulos concluídos • ${resumo.questoesConcluidasTotal} de ${resumo.totalQuestoes} questões`;
            const percEl = document.createElement('strong');
            percEl.textContent = resumo.percentualFormatado;
            barraInfo.appendChild(textoProg);
            barraInfo.appendChild(percEl);

            const trilha = document.createElement('div');
            trilha.className = 'prof-aluno-trilha';
            const fill = document.createElement('div');
            fill.className = 'prof-aluno-barra';
            fill.style.width = `${Math.min(100, Math.max(0, resumo.percentualArvore))}%`;
            trilha.appendChild(fill);

            barraBox.appendChild(barraInfo);
            barraBox.appendChild(trilha);

            const gradeModulos = document.createElement('div');
            gradeModulos.className = 'prof-aluno-modulos-grade';

            for (let m = 1; m <= TOTAL_MODULOS_PROF; m++) {
                const mod = resumo.modulos[`modulo${m}`];
                const chip = document.createElement('span');
                chip.className = 'prof-mod-chip';
                if (mod.concluido) chip.classList.add('concluido');
                else if (mod.concluidas > 0) chip.classList.add('andamento');
                chip.title = `${NOMES_MODULOS[m - 1]}: ${mod.concluidas}/${mod.total} questões (${mod.percentual}%)`;
                chip.textContent = mod.concluido ? `M${m} ✓` : `M${m} (${mod.concluidas}/20)`;
                gradeModulos.appendChild(chip);
            }

            const detalhes = document.createElement('details');
            detalhes.className = 'prof-aluno-detalhes';
            const sumario = document.createElement('summary');
            sumario.textContent = `Ver detalhamento dos ${TOTAL_MODULOS_PROF} módulos`;
            detalhes.appendChild(sumario);

            const listaDetalhes = document.createElement('div');
            listaDetalhes.className = 'prof-detalhes-grid';
            for (let m = 1; m <= TOTAL_MODULOS_PROF; m++) {
                const mod = resumo.modulos[`modulo${m}`];
                const itemDet = document.createElement('div');
                itemDet.className = 'prof-detalhe-item';

                const tituloMod = document.createElement('strong');
                tituloMod.textContent = NOMES_MODULOS[m - 1];

                const infoMod = document.createElement('span');
                infoMod.textContent = `${mod.concluidas}/${mod.total} questões (${mod.percentual}%) • Página teoria: ${mod.paginaTeoria + 1}`;

                itemDet.appendChild(tituloMod);
                itemDet.appendChild(infoMod);
                listaDetalhes.appendChild(itemDet);
            }
            detalhes.appendChild(listaDetalhes);

            card.appendChild(topo);
            card.appendChild(barraBox);
            card.appendChild(gradeModulos);
            card.appendChild(detalhes);
            elListaAlunos.appendChild(card);
        });
    }

    function escaparCsv(valor) {
        const str = String(valor ?? '');
        if (/[;"\n\r]/.test(str)) {
            return `"${str.replace(/"/g, '""')}"`;
        }
        return str;
    }

    function exportarCsv() {
        const lista = obterAlunosFiltrados();
        const cabecalho = [
            'Nome',
            'E-mail',
            'Progresso Árvore (%)',
            'Módulos Concluídos',
            `Questões Concluídas (de ${TOTAL_QUESTOES_PROF})`,
            'Recorde Normal',
            'Recorde Difícil',
            ...NOMES_MODULOS.map((n) => `${n} (de 20)`),
            'Última Atualização'
        ];

        const linhas = [cabecalho.map(escaparCsv).join(';')];
        lista.forEach((aluno) => {
            const r = aluno.resumoArvore;
            const colunasMod = [];
            for (let m = 1; m <= TOTAL_MODULOS_PROF; m++) {
                colunasMod.push(r.modulos[`modulo${m}`].concluidas);
            }
            const linha = [
                aluno.nome,
                aluno.email,
                String(r.percentualArvore).replace('.', ','),
                r.modulosConcluidos,
                r.questoesConcluidasTotal,
                aluno.velocidade.saveNormal > 1 ? aluno.velocidade.saveNormal : 0,
                aluno.velocidade.saveDificil > 1 ? aluno.velocidade.saveDificil : 0,
                ...colunasMod,
                formatarDataHora(aluno.atualizadoEmMs)
            ];
            linhas.push(linha.map(escaparCsv).join(';'));
        });

        const conteudo = '\uFEFF' + linhas.join('\r\n');
        const blob = new Blob([conteudo], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `progresso_alunos_raiz_do_estudo_${new Date().toISOString().slice(0, 10)}.csv`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    async function carregarPainelProfessor() {
        if (carregandoDados) return;
        if (!window.RaizFirebase || typeof window.RaizFirebase.listarTodosUsuariosProfessor !== 'function') {
            exibirEstado('carregando');
            return;
        }

        const usuario = window.RaizFirebase.obterUsuarioAtual();
        if (!usuario) {
            alunosCarregados = [];
            exibirEstado('login');
            return;
        }

        carregandoDados = true;
        exibirEstado('carregando');

        try {
            alunosCarregados = await window.RaizFirebase.listarTodosUsuariosProfessor();
            renderizarKpis();
            renderizarEstatisticasModulos();
            renderizarListaAlunos();
            exibirEstado('dashboard');
        } catch (erro) {
            console.error('[Professor] Erro ao carregar dados dos alunos:', erro);
            if (erro && erro.code === 'permission-denied') {
                if (elEmailAtual) elEmailAtual.textContent = usuario.email || usuario.uid;
                exibirEstado('restrito');
            } else {
                if (elEmailAtual) elEmailAtual.textContent = usuario.email || usuario.uid;
                exibirEstado('restrito');
            }
        } finally {
            carregandoDados = false;
        }
    }

    if (btnLoginGoogle) {
        btnLoginGoogle.addEventListener('click', () => {
            if (window.RaizFirebase && typeof window.RaizFirebase.entrarComGoogle === 'function') {
                window.RaizFirebase.entrarComGoogle();
            }
        });
    }

    if (btnTentarNovamente) {
        btnTentarNovamente.addEventListener('click', carregarPainelProfessor);
    }

    if (btnAtualizar) {
        btnAtualizar.addEventListener('click', carregarPainelProfessor);
    }

    if (btnExportarCsv) {
        btnExportarCsv.addEventListener('click', exportarCsv);
    }

    if (inputBusca) inputBusca.addEventListener('input', renderizarListaAlunos);
    if (selectStatus) selectStatus.addEventListener('change', renderizarListaAlunos);
    if (selectOrdenacao) selectOrdenacao.addEventListener('change', renderizarListaAlunos);

    window.addEventListener('raiz-progresso-atualizado', (ev) => {
        if (ev && ev.detail && ev.detail.origem === 'local') return;
        carregarPainelProfessor();
    });

    window.addEventListener('raiz-firebase-pronto', () => {
        if (window.RaizFirebase && window.RaizFirebase.obterUsuarioAtual()) {
            carregarPainelProfessor();
        }
    });
});
