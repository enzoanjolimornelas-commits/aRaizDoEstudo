document.addEventListener('DOMContentLoaded', () => {
    let audioCtx = null;

    function tocarSom(tipo) {
        try {
            if (!audioCtx) {
                const AudioContextClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioContextClass) return;
                audioCtx = new AudioContextClass();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            const agora = audioCtx.currentTime;

            if (tipo === 'clique') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(350, agora);
                osc.frequency.exponentialRampToValueAtTime(520, agora + 0.06);
                gain.gain.setValueAtTime(0.12, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.07);
                osc.start(agora);
                osc.stop(agora + 0.07);
            } else if (tipo === 'passo') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, agora);
                osc.frequency.exponentialRampToValueAtTime(660, agora + 0.12);
                gain.gain.setValueAtTime(0.15, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.14);
                osc.start(agora);
                osc.stop(agora + 0.14);
            } else if (tipo === 'acerto') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523.25, agora);
                osc.frequency.exponentialRampToValueAtTime(880, agora + 0.15);
                gain.gain.setValueAtTime(0.2, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.22);
                osc.start(agora);
                osc.stop(agora + 0.22);
            } else if (tipo === 'erro') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(165, agora);
                osc.frequency.linearRampToValueAtTime(110, agora + 0.25);
                gain.gain.setValueAtTime(0.18, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.25);
                osc.start(agora);
                osc.stop(agora + 0.25);
            }
        } catch (_) {
        }
    }

    const avisoLateral = document.createElement('div');
    avisoLateral.classList.add('aviso-dificuldade');
    avisoLateral.setAttribute('role', 'status');
    avisoLateral.setAttribute('aria-live', 'polite');
    document.body.appendChild(avisoLateral);

    let timerAviso = null;
    function mostrarAvisoLateral(titulo, mensagem, duracao = 5000) {
        clearTimeout(timerAviso);
        avisoLateral.innerHTML = `<h4>${titulo}</h4><p>${mensagem}</p>`;
        avisoLateral.classList.add('mostrar');
        timerAviso = setTimeout(() => {
            avisoLateral.classList.remove('mostrar');
        }, duracao);
    }

    const modalSite = document.createElement('div');
    modalSite.classList.add('modal-erro-overlay');
    modalSite.innerHTML = `
        <div class="modal-erro-conteudo" role="dialog" aria-modal="true" aria-labelledby="modal-modulo-titulo">
            <h3 id="modal-modulo-titulo">Ops! Vamos revisar!</h3>
            <p id="modal-texto-erro"></p>
            <div id="modal-dica-conteudo" class="modal-dica"></div>
            <div id="modal-estatisticas" class="modal-stats"></div>
            <button type="button" id="modal-btn-continuar">Entendi!</button>
        </div>
    `;
    document.body.appendChild(modalSite);

    const modalTitulo = document.getElementById('modal-modulo-titulo');
    const modalTexto = document.getElementById('modal-texto-erro');
    const modalDica = document.getElementById('modal-dica-conteudo');
    const modalStats = document.getElementById('modal-estatisticas');
    const modalBtnContinuar = document.getElementById('modal-btn-continuar');

    function abrirModalSite({ titulo, mensagem, dicaHTML, extraHTML, textoBotao = 'Entendi!' }) {
        if (modalTitulo) modalTitulo.textContent = titulo;
        if (modalTexto) modalTexto.innerHTML = mensagem;
        if (modalDica) {
            modalDica.style.display = dicaHTML ? 'block' : 'none';
            modalDica.innerHTML = dicaHTML || '';
        }
        if (modalStats) {
            modalStats.style.display = extraHTML ? 'block' : 'none';
            modalStats.innerHTML = extraHTML || '';
        }
        if (modalBtnContinuar) modalBtnContinuar.textContent = textoBotao;
        modalSite.classList.add('mostrar');
    }

    if (modalBtnContinuar) {
        modalBtnContinuar.addEventListener('click', () => {
            modalSite.classList.remove('mostrar');
        });
    }

    modalSite.addEventListener('click', (e) => {
        if (e.target === modalSite) {
            modalSite.classList.remove('mostrar');
        }
    });

    function formatarNumeroBR(num) {
        return Number(num).toLocaleString('pt-BR');
    }

    const btnCaminhoSoma = document.getElementById('btn-caminho-soma');
    const btnCaminhoMult = document.getElementById('btn-caminho-mult');
    const elPapelariaExplicacao = document.getElementById('papelaria-explicacao');

    if (btnCaminhoSoma && btnCaminhoMult && elPapelariaExplicacao) {
        btnCaminhoSoma.addEventListener('click', () => {
            btnCaminhoSoma.classList.add('caminho-ativo-errado');
            btnCaminhoMult.classList.remove('caminho-ativo-certo');
            elPapelariaExplicacao.innerHTML = '<strong>Não bate com a compra!</strong> Somar 2 + 3 primeiro faz parecer que você comprou 5 itens de R$ 4 (R$ 20), misturando os R$ 2 do caderno com a quantidade de canetas.';
            tocarSom('erro');
        });

        btnCaminhoMult.addEventListener('click', () => {
            btnCaminhoMult.classList.add('caminho-ativo-certo');
            btnCaminhoSoma.classList.remove('caminho-ativo-errado');
            elPapelariaExplicacao.innerHTML = '<strong>Fiel à compra!</strong> Multiplicamos primeiro as 3 canetas de R$ 4 (<strong>3 × 4 = 12</strong>) e depois somamos o caderno de R$ 2: <strong>2 + 12 = R$ 14</strong>. Por isso a multiplicação vem antes da adição!';
            tocarSom('acerto');
        });
    }

    const PASSOS_EXEMPLO_1 = [
        { conta: '20 − <span class="trecho-foco">12 ÷ 3</span> + 2 × 4', nota: 'Expressão inicial: entre ÷ e ×, a divisão aparece primeiro à esquerda' },
        { conta: '20 − 4 + <span class="trecho-foco">2 × 4</span>', nota: 'Passo 1: 12 ÷ 3 = 4. Agora fazemos a multiplicação' },
        { conta: '<span class="trecho-foco">20 − 4</span> + 8', nota: 'Passo 2: 2 × 4 = 8. Sobraram − e +: fazemos da esquerda para a direita' },
        { conta: '<span class="trecho-foco">16 + 8</span>', nota: 'Passo 3: 20 − 4 = 16. Falta apenas a soma final' },
        { conta: '<span class="trecho-foco">24</span>', nota: 'Passo 4: 16 + 8 = 24. Resultado final!' }
    ];

    const elExemplo1Linhas = document.getElementById('exemplo1-linhas');
    const btnEx1Passo = document.getElementById('btn-ex1-passo');
    const btnEx1Tudo = document.getElementById('btn-ex1-tudo');
    let qtdLinhasEx1 = 1;

    function renderizarExemplo1() {
        if (!elExemplo1Linhas) return;
        elExemplo1Linhas.innerHTML = '';
        for (let i = 0; i < qtdLinhasEx1; i++) {
            const linha = document.createElement('div');
            linha.className = 'caderno-passo-item';
            linha.innerHTML = `
                <span class="caderno-passo-conta">${PASSOS_EXEMPLO_1[i].conta}</span>
                <span class="caderno-passo-nota">${PASSOS_EXEMPLO_1[i].nota}</span>
            `;
            elExemplo1Linhas.appendChild(linha);
        }
        if (btnEx1Passo) {
            btnEx1Passo.textContent = qtdLinhasEx1 >= PASSOS_EXEMPLO_1.length ? 'Recomeçar exemplo' : 'Próximo passo';
        }
    }

    if (elExemplo1Linhas) {
        renderizarExemplo1();
        if (btnEx1Passo) {
            btnEx1Passo.addEventListener('click', () => {
                if (qtdLinhasEx1 >= PASSOS_EXEMPLO_1.length) {
                    qtdLinhasEx1 = 1;
                    tocarSom('clique');
                } else {
                    qtdLinhasEx1++;
                    tocarSom(qtdLinhasEx1 === PASSOS_EXEMPLO_1.length ? 'acerto' : 'passo');
                }
                renderizarExemplo1();
            });
        }
        if (btnEx1Tudo) {
            btnEx1Tudo.addEventListener('click', () => {
                qtdLinhasEx1 = PASSOS_EXEMPLO_1.length;
                tocarSom('acerto');
                renderizarExemplo1();
            });
        }
    }

    function tokenizarExpressao(texto) {
        const normalizado = texto
            .replace(/-/g, '−')
            .replace(/[*xX]/g, '×')
            .replace(/\//g, '÷');
        const tokens = [];
        let i = 0;
        while (i < normalizado.length) {
            const ch = normalizado[i];
            if (/\s/.test(ch)) {
                i++;
                continue;
            }
            if (/\d/.test(ch)) {
                let numStr = '';
                while (i < normalizado.length && /\d/.test(normalizado[i])) {
                    numStr += normalizado[i];
                    i++;
                }
                tokens.push({ tipo: 'num', valor: Number(numStr) });
                continue;
            }
            if (ch === '(' || ch === '[' || ch === '{') {
                tokens.push({ tipo: 'abre', s: ch });
                i++;
                continue;
            }
            if (ch === ')' || ch === ']' || ch === '}') {
                tokens.push({ tipo: 'fecha', s: ch });
                i++;
                continue;
            }
            if (ch === '+' || ch === '−' || ch === '×' || ch === '÷') {
                tokens.push({ tipo: 'op', op: ch });
                i++;
                continue;
            }
            i++;
        }
        return tokens;
    }

    function prioridadeOp(op) {
        return (op === '×' || op === '÷') ? 2 : 1;
    }

    function limparAgrupamentosUnitarios(lista) {
        const copia = lista.map(t => ({ ...t }));
        let mudou = true;
        while (mudou) {
            mudou = false;
            for (let i = 0; i <= copia.length - 3; i++) {
                if (copia[i].tipo === 'abre' && copia[i + 1].tipo === 'num' && copia[i + 2].tipo === 'fecha') {
                    copia.splice(i, 3, copia[i + 1]);
                    mudou = true;
                    break;
                }
            }
        }
        return copia;
    }

    function encontrarEscopoAtivo(tokens) {
        const pares = [
            { abre: '(', fecha: ')', nome: 'parênteses ( )' },
            { abre: '[', fecha: ']', nome: 'colchetes [ ]' },
            { abre: '{', fecha: '}', nome: 'chaves { }' }
        ];
        for (const par of pares) {
            const ini = tokens.findIndex(t => t.tipo === 'abre' && t.s === par.abre);
            if (ini !== -1) {
                const fim = tokens.findIndex((t, idx) => idx > ini && t.tipo === 'fecha' && t.s === par.fecha);
                if (fim !== -1) {
                    return { ini, fim, nome: par.nome, temBloco: true };
                }
            }
        }
        return { ini: 0, fim: tokens.length - 1, nome: '', temBloco: false };
    }

    function analisarExpressao(tokens) {
        if (tokens.length <= 1) return null;
        const escopo = encontrarEscopoAtivo(tokens);
        const opsNoEscopo = [];
        for (let i = escopo.ini; i <= escopo.fim; i++) {
            if (tokens[i].tipo === 'op') {
                opsNoEscopo.push(i);
            }
        }
        if (opsNoEscopo.length === 0) return null;
        const maxPrio = Math.max(...opsNoEscopo.map(i => prioridadeOp(tokens[i].op)));
        const indiceCorreto = opsNoEscopo.find(i => prioridadeOp(tokens[i].op) === maxPrio);
        return { escopo, maxPrio, indiceCorreto };
    }

    function explicarCliqueErrado(tokens, indiceClicado, analise) {
        const { escopo, maxPrio, indiceCorreto } = analise;
        const opCorretaTexto = `${tokens[indiceCorreto - 1].valor} ${tokens[indiceCorreto].op} ${tokens[indiceCorreto + 1].valor}`;

        if (escopo.temBloco && (indiceClicado < escopo.ini || indiceClicado > escopo.fim)) {
            return `Resolva primeiro o que está dentro dos ${escopo.nome} (${opCorretaTexto}) antes de fazer operações de fora!`;
        }

        const prioClicada = prioridadeOp(tokens[indiceClicado].op);
        if (prioClicada < maxPrio) {
            return `Prioridade das operações! Multiplicação e divisão vêm antes de adição e subtração: faça ${opCorretaTexto} primeiro.`;
        }

        return `Empate entre operações do mesmo nível! Resolva da esquerda para a direita, começando por ${opCorretaTexto}.`;
    }

    function executarOperacao(tokens, idxOp) {
        const a = tokens[idxOp - 1].valor;
        const b = tokens[idxOp + 1].valor;
        const op = tokens[idxOp].op;
        let res = 0;
        if (op === '+') res = a + b;
        else if (op === '−') res = a - b;
        else if (op === '×') res = a * b;
        else if (op === '÷') res = a / b;

        const limpos = tokens.map(t => ({ ...t, recemCriado: false }));
        const novos = [
            ...limpos.slice(0, idxOp - 1),
            { tipo: 'num', valor: res, recemCriado: true },
            ...limpos.slice(idxOp + 2)
        ];
        return limparAgrupamentosUnitarios(novos);
    }

    function criarCadernoInterativo(containerEl, opcoes = {}) {
        if (!containerEl) return null;

        let historico = [];

        function iniciar(expressaoStr, resolverTudo = false) {
            const inicial = limparAgrupamentosUnitarios(tokenizarExpressao(expressaoStr));
            historico = [{ tokens: inicial, opResolvida: null }];

            if (resolverTudo) {
                let atual = inicial;
                while (atual.length > 1) {
                    const analise = analisarExpressao(atual);
                    if (!analise) break;
                    historico[historico.length - 1].opResolvida = analise.indiceCorreto;
                    atual = executarOperacao(atual, analise.indiceCorreto);
                    historico.push({ tokens: atual, opResolvida: null });
                }
            }
            renderizar();
        }

        function renderizar() {
            containerEl.innerHTML = '';

            historico.forEach((etapa, idxLinha) => {
                const ehUltima = idxLinha === historico.length - 1;
                const concluido = ehUltima && etapa.tokens.length === 1;
                const linhaEl = document.createElement('div');
                linhaEl.className = 'linha-expressao';
                if (!ehUltima) linhaEl.classList.add('linha-passada');
                if (concluido) linhaEl.classList.add('linha-final');

                if (concluido) {
                    const spanRes = document.createElement('span');
                    spanRes.className = 'token-num token-resultado-final';
                    spanRes.textContent = `= ${formatarNumeroBR(etapa.tokens[0].valor)}`;
                    linhaEl.appendChild(spanRes);
                    containerEl.appendChild(linhaEl);
                    return;
                }

                let i = 0;
                while (i < etapa.tokens.length) {
                    if (!ehUltima && etapa.opResolvida !== null && i === etapa.opResolvida - 1) {
                        const grupo = document.createElement('span');
                        grupo.className = 'token-num token-resolvido';
                        grupo.textContent = `${etapa.tokens[i].valor} ${etapa.tokens[i + 1].op} ${etapa.tokens[i + 2].valor}`;
                        linhaEl.appendChild(grupo);
                        i += 3;
                        continue;
                    }

                    const tk = etapa.tokens[i];
                    if (tk.tipo === 'num') {
                        const s = document.createElement('span');
                        s.className = 'token-num' + (tk.recemCriado ? ' token-resolvido' : '');
                        s.textContent = formatarNumeroBR(tk.valor);
                        linhaEl.appendChild(s);
                    } else if (tk.tipo === 'abre' || tk.tipo === 'fecha') {
                        const s = document.createElement('span');
                        s.className = 'token-sinal-assoc';
                        s.textContent = tk.s;
                        linhaEl.appendChild(s);
                    } else if (tk.tipo === 'op') {
                        if (ehUltima) {
                            const indiceOp = i;
                            const btn = document.createElement('button');
                            btn.type = 'button';
                            btn.className = 'btn-operador';
                            btn.textContent = tk.op;
                            btn.setAttribute('aria-label', `Resolver operação ${tk.op}`);
                            btn.addEventListener('click', () => clicarOperador(indiceOp, btn));
                            linhaEl.appendChild(btn);
                        } else {
                            const s = document.createElement('span');
                            s.className = 'token-op-passado';
                            s.textContent = tk.op;
                            linhaEl.appendChild(s);
                        }
                    }
                    i++;
                }

                containerEl.appendChild(linhaEl);
            });
        }

        function clicarOperador(indiceOp, botaoEl) {
            const etapaAtual = historico[historico.length - 1];
            const analise = analisarExpressao(etapaAtual.tokens);
            if (!analise) return;

            if (indiceOp !== analise.indiceCorreto) {
                const motivo = explicarCliqueErrado(etapaAtual.tokens, indiceOp, analise);
                botaoEl.classList.add('op-erro');
                setTimeout(() => botaoEl.classList.remove('op-erro'), 650);
                tocarSom('erro');
                if (typeof opcoes.aoErrar === 'function') {
                    const contaClicada = `${etapaAtual.tokens[indiceOp - 1].valor} ${etapaAtual.tokens[indiceOp].op} ${etapaAtual.tokens[indiceOp + 1].valor}`;
                    opcoes.aoErrar(motivo, contaClicada);
                }
                return;
            }

            const a = etapaAtual.tokens[indiceOp - 1].valor;
            const b = etapaAtual.tokens[indiceOp + 1].valor;
            const op = etapaAtual.tokens[indiceOp].op;
            etapaAtual.opResolvida = indiceOp;
            const proximosTokens = executarOperacao(etapaAtual.tokens, indiceOp);
            const valorNovo = proximosTokens.find(t => t.recemCriado)?.valor;
            historico.push({ tokens: proximosTokens, opResolvida: null });
            renderizar();

            if (proximosTokens.length === 1) {
                tocarSom('acerto');
                if (typeof opcoes.aoConcluir === 'function') {
                    opcoes.aoConcluir(proximosTokens[0].valor);
                }
            } else {
                tocarSom('passo');
                if (typeof opcoes.aoAvancar === 'function') {
                    opcoes.aoAvancar(`${a} ${op} ${b} = ${valorNovo}`);
                }
            }
        }

        return { iniciar };
    }

    function montarResolvedorTeoria({ seletorId, cadernoId, dicaId, resetId, expressoes }) {
        const elSeletor = document.getElementById(seletorId);
        const elCaderno = document.getElementById(cadernoId);
        const elDica = document.getElementById(dicaId);
        const btnReset = document.getElementById(resetId);
        if (!elSeletor || !elCaderno) return;

        let indiceAtual = 0;

        const controlador = criarCadernoInterativo(elCaderno, {
            aoAvancar: (contaFeita) => {
                if (elDica) elDica.textContent = `Muito bem (${contaFeita})! Agora escolha a próxima operação da nova linha.`;
            },
            aoConcluir: (resultado) => {
                if (elDica) elDica.textContent = `Expressão concluída linha por linha! Resultado final: ${formatarNumeroBR(resultado)}.`;
                mostrarAvisoLateral('Expressão Resolvida!', `Você chegou ao resultado ${formatarNumeroBR(resultado)} seguindo a ordem correta.`);
            },
            aoErrar: (motivo) => {
                if (elDica) elDica.textContent = motivo;
                mostrarAvisoLateral('Atenção à Ordem!', motivo);
            }
        });

        function carregarExpressao(idx) {
            indiceAtual = idx;
            elSeletor.querySelectorAll('.seletor-expr-btn').forEach((b, i) => {
                b.classList.toggle('ativo', i === idx);
            });
            if (elDica) elDica.textContent = expressoes[idx].dica;
            controlador.iniciar(expressoes[idx].expr);
        }

        expressoes.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'seletor-expr-btn' + (idx === 0 ? ' ativo' : '');
            btn.textContent = item.expr;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                carregarExpressao(idx);
            });
            elSeletor.appendChild(btn);
        });

        if (btnReset) {
            btnReset.addEventListener('click', () => {
                tocarSom('clique');
                carregarExpressao(indiceAtual);
            });
        }

        carregarExpressao(0);
    }

    montarResolvedorTeoria({
        seletorId: 'seletor-sem-sinais',
        cadernoId: 'caderno-sem-sinais',
        dicaId: 'dica-sem-sinais',
        resetId: 'btn-reset-sem-sinais',
        expressoes: [
            { expr: '20 − 12 ÷ 3 + 2 × 4', dica: 'Procure × e ÷ primeiro e resolva da esquerda para a direita!' },
            { expr: '18 ÷ 3 × 2', dica: 'Empate entre ÷ e ×: quem vem primeiro da esquerda para a direita?' },
            { expr: '10 − 2 × 3', dica: 'Não pule para a subtração antes da multiplicação!' },
            { expr: '24 − 6 + 4 × 2', dica: 'Comece pela multiplicação e depois resolva da esquerda para a direita.' }
        ]
    });

    montarResolvedorTeoria({
        seletorId: 'seletor-com-sinais',
        cadernoId: 'caderno-com-sinais',
        dicaId: 'dica-com-sinais',
        resetId: 'btn-reset-com-sinais',
        expressoes: [
            { expr: '(15 − 7) × 3 + 6', dica: 'Resolva os parênteses ( ) primeiro!' },
            { expr: '[20 − (4 + 2 × 3)] ÷ 2', dica: 'Dentro dos parênteses, lembre-se da Dica de Ouro: × vem antes de +!' },
            { expr: '{30 − [4 + (8 ÷ 2 + 1) × 2]} + 5', dica: 'De dentro para fora: ( ) primeiro, depois [ ] e por último { }!' }
        ]
    });

    document.querySelectorAll('#checagem-modulo4 .checagem-item').forEach(item => {
        const correta = item.dataset.correta;
        const feedback = item.querySelector('.checagem-feedback');
        item.querySelectorAll('.checagem-opcao').forEach(opcao => {
            opcao.addEventListener('click', () => {
                const acertou = opcao.dataset.opcao === correta;
                item.querySelectorAll('.checagem-opcao').forEach(o => o.classList.remove('opcao-errada'));
                opcao.classList.add(acertou ? 'opcao-correta' : 'opcao-errada');
                if (acertou) {
                    item.querySelectorAll('.checagem-opcao').forEach(o => { o.disabled = true; });
                }
                if (feedback) {
                    feedback.textContent = acertou ? feedback.dataset.certo : feedback.dataset.errado;
                    feedback.classList.toggle('checagem-certo', acertou);
                    feedback.classList.toggle('checagem-errado', !acertou);
                }
                tocarSom(acertou ? 'acerto' : 'erro');
            });
        });
    });

    const QUESTOES_MODULO4 = [
        {
            id: 1,
            categoria: 'Passo a Passo no Caderno',
            modo: 'passo',
            expressao: '2 + 3 × 4',
            respostaCorreta: 14,
            dicaPasso: 'Clique no operador que deve ser calculado primeiro na compra do caderno e das 3 canetas!',
            enunciado: 'Resolva a expressão da papelaria <strong>2 + 3 × 4</strong> clicando na operação correta em cada linha do caderno.',
            explicacaoAcerto: 'Perfeito! Multiplicamos 3 × 4 = 12 primeiro e depois somamos 2 + 12 = 14.',
            dicaErro: 'Sem parênteses, a multiplicação (3 × 4) sempre vem antes da adição (2 + 12).'
        },
        {
            id: 2,
            categoria: 'Evitando Armadilhas',
            modo: 'multipla',
            quadroExpressao: '10 − 2 × 3',
            enunciado: 'Por que o resultado correto de <strong>10 − 2 × 3</strong> é <strong>4</strong>, e não <strong>24</strong>?',
            opcoes: [
                'Porque toda conta deve ser feita de trás para a frente',
                'Porque a subtração só é feita quando o número é par',
                'Porque devemos multiplicar 2 × 3 = 6 antes de subtrair: 10 − 6 = 4',
                'Porque o sinal de menos transforma a multiplicação em divisão'
            ],
            respostaCorreta: 'Porque devemos multiplicar 2 × 3 = 6 antes de subtrair: 10 − 6 = 4',
            explicacaoAcerto: 'Exato! Nunca pulamos para a subtração antes da multiplicação: 2 × 3 = 6 e 10 − 6 = 4.',
            dicaErro: 'Fazer 10 − 2 = 8 antes de multiplicar desrespeita a prioridade. Faça primeiro 2 × 3 = 6 e depois 10 − 6 = 4.'
        },
        {
            id: 3,
            categoria: 'Empate de Operações',
            modo: 'passo',
            expressao: '18 ÷ 3 × 2',
            respostaCorreta: 12,
            dicaPasso: 'Divisão e multiplicação têm o mesmo nível! Clique na que deve vir primeiro.',
            enunciado: 'Resolva no caderno a expressão <strong>18 ÷ 3 × 2</strong> clicando em uma operação por vez.',
            explicacaoAcerto: 'Muito bem! No empate entre ÷ e ×, fazemos da esquerda para a direita: 18 ÷ 3 = 6 e 6 × 2 = 12.',
            dicaErro: 'Divisão e multiplicação têm a mesma prioridade. Resolva a que aparece primeiro da esquerda para a direita: 18 ÷ 3 = 6.'
        },
        {
            id: 4,
            categoria: 'Ordem das Operações',
            modo: 'teclado',
            quadroExpressao: '15 + 20 ÷ 5 − 3',
            respostaCorreta: 16,
            enunciado: 'Calcule o valor da expressão <strong>15 + 20 ÷ 5 − 3</strong>:',
            explicacaoAcerto: 'Correto! Primeiro 20 ÷ 5 = 4; depois da esquerda para a direita: 15 + 4 = 19 e 19 − 3 = 16.',
            dicaErro: 'Comece pela divisão: 20 ÷ 5 = 4. A expressão vira 15 + 4 − 3. Daí 15 + 4 = 19 e 19 − 3 = 16.'
        },
        {
            id: 5,
            categoria: 'Empate entre − e +',
            modo: 'multipla',
            quadroExpressao: '25 − 10 + 5',
            enunciado: 'Na expressão <strong>25 − 10 + 5</strong>, qual conta fazemos primeiro e qual é o resultado final?',
            opcoes: [
                '10 + 5 = 15 primeiro, resultando em 25 − 15 = 10',
                '25 − 10 = 15 primeiro (da esquerda para a direita), resultando em 15 + 5 = 20',
                '25 + 5 = 30 primeiro, resultando em 40',
                'Tanto faz a ordem, o resultado é sempre 10'
            ],
            respostaCorreta: '25 − 10 = 15 primeiro (da esquerda para a direita), resultando em 15 + 5 = 20',
            explicacaoAcerto: 'Isso mesmo! Adição e subtração têm a mesma prioridade: resolvemos da esquerda para a direita (25 − 10 = 15, e 15 + 5 = 20).',
            dicaErro: 'Adição não manda mais que subtração! Quando só há − e +, siga da esquerda para a direita: 25 − 10 = 15 e depois 15 + 5 = 20.'
        },
        {
            id: 6,
            categoria: 'Passo a Passo Completo',
            modo: 'passo',
            expressao: '20 − 12 ÷ 3 + 2 × 4',
            respostaCorreta: 24,
            dicaPasso: 'Resolva uma operação por linha exatamente na ordem de prioridade!',
            enunciado: 'Resolva linha por linha no caderno a expressão <strong>20 − 12 ÷ 3 + 2 × 4</strong>.',
            explicacaoAcerto: 'Excelente! 12 ÷ 3 = 4, depois 2 × 4 = 8, depois 20 − 4 = 16 e por fim 16 + 8 = 24!',
            dicaErro: 'Ordem dos passos: 1º) 12 ÷ 3 = 4; 2º) 2 × 4 = 8; 3º) 20 − 4 = 16; 4º) 16 + 8 = 24.'
        },
        {
            id: 7,
            categoria: 'Situação em Expressão',
            modo: 'multipla',
            enunciado: 'Pedro comprou <strong>1 lanche de R$ 12</strong> e <strong>4 sucos de R$ 5 cada</strong>. Qual expressão numérica calcula corretamente o total pago?',
            opcoes: [
                '(12 + 4) × 5 = 80',
                '12 × 4 + 5 = 53',
                '12 + 4 + 5 = 21',
                '12 + 4 × 5 = 32'
            ],
            respostaCorreta: '12 + 4 × 5 = 32',
            explicacaoAcerto: 'Perfeito! 4 × 5 = 20 calcula os 4 sucos, e 12 + 20 = 32 soma o lanche ao total.',
            dicaErro: 'São 4 sucos de R$ 5 (4 × 5 = 20) somados a 1 lanche de R$ 12: 12 + 4 × 5 = 12 + 20 = 32.'
        },
        {
            id: 8,
            categoria: 'Quatro Operações',
            modo: 'teclado',
            quadroExpressao: '36 ÷ 6 + 5 × 4 − 2',
            respostaCorreta: 24,
            enunciado: 'Resolva a expressão <strong>36 ÷ 6 + 5 × 4 − 2</strong> e digite o resultado:',
            explicacaoAcerto: 'Muito bem! 36 ÷ 6 = 6 e 5 × 4 = 20. Depois: 6 + 20 − 2 = 26 − 2 = 24.',
            dicaErro: 'Faça primeiro 36 ÷ 6 = 6 e 5 × 4 = 20. Reescrevendo a linha: 6 + 20 − 2 = 24.'
        },
        {
            id: 9,
            categoria: 'O Papel dos Parênteses',
            modo: 'multipla',
            quadroExpressao: '(6 + 4) ÷ 2   e   6 + 4 ÷ 2',
            enunciado: 'Quais são, respectivamente, os resultados das expressões <strong>(6 + 4) ÷ 2</strong> e <strong>6 + 4 ÷ 2</strong>?',
            opcoes: [
                '5 na primeira e 8 na segunda',
                '8 na primeira e 5 na segunda',
                '5 nas duas expressões',
                '8 nas duas expressões'
            ],
            respostaCorreta: '5 na primeira e 8 na segunda',
            explicacaoAcerto: 'Correto! Com parênteses: (6 + 4) ÷ 2 = 10 ÷ 2 = 5. Sem parênteses: 6 + 4 ÷ 2 = 6 + 2 = 8.',
            dicaErro: 'Na primeira, resolva os parênteses antes: 6 + 4 = 10, e 10 ÷ 2 = 5. Na segunda, resolva a divisão antes: 4 ÷ 2 = 2, e 6 + 2 = 8.'
        },
        {
            id: 10,
            categoria: 'Expressão com Parênteses',
            modo: 'passo',
            expressao: '(15 − 7) × 3 + 6',
            respostaCorreta: 30,
            dicaPasso: 'Comece pelo que está dentro dos parênteses ( )!',
            enunciado: 'Resolva linha por linha no caderno a expressão <strong>(15 − 7) × 3 + 6</strong>.',
            explicacaoAcerto: 'Perfeito! (15 − 7) = 8, depois 8 × 3 = 24 e por último 24 + 6 = 30.',
            dicaErro: '1º) Dentro dos parênteses: 15 − 7 = 8. 2º) Multiplicação antes da adição: 8 × 3 = 24. 3º) 24 + 6 = 30.'
        },
        {
            id: 11,
            categoria: 'Cálculo com Parênteses',
            modo: 'teclado',
            quadroExpressao: '(12 + 8) ÷ 4 + 7',
            respostaCorreta: 12,
            enunciado: 'Calcule o resultado da expressão <strong>(12 + 8) ÷ 4 + 7</strong>:',
            explicacaoAcerto: 'Exato! (12 + 8) = 20, depois 20 ÷ 4 = 5, e finalmente 5 + 7 = 12.',
            dicaErro: 'Resolva primeiro os parênteses: 12 + 8 = 20. Depois faça a divisão antes da soma: 20 ÷ 4 = 5, e 5 + 7 = 12.'
        },
        {
            id: 12,
            categoria: 'Dica de Ouro',
            modo: 'multipla',
            quadroExpressao: '50 − (6 + 4 × 3)',
            enunciado: 'Pela <strong>Dica de Ouro</strong>, qual operação deve ser resolvida <strong>primeiro</strong> na expressão <strong>50 − (6 + 4 × 3)</strong>?',
            opcoes: [
                '50 − 6 = 44, pois aparece no começo da linha',
                '6 + 4 = 10, pois vem primeiro dentro dos parênteses',
                '4 × 3 = 12, pois dentro dos parênteses a multiplicação continua vindo antes da adição',
                '50 × 3 = 150, pois multiplicamos os extremos'
            ],
            respostaCorreta: '4 × 3 = 12, pois dentro dos parênteses a multiplicação continua vindo antes da adição',
            explicacaoAcerto: 'Brilhante! Entramos nos parênteses primeiro e, lá dentro, respeitamos × antes de +: 4 × 3 = 12, depois 6 + 12 = 18 e 50 − 18 = 32.',
            dicaErro: 'Dentro dos parênteses há uma soma e uma multiplicação (6 + 4 × 3). A regra × antes de + continua valendo lá dentro!'
        },
        {
            id: 13,
            categoria: 'Parênteses e Colchetes',
            modo: 'passo',
            expressao: '[24 − (3 + 5 × 2)] + 9',
            respostaCorreta: 20,
            dicaPasso: 'Vá de dentro para fora: resolva os parênteses (respeitando × antes de +) e depois os colchetes!',
            enunciado: 'Resolva passo a passo no caderno: <strong>[24 − (3 + 5 × 2)] + 9</strong>.',
            explicacaoAcerto: 'Muito bem! 5 × 2 = 10 → 3 + 10 = 13 → 24 − 13 = 11 → 11 + 9 = 20!',
            dicaErro: 'Dentro dos parênteses faça 5 × 2 = 10 e depois 3 + 10 = 13. Em seguida resolva os colchetes: 24 − 13 = 11. Por fim: 11 + 9 = 20.'
        },
        {
            id: 14,
            categoria: 'Sinais de Associação',
            modo: 'multipla',
            enunciado: 'Quando uma expressão possui <strong>parênteses ( )</strong>, <strong>colchetes [ ]</strong> e <strong>chaves { }</strong>, em qual ordem esses blocos são resolvidos?',
            opcoes: [
                '1º Chaves { }, 2º Colchetes [ ] e 3º Parênteses ( )',
                '1º Parênteses ( ), 2º Colchetes [ ] e 3º Chaves { }',
                '1º Colchetes [ ], 2º Parênteses ( ) e 3º Chaves { }',
                'Na ordem em que aparecerem da esquerda para a direita, sem diferença'
            ],
            respostaCorreta: '1º Parênteses ( ), 2º Colchetes [ ] e 3º Chaves { }',
            explicacaoAcerto: 'Correto! Sempre resolvemos de dentro para fora: primeiro ( ), depois [ ] e por último { }.',
            dicaErro: 'Pense nas camadas de dentro para fora: os parênteses ( ) ficam mais ao centro, seguidos pelos colchetes [ ] e pelas chaves { }.'
        },
        {
            id: 15,
            categoria: 'Cálculo com Colchetes',
            modo: 'teclado',
            quadroExpressao: '[30 − (12 ÷ 3 + 6)] ÷ 4',
            respostaCorreta: 5,
            enunciado: 'Calcule o valor de <strong>[30 − (12 ÷ 3 + 6)] ÷ 4</strong>:',
            explicacaoAcerto: 'Perfeito! Nos parênteses: 12 ÷ 3 = 4 e 4 + 6 = 10. Nos colchetes: 30 − 10 = 20. Por fim: 20 ÷ 4 = 5.',
            dicaErro: 'Passo a passo: 1º) 12 ÷ 3 = 4; 2º) 4 + 6 = 10; 3º) 30 − 10 = 20; 4º) 20 ÷ 4 = 5.'
        },
        {
            id: 16,
            categoria: 'Encontre o Erro no Caderno',
            modo: 'multipla',
            quadroExpressao: 'Linha 1: 40 − [10 + (6 − 2) × 3]  →  Linha 2: 40 − [10 + 4 × 3]  →  Linha 3: 40 − [14 × 3]',
            enunciado: 'Um estudante escreveu as três linhas abaixo no caderno. Em qual passagem aconteceu um <strong>erro</strong>?',
            opcoes: [
                'Da Linha 1 para a Linha 2, porque 6 − 2 não deveria ter sido feito primeiro',
                'Não há erro nenhum; o resultado final é 40 − 42',
                'Na Linha 1, porque não é permitido ter parênteses dentro de colchetes',
                'Da Linha 2 para a Linha 3, porque dentro dos colchetes ele somou 10 + 4 antes de multiplicar 4 × 3'
            ],
            respostaCorreta: 'Da Linha 2 para a Linha 3, porque dentro dos colchetes ele somou 10 + 4 antes de multiplicar 4 × 3',
            explicacaoAcerto: 'Olhar afiado! Na Linha 2 havia [10 + 4 × 3]: o correto era multiplicar 4 × 3 = 12 para obter 40 − [10 + 12] = 40 − 22 = 18.',
            dicaErro: 'Olhe o que havia dentro dos colchetes na Linha 2: [10 + 4 × 3]. Entre adição e multiplicação, quem deve ser feito primeiro?'
        },
        {
            id: 17,
            categoria: 'Problema com Expressão',
            modo: 'teclado',
            quadroExpressao: '35 − 3 × 4 + 7',
            respostaCorreta: 30,
            enunciado: 'Um ônibus saiu com <strong>35 passageiros</strong>. Em cada uma das <strong>3 paradas</strong> desceram <strong>4 pessoas</strong>, e na última parada subiram <strong>7 pessoas</strong>. Calcule <strong>35 − 3 × 4 + 7</strong>:',
            explicacaoAcerto: 'Isso aí! 3 × 4 = 12 pessoas desceram; 35 − 12 = 23; e 23 + 7 = 30 passageiros no ônibus!',
            dicaErro: 'Multiplique primeiro quantas pessoas desceram nas 3 paradas: 3 × 4 = 12. Depois faça da esquerda para a direita: 35 − 12 = 23 e 23 + 7 = 30.'
        },
        {
            id: 18,
            categoria: 'Expressão Completa no Caderno',
            modo: 'passo',
            expressao: '{30 − [4 + (8 ÷ 2 + 1) × 2]} + 5',
            respostaCorreta: 21,
            dicaPasso: 'Elimine ( ), depois [ ] e depois { }, uma operação por linha!',
            enunciado: 'Resolva no caderno a expressão completa com parênteses, colchetes e chaves: <strong>{30 − [4 + (8 ÷ 2 + 1) × 2]} + 5</strong>.',
            explicacaoAcerto: 'Fantástico! 8 ÷ 2 = 4 → 4 + 1 = 5 → 5 × 2 = 10 → 4 + 10 = 14 → 30 − 14 = 16 → 16 + 5 = 21!',
            dicaErro: 'Comece dentro dos parênteses pela divisão (8 ÷ 2 = 4), depois a soma (4 + 1 = 5). Nos colchetes faça 5 × 2 = 10 e 4 + 10 = 14. Nas chaves faça 30 − 14 = 16 e some + 5 = 21.'
        },
        {
            id: 19,
            categoria: 'Escrita Linha por Linha',
            modo: 'multipla',
            quadroExpressao: '{18 + [15 − (2 + 3) × 2]} ÷ 3',
            enunciado: 'Ao resolver <strong>apenas uma operação por linha</strong> na expressão <strong>{18 + [15 − (2 + 3) × 2]} ÷ 3</strong>, qual deve ser a <strong>próxima linha</strong> reescrita no caderno?',
            opcoes: [
                '{18 + [15 − 5 × 2]} ÷ 3',
                '{18 + [10 × 2]} ÷ 3',
                '{33 − (2 + 3) × 2} ÷ 3',
                '5 × 2 ÷ 3'
            ],
            respostaCorreta: '{18 + [15 − 5 × 2]} ÷ 3',
            explicacaoAcerto: 'Perfeito! Resolvemos (2 + 3) = 5, eliminamos os parênteses e copiamos todo o resto da expressão na mesma ordem!',
            dicaErro: 'A primeira conta é (2 + 3) = 5. Ao reescrever a linha inteira trocando apenas (2 + 3) por 5, obtemos {18 + [15 − 5 × 2]} ÷ 3.'
        },
        {
            id: 20,
            categoria: 'Desafio Final',
            modo: 'teclado',
            quadroExpressao: '{50 − [8 + (12 ÷ 4 + 3) × 5]} ÷ 3',
            respostaCorreta: 4,
            enunciado: 'Desafio Final! Resolva com calma linha por linha e digite o valor de <strong>{50 − [8 + (12 ÷ 4 + 3) × 5]} ÷ 3</strong>:',
            explicacaoAcerto: 'Parabéns! 12 ÷ 4 = 3 → 3 + 3 = 6 → 6 × 5 = 30 → 8 + 30 = 38 → 50 − 38 = 12 → 12 ÷ 3 = 4. Você dominou as Expressões Numéricas!',
            dicaErro: 'Confira cada linha: 1º) 12 ÷ 4 = 3; 2º) 3 + 3 = 6; 3º) 6 × 5 = 30; 4º) 8 + 30 = 38; 5º) 50 − 38 = 12; 6º) 12 ÷ 3 = 4.'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo4_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo4', lista, QUESTOES_MODULO4.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO4.some(q => q.id === numId)) {
                        questoesConcluidas.add(numId);
                    }
                });
            }
        } catch (_) {
        }
    }

    carregarQuestoesDoLocalStorage();

    const elProgressoTexto = document.getElementById('exercicio-progresso-texto');
    const elTipoBadge = document.getElementById('exercicio-tipo-badge');
    const elPlacar = document.getElementById('exercicio-placar');
    const elTrilha = document.getElementById('exercicios-trilha');
    const elCardExercicio = document.getElementById('exercicio-card');
    const elTituloExercicio = document.getElementById('exercicio-titulo');
    const elEnunciadoExercicio = document.getElementById('exercicio-enunciado');
    const elQuadroVisual = document.getElementById('exercicio-quadro-visual');
    const elPassoArea = document.getElementById('exercicio-passo-area');
    const elPassoDica = document.getElementById('exercicio-passo-dica');
    const btnResetarPassoEx = document.getElementById('btn-resetar-passo-ex');
    const elCadernoExercicio = document.getElementById('caderno-exercicio');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const cadernoExercicio = criarCadernoInterativo(elCadernoExercicio, {
        aoAvancar: (contaFeita) => {
            if (elPassoDica) {
                elPassoDica.textContent = `Passo certo (${contaFeita})! Clique na próxima operação da linha abaixo.`;
            }
        },
        aoConcluir: () => {
            const q = QUESTOES_MODULO4[indiceQuestaoAtual];
            if (q && q.modo === 'passo') {
                if (elPassoDica) {
                    elPassoDica.textContent = `Expressão finalizada com sucesso: ${formatarNumeroBR(q.respostaCorreta)}!`;
                }
                registrarAcerto(q);
            }
        },
        aoErrar: (motivo, contaClicada) => {
            const q = QUESTOES_MODULO4[indiceQuestaoAtual];
            if (q && q.modo === 'passo') {
                exibirFeedbackErro(q, `Resolver ${contaClicada} agora`, motivo);
            }
        }
    });

    if (btnResetarPassoEx && cadernoExercicio) {
        btnResetarPassoEx.addEventListener('click', () => {
            const q = QUESTOES_MODULO4[indiceQuestaoAtual];
            if (q && q.modo === 'passo') {
                tocarSom('clique');
                if (elPassoDica) elPassoDica.textContent = q.dicaPasso || 'Clique no operador que deve ser resolvido primeiro em cada linha!';
                cadernoExercicio.iniciar(q.expressao, false);
            }
        });
    }

    function configurarTecladoVirtual() {
        if (!elInputBox || !elInputResposta) return;
        const isMobile = window.matchMedia('(max-width: 768px)').matches || ('ontouchstart' in window);
        if (isMobile) {
            elInputResposta.setAttribute('inputmode', 'none');
        }

        const teclado = document.createElement('div');
        teclado.classList.add('teclado-virtual');

        const teclas = ['7', '8', '9', '4', '5', '6', '1', '2', '3', '-', '0', '⌫'];

        teclas.forEach(t => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = t;
            btn.classList.add('tecla-virtual');
            if (t === '-' || t === '⌫') {
                btn.classList.add('tecla-acao');
            }
            if (t === '⌫') {
                btn.setAttribute('aria-label', 'Apagar');
            }

            btn.addEventListener('click', () => {
                if (t === '⌫') {
                    elInputResposta.value = elInputResposta.value.slice(0, -1);
                } else if (t === '-') {
                    if (elInputResposta.value.startsWith('-')) {
                        elInputResposta.value = elInputResposta.value.slice(1);
                    } else {
                        elInputResposta.value = '-' + elInputResposta.value;
                    }
                } else {
                    elInputResposta.value += t;
                }
            });

            teclado.appendChild(btn);
        });

        const btnEnviar = document.createElement('button');
        btnEnviar.type = 'button';
        btnEnviar.textContent = 'Responder';
        btnEnviar.classList.add('tecla-virtual', 'tecla-enviar');
        btnEnviar.addEventListener('click', () => {
            if (btnVerificarInput) btnVerificarInput.click();
        });
        teclado.appendChild(btnEnviar);

        elInputBox.appendChild(teclado);
    }

    configurarTecladoVirtual();

    window.addEventListener('resize', () => {
        if (elInputResposta) {
            if (window.matchMedia('(max-width: 768px)').matches) {
                elInputResposta.setAttribute('inputmode', 'none');
            } else {
                elInputResposta.removeAttribute('inputmode');
            }
        }
    });

    if (elInputResposta) {
        elInputResposta.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                if (btnVerificarInput) btnVerificarInput.click();
            }
        });
    }

    function aplicarEfeitoCard(classe) {
        if (!elCardExercicio) return;
        elCardExercicio.classList.remove('efeito-acerto', 'efeito-erro');
        void elCardExercicio.offsetWidth;
        elCardExercicio.classList.add(classe);
        setTimeout(() => elCardExercicio.classList.remove(classe), 400);
    }

    function construirTrilhaPilulas() {
        if (!elTrilha) return;
        elTrilha.innerHTML = '';
        QUESTOES_MODULO4.forEach((q, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pilula-questao';
            btn.textContent = String(idx + 1);
            btn.setAttribute('aria-label', `Ir para questão ${idx + 1}`);
            if (idx === indiceQuestaoAtual) btn.classList.add('atual');
            if (questoesConcluidas.has(q.id)) btn.classList.add('concluida');
            btn.addEventListener('click', () => {
                indiceQuestaoAtual = idx;
                renderizarQuestaoAtual();
            });
            elTrilha.appendChild(btn);
        });

        const pilulaAtiva = elTrilha.querySelector('.pilula-questao.atual');
        if (pilulaAtiva && elTrilha.scrollWidth > elTrilha.clientWidth) {
            elTrilha.scrollLeft = pilulaAtiva.offsetLeft - (elTrilha.clientWidth / 2) + (pilulaAtiva.clientWidth / 2);
        }
    }

    function atualizarPlacarETrilha() {
        if (elPlacar) {
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO4.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO4.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO4.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO4.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 4!</h3>
                    <p>Você dominou a prioridade das operações, os empates da esquerda para a direita, os sinais de associação ( ), [ ] e { } e a escrita linha por linha!</p>
                    <button type="button" id="btn-reiniciar-exercicios" class="btn-secundario-modulo">Refazer Lista de 20 Questões</button>
                `;
                const btnReiniciar = document.getElementById('btn-reiniciar-exercicios');
                if (btnReiniciar) {
                    btnReiniciar.addEventListener('click', () => {
                        questoesConcluidas.clear();
                        salvarQuestoesNoLocalStorage();
                        indiceQuestaoAtual = 0;
                        renderizarQuestaoAtual();
                    });
                }
            } else {
                elResumoFinal.style.display = 'none';
            }
        }
    }

    function renderizarQuestaoAtual() {
        const q = QUESTOES_MODULO4[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO4.length}`;
        if (elTipoBadge) elTipoBadge.textContent = q.categoria;
        if (elTituloExercicio) elTituloExercicio.textContent = `Questão ${indiceQuestaoAtual + 1} — ${q.categoria}`;
        if (elEnunciadoExercicio) elEnunciadoExercicio.innerHTML = q.enunciado;

        if (elFeedbackInline) {
            if (questoesConcluidas.has(q.id)) {
                elFeedbackInline.style.display = 'block';
                elFeedbackInline.innerHTML = `<strong>Questão Concluída!</strong> ${q.explicacaoAcerto}`;
            } else {
                elFeedbackInline.style.display = 'none';
                elFeedbackInline.innerHTML = '';
            }
        }

        if (elQuadroVisual) {
            if (q.quadroExpressao) {
                elQuadroVisual.style.display = 'flex';
                elQuadroVisual.innerHTML = `
                    <span class="quadro-visual-legenda">Expressão em destaque:</span>
                    <div class="quadro-expressao-texto">${q.quadroExpressao}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'passo') {
            if (elPassoArea) elPassoArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elPassoDica) elPassoDica.textContent = q.dicaPasso || 'Clique no operador que deve ser resolvido primeiro em cada linha!';
            if (cadernoExercicio) {
                cadernoExercicio.iniciar(q.expressao, false);
            }
        } else if (q.modo === 'teclado') {
            if (elPassoArea) elPassoArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elPassoArea) elPassoArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) {
                elOpcoes.style.display = 'grid';
                elOpcoes.innerHTML = '';

                q.opcoes.forEach((textoOpcao, i) => {
                    const btn = document.createElement('button');
                    btn.type = 'button';
                    btn.className = 'btn-opcao-exercicio';
                    const letra = ['A', 'B', 'C', 'D'][i] || '';
                    btn.innerHTML = `<span><strong>${letra})</strong> ${textoOpcao}</span>`;

                    if (questoesConcluidas.has(q.id) && textoOpcao === q.respostaCorreta) {
                        btn.classList.add('opcao-correta');
                    }

                    btn.addEventListener('click', () => {
                        verificarRespostaMultipla(q, textoOpcao, btn);
                    });

                    elOpcoes.appendChild(btn);
                });
            }
        }

        if (btnQuestaoAnterior) {
            btnQuestaoAnterior.disabled = indiceQuestaoAtual === 0;
        }
        if (btnProximaQuestao) {
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO4.length - 1;
        }

        atualizarPlacarETrilha();
    }

    function registrarAcerto(questao) {
        questoesConcluidas.add(questao.id);
        salvarQuestoesNoLocalStorage();
        tocarSom('acerto');
        aplicarEfeitoCard('efeito-acerto');

        if (elFeedbackInline) {
            elFeedbackInline.style.display = 'block';
            elFeedbackInline.innerHTML = `<strong>Resposta Correta!</strong> ${questao.explicacaoAcerto}`;
        }

        mostrarAvisoLateral(
            `Questão ${questao.id} Correta!`,
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO4.length}. Continue assim!`
        );

        atualizarPlacarETrilha();
    }

    function exibirFeedbackErro(questao, respostaDadaTexto, observacao = '') {
        tocarSom('erro');
        aplicarEfeitoCard('efeito-erro');

        abrirModalSite({
            titulo: `Ops! Vamos revisar a Questão ${questao.id}!`,
            mensagem: `Sua escolha foi <strong>"${respostaDadaTexto}"</strong>, mas ainda não é o passo correto.${observacao ? `<br><br>${observacao}` : ''}`,
            dicaHTML: `<strong>Dica Passo a Passo:</strong><br>${questao.dicaErro}`,
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO4.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO4[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const textoDigitado = elInputResposta ? elInputResposta.value.trim().replace(/\s+/g, '') : '';
            if (textoDigitado === '' || textoDigitado === '-') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um número antes de responder.');
                return;
            }

            const valorUsuario = Number(textoDigitado.replace(/^\+/, ''));
            if (isNaN(valorUsuario)) {
                mostrarAvisoLateral('Número Inválido!', 'Digite apenas números para responder.');
                return;
            }

            if (valorUsuario === q.respostaCorreta) {
                registrarAcerto(q);
            } else {
                exibirFeedbackErro(q, formatarNumeroBR(valorUsuario));
            }
        });
    }

    function verificarRespostaMultipla(questao, opcaoEscolhida, botaoClicado) {
        if (opcaoEscolhida === questao.respostaCorreta) {
            if (elOpcoes) {
                elOpcoes.querySelectorAll('.btn-opcao-exercicio').forEach(b => {
                    b.classList.remove('opcao-errada');
                });
            }
            botaoClicado.classList.add('opcao-correta');
            registrarAcerto(questao);
        } else {
            botaoClicado.classList.add('opcao-errada');
            exibirFeedbackErro(questao, opcaoEscolhida);
        }
    }

    if (btnQuestaoAnterior) {
        btnQuestaoAnterior.addEventListener('click', () => {
            if (indiceQuestaoAtual > 0) {
                indiceQuestaoAtual--;
                renderizarQuestaoAtual();
            }
        });
    }

    if (btnProximaQuestao) {
        btnProximaQuestao.addEventListener('click', () => {
            if (indiceQuestaoAtual < QUESTOES_MODULO4.length - 1) {
                indiceQuestaoAtual++;
                renderizarQuestaoAtual();
            }
        });
    }

    renderizarQuestaoAtual();

    window.addEventListener('raiz-progresso-atualizado', (ev) => {
        if (ev && ev.detail && ev.detail.origem === 'local') return;
        carregarQuestoesDoLocalStorage();
        renderizarQuestaoAtual();
    });
});
