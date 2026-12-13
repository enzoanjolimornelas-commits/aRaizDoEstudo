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

    function fracaoHTML(num, den) {
        return `<span class="frac"><span class="frac-num">${num}</span><span class="frac-den">${den}</span></span>`;
    }

    function formatarDecimalBR(valor, maxCasas = 3) {
        return Number(valor).toLocaleString('pt-BR', {
            minimumFractionDigits: 0,
            maximumFractionDigits: maxCasas
        });
    }

    const pizzaSvg = document.getElementById('pizza-svg');
    const elPizzaComida = document.getElementById('pizza-comida-frac');
    const elPizzaRestante = document.getElementById('pizza-restante-frac');
    const elPizzaLeitura = document.getElementById('pizza-leitura-texto');

    if (pizzaSvg) {
        const NOMES_OITAVOS = [
            'zero oitavos',
            'um oitavo',
            'dois oitavos',
            'três oitavos',
            'quatro oitavos (metade!)',
            'cinco oitavos',
            'seis oitavos',
            'sete oitavos',
            'oito oitavos (a pizza inteira!)'
        ];
        const fatiasComidas = [true, true, true, false, false, false, false, false];
        const cx = 110;
        const cy = 110;
        const r = 95;
        const ns = 'http://www.w3.org/2000/svg';

        function atualizarPlacarPizza() {
            const comidas = fatiasComidas.filter(Boolean).length;
            const restantes = 8 - comidas;
            if (elPizzaComida) elPizzaComida.innerHTML = fracaoHTML(comidas, 8);
            if (elPizzaRestante) elPizzaRestante.innerHTML = fracaoHTML(restantes, 8);
            if (elPizzaLeitura) {
                elPizzaLeitura.textContent = `Você comeu ${NOMES_OITAVOS[comidas]} (${formatarDecimalBR(comidas / 8)} da pizza) e restaram ${NOMES_OITAVOS[restantes]}.`;
            }
        }

        for (let i = 0; i < 8; i++) {
            const angIni = (i * 45 - 90) * (Math.PI / 180);
            const angFim = ((i + 1) * 45 - 90) * (Math.PI / 180);
            const x1 = cx + r * Math.cos(angIni);
            const y1 = cy + r * Math.sin(angIni);
            const x2 = cx + r * Math.cos(angFim);
            const y2 = cy + r * Math.sin(angFim);

            const path = document.createElementNS(ns, 'path');
            path.setAttribute('d', `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`);
            path.setAttribute('class', 'fatia-pizza ' + (fatiasComidas[i] ? 'comida' : 'inteira'));
            path.setAttribute('role', 'button');
            path.setAttribute('tabindex', '0');
            path.setAttribute('aria-label', `Fatia ${i + 1} de 8`);

            const alternar = () => {
                fatiasComidas[i] = !fatiasComidas[i];
                path.setAttribute('class', 'fatia-pizza ' + (fatiasComidas[i] ? 'comida' : 'inteira'));
                tocarSom('clique');
                atualizarPlacarPizza();
            };

            path.addEventListener('click', alternar);
            path.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    alternar();
                }
            });
            pizzaSvg.appendChild(path);
        }

        atualizarPlacarPizza();
    }

    function criarControladorBarraFracao(container, opcoes = {}) {
        if (!container) return null;

        const maxDen = opcoes.maxDen || 12;
        const titulo = opcoes.titulo || 'Barra de Fração';
        const classePintado = opcoes.estiloChocolate ? 'pintado-chocolate' : 'pintado';

        let den = Math.max(1, Math.min(maxDen, opcoes.inicialDen || 2));
        let num = Math.max(0, Math.min(den, opcoes.inicialNum || 0));

        container.innerHTML = `
            <div class="choc-cabecalho">
                <div class="choc-titulo-grupo">
                    <span class="choc-nome-barra">${titulo}</span>
                    <span class="choc-badge-fracao"></span>
                </div>
                <div class="choc-controles">
                    <div class="choc-controle-item">
                        <span class="choc-controle-rotulo">Partes (baixo):</span>
                        <button type="button" class="btn-choc-ajuste" data-campo="den" data-delta="-1" aria-label="Diminuir número de partes">-</button>
                        <span class="choc-valor-num" data-visor="den"></span>
                        <button type="button" class="btn-choc-ajuste" data-campo="den" data-delta="1" aria-label="Aumentar número de partes">+</button>
                    </div>
                    <div class="choc-controle-item">
                        <span class="choc-controle-rotulo">Pintadas (cima):</span>
                        <button type="button" class="btn-choc-ajuste" data-campo="num" data-delta="-1" aria-label="Diminuir partes pintadas">-</button>
                        <span class="choc-valor-num" data-visor="num"></span>
                        <button type="button" class="btn-choc-ajuste" data-campo="num" data-delta="1" aria-label="Aumentar partes pintadas">+</button>
                    </div>
                </div>
            </div>
            <div class="barra-fracao-trilha" role="group" aria-label="${titulo}"></div>
        `;

        const elBadge = container.querySelector('.choc-badge-fracao');
        const elVisorDen = container.querySelector('[data-visor="den"]');
        const elVisorNum = container.querySelector('[data-visor="num"]');
        const elTrilha = container.querySelector('.barra-fracao-trilha');

        function atualizar() {
            if (elBadge) elBadge.innerHTML = fracaoHTML(num, den);
            if (elVisorDen) elVisorDen.textContent = String(den);
            if (elVisorNum) elVisorNum.textContent = String(num);

            if (elTrilha) {
                elTrilha.innerHTML = '';
                for (let i = 1; i <= den; i++) {
                    const pedaco = document.createElement('button');
                    pedaco.type = 'button';
                    pedaco.className = 'pedaco-barra' + (i <= num ? ` ${classePintado}` : '');
                    pedaco.setAttribute('aria-label', `Pedaço ${i} de ${den}`);
                    pedaco.addEventListener('click', () => {
                        num = (num === i) ? (i - 1) : i;
                        tocarSom('clique');
                        atualizar();
                    });
                    elTrilha.appendChild(pedaco);
                }
            }

            if (typeof opcoes.aoMudar === 'function') {
                opcoes.aoMudar(num, den);
            }
        }

        container.querySelectorAll('.btn-choc-ajuste').forEach(btn => {
            btn.addEventListener('click', () => {
                const campo = btn.dataset.campo;
                const delta = Number(btn.dataset.delta);
                if (campo === 'den') {
                    const novoDen = den + delta;
                    if (novoDen < 1 || novoDen > maxDen) {
                        tocarSom('erro');
                        return;
                    }
                    den = novoDen;
                    if (num > den) num = den;
                } else {
                    const novoNum = num + delta;
                    if (novoNum < 0 || novoNum > den) {
                        tocarSom('erro');
                        return;
                    }
                    num = novoNum;
                }
                tocarSom('clique');
                atualizar();
            });
        });

        atualizar();

        return {
            obter: () => ({ num, den }),
            definir: (novoNum, novoDen) => {
                den = Math.max(1, Math.min(maxDen, novoDen));
                num = Math.max(0, Math.min(den, novoNum));
                atualizar();
            }
        };
    }

    const elChocA = document.getElementById('choc-bloco-a');
    const elChocB = document.getElementById('choc-bloco-b');
    const elEquivalenciaRes = document.getElementById('equivalencia-resultado');
    let barraChocA = null;
    let barraChocB = null;

    function atualizarComparacaoChocolate() {
        if (!barraChocA || !barraChocB || !elEquivalenciaRes) return;
        const a = barraChocA.obter();
        const b = barraChocB.obter();
        const prodA = a.num * b.den;
        const prodB = b.num * a.den;

        if (prodA === prodB) {
            elEquivalenciaRes.classList.add('eh-equivalente');
            elEquivalenciaRes.innerHTML = `<strong>Frações Equivalentes!</strong> ${fracaoHTML(a.num, a.den)} e ${fracaoHTML(b.num, b.den)} representam exatamente a mesma quantidade de chocolate (<strong>${formatarDecimalBR(a.num / a.den)}</strong> da barra)!`;
        } else {
            elEquivalenciaRes.classList.remove('eh-equivalente');
            const maior = prodA > prodB ? `A 1ª Barra (${a.num}/${a.den})` : `A 2ª Barra (${b.num}/${b.den})`;
            elEquivalenciaRes.innerHTML = `Tamanhos diferentes: ${fracaoHTML(a.num, a.den)} vale <strong>${formatarDecimalBR(a.num / a.den)}</strong> e ${fracaoHTML(b.num, b.den)} vale <strong>${formatarDecimalBR(b.num / b.den)}</strong>. ${maior} tem mais chocolate.`;
        }
    }

    if (elChocA && elChocB) {
        barraChocA = criarControladorBarraFracao(elChocA, {
            titulo: '1ª Barra de Chocolate',
            inicialNum: 1,
            inicialDen: 2,
            maxDen: 12,
            estiloChocolate: true,
            aoMudar: atualizarComparacaoChocolate
        });
        barraChocB = criarControladorBarraFracao(elChocB, {
            titulo: '2ª Barra de Chocolate',
            inicialNum: 2,
            inicialDen: 4,
            maxDen: 12,
            estiloChocolate: true,
            aoMudar: atualizarComparacaoChocolate
        });
        atualizarComparacaoChocolate();
    }

    const elBarraZeros = document.getElementById('barra-zeros-demo');
    const elLegendaZeros = document.getElementById('zeros-legenda-demo');
    const botoesZeros = document.querySelectorAll('.zero-btn');

    function renderizarBarraZeros(totalPartes) {
        if (!elBarraZeros) return;
        elBarraZeros.innerHTML = '';
        elBarraZeros.style.gridTemplateColumns = `repeat(${totalPartes}, 1fr)`;
        const metade = totalPartes / 2;
        for (let i = 0; i < totalPartes; i++) {
            const cel = document.createElement('div');
            cel.className = 'celula-dec' + (i < metade ? ' ativa' : '');
            elBarraZeros.appendChild(cel);
        }
        if (elLegendaZeros) {
            elLegendaZeros.textContent = totalPartes === 10
                ? '5 de 10 décimos pintados = metade exata do inteiro (0,5)'
                : '50 de 100 centésimos pintados = a mesma metade exata do inteiro (0,50)';
        }
    }

    if (elBarraZeros) {
        renderizarBarraZeros(10);
        botoesZeros.forEach(btn => {
            btn.addEventListener('click', () => {
                botoesZeros.forEach(b => b.classList.toggle('ativo', b === btn));
                tocarSom('clique');
                renderizarBarraZeros(Number(btn.dataset.casas) || 10);
            });
        });
    }

    document.querySelectorAll('#checagem-modulo5 .checagem-item').forEach(item => {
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

    const QUESTOES_MODULO5 = [
        {
            id: 1,
            categoria: 'Representando Frações',
            modo: 'barra',
            numCorreto: 3,
            denCorreto: 8,
            dicaBarra: 'Ajuste o número de partes (baixo) para 8 e pinte 3 partes!',
            enunciado: 'Uma pizza foi dividida em <strong>8 fatias iguais</strong> e você comeu <strong>3 fatias</strong>. Monte na barra a fração <strong>3/8</strong> (três oitavos).',
            explicacaoAcerto: 'Perfeito! O denominador 8 mostra as 8 partes iguais e o numerador 3 mostra as 3 partes comidas (3/8).',
            dicaErro: 'Coloque 8 em Partes (baixo) e pinte 3 em Pintadas (cima) para representar 3/8.'
        },
        {
            id: 2,
            categoria: 'O Restante do Inteiro',
            modo: 'barra',
            numCorreto: 5,
            denCorreto: 8,
            dicaBarra: 'Se 3 das 8 fatias foram comidas, quantas das 8 fatias sobraram?',
            enunciado: 'Na mesma pizza de <strong>8 fatias iguais</strong> em que <strong>3 fatias</strong> foram comidas, monte na barra a fração que representa o <strong>restante da pizza</strong>.',
            explicacaoAcerto: 'Isso mesmo! De 8 fatias, tirando 3 sobram 5 fatias: 5/8 (cinco oitavos).',
            dicaErro: 'O inteiro completo é 8/8. Subtraindo as 3 fatias comidas (8 − 3 = 5), restam 5 de 8 partes (5/8).'
        },
        {
            id: 3,
            categoria: 'Numerador e Denominador',
            modo: 'multipla',
            quadroHTML: fracaoHTML(5, 12),
            enunciado: 'Na fração <strong>5/12</strong> mostrada abaixo, o que indicam o <strong>denominador 12</strong> e o <strong>numerador 5</strong>?',
            opcoes: [
                '12 partes foram escolhidas de um inteiro dividido em 5 partes',
                'O todo foi dividido em 12 partes iguais e 5 dessas partes foram consideradas',
                'Devemos somar 5 + 12 para obter 17 inteiros',
                'O número vale 5 inteiros e 12 centésimos'
            ],
            respostaCorreta: 'O todo foi dividido em 12 partes iguais e 5 dessas partes foram consideradas',
            explicacaoAcerto: 'Exato! O denominador (embaixo) diz em quantas partes iguais dividimos o todo (12), e o numerador (em cima) diz quantas pegamos (5).',
            dicaErro: 'Lembre-se: o número de baixo (denominador = 12) divide o todo em partes iguais; o de cima (numerador = 5) conta quantas partes pegamos.'
        },
        {
            id: 4,
            categoria: 'Frações Equivalentes na Barra',
            modo: 'barra',
            numCorreto: 3,
            denCorreto: 6,
            dicaBarra: 'Divida a barra em 6 partes iguais e pinte exatamente a metade!',
            enunciado: 'Monte uma fração <strong>equivalente a 1/2</strong> (metade), dividindo a barra em <strong>6 partes iguais</strong>.',
            explicacaoAcerto: 'Muito bem! Multiplicando numerador e denominador de 1/2 por 3, obtemos 3/6 — metade exata da barra!',
            dicaErro: 'Coloque 6 em Partes (baixo). Para pintar metade de 6 partes, pinte 3 partes (1×3 / 2×3 = 3/6).'
        },
        {
            id: 5,
            categoria: 'Encontrando Equivalentes',
            modo: 'multipla',
            quadroHTML: fracaoHTML(2, 3),
            enunciado: 'Qual das frações abaixo é <strong>equivalente</strong> à fração <strong>2/3</strong>?',
            opcoes: [
                '4/3',
                '2/6',
                '5/6',
                '6/9'
            ],
            respostaCorreta: '6/9',
            explicacaoAcerto: 'Correto! Multiplicando o numerador (2 × 3 = 6) e o denominador (3 × 3 = 9) pelo mesmo número 3, obtemos 6/9.',
            dicaErro: 'Para gerar uma fração equivalente, multiplique cima e baixo pelo MESMO número: 2 × 3 = 6 e 3 × 3 = 9, formando 6/9.'
        },
        {
            id: 6,
            categoria: 'Casas Decimais',
            modo: 'multipla',
            quadroHTML: '4,375',
            enunciado: 'No número decimal <strong>4,375</strong>, qual algarismo ocupa a casa dos <strong>centésimos</strong> (2ª casa depois da vírgula)?',
            opcoes: [
                '7',
                '3',
                '5',
                '4'
            ],
            respostaCorreta: '7',
            explicacaoAcerto: 'Perfeito! Após a vírgula temos: 3 nos décimos (1ª casa), 7 nos centésimos (2ª casa) e 5 nos milésimos (3ª casa).',
            dicaErro: 'Conte as casas à direita da vírgula: 1ª casa = décimos (3); 2ª casa = centésimos (7); 3ª casa = milésimos (5).'
        },
        {
            id: 7,
            categoria: 'Zeros à Direita',
            modo: 'multipla',
            quadroHTML: '0,5   |   0,50   |   0,500',
            enunciado: 'Comparando os números decimais <strong>0,5</strong>, <strong>0,50</strong> e <strong>0,500</strong>, qual afirmação está correta?',
            opcoes: [
                '0,500 é o maior porque quinhentos é maior que cinco',
                '0,5 é o maior porque tem menos casas depois da vírgula',
                'Os três têm exatamente o mesmo valor, pois zeros à direita na parte decimal não alteram o número',
                'Eles representam 5 inteiros, 50 inteiros e 500 inteiros'
            ],
            respostaCorreta: 'Os três têm exatamente o mesmo valor, pois zeros à direita na parte decimal não alteram o número',
            explicacaoAcerto: 'Isso mesmo! 5 décimos (5/10), 50 centésimos (50/100) e 500 milésimos (500/1000) valem exatamente metade (1/2).',
            dicaErro: 'Zeros acrescentados no final da parte decimal não mudam o tamanho da parte representada: 0,5 = 0,50 = 0,500.'
        },
        {
            id: 8,
            categoria: 'Comparação de Decimais',
            modo: 'multipla',
            quadroHTML: '0,4   ou   0,35',
            enunciado: 'Qual número decimal é <strong>maior</strong>: <strong>0,4</strong> ou <strong>0,35</strong>?',
            opcoes: [
                '0,35 é maior, porque 35 é maior que 4',
                '0,4 é maior, porque 0,4 = 0,40 e 40 centésimos é maior que 35 centésimos',
                'Os dois números têm o mesmo valor',
                'Não é possível comparar decimais com quantidades diferentes de casas'
            ],
            respostaCorreta: '0,4 é maior, porque 0,4 = 0,40 e 40 centésimos é maior que 35 centésimos',
            explicacaoAcerto: 'Excelente! Igualando as casas com zero à direita temos 0,40 contra 0,35: 40 centésimos supera 35 centésimos!',
            dicaErro: 'Iguale as casas decimais primeiro: escreva 0,4 como 0,40. Agora compare 40 centésimos com 35 centésimos!'
        },
        {
            id: 9,
            categoria: 'Fração para Decimal',
            modo: 'teclado',
            quadroHTML: `${fracaoHTML(3, 4)} = 3 ÷ 4`,
            respostaCorreta: 0.75,
            enunciado: 'Transforme a fração <strong>3/4</strong> em <strong>número decimal</strong> dividindo 3 por 4:',
            explicacaoAcerto: 'Correto! 3 ÷ 4 = 0,75 (três quartos equivalem a 75 centésimos).',
            dicaErro: '3 ÷ 4: 30 décimos ÷ 4 dá 7 décimos (7 × 4 = 28) e sobram 2; 20 centésimos ÷ 4 dá 5 centésimos. Resultado: 0,75.'
        },
        {
            id: 10,
            categoria: 'Fração para Decimal',
            modo: 'teclado',
            quadroHTML: `${fracaoHTML(1, 5)} = 1 ÷ 5`,
            respostaCorreta: 0.2,
            enunciado: 'Escreva a fração <strong>1/5</strong> (um quinto) na forma de <strong>número decimal</strong>:',
            explicacaoAcerto: 'Muito bem! 1 ÷ 5 = 0,2 (ou 0,20), pois 2/10 equivale a 1/5!',
            dicaErro: 'Dividindo 1 por 5: trocamos 1 por 10 décimos, e 10 ÷ 5 = 2 décimos, ou seja, 0,2.'
        },
        {
            id: 11,
            categoria: 'Decimal para Fração Simplificada',
            modo: 'multipla',
            quadroHTML: '0,6',
            enunciado: 'Transformando o número decimal <strong>0,6</strong> em uma <strong>fração simplificada</strong>, obtemos:',
            opcoes: [
                '1/6',
                '6/100',
                '6/5',
                '3/5'
            ],
            respostaCorreta: '3/5',
            explicacaoAcerto: 'Perfeito! Como 0,6 tem 1 casa decimal, escrevemos 6/10 e simplificamos dividindo cima e baixo por 2: 3/5.',
            dicaErro: '1ª etapa: 1 casa após a vírgula significa denominador 10 → 6/10. 2ª etapa: divida 6 e 10 por 2 → 3/5.'
        },
        {
            id: 12,
            categoria: 'Decimal na Barra',
            modo: 'barra',
            numCorreto: 1,
            denCorreto: 4,
            dicaBarra: 'Lembre-se da tabela de equivalências: 0,25 é a metade da metade!',
            enunciado: 'O número decimal <strong>0,25</strong> corresponde a <strong>um quarto</strong>. Monte essa fração dividindo a barra em <strong>4 partes iguais</strong>.',
            explicacaoAcerto: 'Exato! 0,25 = 25/100 = 1/4 (uma parte pintada em uma barra dividida em 4 partes iguais).',
            dicaErro: 'Divida a barra em 4 partes iguais (baixo = 4) e pinte 1 parte (cima = 1), pois 1 ÷ 4 = 0,25.'
        },
        {
            id: 13,
            categoria: 'Soma de Frações e Decimal',
            modo: 'teclado',
            quadroHTML: `${fracaoHTML(2, 10)} + ${fracaoHTML(5, 10)}`,
            respostaCorreta: 0.7,
            enunciado: 'Uma receita leva <strong>2/10</strong> de litro de suco de limão e <strong>5/10</strong> de litro de água. Some as duas frações e digite o resultado em <strong>número decimal</strong>:',
            explicacaoAcerto: 'Isso aí! Com denominadores iguais, 2/10 + 5/10 = 7/10, que em número decimal se escreve 0,7!',
            dicaErro: 'Mantenha o denominador 10 e some os numeradores: 2 + 5 = 7 → 7/10 (sete décimos = 0,7).'
        },
        {
            id: 14,
            categoria: 'Soma de Frações na Barra',
            modo: 'barra',
            numCorreto: 5,
            denCorreto: 8,
            dicaBarra: 'Os denominadores já são iguais (8). Mantenha 8 partes e pinte a soma dos numeradores!',
            enunciado: 'Calcule a adição <strong>2/8 + 3/8</strong> e represente o resultado diretamente na barra de <strong>8 partes iguais</strong>.',
            explicacaoAcerto: 'Muito bem! Conservamos o denominador 8 e somamos os numeradores: 2 + 3 = 5, formando 5/8.',
            dicaErro: 'Nunca some os denominadores! Mantenha a barra dividida em 8 partes e some apenas as partes pintadas: 2 + 3 = 5 (5/8).'
        },
        {
            id: 15,
            categoria: 'Denominadores Diferentes',
            modo: 'multipla',
            quadroHTML: `${fracaoHTML(1, 2)} + ${fracaoHTML(1, 6)}`,
            enunciado: 'Qual é o resultado <strong>simplificado</strong> da adição <strong>1/2 + 1/6</strong>?',
            opcoes: [
                '2/3',
                '2/8',
                '1/4',
                '4/8'
            ],
            respostaCorreta: '2/3',
            explicacaoAcerto: 'Perfeito! Transformamos 1/2 em 3/6, somamos 3/6 + 1/6 = 4/6 e simplificamos dividindo por 2: 2/3!',
            dicaErro: 'Iguale os denominadores transformando 1/2 em 3/6 (multiplicando por 3). Depois some 3/6 + 1/6 = 4/6 e simplifique por 2 → 2/3.'
        },
        {
            id: 16,
            categoria: 'Subtração de Frações na Barra',
            modo: 'barra',
            numCorreto: 1,
            denCorreto: 4,
            dicaBarra: 'Transforme 1/2 em quartos (2/4) e depois retire de 3/4 na barra de 4 partes!',
            enunciado: 'Resolva a subtração <strong>3/4 − 1/2</strong> e monte o resultado na barra dividida em <strong>4 partes iguais</strong>.',
            explicacaoAcerto: 'Brilhante! Como 1/2 equivale a 2/4, fazemos 3/4 − 2/4 = 1/4!',
            dicaErro: '1/2 é o mesmo que 2/4. Tirando 2/4 de 3/4 restam 3 − 2 = 1 quarto (1/4): 4 partes na barra e 1 pintada.'
        },
        {
            id: 17,
            categoria: 'Soma de Números Decimais',
            modo: 'teclado',
            quadroHTML: '2,35 + 1,40',
            respostaCorreta: 3.75,
            enunciado: 'Na padaria, você comprou uma fruta por <strong>R$ 2,35</strong> e um pão por <strong>R$ 1,40</strong>. Alinhe vírgula debaixo de vírgula e calcule o total (<strong>2,35 + 1,40</strong>):',
            explicacaoAcerto: 'Correto! Somando centésimos e décimos (35 + 40 = 75) e inteiros (2 + 1 = 3), o total é 3,75!',
            dicaErro: 'Alinhe vírgula com vírgula: 2,35 + 1,40 → parte decimal: 35 + 40 = 75; parte inteira: 2 + 1 = 3 → 3,75.'
        },
        {
            id: 18,
            categoria: 'Subtração com Casas Diferentes',
            modo: 'teclado',
            quadroHTML: '5,4 − 1,25',
            respostaCorreta: 4.15,
            enunciado: 'Calcule a subtração <strong>5,4 − 1,25</strong> lembrando de igualar as casas decimais com zero (<strong>5,40 − 1,25</strong>):',
            explicacaoAcerto: 'Excelente! Completando 5,4 para 5,40: 40 − 25 = 15 na parte decimal e 5 − 1 = 4 na parte inteira → 4,15!',
            dicaErro: 'Escreva 5,4 como 5,40 e alinhe com 1,25: 40 centésimos − 25 centésimos = 15 centésimos; 5 − 1 = 4 inteiros → 4,15.'
        },
        {
            id: 19,
            categoria: 'Equivalências do Cotidiano',
            modo: 'multipla',
            quadroHTML: `${fracaoHTML(3, 4)}   e   ${fracaoHTML(1, 4)}`,
            enunciado: 'Uma jarra está com <strong>três quartos (3/4)</strong> de suco e um copo tem <strong>um quarto (1/4)</strong> de litro. Quais números decimais representam, respectivamente, <strong>3/4</strong> e <strong>1/4</strong>?',
            opcoes: [
                '3,4 e 1,4',
                '0,34 e 0,14',
                '0,75 e 0,25',
                '0,25 e 0,75'
            ],
            respostaCorreta: '0,75 e 0,25',
            explicacaoAcerto: 'Perfeito! Um quarto (metade da metade) é 0,25, e três quartos (3 × 0,25) é 0,75!',
            dicaErro: '1/4 é a metade de 0,5, ou seja, 0,25. Já 3/4 são três partes de 0,25: 0,75. Logo, a ordem é 0,75 e 0,25.'
        },
        {
            id: 20,
            categoria: 'Desafio Final',
            modo: 'teclado',
            quadroHTML: `3,5 − ${fracaoHTML(3, 4)} − 1,2`,
            respostaCorreta: 1.55,
            enunciado: 'Desafio Final! Uma fita tinha <strong>3,5 metros</strong>. Foram cortados <strong>3/4 de metro</strong> (0,75 m) e depois mais <strong>1,2 metro</strong>. Quantos metros restaram?',
            explicacaoAcerto: 'Parabéns! 3,50 − 0,75 = 2,75, e 2,75 − 1,20 = 1,55 metro! Você concluiu todas as 20 questões do Módulo 5!',
            dicaErro: 'Iguale para duas casas decimais: 3/4 = 0,75; 3,5 = 3,50; 1,2 = 1,20. Primeiro: 3,50 − 0,75 = 2,75. Depois: 2,75 − 1,20 = 1,55.'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo5_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo5', lista, QUESTOES_MODULO5.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO5.some(q => q.id === numId)) {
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
    const elBarraArea = document.getElementById('exercicio-barra-area');
    const elBarraDica = document.getElementById('exercicio-barra-dica');
    const elBarraExValor = document.getElementById('barra-ex-valor');
    const btnResetarBarraEx = document.getElementById('btn-resetar-barra-ex');
    const btnResponderBarra = document.getElementById('btn-responder-barra');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const barraExercicio = criarControladorBarraFracao(
        document.getElementById('montador-barra-exercicio'),
        {
            titulo: 'Sua Barra de Fração',
            inicialNum: 0,
            inicialDen: 1,
            maxDen: 12,
            aoMudar: (num, den) => {
                if (elBarraExValor) {
                    elBarraExValor.textContent = `${num} / ${den} (${formatarDecimalBR(num / den)})`;
                }
            }
        }
    );

    if (btnResetarBarraEx && barraExercicio) {
        btnResetarBarraEx.addEventListener('click', () => {
            barraExercicio.definir(0, 1);
            tocarSom('clique');
            mostrarAvisoLateral('Barra Reiniciada', 'A barra voltou para 0 / 1. Monte a fração pedida!');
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

        const teclas = ['7', '8', '9', '4', '5', '6', '1', '2', '3', ',', '0', '⌫'];

        teclas.forEach(t => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = t;
            btn.classList.add('tecla-virtual');
            if (t === ',' || t === '⌫') {
                btn.classList.add('tecla-acao');
            }
            if (t === '⌫') {
                btn.setAttribute('aria-label', 'Apagar');
            } else if (t === ',') {
                btn.setAttribute('aria-label', 'Vírgula decimal');
            }

            btn.addEventListener('click', () => {
                if (t === '⌫') {
                    elInputResposta.value = elInputResposta.value.slice(0, -1);
                } else if (t === ',') {
                    if (!elInputResposta.value.includes(',') && !elInputResposta.value.includes('.')) {
                        elInputResposta.value = elInputResposta.value === '' ? '0,' : (elInputResposta.value + ',');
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
        QUESTOES_MODULO5.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO5.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO5.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO5.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO5.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 5!</h3>
                    <p>Você dominou frações, frações equivalentes, números decimais, conversões e operações alinhando denominadores e vírgulas!</p>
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
        const q = QUESTOES_MODULO5[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO5.length}`;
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
                    <span class="quadro-visual-legenda">Observe em destaque:</span>
                    <div class="quadro-fracao-visual">${q.quadroHTML}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'barra') {
            if (elBarraArea) elBarraArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elBarraDica) elBarraDica.textContent = q.dicaBarra || 'Ajuste em quantas partes dividir e quantas partes pintar!';
            if (barraExercicio) {
                barraExercicio.definir(0, 1);
            }
        } else if (q.modo === 'teclado') {
            if (elBarraArea) elBarraArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? formatarDecimalBR(q.respostaCorreta) : '';
            }
        } else {
            if (elBarraArea) elBarraArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO5.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO5.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO5.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderBarra) {
        btnResponderBarra.addEventListener('click', () => {
            const q = QUESTOES_MODULO5[indiceQuestaoAtual];
            if (!q || q.modo !== 'barra' || !barraExercicio) return;

            const { num, den } = barraExercicio.obter();
            if (num === q.numCorreto && den === q.denCorreto) {
                registrarAcerto(q);
                return;
            }

            let observacao = '';
            if (num * q.denCorreto === q.numCorreto * den) {
                observacao = `A fração ${num}/${den} é equivalente! Agora ajuste Partes (baixo) para exatamente ${q.denCorreto}, como pedido no enunciado.`;
            } else if (num === q.denCorreto && den === q.numCorreto) {
                observacao = 'Cuidado para não inverter o numerador (cima) com o denominador (baixo)!';
            }
            exibirFeedbackErro(q, `${num}/${den}`, observacao);
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO5[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const bruto = elInputResposta ? elInputResposta.value.trim().replace(/\s+/g, '') : '';
            if (bruto === '' || bruto === ',' || bruto === '.') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um número decimal antes de responder.');
                return;
            }

            const normalizado = bruto.replace(',', '.');
            const valorUsuario = Number(normalizado);
            if (isNaN(valorUsuario)) {
                mostrarAvisoLateral('Número Inválido!', 'Use apenas algarismos e uma vírgula para os decimais.');
                return;
            }

            if (Math.abs(valorUsuario - q.respostaCorreta) < 1e-9) {
                registrarAcerto(q);
            } else {
                exibirFeedbackErro(q, bruto);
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
            if (indiceQuestaoAtual < QUESTOES_MODULO5.length - 1) {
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
