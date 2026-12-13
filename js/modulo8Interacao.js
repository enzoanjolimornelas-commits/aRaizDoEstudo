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
                osc.frequency.setValueAtTime(360, agora);
                osc.frequency.exponentialRampToValueAtTime(530, agora + 0.06);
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

    function fracaoAlgHTML(cima, baixo) {
        return `<span class="frac-alg"><span>${cima}</span><span>${baixo}</span></span>`;
    }

    const elVnX = document.getElementById('vn-x-atual');
    const elVnGrade = document.getElementById('vn-resultados-grade');
    let vnX = 5;

    function atualizarValorNumerico() {
        if (!elVnGrade) return;
        if (elVnX) elVnX.textContent = String(vnX);
        elVnGrade.innerHTML = `
            <div class="vn-item">
                <span>Dobro (2x)</span>
                <strong>2 · ${vnX} = ${2 * vnX}</strong>
            </div>
            <div class="vn-item">
                <span>Somar 2 (x + 2)</span>
                <strong>${vnX} + 2 = ${vnX + 2}</strong>
            </div>
            <div class="vn-item">
                <span>Expressão (2x + 5)</span>
                <strong>2 · ${vnX} + 5 = ${2 * vnX + 5}</strong>
            </div>
            <div class="vn-item">
                <span>Ao quadrado (x²)</span>
                <strong>${vnX} · ${vnX} = ${vnX * vnX}</strong>
            </div>
        `;
    }

    if (elVnGrade) {
        const bMenos = document.getElementById('btn-vn-menos');
        const bMais = document.getElementById('btn-vn-mais');
        if (bMenos) {
            bMenos.addEventListener('click', () => {
                if (vnX > 1) { vnX--; tocarSom('clique'); atualizarValorNumerico(); }
                else tocarSom('erro');
            });
        }
        if (bMais) {
            bMais.addEventListener('click', () => {
                if (vnX < 12) { vnX++; tocarSom('clique'); atualizarValorNumerico(); }
                else tocarSom('erro');
            });
        }
        atualizarValorNumerico();
    }

    function formatarMembro(a, b) {
        if (a === 0) return String(b);
        const parteX = a === 1 ? 'x' : `${a}x`;
        if (b === 0) return parteX;
        if (b > 0) return `${parteX} + ${b}`;
        return `${parteX} − ${Math.abs(b)}`;
    }

    function criarBalancaEquacao(container, opcoes = {}) {
        if (!container) return null;

        let aEsq = 1;
        let bEsq = 4;
        let aDir = 0;
        let bDir = 9;
        let xSolucao = 5;
        let desvioEsq = 0;
        let desvioDir = 0;
        let historico = [];

        function iniciar(cfg) {
            aEsq = cfg.aEsq;
            bEsq = cfg.bEsq;
            aDir = cfg.aDir || 0;
            bDir = cfg.bDir;
            xSolucao = (bDir - bEsq) / (aEsq - aDir);
            desvioEsq = 0;
            desvioDir = 0;
            historico = [`${formatarMembro(aEsq, bEsq)} = ${formatarMembro(aDir, bDir)}`];
            renderizar();
        }

        function preencherPrato(pratoEl, qtdX, constante) {
            pratoEl.innerHTML = '';
            for (let i = 0; i < qtdX; i++) {
                const cx = document.createElement('span');
                cx.className = 'peso-x';
                cx.textContent = 'x';
                pratoEl.appendChild(cx);
            }
            if (constante > 0) {
                if (constante <= 5 && qtdX <= 3) {
                    for (let j = 0; j < constante; j++) {
                        const p = document.createElement('span');
                        p.className = 'peso-num';
                        p.textContent = '+1';
                        pratoEl.appendChild(p);
                    }
                } else {
                    const p = document.createElement('span');
                    p.className = 'peso-num';
                    p.textContent = `+${constante}`;
                    pratoEl.appendChild(p);
                }
            } else if (constante < 0) {
                const n = document.createElement('span');
                n.className = 'peso-neg';
                n.textContent = `−${Math.abs(constante)}`;
                pratoEl.appendChild(n);
            } else if (qtdX === 0) {
                const z = document.createElement('span');
                z.className = 'peso-num';
                z.textContent = '0';
                pratoEl.appendChild(z);
            }
        }

        function renderizar() {
            const bTotalEsq = bEsq + desvioEsq;
            const bTotalDir = bDir + desvioDir;
            const pesoEsq = aEsq * xSolucao + bTotalEsq;
            const pesoDir = aDir * xSolucao + bTotalDir;
            const equilibrada = pesoEsq === pesoDir;
            const isolado = equilibrada && aEsq === 1 && bTotalEsq === 0 && aDir === 0;

            let sinal = '=';
            let angulo = 0;
            if (pesoEsq > pesoDir) {
                sinal = '>';
                angulo = -7;
            } else if (pesoDir > pesoEsq) {
                sinal = '<';
                angulo = 7;
            }

            const kConst = bEsq !== 0 ? Math.abs(bEsq) : Math.max(2, aEsq);
            const divisorCand = Math.max(2, aEsq);

            container.innerHTML = `
                <div class="balanca-visor-equacao">
                    <span>${formatarMembro(aEsq, bTotalEsq)} ${sinal} ${formatarMembro(aDir, bTotalDir)}</span>
                    <span class="balanca-status-selo ${equilibrada ? '' : 'desequilibrada'}">
                        ${isolado ? `Resolvida: x = ${bTotalDir}` : (equilibrada ? 'Em equilíbrio (=)' : 'Desequilibrada!')}
                    </span>
                </div>

                <div class="balanca-desenho-palco">
                    <div class="balanca-travessa" style="transform: rotate(${angulo}deg);">
                        <div class="balanca-prato-coluna" style="transform: rotate(${-angulo}deg);">
                            <span class="balanca-membro-rotulo">1º Membro</span>
                            <div class="balanca-prato" data-prato="esq"></div>
                        </div>
                        <div class="balanca-centro-sinal">${sinal}</div>
                        <div class="balanca-prato-coluna" style="transform: rotate(${-angulo}deg);">
                            <span class="balanca-membro-rotulo">2º Membro</span>
                            <div class="balanca-prato" data-prato="dir"></div>
                        </div>
                    </div>
                    <div class="balanca-pilar"></div>
                    <div class="balanca-base"></div>
                </div>

                <div class="balanca-acoes-grade">
                    <button type="button" class="btn-acao-balanca" data-acao="subtrair" ${isolado ? 'disabled' : ''}>Subtrair ${kConst} dos 2 lados (−${kConst})</button>
                    <button type="button" class="btn-acao-balanca" data-acao="somar" ${isolado ? 'disabled' : ''}>Somar ${kConst} nos 2 lados (+${kConst})</button>
                    <button type="button" class="btn-acao-balanca" data-acao="tirar_x" ${isolado ? 'disabled' : ''}>Tirar x dos 2 lados (−x)</button>
                    <button type="button" class="btn-acao-balanca" data-acao="dividir" ${isolado ? 'disabled' : ''}>Dividir os 2 lados por ${divisorCand} (÷${divisorCand})</button>
                </div>

                ${opcoes.permitirTesteDesequilibrio ? `
                    <div class="balanca-teste-desequilibrio">
                        <button type="button" class="btn-deseq" data-deseq="esq">Testar +2 só na esquerda</button>
                        <button type="button" class="btn-deseq" data-deseq="dir">Testar +2 só na direita</button>
                        <button type="button" class="btn-deseq" data-deseq="limpar">Nivelar pratos (=)</button>
                    </div>
                ` : ''}

                <div class="balanca-historico"></div>
            `;

            preencherPrato(container.querySelector('[data-prato="esq"]'), aEsq, bTotalEsq);
            preencherPrato(container.querySelector('[data-prato="dir"]'), aDir, bTotalDir);

            const elHist = container.querySelector('.balanca-historico');
            historico.forEach((linha, idx) => {
                const p = document.createElement('p');
                if (isolado && idx === historico.length - 1) p.classList.add('resolvida');
                p.textContent = linha;
                elHist.appendChild(p);
            });

            container.querySelectorAll('.btn-acao-balanca').forEach(btn => {
                btn.addEventListener('click', () => aplicarAcao(btn.dataset.acao, kConst, divisorCand));
            });

            if (opcoes.permitirTesteDesequilibrio) {
                container.querySelectorAll('.btn-deseq').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const tipo = btn.dataset.deseq;
                        if (tipo === 'esq') {
                            desvioEsq += 2;
                            tocarSom('erro');
                            mostrarAvisoLateral('Balança Desequilibrou!', 'Você somou +2 apenas no 1º membro. Faça o mesmo no 2º membro ou clique em Nivelar pratos!');
                        } else if (tipo === 'dir') {
                            desvioDir += 2;
                            if (desvioEsq === desvioDir) {
                                tocarSom('acerto');
                                mostrarAvisoLateral('Equilíbrio Restaurado!', 'Como você somou a mesma quantidade nos dois lados, a balança voltou a nivelar!');
                            } else {
                                tocarSom('erro');
                                mostrarAvisoLateral('Balança Desequilibrou!', 'Os dois pratos receberam quantidades diferentes.');
                            }
                        } else {
                            desvioEsq = 0;
                            desvioDir = 0;
                            tocarSom('clique');
                        }
                        renderizar();
                    });
                });
            }
        }

        function registrarErroAcao(motivo, rotuloAcao) {
            tocarSom('erro');
            if (typeof opcoes.aoErrar === 'function') {
                opcoes.aoErrar(motivo, rotuloAcao);
            } else {
                mostrarAvisoLateral('Atenção na Balança!', motivo);
            }
        }

        function aplicarAcao(acao, kConst, divisorCand) {
            if (desvioEsq !== desvioDir) {
                desvioEsq = 0;
                desvioDir = 0;
            }

            if (acao === 'subtrair') {
                if (bEsq === kConst) {
                    bEsq -= kConst;
                    bDir -= kConst;
                } else if (bEsq === -kConst) {
                    registrarErroAcao(`Subtrair ${kConst} transformaria −${kConst} em −${2 * kConst}! Para eliminar −${kConst}, use a operação inversa: somar ${kConst} nos dois lados.`, `Subtrair ${kConst}`);
                    return;
                } else {
                    registrarErroAcao('Não há número somando junto com x no 1º membro para subtrair agora!', `Subtrair ${kConst}`);
                    return;
                }
            } else if (acao === 'somar') {
                if (bEsq === -kConst) {
                    bEsq += kConst;
                    bDir += kConst;
                } else if (bEsq === kConst) {
                    registrarErroAcao(`Somar ${kConst} aumentaria +${kConst} para +${2 * kConst}! Para eliminar +${kConst}, subtraia ${kConst} dos dois lados.`, `Somar ${kConst}`);
                    return;
                } else {
                    registrarErroAcao('Não há subtração no 1º membro para eliminar somando!', `Somar ${kConst}`);
                    return;
                }
            } else if (acao === 'tirar_x') {
                if (aDir > 0) {
                    aEsq -= 1;
                    aDir -= 1;
                } else {
                    registrarErroAcao('Não há nenhuma caixa x no 2º membro (prato direito) para retirar dos dois lados!', 'Tirar x dos 2 lados');
                    return;
                }
            } else if (acao === 'dividir') {
                if (aDir > 0) {
                    registrarErroAcao('Antes de dividir, retire a caixa x do 2º membro usando "Tirar x dos 2 lados"!', `Dividir por ${divisorCand}`);
                    return;
                }
                if (bEsq !== 0) {
                    const termo = bEsq > 0 ? `+${bEsq}` : `−${Math.abs(bEsq)}`;
                    registrarErroAcao(`Antes de dividir por ${divisorCand}, elimine o ${termo} que está junto com ${aEsq}x!`, `Dividir por ${divisorCand}`);
                    return;
                }
                if (aEsq === divisorCand && bDir % divisorCand === 0) {
                    aEsq = 1;
                    bDir = bDir / divisorCand;
                } else {
                    registrarErroAcao('Esta divisão não isola x neste momento.', `Dividir por ${divisorCand}`);
                    return;
                }
            }

            historico.push(`${formatarMembro(aEsq, bEsq)} = ${formatarMembro(aDir, bDir)}`);
            const isoladoAgora = aEsq === 1 && bEsq === 0 && aDir === 0;
            renderizar();

            if (isoladoAgora) {
                tocarSom('acerto');
                if (typeof opcoes.aoConcluir === 'function') {
                    opcoes.aoConcluir(bDir);
                } else {
                    mostrarAvisoLateral('Incógnita Isolada!', `Balança em equilíbrio: x = ${bDir}!`);
                }
            } else {
                tocarSom('passo');
            }
        }

        return { iniciar };
    }

    const elBalancaTeoriaSeletor = document.getElementById('balanca-teoria-seletor');
    const elBalancaTeoriaContainer = document.getElementById('balanca-teoria-container');
    if (elBalancaTeoriaSeletor && elBalancaTeoriaContainer) {
        const equacoesTeoria = [
            { rotulo: 'x + 4 = 9', cfg: { aEsq: 1, bEsq: 4, aDir: 0, bDir: 9 } },
            { rotulo: '2x + 3 = 11', cfg: { aEsq: 2, bEsq: 3, aDir: 0, bDir: 11 } },
            { rotulo: '3x − 4 = 11', cfg: { aEsq: 3, bEsq: -4, aDir: 0, bDir: 11 } },
            { rotulo: '3x + 2 = x + 10', cfg: { aEsq: 3, bEsq: 2, aDir: 1, bDir: 10 } }
        ];
        const balancaTeoria = criarBalancaEquacao(elBalancaTeoriaContainer, {
            permitirTesteDesequilibrio: true
        });
        equacoesTeoria.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-balanca-eq' + (idx === 0 ? ' ativo' : '');
            btn.textContent = item.rotulo;
            btn.addEventListener('click', () => {
                elBalancaTeoriaSeletor.querySelectorAll('.btn-balanca-eq').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                balancaTeoria.iniciar(item.cfg);
            });
            elBalancaTeoriaSeletor.appendChild(btn);
        });
        balancaTeoria.iniciar(equacoesTeoria[0].cfg);
    }

    const DESAFIOS_EXPONENCIAIS = [
        {
            rotulo: '2ˣ = 32',
            htmlEq: '2<sup>x</sup> = 32',
            base: 2,
            alvo: 32,
            expAlvo: 5,
            conclusao: '2<sup>x</sup> = 2<sup>5</sup> ⇒ <strong>x = 5</strong>'
        },
        {
            rotulo: '3ˣ⁺¹ = 27',
            htmlEq: '3<sup>x + 1</sup> = 27',
            base: 3,
            alvo: 27,
            expAlvo: 3,
            conclusao: '3<sup>x + 1</sup> = 3<sup>3</sup> ⇒ x + 1 = 3 ⇒ <strong>x = 2</strong>'
        },
        {
            rotulo: '5²ˣ = 625',
            htmlEq: '5<sup>2x</sup> = 625',
            base: 5,
            alvo: 625,
            expAlvo: 4,
            conclusao: '5<sup>2x</sup> = 5<sup>4</sup> ⇒ 2x = 4 ⇒ <strong>x = 2</strong>'
        },
        {
            rotulo: '4ˣ = 1',
            htmlEq: '4<sup>x</sup> = 1',
            base: 4,
            alvo: 1,
            expAlvo: 0,
            conclusao: '4<sup>x</sup> = 4<sup>0</sup> ⇒ <strong>x = 0</strong> (toda base ≠ 0 elevada a 0 vale 1!)'
        }
    ];

    const elExpSeletor = document.getElementById('exp-lab-seletor');
    const elExpOriginal = document.getElementById('exp-equacao-original');
    const elExpRotulo = document.getElementById('exp-controle-rotulo');
    const elExpTesteVal = document.getElementById('exp-teste-valor');
    const elExpComp = document.getElementById('exp-comparacao-box');
    let idxExpAtual = 0;
    let expTestado = 1;

    function atualizarLabExponencial(tocar = false) {
        if (!elExpComp) return;
        const d = DESAFIOS_EXPONENCIAIS[idxExpAtual];
        if (elExpOriginal) elExpOriginal.innerHTML = d.htmlEq;
        if (elExpRotulo) elExpRotulo.textContent = `Teste o expoente na base ${d.base}:`;
        if (elExpTesteVal) elExpTesteVal.textContent = String(expTestado);

        const pot = Math.pow(d.base, expTestado);
        if (pot === d.alvo) {
            elExpComp.classList.add('igualou');
            elExpComp.innerHTML = `<strong>Bases igualadas!</strong> Como ${d.base}<sup>${expTestado}</sup> = ${d.alvo}, reescrevemos:<br>${d.conclusao}`;
            if (tocar) tocarSom('acerto');
        } else {
            elExpComp.classList.remove('igualou');
            const dicaDir = pot < d.alvo ? 'ainda é menor que' : 'passou de';
            elExpComp.innerHTML = `Testando ${d.base}<sup>${expTestado}</sup> = <strong>${formatarNumeroBR(pot)}</strong> (${dicaDir} ${d.alvo}). Ajuste o expoente para igualar as bases!`;
        }
    }

    if (elExpSeletor) {
        DESAFIOS_EXPONENCIAIS.forEach((d, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-balanca-eq' + (idx === 0 ? ' ativo' : '');
            btn.textContent = d.rotulo;
            btn.addEventListener('click', () => {
                idxExpAtual = idx;
                expTestado = 1;
                elExpSeletor.querySelectorAll('.btn-balanca-eq').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                atualizarLabExponencial(false);
            });
            elExpSeletor.appendChild(btn);
        });

        const bMenos = document.getElementById('btn-exp-menos');
        const bMais = document.getElementById('btn-exp-mais');
        if (bMenos) {
            bMenos.addEventListener('click', () => {
                if (expTestado > 0) { expTestado--; tocarSom('clique'); atualizarLabExponencial(true); }
                else tocarSom('erro');
            });
        }
        if (bMais) {
            bMais.addEventListener('click', () => {
                if (expTestado < 7) { expTestado++; tocarSom('clique'); atualizarLabExponencial(true); }
                else tocarSom('erro');
            });
        }
        atualizarLabExponencial(false);
    }

    document.querySelectorAll('#checagem-modulo8 .checagem-item').forEach(item => {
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

    const QUESTOES_MODULO8 = [
        {
            id: 1,
            categoria: 'Traduzindo para a Álgebra',
            modo: 'multipla',
            enunciado: 'Cada caderno custa <strong>p reais</strong>. Se você comprar <strong>3 cadernos iguais</strong> e uma borracha de <strong>R$ 4</strong>, qual expressão algébrica representa o gasto total?',
            opcoes: [
                'p + 3 + 4',
                '3p + 4',
                '3 + 4p',
                '7p'
            ],
            respostaCorreta: '3p + 4',
            explicacaoAcerto: 'Perfeito! Três cadernos de p reais custam 3 · p = 3p, e somando os R$ 4 da borracha temos 3p + 4!',
            dicaErro: 'Colar o 3 na letra p indica multiplicação (3 cadernos de p reais = 3p). Depois acrescente os 4 reais da borracha: 3p + 4.'
        },
        {
            id: 2,
            categoria: 'Valor Numérico',
            modo: 'teclado',
            quadroHTML: '2x + 5   (para x = 4)',
            respostaCorreta: 13,
            enunciado: 'Calcule o valor numérico da expressão algébrica <strong>2x + 5</strong> quando <strong>x = 4</strong>:',
            explicacaoAcerto: 'Muito bem! Substituindo x por 4: 2 · 4 + 5 = 8 + 5 = 13!',
            dicaErro: 'Troque x por 4 lembrando que 2x significa 2 · x: faça primeiro 2 · 4 = 8 e depois 8 + 5 = 13.'
        },
        {
            id: 3,
            categoria: 'Cuidado: 2x vs x + 2',
            modo: 'multipla',
            quadroHTML: '2x   e   x + 2   (para x = 6)',
            enunciado: 'Quando <strong>x = 6</strong>, quais são, respectivamente, os valores de <strong>2x</strong> e de <strong>x + 2</strong>?',
            opcoes: [
                '8 e 8',
                '26 e 8',
                '8 e 12',
                '12 e 8'
            ],
            respostaCorreta: '12 e 8',
            explicacaoAcerto: 'Exato! 2x é o dobro de x (2 · 6 = 12), enquanto x + 2 é x mais 2 (6 + 2 = 8)!',
            dicaErro: 'Não confunda 2x com x + 2! Em 2x multiplicamos 2 · 6 = 12; em x + 2 somamos 6 + 2 = 8.'
        },
        {
            id: 4,
            categoria: 'Equilíbrio na Balança',
            modo: 'balanca',
            balancaCfg: { aEsq: 1, bEsq: 7, aDir: 0, bDir: 19 },
            dicaBalanca: 'Elimine o +7 fazendo a operação inversa nos dois pratos da balança!',
            enunciado: 'Use a balança para resolver a equação <strong>x + 7 = 19</strong> mantendo os dois membros em equilíbrio:',
            explicacaoAcerto: 'Excelente! Subtraindo 7 dos dois lados (x + 7 − 7 = 19 − 7), descobrimos x = 12!',
            dicaErro: 'Como há +7 junto com x no 1º membro, clique em "Subtrair 7 dos 2 lados (−7)" para isolar o x.'
        },
        {
            id: 5,
            categoria: 'Duas Etapas na Balança',
            modo: 'balanca',
            balancaCfg: { aEsq: 2, bEsq: 3, aDir: 0, bDir: 11 },
            dicaBalanca: 'Primeiro tire o +3 dos dois lados; depois divida os dois lados para deixar apenas um x!',
            enunciado: 'Isole a incógnita <strong>x</strong> na balança para resolver <strong>2x + 3 = 11</strong>:',
            explicacaoAcerto: 'Perfeito! Subtraímos 3 dos dois lados (2x = 8) e dividimos os dois lados por 2 (x = 4)!',
            dicaErro: '1º passo: clique em "Subtrair 3 dos 2 lados (−3)" para obter 2x = 8. 2º passo: clique em "Dividir os 2 lados por 2 (÷2)".'
        },
        {
            id: 6,
            categoria: 'Subtração na Balança',
            modo: 'balanca',
            balancaCfg: { aEsq: 3, bEsq: -4, aDir: 0, bDir: 11 },
            dicaBalanca: 'Para eliminar −4 no 1º membro, qual operação inversa devemos fazer nos dois lados?',
            enunciado: 'Resolva na balança a equação <strong>3x − 4 = 11</strong>:',
            explicacaoAcerto: 'Muito bem! Somamos 4 aos dois lados (3x = 15) e dividimos os dois lados por 3, encontrando x = 5!',
            dicaErro: '1º passo: elimine o −4 clicando em "Somar 4 nos 2 lados (+4)" → 3x = 15. 2º passo: divida os 2 lados por 3 → x = 5.'
        },
        {
            id: 7,
            categoria: 'Incógnita nos Dois Pratos',
            modo: 'balanca',
            balancaCfg: { aEsq: 3, bEsq: 1, aDir: 1, bDir: 9 },
            dicaBalanca: 'Há caixas x nos dois pratos! Retire x dos dois lados e elimine os pesos extras até isolar x.',
            enunciado: 'Resolva na balança a equação com incógnita nos dois membros: <strong>3x + 1 = x + 9</strong>:',
            explicacaoAcerto: 'Brilhante! Tirando x dos dois lados (2x + 1 = 9), tirando 1 dos dois lados (2x = 8) e dividindo por 2, achamos x = 4!',
            dicaErro: 'Clique em "Tirar x dos 2 lados (−x)" e "Subtrair 1 dos 2 lados (−1)" para chegar a 2x = 8, e finalize dividindo por 2.'
        },
        {
            id: 8,
            categoria: 'Equação com x nos Dois Lados',
            modo: 'teclado',
            quadroHTML: '5x − 3 = 2x + 12',
            respostaCorreta: 5,
            enunciado: 'Resolva a equação <strong>5x − 3 = 2x + 12</strong> e digite o valor de <strong>x</strong>:',
            explicacaoAcerto: 'Correto! Tirando 2x dos dois lados temos 3x − 3 = 12; somando 3 aos dois lados dá 3x = 15; dividindo por 3, x = 5!',
            dicaErro: '1º) Subtraia 2x dos dois lados: 3x − 3 = 12. 2º) Some 3 aos dois lados: 3x = 15. 3º) Divida por 3: x = 5.'
        },
        {
            id: 9,
            categoria: 'Equação com Parênteses',
            modo: 'teclado',
            quadroHTML: '2(x + 4) = 22',
            respostaCorreta: 7,
            enunciado: 'Aplique a propriedade distributiva (ou divida ambos os lados por 2) e resolva <strong>2(x + 4) = 22</strong>:',
            explicacaoAcerto: 'Exato! 2x + 8 = 22 → 2x = 14 → x = 7 (verificação: 2 · (7 + 4) = 2 · 11 = 22)!',
            dicaErro: 'Multiplicando o 2 pelos termos dos parênteses: 2x + 8 = 22. Subtraia 8 dos dois lados (2x = 14) e divida por 2 (x = 7).'
        },
        {
            id: 10,
            categoria: 'Propriedade Distributiva',
            modo: 'multipla',
            quadroHTML: '3(2x − 5) = 21',
            enunciado: 'Ao eliminar os parênteses na equação <strong>3(2x − 5) = 21</strong> pela propriedade distributiva, qual equação obtemos?',
            opcoes: [
                '6x − 15 = 21, pois o 3 multiplica tanto o 2x quanto o −5',
                '6x − 5 = 21, pois o 3 multiplica apenas o primeiro termo',
                '5x − 8 = 21, pois somamos o 3 a cada termo',
                '6x + 15 = 21, pois o sinal de menos some automaticamente'
            ],
            respostaCorreta: '6x − 15 = 21, pois o 3 multiplica tanto o 2x quanto o −5',
            explicacaoAcerto: 'Perfeito! 3 · 2x = 6x e 3 · (−5) = −15, formando 6x − 15 = 21 (donde 6x = 36 e x = 6).',
            dicaErro: 'O número fora dos parênteses multiplica TODOS os termos de dentro: 3 · 2x = 6x e 3 · (−5) = −15.'
        },
        {
            id: 11,
            categoria: 'Equação com Frações e MMC',
            modo: 'teclado',
            quadroHTML: `${fracaoAlgHTML('x', '2')} + ${fracaoAlgHTML('x', '3')} = 5`,
            respostaCorreta: 6,
            enunciado: 'Usando <strong>MMC(2, 3) = 6</strong> para igualar os denominadores, resolva a equação <strong>x/2 + x/3 = 5</strong>:',
            explicacaoAcerto: 'Excelente! 3x/6 + 2x/6 = 5 → 5x/6 = 5 → 5x = 30 → x = 6!',
            dicaErro: 'Com denominador 6: 3x/6 + 2x/6 = 5 → 5x/6 = 5. Multiplique os dois lados por 6 (5x = 30) e divida por 5: x = 6.'
        },
        {
            id: 12,
            categoria: 'Equação Fracionária',
            modo: 'teclado',
            quadroHTML: `${fracaoAlgHTML('x', '4')} + ${fracaoAlgHTML('x', '2')} = 9`,
            respostaCorreta: 12,
            enunciado: 'Sabendo que <strong>MMC(4, 2) = 4</strong>, resolva a equação <strong>x/4 + x/2 = 9</strong>:',
            explicacaoAcerto: 'Muito bem! Reescrevendo x/2 como 2x/4: x/4 + 2x/4 = 9 → 3x/4 = 9 → 3x = 36 → x = 12!',
            dicaErro: 'Transforme x/2 em 2x/4. Somando com x/4 temos 3x/4 = 9. Multiplique os 2 lados por 4 (3x = 36) e divida por 3 (x = 12).'
        },
        {
            id: 13,
            categoria: 'MDC que Leva a Equação',
            modo: 'multipla',
            enunciado: 'Uma professora tem <strong>24 lápis azuis</strong> e <strong>36 vermelhos</strong> para montar <strong>n kits iguais</strong> com a maior quantidade possível <strong>k</strong> de lápis por kit, sem misturar cores e sem sobras (<strong>k · n = 60</strong>). Quais são os valores de <strong>k</strong> e <strong>n</strong>?',
            opcoes: [
                'k = 6 lápis por kit e n = 10 kits no total',
                'k = 72 lápis por kit e n = 2 kits no total',
                'k = 12 lápis por kit e n = 5 kits no total',
                'k = 24 lápis por kit e n = 3 kits no total'
            ],
            respostaCorreta: 'k = 12 lápis por kit e n = 5 kits no total',
            explicacaoAcerto: 'Perfeito! k = MDC(24, 36) = 12 lápis por kit, e na equação 12n = 60 encontramos n = 60 ÷ 12 = 5 kits!',
            dicaErro: 'Primeiro ache o maior tamanho igual com MDC(24, 36) = 12 (k = 12). Como há 24 + 36 = 60 lápis, resolva 12n = 60 → n = 5.'
        },
        {
            id: 14,
            categoria: 'Equação com Potência (x²)',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> − 9 = 40   (x > 0)',
            respostaCorreta: 7,
            enunciado: 'Sabendo que <strong>x</strong> é um número positivo, isole <strong>x<sup>2</sup></strong> e aplique a raiz quadrada para resolver <strong>x<sup>2</sup> − 9 = 40</strong>:',
            explicacaoAcerto: 'Correto! Somando 9 aos dois lados temos x² = 49, e para x positivo obtemos x = √49 = 7!',
            dicaErro: '1º) Some 9 aos dois lados: x² = 40 + 9 = 49. 2º) Extraia a raiz quadrada: qual número positivo ao quadrado dá 49? 7!'
        },
        {
            id: 15,
            categoria: 'Equação com Raiz (√x)',
            modo: 'multipla',
            quadroHTML: '√x + 3 = 11',
            enunciado: 'Qual é a solução da equação com raiz quadrada <strong>√x + 3 = 11</strong>?',
            opcoes: [
                'x = 64, pois subtraímos 3 dos dois lados (√x = 8) e elevamos ao quadrado (x = 8² = 64)',
                'x = 4, pois √x = 8 e dividimos 8 por 2',
                'x = 16, pois 11 − 3 = 8 e 8 + 8 = 16',
                'x = 196, pois somamos 11 + 3 = 14 e fazemos 14²'
            ],
            respostaCorreta: 'x = 64, pois subtraímos 3 dos dois lados (√x = 8) e elevamos ao quadrado (x = 8² = 64)',
            explicacaoAcerto: 'Isso mesmo! Isolamos √x = 8 e usamos a operação inversa da raiz quadrada (elevar ao quadrado): x = 8² = 64!',
            dicaErro: 'Primeiro subtraia 3 dos dois lados: √x = 11 − 3 = 8. Se a raiz quadrada de x vale 8, então x = 8 × 8 = 64!'
        },
        {
            id: 16,
            categoria: 'Equação Exponencial: Ideia Central',
            modo: 'multipla',
            quadroHTML: '2<sup>x</sup> = 16',
            enunciado: 'Na equação exponencial <strong>2<sup>x</sup> = 16</strong> (onde <strong>x é o expoente</strong>), por que a resposta correta é <strong>x = 4</strong>, e não 8?',
            opcoes: [
                'Porque subtraímos 16 − 12 = 4',
                'Porque fatoramos 16 = 2⁴ para igualar as bases (2ˣ = 2⁴), concluindo que x = 4',
                'Porque sempre dividimos o número da direita por 4',
                'Porque 2 + 2 = 4'
            ],
            respostaCorreta: 'Porque fatoramos 16 = 2⁴ para igualar as bases (2ˣ = 2⁴), concluindo que x = 4',
            explicacaoAcerto: 'Perfeito! Como 2 × 2 × 2 × 2 = 16 = 2⁴, igualamos as bases em 2ˣ = 2⁴ e igualamos os expoentes: x = 4!',
            dicaErro: 'Em 2ˣ = 16, x não está multiplicando o 2 — ele é o expoente! Fatore 16 na base 2: 2¹=2, 2²=4, 2³=8, 2⁴=16 → x = 4.'
        },
        {
            id: 17,
            categoria: 'Equação Exponencial Direta',
            modo: 'teclado',
            quadroHTML: '3<sup>x</sup> = 81',
            respostaCorreta: 4,
            enunciado: 'Escreva <strong>81</strong> como potência de base 3 e descubra o valor de <strong>x</strong> na equação exponencial <strong>3<sup>x</sup> = 81</strong>:',
            explicacaoAcerto: 'Excelente! 3¹ = 3, 3² = 9, 3³ = 27 e 3⁴ = 81. Logo, 3ˣ = 3⁴ e x = 4!',
            dicaErro: 'Multiplique o 3 por ele mesmo até chegar em 81: 3 × 3 = 9; 9 × 3 = 27; 27 × 3 = 81 (4 fatores). Portanto, x = 4.'
        },
        {
            id: 18,
            categoria: 'Exponencial Igual a 1',
            modo: 'multipla',
            quadroHTML: '9<sup>x</sup> = 1',
            enunciado: 'Qual valor de <strong>x</strong> torna verdadeira a equação exponencial <strong>9<sup>x</sup> = 1</strong>?',
            opcoes: [
                'x = 1, porque 9¹ = 1',
                'x = 9, porque 9 ÷ 9 = 1',
                'Não existe nenhum valor para x',
                'x = 0, porque qualquer base diferente de zero elevada a 0 vale 1 (9⁰ = 1)'
            ],
            respostaCorreta: 'x = 0, porque qualquer base diferente de zero elevada a 0 vale 1 (9⁰ = 1)',
            explicacaoAcerto: 'Olhar afiado! Trocando 1 por 9⁰ ficamos com 9ˣ = 9⁰, o que nos dá imediatamente x = 0!',
            dicaErro: 'Lembre-se do caso especial de potências: todo número diferente de zero elevado a 0 vale 1 (9⁰ = 1). Logo, x = 0.'
        },
        {
            id: 19,
            categoria: 'Expressão no Expoente',
            modo: 'multipla',
            quadroHTML: '5<sup>2x − 1</sup> = 125',
            enunciado: 'Para resolver <strong>5<sup>2x − 1</sup> = 125</strong>, fatoramos <strong>125 = 5<sup>3</sup></strong>. Igualando os expoentes, qual equação obtemos e qual é o valor de <strong>x</strong>?',
            opcoes: [
                '2x − 1 = 125, resultando em x = 63',
                '2x − 1 = 5, resultando em x = 3',
                '2x − 1 = 3, resultando em 2x = 4 e x = 2',
                '2x = 3, resultando em x = 1'
            ],
            respostaCorreta: '2x − 1 = 3, resultando em 2x = 4 e x = 2',
            explicacaoAcerto: 'Fantástico! De 5²ˣ⁻¹ = 5³ igualamos os expoentes: 2x − 1 = 3 → 2x = 4 → x = 2!',
            dicaErro: 'Como 125 = 5 × 5 × 5 = 5³, temos 5²ˣ⁻¹ = 5³. Igualando os dois expoentes: 2x − 1 = 3 → some 1 nos dois lados (2x = 4) → x = 2.'
        },
        {
            id: 20,
            categoria: 'Desafio Final Integrado',
            modo: 'teclado',
            quadroHTML: '3 · 2<sup>x</sup> − 4 = 20',
            respostaCorreta: 3,
            enunciado: 'Desafio Final! Combine a regra da balança com a equação exponencial: isole primeiro <strong>2<sup>x</sup></strong> e descubra o valor de <strong>x</strong> em <strong>3 · 2<sup>x</sup> − 4 = 20</strong>:',
            explicacaoAcerto: 'Parabéns! Somando 4 nos dois lados temos 3 · 2ˣ = 24; dividindo por 3 temos 2ˣ = 8 = 2³; logo x = 3! Você concluiu todas as 20 questões do Módulo 8!',
            dicaErro: '1º) Some 4 aos dois lados: 3 · 2ˣ = 24. 2º) Divida os dois lados por 3: 2ˣ = 8. 3º) Iguale as bases: 8 = 2³, então 2ˣ = 2³ → x = 3!'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo8_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo8', lista, QUESTOES_MODULO8.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO8.some(q => q.id === numId)) {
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
    const elBalancaArea = document.getElementById('exercicio-balanca-area');
    const elBalancaDica = document.getElementById('exercicio-balanca-dica');
    const btnResetarBalancaEx = document.getElementById('btn-resetar-balanca-ex');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const balancaExercicio = criarBalancaEquacao(
        document.getElementById('balanca-exercicio-container'),
        {
            permitirTesteDesequilibrio: false,
            aoConcluir: () => {
                const q = QUESTOES_MODULO8[indiceQuestaoAtual];
                if (q && q.modo === 'balanca') {
                    registrarAcerto(q);
                }
            },
            aoErrar: (motivo, acaoTexto) => {
                const q = QUESTOES_MODULO8[indiceQuestaoAtual];
                if (q && q.modo === 'balanca') {
                    exibirFeedbackErro(q, acaoTexto, motivo);
                }
            }
        }
    );

    if (btnResetarBalancaEx && balancaExercicio) {
        btnResetarBalancaEx.addEventListener('click', () => {
            const q = QUESTOES_MODULO8[indiceQuestaoAtual];
            if (q && q.modo === 'balanca') {
                tocarSom('clique');
                balancaExercicio.iniciar(q.balancaCfg);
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
        QUESTOES_MODULO8.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO8.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO8.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO8.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO8.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 8!</h3>
                    <p>Você dominou expressões algébricas, o equilíbrio da balança nas equações, frações com MMC, problemas com MDC, raízes e equações exponenciais!</p>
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
        const q = QUESTOES_MODULO8[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO8.length}`;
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
            if (q.quadroHTML) {
                elQuadroVisual.style.display = 'flex';
                elQuadroVisual.innerHTML = `
                    <span class="quadro-visual-legenda">Equação / Expressão:</span>
                    <div class="quadro-alg-visual">${q.quadroHTML}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'balanca') {
            if (elBalancaArea) elBalancaArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elBalancaDica) elBalancaDica.textContent = q.dicaBalanca || 'Aplique a mesma operação nos dois pratos até isolar x!';
            if (balancaExercicio) {
                balancaExercicio.iniciar(q.balancaCfg);
            }
        } else if (q.modo === 'teclado') {
            if (elBalancaArea) elBalancaArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elBalancaArea) elBalancaArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO8.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO8.length}. Continue assim!`
        );

        atualizarPlacarETrilha();
    }

    function exibirFeedbackErro(questao, respostaDadaTexto, observacao = '') {
        tocarSom('erro');
        aplicarEfeitoCard('efeito-erro');

        abrirModalSite({
            titulo: `Ops! Vamos revisar a Questão ${questao.id}!`,
            mensagem: `Sua resposta foi <strong>"${respostaDadaTexto}"</strong>, mas ainda não é a resposta certa.${observacao ? `<br><br>${observacao}` : ''}`,
            dicaHTML: `<strong>Dica Passo a Passo:</strong><br>${questao.dicaErro}`,
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO8.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO8[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const bruto = elInputResposta ? elInputResposta.value.trim().replace(/\./g, '').replace(/\s+/g, '') : '';
            if (bruto === '' || bruto === '-') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um número antes de responder.');
                return;
            }

            const valorUsuario = Number(bruto.replace(/^\+/, ''));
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
            if (indiceQuestaoAtual < QUESTOES_MODULO8.length - 1) {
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
