document.addEventListener('DOMContentLoaded', () => {
    const quadro = document.querySelector('.modulo-quadro');
    const container = document.querySelector('.modulo-conteudo');
    const btnVoltar = document.getElementById('btn-voltar');
    const btnAvancar = document.getElementById('btn-avancar');
    const indicadorPagina = document.getElementById('indicador-pagina');

    const abaBtnTeoria = document.getElementById('aba-btn-teoria');
    const abaBtnExercicios = document.getElementById('aba-btn-exercicios');
    const painelTeoria = document.getElementById('painel-teoria');
    const painelExercicios = document.getElementById('painel-exercicios');
    const navAbas = document.querySelector('.modulo-abas');

    let barraProgressoTeoriaFill = null;
    let seloModuloConcluido = null;

    const nomeArquivoModulo = window.location.pathname.split('/').pop() || 'modulo';
    const matchModuloId = nomeArquivoModulo.match(/(modulo\d+)/i);
    const moduloAtualId = matchModuloId ? matchModuloId[1].toLowerCase() : null;

    if (navAbas) {
        const topoDuo = document.createElement('div');
        topoDuo.className = 'duo-licao-topo';
        topoDuo.innerHTML = `
            <a href="../index.html" class="duo-btn-sair" aria-label="Voltar para a árvore de módulos" title="Voltar para a trilha">← Trilha</a>
            <div class="duo-progresso-trilha" aria-hidden="true">
                <div class="duo-progresso-preenchimento" id="duo-progresso-fill"></div>
            </div>
            <span class="badge-modulo-concluido-pagina" id="badge-modulo-concluido-pagina" title="Módulo Concluído" style="display: none;">
                <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>
                <span class="sr-only">Módulo Concluído</span>
            </span>
        `;
        navAbas.parentNode.insertBefore(topoDuo, navAbas);
        barraProgressoTeoriaFill = topoDuo.querySelector('#duo-progresso-fill');
        seloModuloConcluido = topoDuo.querySelector('#badge-modulo-concluido-pagina');
    }

    function atualizarSeloModuloConcluido() {
        if (!seloModuloConcluido || !moduloAtualId) return;
        let concluido = false;
        try {
            const salvo = JSON.parse(localStorage.getItem(`${moduloAtualId}_questoes_concluidas`));
            concluido = Array.isArray(salvo) && salvo.length >= 20;
        } catch (_) {
            concluido = false;
        }
        seloModuloConcluido.style.display = concluido ? 'inline-flex' : 'none';
    }

    atualizarSeloModuloConcluido();

    function atualizarBarraTopo(percentual) {
        if (barraProgressoTeoriaFill) {
            const limpo = Math.max(6, Math.min(100, Math.round(percentual)));
            barraProgressoTeoriaFill.style.width = `${limpo}%`;
        }
    }

    window.atualizarBarraProgressoModulo = atualizarBarraTopo;

    function alternarAba(nomeAba) {
        const modoExercicios = nomeAba === 'exercicios';
        if (abaBtnTeoria && abaBtnExercicios && painelTeoria && painelExercicios) {
            abaBtnTeoria.classList.toggle('ativa', !modoExercicios);
            abaBtnTeoria.setAttribute('aria-selected', String(!modoExercicios));

            abaBtnExercicios.classList.toggle('ativa', modoExercicios);
            abaBtnExercicios.setAttribute('aria-selected', String(modoExercicios));

            painelTeoria.classList.toggle('ativo', !modoExercicios);
            painelExercicios.classList.toggle('ativo', modoExercicios);

            if (!modoExercicios && paginas.length > 0) {
                atualizarBarraTopo(((paginaAtual + 1) / paginas.length) * 100);
            } else if (modoExercicios) {
                const pilulasTotal = document.querySelectorAll('.pilula-questao').length || 20;
                const pilulasConcluidas = document.querySelectorAll('.pilula-questao.concluida').length;
                atualizarBarraTopo(pilulasConcluidas > 0 ? (pilulasConcluidas / pilulasTotal) * 100 : 8);
            }
        }
    }

    window.abrirAbaModulo = alternarAba;

    if (abaBtnTeoria) {
        abaBtnTeoria.addEventListener('click', () => alternarAba('teoria'));
    }
    if (abaBtnExercicios) {
        abaBtnExercicios.addEventListener('click', () => alternarAba('exercicios'));
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('etapa') === 'exercicios') {
        alternarAba('exercicios');
    }

    if (quadro && container) {
        let paginasExistentes = Array.from(container.querySelectorAll('.pagina'));
        const totalConfigurado = parseInt(quadro.dataset.paginas, 10);

        if (!isNaN(totalConfigurado) && totalConfigurado > 0) {
            while (paginasExistentes.length < totalConfigurado) {
                const novaPagina = document.createElement('section');
                novaPagina.className = 'pagina';
                novaPagina.innerHTML = `
                    <div class="teoria">
                        <div class="teoria-texto">
                            <p></p>
                        </div>
                        <div class="teoria-imagem"></div>
                    </div>
                `;
                container.appendChild(novaPagina);
                paginasExistentes.push(novaPagina);
            }

            if (paginasExistentes.length > totalConfigurado) {
                paginasExistentes.slice(totalConfigurado).forEach(p => p.remove());
            }
        }
    }

    const paginas = Array.from(document.querySelectorAll('.pagina'));
    let paginaAtual = 0;

    const chaveProgresso = 'progresso_' + nomeArquivoModulo;

    function salvarNoLocalStorage() {
        localStorage.setItem(chaveProgresso, JSON.stringify(paginaAtual));
        if (moduloAtualId && window.RaizFirebase && typeof window.RaizFirebase.salvarPaginaTeoriaModulo === 'function') {
            window.RaizFirebase.salvarPaginaTeoriaModulo(moduloAtualId, paginaAtual);
        }
    }

    function carregarDoLocalStorage() {
        try {
            const salvo = JSON.parse(localStorage.getItem(chaveProgresso));
            if (salvo !== null && !isNaN(salvo) && salvo >= 0 && salvo < paginas.length) {
                paginaAtual = Number(salvo);
            } else {
                paginaAtual = 0;
            }
        } catch (_) {
            paginaAtual = 0;
        }
    }

    function atualizarPagina() {
        paginas.forEach((pagina, index) => {
            pagina.classList.toggle('ativa', index === paginaAtual);
        });

        if (indicadorPagina) {
            indicadorPagina.textContent = `Página ${paginaAtual + 1} de ${paginas.length}`;
        }

        if (!painelExercicios || !painelExercicios.classList.contains('ativo')) {
            atualizarBarraTopo(((paginaAtual + 1) / Math.max(1, paginas.length)) * 100);
        }

        if (btnVoltar) {
            btnVoltar.style.visibility = paginaAtual === 0 ? 'hidden' : 'visible';
            btnVoltar.disabled = paginaAtual === 0;
        }

        if (btnAvancar) {
            if (paginaAtual === paginas.length - 1) {
                btnAvancar.textContent = painelExercicios ? 'Ir para Exercícios →' : 'Concluído';
            } else {
                btnAvancar.textContent = 'Avançar';
            }
        }
    }

    carregarDoLocalStorage();
    if (paginas.length > 0) {
        atualizarPagina();
    }

    window.addEventListener('raiz-progresso-atualizado', (ev) => {
        atualizarSeloModuloConcluido();
        if (ev && ev.detail && ev.detail.origem === 'local') return;
        carregarDoLocalStorage();
        if (paginas.length > 0) {
            atualizarPagina();
        }
    });

    if (btnVoltar) {
        btnVoltar.addEventListener('click', () => {
            if (paginaAtual > 0) {
                paginaAtual--;
                salvarNoLocalStorage();
                atualizarPagina();
            }
        });
    }

    if (btnAvancar) {
        btnAvancar.addEventListener('click', () => {
            if (paginaAtual < paginas.length - 1) {
                paginaAtual++;
                salvarNoLocalStorage();
                atualizarPagina();
            } else if (painelExercicios) {
                alternarAba('exercicios');
            }
        });
    }

    document.addEventListener('keydown', (evento) => {
        const tag = (evento.target && evento.target.tagName) ? evento.target.tagName.toLowerCase() : '';
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        if (painelTeoria && !painelTeoria.classList.contains('ativo')) return;

        if (evento.key === 'ArrowRight' && btnAvancar) {
            evento.preventDefault();
            btnAvancar.click();
        }

        if (evento.key === 'ArrowLeft' && btnVoltar && paginaAtual > 0) {
            evento.preventDefault();
            btnVoltar.click();
        }
    });
});
