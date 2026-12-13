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

    function radicalHTML(radicando, indice = 2) {
        const indHTML = indice === 2 ? '' : `<sup class="rad-ind">${indice}</sup>`;
        return `<span class="rad">${indHTML}<span class="rad-simb">√</span><span class="rad-num">${radicando}</span></span>`;
    }

    function descreverMultiplicacaoPotencia(base, exp) {
        if (exp === 0) return `${base} elevado a 0 = 1 (caso especial do expoente 0)`;
        if (exp === 1) return `${base} aparece 1 vez = ${formatarNumeroBR(base)}`;
        return `${Array(exp).fill(base).join(' × ')} = ${formatarNumeroBR(Math.pow(base, exp))}`;
    }

    const elRedeBase = document.getElementById('rede-base-valor');
    const elRedeExp = document.getElementById('rede-exp-valor');
    const elRedeLista = document.getElementById('rede-rodadas-lista');
    const elRedeResumo = document.getElementById('rede-resumo-texto');
    let redeBase = 3;
    let redeExp = 3;

    function atualizarRedeSocial() {
        if (!elRedeLista) return;
        if (elRedeBase) elRedeBase.textContent = String(redeBase);
        if (elRedeExp) elRedeExp.textContent = String(redeExp);

        elRedeLista.innerHTML = '';
        for (let r = 1; r <= 4; r++) {
            const val = Math.pow(redeBase, r);
            const fatores = Array(r).fill(redeBase).join(' × ');
            const item = document.createElement('div');
            item.className = 'rede-rodada-item' + (r === redeExp ? ' ativa' : '');
            item.innerHTML = `
                <span>${r}ª rodada (${redeBase}<sup>${r}</sup>)</span>
                <span>${fatores} = <strong>${formatarNumeroBR(val)}</strong></span>
            `;
            elRedeLista.appendChild(item);
        }

        if (elRedeResumo) {
            const total = Math.pow(redeBase, redeExp);
            elRedeResumo.innerHTML = `Na ${redeExp}ª rodada: ${redeBase}<sup>${redeExp}</sup> = ${Array(redeExp).fill(redeBase).join(' × ')} = ${formatarNumeroBR(total)} pessoas alcançadas!`;
        }
    }

    if (elRedeLista) {
        const ligarRede = (id, fn) => {
            const b = document.getElementById(id);
            if (b) b.addEventListener('click', fn);
        };
        ligarRede('btn-rede-base-menos', () => {
            if (redeBase > 2) { redeBase--; tocarSom('clique'); atualizarRedeSocial(); }
            else tocarSom('erro');
        });
        ligarRede('btn-rede-base-mais', () => {
            if (redeBase < 5) { redeBase++; tocarSom('clique'); atualizarRedeSocial(); }
            else tocarSom('erro');
        });
        ligarRede('btn-rede-exp-menos', () => {
            if (redeExp > 1) { redeExp--; tocarSom('clique'); atualizarRedeSocial(); }
            else tocarSom('erro');
        });
        ligarRede('btn-rede-exp-mais', () => {
            if (redeExp < 4) { redeExp++; tocarSom('clique'); atualizarRedeSocial(); }
            else tocarSom('erro');
        });
        atualizarRedeSocial();
    }

    const elQuadLado = document.getElementById('quad-lado-valor');
    const elQuadConta = document.getElementById('quad-conta-texto');
    const elQuadGrade = document.getElementById('quadrado-grade-visual');
    let quadLado = 5;

    function atualizarQuadradoVisual() {
        if (!elQuadGrade) return;
        if (elQuadLado) elQuadLado.textContent = String(quadLado);
        if (elQuadConta) {
            elQuadConta.innerHTML = `${quadLado}<sup>2</sup> = ${quadLado} × ${quadLado} = ${quadLado * quadLado} quadradinhos`;
        }
        elQuadGrade.style.gridTemplateColumns = `repeat(${quadLado}, 20px)`;
        elQuadGrade.innerHTML = '';
        for (let i = 0; i < quadLado * quadLado; i++) {
            const cel = document.createElement('div');
            cel.className = 'quad-celula';
            elQuadGrade.appendChild(cel);
        }
    }

    if (elQuadGrade) {
        const btnMenos = document.getElementById('btn-quad-menos');
        const btnMais = document.getElementById('btn-quad-mais');
        if (btnMenos) {
            btnMenos.addEventListener('click', () => {
                if (quadLado > 1) { quadLado--; tocarSom('clique'); atualizarQuadradoVisual(); }
                else tocarSom('erro');
            });
        }
        if (btnMais) {
            btnMais.addEventListener('click', () => {
                if (quadLado < 8) { quadLado++; tocarSom('clique'); atualizarQuadradoVisual(); }
                else tocarSom('erro');
            });
        }
        atualizarQuadradoVisual();
    }

    const DESAFIOS_DETETIVE = [
        { indice: 2, radicando: 49, resposta: 7 },
        { indice: 2, radicando: 81, resposta: 9 },
        { indice: 2, radicando: 64, resposta: 8 },
        { indice: 3, radicando: 8, resposta: 2 },
        { indice: 3, radicando: 27, resposta: 3 },
        { indice: 3, radicando: 125, resposta: 5 }
    ];

    const elDetetiveDesafios = document.getElementById('detetive-desafios');
    const elDetetiveAlvo = document.getElementById('detetive-alvo-formula');
    const elDetetiveChute = document.getElementById('detetive-chute-valor');
    const elDetetiveComp = document.getElementById('detetive-comparacao');
    let idxDesafioDetetive = 0;
    let chuteDetetive = 5;

    function atualizarDetetive(tocarAcerto = false) {
        if (!elDetetiveComp) return;
        const d = DESAFIOS_DETETIVE[idxDesafioDetetive];
        if (elDetetiveAlvo) elDetetiveAlvo.innerHTML = radicalHTML(d.radicando, d.indice);
        if (elDetetiveChute) elDetetiveChute.textContent = String(chuteDetetive);

        const pot = Math.pow(chuteDetetive, d.indice);
        const fatores = Array(d.indice).fill(chuteDetetive).join(' × ');

        if (pot === d.radicando) {
            elDetetiveComp.classList.add('achou');
            elDetetiveComp.innerHTML = `<strong>Exato! Você encontrou a raiz!</strong> Como <strong>${chuteDetetive}<sup>${d.indice}</sup> = ${fatores} = ${d.radicando}</strong>, concluímos que ${radicalHTML(d.radicando, d.indice)} = <strong>${chuteDetetive}</strong>!`;
            if (tocarAcerto) tocarSom('acerto');
        } else if (pot < d.radicando) {
            elDetetiveComp.classList.remove('achou');
            elDetetiveComp.innerHTML = `Testando <strong>${chuteDetetive}</strong>: ${chuteDetetive}<sup>${d.indice}</sup> = ${fatores} = <strong>${formatarNumeroBR(pot)}</strong> (ainda é <strong>pouco</strong> para chegar em ${d.radicando}; aumente o número!).`;
        } else {
            elDetetiveComp.classList.remove('achou');
            elDetetiveComp.innerHTML = `Testando <strong>${chuteDetetive}</strong>: ${chuteDetetive}<sup>${d.indice}</sup> = ${fatores} = <strong>${formatarNumeroBR(pot)}</strong> (<strong>passou</strong> de ${d.radicando}; diminua o número!).`;
        }
    }

    if (elDetetiveDesafios) {
        DESAFIOS_DETETIVE.forEach((d, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'detetive-btn-raiz' + (idx === 0 ? ' ativo' : '');
            btn.innerHTML = radicalHTML(d.radicando, d.indice);
            btn.addEventListener('click', () => {
                idxDesafioDetetive = idx;
                chuteDetetive = 1;
                elDetetiveDesafios.querySelectorAll('.detetive-btn-raiz').forEach((b, i) => {
                    b.classList.toggle('ativo', i === idx);
                });
                tocarSom('clique');
                atualizarDetetive(false);
            });
            elDetetiveDesafios.appendChild(btn);
        });

        const btnMenos = document.getElementById('btn-detetive-menos');
        const btnMais = document.getElementById('btn-detetive-mais');
        if (btnMenos) {
            btnMenos.addEventListener('click', () => {
                if (chuteDetetive > 1) {
                    chuteDetetive--;
                    tocarSom('clique');
                    atualizarDetetive(true);
                } else {
                    tocarSom('erro');
                }
            });
        }
        if (btnMais) {
            btnMais.addEventListener('click', () => {
                if (chuteDetetive < 10) {
                    chuteDetetive++;
                    tocarSom('clique');
                    atualizarDetetive(true);
                } else {
                    tocarSom('erro');
                }
            });
        }
        atualizarDetetive(false);
    }

    document.querySelectorAll('#checagem-modulo6 .checagem-item').forEach(item => {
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

    function criarMontadorPotencia(container, opcoes = {}) {
        if (!container) return null;

        let base = 1;
        let exp = 1;

        container.innerHTML = `
            <div class="montador-pot-topo">
                <div class="controle-pot-mini">
                    <span>Base (repete)</span>
                    <div class="controle-pot-botoes">
                        <button type="button" class="btn-pot-fixo" data-campo="base" data-delta="-1" aria-label="Diminuir base">-</button>
                        <strong data-visor="base">1</strong>
                        <button type="button" class="btn-pot-fixo" data-campo="base" data-delta="1" aria-label="Aumentar base">+</button>
                    </div>
                </div>
                <div class="visor-potencia-gigante"></div>
                <div class="controle-pot-mini">
                    <span>Expoente (quantas vezes)</span>
                    <div class="controle-pot-botoes">
                        <button type="button" class="btn-pot-fixo" data-campo="exp" data-delta="-1" aria-label="Diminuir expoente">-</button>
                        <strong data-visor="exp">1</strong>
                        <button type="button" class="btn-pot-fixo" data-campo="exp" data-delta="1" aria-label="Aumentar expoente">+</button>
                    </div>
                </div>
            </div>
            <div class="visor-multiplicacao-expandida"></div>
        `;

        const visorBase = container.querySelector('[data-visor="base"]');
        const visorExp = container.querySelector('[data-visor="exp"]');
        const visorGigante = container.querySelector('.visor-potencia-gigante');
        const visorExpandido = container.querySelector('.visor-multiplicacao-expandida');

        function atualizar() {
            const valor = Math.pow(base, exp);
            if (visorBase) visorBase.textContent = String(base);
            if (visorExp) visorExp.textContent = String(exp);
            if (visorGigante) visorGigante.innerHTML = `${base}<sup>${exp}</sup>`;
            if (visorExpandido) visorExpandido.textContent = descreverMultiplicacaoPotencia(base, exp);
            if (typeof opcoes.aoMudar === 'function') {
                opcoes.aoMudar(base, exp, valor);
            }
        }

        container.querySelectorAll('.btn-pot-fixo').forEach(btn => {
            btn.addEventListener('click', () => {
                const campo = btn.dataset.campo;
                const delta = Number(btn.dataset.delta);
                if (campo === 'base') {
                    const nova = base + delta;
                    if (nova < 1 || nova > 10) { tocarSom('erro'); return; }
                    base = nova;
                } else {
                    const novo = exp + delta;
                    if (novo < 0 || novo > 5) { tocarSom('erro'); return; }
                    exp = novo;
                }
                tocarSom('clique');
                atualizar();
            });
        });

        atualizar();

        return {
            obter: () => ({ base, exp, valor: Math.pow(base, exp) }),
            definir: (b, e) => {
                base = Math.max(1, Math.min(10, b));
                exp = Math.max(0, Math.min(5, e));
                atualizar();
            }
        };
    }

    const QUESTOES_MODULO6 = [
        {
            id: 1,
            categoria: 'Potência no Dia a Dia',
            modo: 'potencia',
            baseCorreta: 3,
            expCorreto: 3,
            dicaPotencia: 'Ajuste a Base para quantas pessoas recebem cada envio e o Expoente para o número de rodadas!',
            enunciado: 'Uma mensagem é compartilhada para <strong>3 amigos</strong>, e cada amigo repassa para outros <strong>3</strong> até completar a <strong>3ª rodada</strong> (<strong>3 × 3 × 3</strong>). Monte essa potência abaixo:',
            explicacaoAcerto: 'Perfeito! A base 3 se repete 3 vezes: 3³ = 3 × 3 × 3 = 27 pessoas alcançadas!',
            dicaErro: 'O fator que se repete é 3 (Base = 3) e a quantidade de rodadas é 3 (Expoente = 3), formando 3³ = 27.'
        },
        {
            id: 2,
            categoria: 'Cuidado Clássico',
            modo: 'multipla',
            quadroHTML: '2<sup>3</sup>',
            enunciado: 'Por que a potência <strong>2<sup>3</sup></strong> vale <strong>8</strong>, e <strong>não</strong> 6?',
            opcoes: [
                'Porque devemos somar 2 + 3 + 3 = 8',
                'Porque o expoente 3 manda multiplicar três fatores iguais a 2 (2 × 2 × 2 = 8), e não multiplicar 2 × 3',
                'Porque toda potência com base 2 termina em 8',
                'Porque base e expoente podem trocar de lugar e dar o mesmo valor'
            ],
            respostaCorreta: 'Porque o expoente 3 manda multiplicar três fatores iguais a 2 (2 × 2 × 2 = 8), e não multiplicar 2 × 3',
            explicacaoAcerto: 'Exato! O expoente indica quantas vezes repetimos a base na multiplicação: 2 × 2 × 2 = 8!',
            dicaErro: 'Nunca multiplique a base pelo expoente! Em 2³, repetimos o fator 2 três vezes: 2 × 2 = 4 e 4 × 2 = 8.'
        },
        {
            id: 3,
            categoria: 'Multiplicação Repetida',
            modo: 'potencia',
            baseCorreta: 4,
            expCorreto: 4,
            quadroHTML: '4 × 4 × 4 × 4',
            dicaPotencia: 'Quem é o fator que está se repetindo e quantas vezes ele aparece?',
            enunciado: 'Represente a multiplicação repetida <strong>4 × 4 × 4 × 4</strong> como uma única potência no montador:',
            explicacaoAcerto: 'Muito bem! Quatro fatores iguais a 4 formam 4⁴ = 256!',
            dicaErro: 'O número 4 aparece multiplicando 4 vezes: coloque Base = 4 e Expoente = 4.'
        },
        {
            id: 4,
            categoria: 'Nomes na Potenciação',
            modo: 'multipla',
            quadroHTML: '5<sup>3</sup> = 125',
            enunciado: 'Na igualdade <strong>5<sup>3</sup> = 125</strong>, quais são, respectivamente, os nomes de <strong>5</strong>, <strong>3</strong> e <strong>125</strong>?',
            opcoes: [
                '5 é o expoente, 3 é a base e 125 é o quociente',
                '5 é o radicando, 3 é o índice e 125 é a raiz',
                '5 e 3 são as parcelas e 125 é a soma',
                '5 é a base, 3 é o expoente e 125 é a potência'
            ],
            respostaCorreta: '5 é a base, 3 é o expoente e 125 é a potência',
            explicacaoAcerto: 'Correto! 5 é a base (que se repete), 3 é o expoente (5 × 5 × 5) e 125 é a potência (resultado final).',
            dicaErro: 'Na potenciação, o número de baixo que se repete é a base (5), o número pequeno no alto é o expoente (3) e o resultado é a potência (125).'
        },
        {
            id: 5,
            categoria: 'Quadrado de um Número',
            modo: 'potencia',
            baseCorreta: 6,
            expCorreto: 2,
            dicaPotencia: 'Lembre-se: a área de um quadrado de lado 6 é "seis ao quadrado"!',
            enunciado: 'Um jardim quadrado tem <strong>6 metros</strong> em cada lado, ocupando uma área de <strong>6 × 6</strong> metros quadrados. Monte a potência correspondente:',
            explicacaoAcerto: 'Perfeito! "Seis ao quadrado" se escreve 6² = 6 × 6 = 36!',
            dicaErro: 'Como o lado mede 6 e multiplicamos lado × lado (2 fatores iguais a 6), monte Base = 6 e Expoente = 2 (6² = 36).'
        },
        {
            id: 6,
            categoria: 'Base e Expoente não Trocam',
            modo: 'teclado',
            quadroHTML: '3<sup>2</sup> − 2<sup>3</sup>',
            respostaCorreta: 1,
            enunciado: 'Para ver que base e expoente não podem trocar de lugar, calcule a diferença <strong>3<sup>2</sup> − 2<sup>3</sup></strong>:',
            explicacaoAcerto: 'Isso mesmo! 3² = 3 × 3 = 9 e 2³ = 2 × 2 × 2 = 8. A diferença é 9 − 8 = 1!',
            dicaErro: 'Calcule cada potência separadamente: 3² = 3 × 3 = 9, e 2³ = 2 × 2 × 2 = 8. Depois subtraia: 9 − 8 = 1.'
        },
        {
            id: 7,
            categoria: 'Expoentes 0 e 1',
            modo: 'multipla',
            quadroHTML: '9<sup>0</sup>   e   7<sup>1</sup>',
            enunciado: 'Pelos casos especiais da potenciação, quais são os valores de <strong>9<sup>0</sup></strong> e <strong>7<sup>1</sup></strong>, respectivamente?',
            opcoes: [
                '1 e 7',
                '0 e 7',
                '9 e 1',
                '0 e 1'
            ],
            respostaCorreta: '1 e 7',
            explicacaoAcerto: 'Excelente! Qualquer número diferente de zero elevado a 0 vale 1 (9⁰ = 1), e qualquer número elevado a 1 é ele mesmo (7¹ = 7).',
            dicaErro: 'Cuidado com 9⁰: todo número diferente de zero elevado a 0 vale 1 (e nunca 0!). Já 7¹ vale o próprio 7.'
        },
        {
            id: 8,
            categoria: 'Potências de 10',
            modo: 'teclado',
            quadroHTML: '10<sup>3</sup> + 10<sup>2</sup>',
            respostaCorreta: 1100,
            enunciado: 'Nas potências de base 10, o expoente indica quantos zeros vêm depois do 1. Calcule <strong>10<sup>3</sup> + 10<sup>2</sup></strong>:',
            explicacaoAcerto: 'Muito bem! 10³ = 1.000 (três zeros) e 10² = 100 (dois zeros). Somando: 1.000 + 100 = 1.100!',
            dicaErro: '10³ é o 1 seguido de 3 zeros (1.000), e 10² é o 1 seguido de 2 zeros (100). Some 1.000 + 100 = 1.100.'
        },
        {
            id: 9,
            categoria: 'Soma de Potências',
            modo: 'teclado',
            quadroHTML: '2<sup>4</sup> + 3<sup>2</sup>',
            respostaCorreta: 25,
            enunciado: 'Resolva linha por linha e digite o valor de <strong>2<sup>4</sup> + 3<sup>2</sup></strong>:',
            explicacaoAcerto: 'Correto! 2⁴ = 2 × 2 × 2 × 2 = 16 e 3² = 3 × 3 = 9. Somando: 16 + 9 = 25!',
            dicaErro: 'Primeiro calcule 2⁴ = 2 × 2 × 2 × 2 = 16. Depois calcule 3² = 3 × 3 = 9. Por fim, some 16 + 9 = 25.'
        },
        {
            id: 10,
            categoria: 'Expressão com Potência',
            modo: 'multipla',
            quadroHTML: '(1 + 2)<sup>3</sup> × 2',
            enunciado: 'Qual é a ordem correta para resolver a expressão <strong>(1 + 2)<sup>3</sup> × 2</strong> e qual é seu resultado?',
            opcoes: [
                'Multiplicar 3 × 2 no expoente primeiro, obtendo 3⁶',
                'Elevar 1³ + 2³ = 9 e multiplicar por 2, obtendo 18',
                '1º parênteses (1 + 2 = 3), 2º potência (3³ = 27) e 3º multiplicação (27 × 2 = 54)',
                'Multiplicar 2 × 2 = 4 dentro dos parênteses primeiro, obtendo 125'
            ],
            respostaCorreta: '1º parênteses (1 + 2 = 3), 2º potência (3³ = 27) e 3º multiplicação (27 × 2 = 54)',
            explicacaoAcerto: 'Perfeito! Primeiro os parênteses (3), depois a potência antes da multiplicação (3³ = 27) e por último 27 × 2 = 54!',
            dicaErro: 'Siga a prioridade: 1º) Parênteses: 1 + 2 = 3 → 3³ × 2. 2º) Potência antes de multiplicar: 3³ = 27. 3º) 27 × 2 = 54.'
        },
        {
            id: 11,
            categoria: 'Cálculo de Expressão com Potência',
            modo: 'teclado',
            quadroHTML: '(5 − 3)<sup>4</sup> × 3',
            respostaCorreta: 48,
            enunciado: 'Calcule o valor da expressão <strong>(5 − 3)<sup>4</sup> × 3</strong>:',
            explicacaoAcerto: 'Exato! (5 − 3) = 2; depois a potência 2⁴ = 16; e finalmente 16 × 3 = 48!',
            dicaErro: '1º) Resolva os parênteses: 5 − 3 = 2. 2º) Calcule 2⁴ = 2 × 2 × 2 × 2 = 16. 3º) Multiplique: 16 × 3 = 48.'
        },
        {
            id: 12,
            categoria: 'Conceito de Raiz Quadrada',
            modo: 'multipla',
            quadroHTML: `${radicalHTML(49)} = 7`,
            enunciado: 'Quando o índice não aparece no radical, temos uma <strong>raiz quadrada</strong>. Por que <strong>√49 = 7</strong>?',
            opcoes: [
                'Porque 49 − 42 = 7',
                'Porque o índice oculto é 2 e 7² = 7 × 7 = 49',
                'Porque a metade de 49 é aproximadamente 7',
                'Porque 4 + 9 − 6 = 7'
            ],
            respostaCorreta: 'Porque o índice oculto é 2 e 7² = 7 × 7 = 49',
            explicacaoAcerto: 'Isso mesmo! A raiz quadrada faz o caminho inverso do quadrado: como 7 × 7 = 49, √49 = 7!',
            dicaErro: 'Na raiz quadrada (índice 2), perguntamos: qual número positivo multiplicado por ele mesmo dá 49? Como 7 × 7 = 49, a resposta é 7.'
        },
        {
            id: 13,
            categoria: 'Encontrando a Raiz Quadrada',
            modo: 'teclado',
            quadroHTML: radicalHTML(81),
            respostaCorreta: 9,
            enunciado: 'Qual número positivo multiplicado por ele mesmo resulta em 81? Digite o valor de <strong>√81</strong>:',
            explicacaoAcerto: 'Correto! Como 9² = 9 × 9 = 81, temos √81 = 9!',
            dicaErro: 'Teste os quadrados perfeitos: 7 × 7 = 49, 8 × 8 = 64, 9 × 9 = 81! Logo, √81 = 9.'
        },
        {
            id: 14,
            categoria: 'Nomes na Radiciação',
            modo: 'multipla',
            quadroHTML: `${radicalHTML(64, 3)} = 4`,
            enunciado: 'Na raiz cúbica <strong>³√64 = 4</strong>, quem são o <strong>índice</strong>, o <strong>radicando</strong> e a <strong>raiz</strong>?',
            opcoes: [
                'Índice 64, radicando 3 e raiz 4',
                'Índice 4, radicando 64 e raiz 3',
                'Índice 2, radicando 64 e raiz 8',
                'Índice 3, radicando 64 e raiz 4'
            ],
            respostaCorreta: 'Índice 3, radicando 64 e raiz 4',
            explicacaoAcerto: 'Perfeito! O 3 no cantinho do radical é o índice, o 64 dentro do radical é o radicando e o resultado 4 é a raiz!',
            dicaErro: 'O número pequenino no alto do símbolo √ é o índice (3), o número lá dentro é o radicando (64) e o resultado final é a raiz (4).'
        },
        {
            id: 15,
            categoria: 'Potência e Raiz Cúbica',
            modo: 'potencia',
            baseCorreta: 5,
            expCorreto: 3,
            quadroHTML: `${radicalHTML(125, 3)} = 5`,
            dicaPotencia: 'Monte a potência que mostra 5 multiplicado por ele mesmo 3 vezes dando 125!',
            enunciado: 'Sabendo que a raiz cúbica <strong>³√125 = 5</strong>, monte no painel a <strong>potência</strong> que comprova esse resultado:',
            explicacaoAcerto: 'Brilhante! ³√125 = 5 equivale exatamente a 5³ = 5 × 5 × 5 = 125!',
            dicaErro: 'Para comprovar que ³√125 = 5, elevamos o resultado 5 (Base = 5) ao índice 3 (Expoente = 3): 5³ = 125.'
        },
        {
            id: 16,
            categoria: 'Evitando Armadilhas na Raiz',
            modo: 'multipla',
            quadroHTML: radicalHTML(36),
            enunciado: 'Um colega afirmou que <strong>√36 = 18</strong> porque dividiu 36 por 2. Qual explicação corrige esse engano?',
            opcoes: [
                'Raiz quadrada não é metade: procuramos qual número vezes ele mesmo dá 36, e como 6 × 6 = 36, √36 = 6',
                'Ele deveria ter dividido 36 por 4, encontrando 9',
                'Ele deveria ter multiplicado 36 × 2 = 72',
                'Não existe raiz quadrada exata para o número 36'
            ],
            respostaCorreta: 'Raiz quadrada não é metade: procuramos qual número vezes ele mesmo dá 36, e como 6 × 6 = 36, √36 = 6',
            explicacaoAcerto: 'Olhar certeiro! Achar a metade desfaz o dobro; já a raiz quadrada desfaz o quadrado (6² = 36 → √36 = 6).',
            dicaErro: 'Nunca confunda raiz quadrada com dividir por 2! Procure n × n = 36: como 6 × 6 = 36, √36 = 6.'
        },
        {
            id: 17,
            categoria: 'Raiz Cúbica com Potência',
            modo: 'teclado',
            quadroHTML: `${radicalHTML(27, 3)} + 2<sup>3</sup>`,
            respostaCorreta: 11,
            enunciado: 'Calcule o valor da expressão <strong>³√27 + 2<sup>3</sup></strong>:',
            explicacaoAcerto: 'Muito bem! ³√27 = 3 (pois 3 × 3 × 3 = 27) e 2³ = 8 (pois 2 × 2 × 2 = 8). Somando: 3 + 8 = 11!',
            dicaErro: 'Resolva cada parte: 1º) ³√27 = 3 (3 × 3 × 3 = 27). 2º) 2³ = 2 × 2 × 2 = 8. 3º) Some 3 + 8 = 11.'
        },
        {
            id: 18,
            categoria: 'Expoente Zero e Raiz',
            modo: 'teclado',
            quadroHTML: `5<sup>0</sup> + ${radicalHTML(16)}`,
            respostaCorreta: 5,
            enunciado: 'Calcule o resultado de <strong>5<sup>0</sup> + √16</strong>:',
            explicacaoAcerto: 'Excelente! 5⁰ = 1 e √16 = 4. Somando: 1 + 4 = 5!',
            dicaErro: 'Lembre-se: 5⁰ = 1 (qualquer base diferente de zero elevada a 0 vale 1) e √16 = 4 (pois 4 × 4 = 16). Some 1 + 4 = 5.'
        },
        {
            id: 19,
            categoria: 'Volume do Cubo e Raiz Cúbica',
            modo: 'multipla',
            quadroHTML: radicalHTML(216, 3),
            enunciado: 'Um grande cubo foi montado empilhando <strong>216 cubinhos iguais</strong>. Quantos cubinhos existem em cada aresta desse cubo (<strong>³√216</strong>)?',
            opcoes: [
                '36 cubinhos, pois 216 ÷ 6 = 36',
                '72 cubinhos, pois 216 ÷ 3 = 72',
                '6 cubinhos, pois 6³ = 6 × 6 × 6 = 216',
                '16 cubinhos, pois 16 × 16 = 216'
            ],
            respostaCorreta: '6 cubinhos, pois 6³ = 6 × 6 × 6 = 216',
            explicacaoAcerto: 'Perfeito! Pela relação entre volume do cubo e raiz cúbica, 6 × 6 = 36 e 36 × 6 = 216, logo ³√216 = 6!',
            dicaErro: 'Procure qual número elevado ao cubo dá 216: 4³ = 64, 5³ = 125 e 6³ = 6 × 6 × 6 = 216!'
        },
        {
            id: 20,
            categoria: 'Desafio Final',
            modo: 'teclado',
            quadroHTML: `${radicalHTML(100)} + 4<sup>3</sup> − ${radicalHTML(8, 3)} × 5`,
            respostaCorreta: 64,
            enunciado: 'Desafio Final! Resolva primeiro as potências e raízes, depois a multiplicação e por último as somas e subtrações em <strong>√100 + 4<sup>3</sup> − ³√8 × 5</strong>:',
            explicacaoAcerto: 'Parabéns! √100 = 10, 4³ = 64 e ³√8 = 2 → 10 + 64 − 2 × 5 → 10 + 64 − 10 = 64! Você concluiu todas as 20 questões do Módulo 6!',
            dicaErro: 'Passo a passo: √100 = 10; 4³ = 64; ³√8 = 2. Reescreva a linha: 10 + 64 − 2 × 5. Multiplique 2 × 5 = 10 e finalize: 10 + 64 − 10 = 64.'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo6_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo6', lista, QUESTOES_MODULO6.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO6.some(q => q.id === numId)) {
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
    const elPotenciaArea = document.getElementById('exercicio-potencia-area');
    const elPotenciaDica = document.getElementById('exercicio-potencia-dica');
    const elPotenciaExValor = document.getElementById('potencia-ex-valor');
    const btnResetarPotenciaEx = document.getElementById('btn-resetar-potencia-ex');
    const btnResponderPotencia = document.getElementById('btn-responder-potencia');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const montadorExercicio = criarMontadorPotencia(
        document.getElementById('montador-potencia-exercicio'),
        {
            aoMudar: (base, exp, valor) => {
                if (elPotenciaExValor) {
                    elPotenciaExValor.innerHTML = `${base}<sup>${exp}</sup> = ${formatarNumeroBR(valor)}`;
                }
            }
        }
    );

    if (btnResetarPotenciaEx && montadorExercicio) {
        btnResetarPotenciaEx.addEventListener('click', () => {
            montadorExercicio.definir(1, 1);
            tocarSom('clique');
            mostrarAvisoLateral('Potência Reiniciada', 'Base e expoente voltaram para 1. Monte a potência pedida!');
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
        QUESTOES_MODULO6.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO6.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO6.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO6.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO6.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 6!</h3>
                    <p>Você dominou potenciação, casos especiais, raízes quadradas e cúbicas e expressões combinando potências e raízes!</p>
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
        const q = QUESTOES_MODULO6[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO6.length}`;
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
                    <span class="quadro-visual-legenda">Em destaque:</span>
                    <div class="quadro-potencia-visual">${q.quadroHTML}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'potencia') {
            if (elPotenciaArea) elPotenciaArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elPotenciaDica) elPotenciaDica.textContent = q.dicaPotencia || 'Ajuste a Base e o Expoente para montar a potência pedida!';
            if (montadorExercicio) {
                montadorExercicio.definir(1, 1);
            }
        } else if (q.modo === 'teclado') {
            if (elPotenciaArea) elPotenciaArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elPotenciaArea) elPotenciaArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO6.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO6.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO6.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderPotencia) {
        btnResponderPotencia.addEventListener('click', () => {
            const q = QUESTOES_MODULO6[indiceQuestaoAtual];
            if (!q || q.modo !== 'potencia' || !montadorExercicio) return;

            const { base, exp, valor } = montadorExercicio.obter();
            if (base === q.baseCorreta && exp === q.expCorreto) {
                registrarAcerto(q);
                return;
            }

            let observacao = '';
            if (base === q.expCorreto && exp === q.baseCorreta) {
                observacao = 'Cuidado clássico: você trocou a Base de lugar com o Expoente!';
            }
            exibirFeedbackErro(q, `${base}^${exp} = ${formatarNumeroBR(valor)}`, observacao);
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO6[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const bruto = elInputResposta ? elInputResposta.value.trim().replace(/\./g, '').replace(/\s+/g, '') : '';
            if (bruto === '' || bruto === '-') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um número antes de responder.');
                return;
            }

            const valorUsuario = Number(bruto);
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
            if (indiceQuestaoAtual < QUESTOES_MODULO6.length - 1) {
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
