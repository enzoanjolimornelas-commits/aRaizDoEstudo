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
                osc.frequency.exponentialRampToValueAtTime(660, agora + 0.11);
                gain.gain.setValueAtTime(0.15, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.13);
                osc.start(agora);
                osc.stop(agora + 0.13);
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

    function calcularMDC(a, b) {
        let x = Math.abs(a);
        let y = Math.abs(b);
        while (y !== 0) {
            const t = y;
            y = x % y;
            x = t;
        }
        return x;
    }

    function calcularMMC(a, b) {
        return (a * b) / calcularMDC(a, b);
    }

    function formatarPotenciasPrimos(primos) {
        const contagens = new Map();
        primos.forEach(p => contagens.set(p, (contagens.get(p) || 0) + 1));
        const partes = [];
        contagens.forEach((qtd, p) => {
            partes.push(qtd > 1 ? `${p}<sup>${qtd}</sup>` : `${p}`);
        });
        return partes.join(' × ');
    }

    const elTestador12Botoes = document.getElementById('testador-12-botoes');
    const elTestador12Res = document.getElementById('testador-12-resultado');

    if (elTestador12Botoes && elTestador12Res) {
        for (let k = 1; k <= 12; k++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-pacote-num';
            btn.textContent = String(k);
            btn.setAttribute('aria-label', `Testar pacotes de ${k}`);
            btn.addEventListener('click', () => {
                const quoc = Math.floor(12 / k);
                const resto = 12 % k;
                if (resto === 0) {
                    btn.classList.add('eh-divisor');
                    elTestador12Res.innerHTML = `<strong>12 ÷ ${k} = ${quoc} (resto 0)</strong> — Divisão exata! Formamos ${quoc} pacote(s) de ${k} figurinha(s), logo <strong>${k} é divisor de 12</strong>.`;
                    tocarSom('acerto');
                } else {
                    btn.classList.add('nao-divisor');
                    elTestador12Res.innerHTML = `<strong>12 ÷ ${k} = ${quoc} com resto ${resto}</strong> — Sobram ${resto} figurinha(s) fora do pacote, logo <strong>${k} não é divisor de 12</strong>!`;
                    tocarSom('erro');
                }
            });
            elTestador12Botoes.appendChild(btn);
        }
    }

    const PRIMOS_OPCOES = [2, 3, 5, 7, 11];

    function criarMaquinaFatoracao(container, opcoes = {}) {
        if (!container) return null;

        let iniciais = [24];
        let linhas = [];

        container.innerHTML = `
            <div class="maquina-fatorar">
                <div class="primos-botoes-faixa">
                    <span class="primos-rotulo">Dividir pelo primo:</span>
                    <div class="primos-lista-btns" style="display:flex; gap:0.4rem; flex-wrap:wrap; justify-content:center;"></div>
                </div>
                <div class="fatoracao-quadro-vivo">
                    <table class="fatoracao-tabela-vertical"><tbody></tbody></table>
                </div>
                <div class="fatoracao-status-msg"></div>
            </div>
        `;

        const listaBtns = container.querySelector('.primos-lista-btns');
        const tbody = container.querySelector('tbody');
        const statusMsg = container.querySelector('.fatoracao-status-msg');
        const botoesPrimos = [];

        PRIMOS_OPCOES.forEach(p => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-primo-escolha';
            btn.textContent = String(p);
            btn.setAttribute('aria-label', `Dividir pelo número primo ${p}`);
            btn.addEventListener('click', () => tentarPrimo(p));
            listaBtns.appendChild(btn);
            botoesPrimos.push(btn);
        });

        function iniciar(novosNumeros) {
            iniciais = [...novosNumeros];
            linhas = [{ valores: [...novosNumeros], primo: null, dividiuTodos: false }];
            renderizar();
        }

        function estaConcluido() {
            const ultima = linhas[linhas.length - 1];
            return ultima && ultima.valores.every(v => v === 1);
        }

        function renderizar() {
            tbody.innerHTML = '';
            const concluido = estaConcluido();

            linhas.forEach((linha) => {
                const tr = document.createElement('tr');
                const tdEsq = document.createElement('td');
                tdEsq.className = 'col-esq';
                tdEsq.textContent = linha.valores.join(', ');

                const tdDir = document.createElement('td');
                if (linha.primo === null) {
                    tdDir.className = 'col-dir-fim';
                    tdDir.textContent = concluido ? '' : '?';
                } else {
                    tdDir.className = 'col-dir' + (iniciais.length > 1 && linha.dividiuTodos ? ' col-ambos' : '');
                    tdDir.textContent = iniciais.length > 1 && linha.dividiuTodos
                        ? `${linha.primo} (ambos)`
                        : String(linha.primo);
                }

                tr.appendChild(tdEsq);
                tr.appendChild(tdDir);
                tbody.appendChild(tr);
            });

            botoesPrimos.forEach(b => { b.disabled = concluido; });

            if (concluido) {
                statusMsg.classList.add('concluido');
                const todosPrimos = linhas.filter(l => l.primo !== null).map(l => l.primo);
                if (iniciais.length === 1) {
                    const n = iniciais[0];
                    statusMsg.innerHTML = `${n} = ${todosPrimos.join(' × ')} = ${formatarPotenciasPrimos(todosPrimos)}`;
                } else {
                    const mmc = todosPrimos.reduce((a, b) => a * b, 1);
                    const comuns = linhas.filter(l => l.primo !== null && l.dividiuTodos).map(l => l.primo);
                    const mdc = comuns.length > 0 ? comuns.reduce((a, b) => a * b, 1) : 1;
                    const textoMDC = comuns.length > 0 ? `${comuns.join(' × ')} = ${mdc}` : '1 (nenhum primo dividiu ambos)';
                    statusMsg.innerHTML = `MMC(${iniciais.join(', ')}) = ${todosPrimos.join(' × ')} = ${mmc} &nbsp;|&nbsp; MDC(${iniciais.join(', ')}) = ${textoMDC}`;
                }
            } else {
                statusMsg.classList.remove('concluido');
                statusMsg.textContent = opcoes.mensagemInicial || 'Clique no menor número primo que divide a linha atual!';
            }
        }

        function tentarPrimo(primoEscolhido) {
            if (estaConcluido()) return;
            const etapaAtual = linhas[linhas.length - 1];
            const valores = etapaAtual.valores;

            const menorPrimo = PRIMOS_OPCOES.find(p => valores.some(v => v > 1 && v % p === 0));
            const divideAlgum = valores.some(v => v > 1 && v % primoEscolhido === 0);

            if (!divideAlgum) {
                tocarSom('erro');
                const msg = `O primo ${primoEscolhido} não divide exato ${valores.join(' nem ')}. Escolha um primo que divida sem deixar resto!`;
                statusMsg.textContent = msg;
                if (typeof opcoes.aoErrar === 'function') {
                    opcoes.aoErrar(msg, `Dividir por ${primoEscolhido}`);
                }
                return;
            }

            if (menorPrimo && primoEscolhido > menorPrimo) {
                tocarSom('erro');
                const msg = `Comece sempre pelo menor primo possível: o número ${menorPrimo} ainda divide esta linha!`;
                statusMsg.textContent = msg;
                if (typeof opcoes.aoErrar === 'function') {
                    opcoes.aoErrar(msg, `Dividir por ${primoEscolhido} antes do ${menorPrimo}`);
                }
                return;
            }

            etapaAtual.primo = primoEscolhido;
            etapaAtual.dividiuTodos = valores.every(v => v > 1 && v % primoEscolhido === 0);
            const proximos = valores.map(v => (v % primoEscolhido === 0) ? (v / primoEscolhido) : v);
            linhas.push({ valores: proximos, primo: null, dividiuTodos: false });
            renderizar();

            if (estaConcluido()) {
                tocarSom('acerto');
                if (typeof opcoes.aoConcluir === 'function') {
                    opcoes.aoConcluir();
                }
            } else {
                tocarSom('passo');
            }
        }

        return { iniciar };
    }

    const elSeletorUnico = document.getElementById('seletor-fatorar-unico');
    const elPalcoUnico = document.getElementById('palco-fatorar-unico');
    if (elSeletorUnico && elPalcoUnico) {
        const listaUnicos = [24, 36, 45, 60];
        const maqUnica = criarMaquinaFatoracao(elPalcoUnico, {
            mensagemInicial: 'Clique no menor primo que divide o número atual!'
        });
        listaUnicos.forEach((num, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-seletor-fator' + (idx === 0 ? ' ativo' : '');
            btn.textContent = `Fatorar ${num}`;
            btn.addEventListener('click', () => {
                elSeletorUnico.querySelectorAll('.btn-seletor-fator').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                maqUnica.iniciar([num]);
            });
            elSeletorUnico.appendChild(btn);
        });
        maqUnica.iniciar([listaUnicos[0]]);
    }

    const elSeletorDuplo = document.getElementById('seletor-fatorar-duplo');
    const elPalcoDuplo = document.getElementById('palco-fatorar-duplo');
    if (elSeletorDuplo && elPalcoDuplo) {
        const pares = [[12, 18], [30, 45], [18, 24], [24, 36]];
        const maqDupla = criarMaquinaFatoracao(elPalcoDuplo, {
            mensagemInicial: 'Clique no menor primo que divide pelo menos um dos dois números!'
        });
        pares.forEach((par, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-seletor-fator' + (idx === 0 ? ' ativo' : '');
            btn.textContent = `(${par[0]}, ${par[1]})`;
            btn.addEventListener('click', () => {
                elSeletorDuplo.querySelectorAll('.btn-seletor-fator').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                maqDupla.iniciar(par);
            });
            elSeletorDuplo.appendChild(btn);
        });
        maqDupla.iniciar(pares[0]);
    }

    const elCicloA = document.getElementById('ciclo-a-valor');
    const elCicloB = document.getElementById('ciclo-b-valor');
    const elCiclosTrilha = document.getElementById('ciclos-trilha-visual');
    const elCiclosResumo = document.getElementById('ciclos-resumo-texto');
    let cicloA = 4;
    let cicloB = 6;

    function atualizarCiclosMMC() {
        if (!elCiclosTrilha) return;
        if (elCicloA) elCicloA.textContent = `${cicloA} min`;
        if (elCicloB) elCicloB.textContent = `${cicloB} min`;

        const mmc = calcularMMC(cicloA, cicloB);
        const limite = Math.min(36, Math.max(24, mmc));
        elCiclosTrilha.innerHTML = '';

        for (let m = 1; m <= limite; m++) {
            const divA = m % cicloA === 0;
            const divB = m % cicloB === 0;
            const pill = document.createElement('span');
            pill.className = 'minuto-pill';
            if (divA && divB) pill.classList.add('encontro');
            else if (divA) pill.classList.add('so-a');
            else if (divB) pill.classList.add('so-b');
            pill.textContent = String(m);
            elCiclosTrilha.appendChild(pill);
        }

        if (elCiclosResumo) {
            elCiclosResumo.innerHTML = `Os dois ônibus voltam a sair juntos no <strong>minuto ${mmc}</strong> → <strong>MMC(${cicloA}, ${cicloB}) = ${mmc}</strong>!`;
        }
    }

    if (elCiclosTrilha) {
        const ligarCiclo = (id, fn) => {
            const b = document.getElementById(id);
            if (b) b.addEventListener('click', fn);
        };
        ligarCiclo('btn-ciclo-a-menos', () => {
            if (cicloA > 2) { cicloA--; tocarSom('clique'); atualizarCiclosMMC(); }
            else tocarSom('erro');
        });
        ligarCiclo('btn-ciclo-a-mais', () => {
            if (cicloA < 8) { cicloA++; tocarSom('clique'); atualizarCiclosMMC(); }
            else tocarSom('erro');
        });
        ligarCiclo('btn-ciclo-b-menos', () => {
            if (cicloB > 3) { cicloB--; tocarSom('clique'); atualizarCiclosMMC(); }
            else tocarSom('erro');
        });
        ligarCiclo('btn-ciclo-b-mais', () => {
            if (cicloB < 9) { cicloB++; tocarSom('clique'); atualizarCiclosMMC(); }
            else tocarSom('erro');
        });
        atualizarCiclosMMC();
    }

    document.querySelectorAll('#checagem-modulo7 .checagem-item').forEach(item => {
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

    const QUESTOES_MODULO7 = [
        {
            id: 1,
            categoria: 'Conjunto dos Múltiplos',
            modo: 'multipla',
            enunciado: 'Pensando nas caixas com <strong>4 sucos</strong> cada (4 × 0, 4 × 1, 4 × 2...), qual sequência apresenta os <strong>5 primeiros múltiplos naturais de 4</strong>?',
            opcoes: [
                '1, 2, 4, 8 e 16',
                '0, 4, 8, 12 e 16',
                '4, 8, 10, 14 e 18',
                '1, 4, 9, 16 e 25'
            ],
            respostaCorreta: '0, 4, 8, 12 e 16',
            explicacaoAcerto: 'Perfeito! Multiplicando 4 por 0, 1, 2, 3 e 4 obtemos 0, 4, 8, 12 e 16 (crescendo de 4 em 4!).',
            dicaErro: 'Os múltiplos naturais começam multiplicando por 0: 4×0 = 0, 4×1 = 4, 4×2 = 8, 4×3 = 12 e 4×4 = 16.'
        },
        {
            id: 2,
            categoria: 'Cálculo de Múltiplos',
            modo: 'teclado',
            quadroHTML: '6 × 7',
            respostaCorreta: 42,
            enunciado: 'Uma loja organizou <strong>7 caixas</strong> com <strong>6 garrafas</strong> em cada uma. Qual múltiplo de 6 representa o total de garrafas?',
            explicacaoAcerto: 'Muito bem! 6 × 7 = 42, logo 42 é múltiplo tanto de 6 quanto de 7!',
            dicaErro: 'Multiplique 6 × 7: 6 × 5 = 30 e 6 × 2 = 12 → 30 + 12 = 42.'
        },
        {
            id: 3,
            categoria: 'O que é Divisor?',
            modo: 'multipla',
            quadroHTML: '12 ÷ 5',
            enunciado: 'Ao tentar separar <strong>12 figurinhas</strong> em pacotes iguais de <strong>5 figurinhas</strong>, por que concluímos que <strong>5 não é divisor de 12</strong>?',
            opcoes: [
                'Porque 5 é um número ímpar e 12 só tem divisores pares',
                'Porque 5 é menor que a metade de 12',
                'Porque todo divisor precisa terminar em 2',
                'Porque 12 ÷ 5 dá quociente 2 e deixa resto 2 (não é uma divisão exata)'
            ],
            respostaCorreta: 'Porque 12 ÷ 5 dá quociente 2 e deixa resto 2 (não é uma divisão exata)',
            explicacaoAcerto: 'Exato! Um número só é divisor de outro quando a divisão tem resto zero. Nota: 12 tem divisores ímpares sim (1 e 3)!',
            dicaErro: 'Para ser divisor, a divisão precisa ter resto zero. Como 5 × 2 = 10, sobram 2 figurinhas de resto em 12 ÷ 5.'
        },
        {
            id: 4,
            categoria: 'Contando Divisores',
            modo: 'teclado',
            quadroHTML: 'Divisores de 12',
            respostaCorreta: 6,
            enunciado: 'Os divisores naturais de <strong>12</strong> são <strong>1, 2, 3, 4, 6 e 12</strong>. Quantos divisores naturais o número 12 possui ao todo?',
            explicacaoAcerto: 'Correto! O conjunto dos divisores de 12 é finito e possui exatamente 6 divisores!',
            dicaErro: 'Conte quantos números formam a lista {1, 2, 3, 4, 6, 12}: são 6 divisores.'
        },
        {
            id: 5,
            categoria: 'Múltiplo e Divisor',
            modo: 'multipla',
            quadroHTML: '7 × 8 = 56',
            enunciado: 'Sabendo que <strong>7 × 8 = 56</strong>, qual afirmação descreve corretamente a relação entre esses números?',
            opcoes: [
                '56 é múltiplo de 7 e de 8, e tanto 7 quanto 8 são divisores de 56',
                '7 e 8 são múltiplos de 56, e 56 é divisor de 7',
                '56 é um número primo porque só divide por 7 e por 8',
                'Apenas o 8 é divisor de 56, porque é par'
            ],
            respostaCorreta: '56 é múltiplo de 7 e de 8, e tanto 7 quanto 8 são divisores de 56',
            explicacaoAcerto: 'Perfeito! Múltiplo e divisor são dois lados da mesma moeda: 7 × 8 = 56 significa 56 ÷ 7 = 8 (resto 0) e 56 ÷ 8 = 7 (resto 0).',
            dicaErro: 'O produto maior (56) é múltiplo dos fatores (7 e 8), e os fatores que o dividem sem resto (7 e 8) são divisores de 56.'
        },
        {
            id: 6,
            categoria: 'Números Primos',
            modo: 'multipla',
            enunciado: 'Um <strong>número primo</strong> é maior que 1 e tem apenas dois divisores (1 e ele mesmo). Qual alternativa contém <strong>apenas números primos</strong>?',
            opcoes: [
                '1, 2, 3, 5 e 7',
                '2, 3, 5, 9 e 11',
                '2, 3, 5, 7 e 11',
                '3, 5, 7, 11 e 15'
            ],
            respostaCorreta: '2, 3, 5, 7 e 11',
            explicacaoAcerto: 'Olhar certeiro! O 1 não é primo (só tem um divisor), 9 divide por 3 e 15 divide por 3 e 5. Já 2, 3, 5, 7 e 11 são todos primos!',
            dicaErro: 'Atenção às armadilhas: o número 1 não é primo; 9 = 3 × 3 não é primo; e 15 = 3 × 5 também não é primo!'
        },
        {
            id: 7,
            categoria: 'Fatoração em Primos',
            modo: 'fatorar',
            numeros: [24],
            dicaFatorar: 'Comece dividindo 24 pelo menor número primo possível (2) até chegar a 1!',
            enunciado: 'Decomponha o número <strong>24</strong> em fatores primos clicando sempre no <strong>menor número primo</strong> que divide a linha atual:',
            explicacaoAcerto: 'Excelente! 24 ÷ 2 = 12 → 12 ÷ 2 = 6 → 6 ÷ 2 = 3 → 3 ÷ 3 = 1. Assim, 24 = 2³ × 3!',
            dicaErro: 'Enquanto o número for par, divida por 2 (24 → 12 → 6 → 3). Quando chegar ao 3, divida pelo primo 3 para chegar a 1.'
        },
        {
            id: 8,
            categoria: 'Fatoração em Primos',
            modo: 'fatorar',
            numeros: [60],
            dicaFatorar: 'Divida 60 sucessivamente pelos menores primos (2, depois 3, depois 5)!',
            enunciado: 'Faça a decomposição em fatores primos do número <strong>60</strong> até chegar a 1:',
            explicacaoAcerto: 'Muito bem! 60 = 2 × 2 × 3 × 5 = 2² × 3 × 5!',
            dicaErro: 'Passo a passo: 60 ÷ 2 = 30; 30 ÷ 2 = 15; 15 não é par, mas divide por 3 (15 ÷ 3 = 5); e 5 ÷ 5 = 1.'
        },
        {
            id: 9,
            categoria: 'Produto de Primos',
            modo: 'multipla',
            quadroHTML: '36',
            enunciado: 'Qual decomposição em fatores primos representa corretamente o número <strong>36</strong>?',
            opcoes: [
                '2³ × 3',
                '2² × 3²',
                '4 × 9',
                '2 × 3³'
            ],
            respostaCorreta: '2² × 3²',
            explicacaoAcerto: 'Perfeito! 36 ÷ 2 = 18 → 18 ÷ 2 = 9 → 9 ÷ 3 = 3 → 3 ÷ 3 = 1, logo 36 = 2 × 2 × 3 × 3 = 2² × 3² (4 e 9 não são primos!).',
            dicaErro: 'Na fatoração em primos só entram números primos! Como 4 = 2² e 9 = 3², temos 36 = 2² × 3².'
        },
        {
            id: 10,
            categoria: 'Calculando o MMC',
            modo: 'teclado',
            quadroHTML: 'MMC(6, 8)',
            respostaCorreta: 24,
            enunciado: 'Liste os múltiplos positivos de 6 (6, 12, 18, 24...) e de 8 (8, 16, 24...) e digite o valor de <strong>MMC(6, 8)</strong>:',
            explicacaoAcerto: 'Correto! O menor múltiplo positivo comum entre 6 e 8 é 24!',
            dicaErro: 'Múltiplos de 6: 6, 12, 18, 24, 30... Múltiplos de 8: 8, 16, 24, 32... O primeiro número que aparece nas duas listas é 24.'
        },
        {
            id: 11,
            categoria: 'Fatoração Simultânea (MMC)',
            modo: 'fatorar',
            numeros: [12, 18],
            dicaFatorar: 'Divida pelo menor primo que divide pelo menos um dos dois até chegar a (1, 1)!',
            enunciado: 'Realize a fatoração simultânea de <strong>12 e 18</strong> clicando nos fatores primos em ordem crescente para encontrar <strong>MMC(12, 18)</strong>:',
            explicacaoAcerto: 'Fantástico! Multiplicando todos os primos da coluna (2 × 2 × 3 × 3), obtemos MMC(12, 18) = 36!',
            dicaErro: '1º) Por 2 → (6, 9). 2º) O 6 ainda divide por 2 → (3, 9). 3º) Por 3 → (1, 3). 4º) Por 3 → (1, 1).'
        },
        {
            id: 12,
            categoria: 'Encontro de Ciclos (MMC)',
            modo: 'teclado',
            quadroHTML: 'MMC(4, 6)',
            respostaCorreta: 12,
            enunciado: 'Em uma rodoviária, o ônibus Verde parte de <strong>4 em 4 horas</strong> e o ônibus Azul parte de <strong>6 em 6 horas</strong>. Se partiram juntos agora, daqui a quantas horas partirão juntos novamente?',
            explicacaoAcerto: 'Isso mesmo! Encontros periódicos usam MMC: MMC(4, 6) = 12 horas!',
            dicaErro: 'Múltiplos de 4: 4, 8, 12, 16... Múltiplos de 6: 6, 12, 18... Eles coincidem pela primeira vez em 12 horas!'
        },
        {
            id: 13,
            categoria: 'Calculando o MDC',
            modo: 'teclado',
            quadroHTML: 'MDC(18, 24)',
            respostaCorreta: 6,
            enunciado: 'Qual é o <strong>maior divisor comum</strong> entre <strong>18 e 24</strong> (<strong>MDC(18, 24)</strong>)?',
            explicacaoAcerto: 'Exato! Os divisores comuns de 18 e 24 são 1, 2, 3 e 6, e o maior deles é 6!',
            dicaErro: 'Divisores de 18: 1, 2, 3, 6, 9, 18. Divisores de 24: 1, 2, 3, 4, 6, 8, 12, 24. O maior número nas duas listas é 6.'
        },
        {
            id: 14,
            categoria: 'Fatoração Simultânea (MDC)',
            modo: 'fatorar',
            numeros: [30, 45],
            dicaFatorar: 'Comece pelo menor primo (2 divide o 30!) e observe quais primos dividem ambos ao mesmo tempo!',
            enunciado: 'Fatore simultaneamente <strong>30 e 45</strong> até chegar a (1, 1) e observe os fatores marcados que formam o <strong>MDC(30, 45) = 15</strong>:',
            explicacaoAcerto: 'Brilhante! Apenas o 3 (em 15 e 45) e o 5 (em 5 e 5) dividiram ambos ao mesmo tempo: MDC(30, 45) = 3 × 5 = 15!',
            dicaErro: '1º) 30 é par, divida por 2 → (15, 45). 2º) Divida por 3 → (5, 15). 3º) O 15 ainda divide por 3 → (5, 5). 4º) Divida por 5 → (1, 1).'
        },
        {
            id: 15,
            categoria: 'Regra do MDC na Fatoração',
            modo: 'multipla',
            enunciado: 'Quando fazemos a <strong>fatoração simultânea</strong> de dois números, como obtemos o <strong>MDC</strong> ao final?',
            opcoes: [
                'Multiplicamos todos os primos da coluna da direita, sem exceção',
                'Somamos todos os primos usados na coluna da direita',
                'Pegamos apenas o último número primo antes de chegar ao 1',
                'Multiplicamos apenas os fatores primos que dividiram todos os números da linha ao mesmo tempo'
            ],
            respostaCorreta: 'Multiplicamos apenas os fatores primos que dividiram todos os números da linha ao mesmo tempo',
            explicacaoAcerto: 'Perfeito! Multiplicar todos dá o MMC; multiplicar apenas os que dividiram todos ao mesmo tempo dá o MDC!',
            dicaErro: 'No MDC buscamos apenas o que é divisor COMUM aos dois números, por isso só entram os primos que dividiram ambos na mesma etapa.'
        },
        {
            id: 16,
            categoria: 'MMC ou MDC?',
            modo: 'multipla',
            quadroHTML: 'Cordas de 24 m e 36 m',
            enunciado: 'Queremos cortar duas cordas de <strong>24 m</strong> e <strong>36 m</strong> em pedaços iguais do <strong>maior tamanho possível, sem sobras</strong>. Qual ferramenta usamos e qual será o tamanho de cada pedaço?',
            opcoes: [
                'Usamos o MDC, e cada pedaço terá 12 metros',
                'Usamos o MMC, e cada pedaço terá 72 metros',
                'Usamos o MDC, e cada pedaço terá 6 metros',
                'Usamos o MMC, e cada pedaço terá 36 metros'
            ],
            respostaCorreta: 'Usamos o MDC, e cada pedaço terá 12 metros',
            explicacaoAcerto: 'Exato! Repartir no maior tamanho igual sem sobra é MDC: MDC(24, 36) = 12 metros (2 pedaços na primeira e 3 na segunda).',
            dicaErro: 'Repartir sem sobras no maior tamanho possível pede o MDC(24, 36). Como 12 divide 24 (24÷12=2) e 36 (36÷12=3), cada pedaço mede 12 m.'
        },
        {
            id: 17,
            categoria: 'Problema Prático de MDC',
            modo: 'teclado',
            quadroHTML: 'MDC(20, 28)',
            respostaCorreta: 4,
            enunciado: 'Uma floricultura tem <strong>20 rosas</strong> e <strong>28 margaridas</strong> para montar buquês iguais, sem misturar as flores e com a <strong>maior quantidade possível</strong> por buquê. Quantas flores terá cada buquê?',
            explicacaoAcerto: 'Muito bem! MDC(20, 28) = 4 flores por buquê (formando 5 buquês de rosas e 7 de margaridas, sem sobrar nenhuma)!',
            dicaErro: 'Calcule o MDC(20, 28): divisores de 20 são 1, 2, 4, 5, 10, 20; de 28 são 1, 2, 4, 7, 14, 28. O maior comum é 4.'
        },
        {
            id: 18,
            categoria: 'Comparando MMC e MDC',
            modo: 'multipla',
            enunciado: 'Sobre o tamanho do <strong>MMC</strong> e do <strong>MDC</strong> de dois números positivos diferentes (como 8 e 12), o que sempre vale?',
            opcoes: [
                'O MDC é sempre maior que os dois números',
                'O MMC é sempre menor que o menor dos dois números',
                'O MMC é maior ou igual ao maior número, enquanto o MDC é menor ou igual ao menor número',
                'O MMC e o MDC dão sempre o mesmo valor'
            ],
            respostaCorreta: 'O MMC é maior ou igual ao maior número, enquanto o MDC é menor ou igual ao menor número',
            explicacaoAcerto: 'Excelente resumo! Por exemplo, para 8 e 12: MMC(8, 12) = 24 (≥ 12) e MDC(8, 12) = 4 (≤ 8)!',
            dicaErro: 'Nenhum divisor pode ser maior que o menor dos dois números (MDC ≤ menor), e nenhum múltiplo positivo pode ser menor que o maior deles (MMC ≥ maior).'
        },
        {
            id: 19,
            categoria: 'MMC e MDC Juntos',
            modo: 'fatorar',
            numeros: [16, 24],
            dicaFatorar: 'Fatore 16 e 24 começando pelo primo 2 até ambos chegarem a 1!',
            enunciado: 'Complete a fatoração simultânea de <strong>16 e 24</strong> até chegar a (1, 1) para revelar o MMC e o MDC do par:',
            explicacaoAcerto: 'Perfeito! Os três primeiros fatores 2 dividem ambos (MDC = 2×2×2 = 8), e multiplicando todos temos MMC = 2⁴ × 3 = 48!',
            dicaErro: 'Divida por 2 quatro vezes: (16,24) → (8,12) → (4,6) → (2,3) → (1,3). Depois finalize dividindo por 3 → (1,1).'
        },
        {
            id: 20,
            categoria: 'Desafio Final',
            modo: 'teclado',
            quadroHTML: 'MMC(8, 12)',
            respostaCorreta: 24,
            enunciado: 'Desafio Final! Ana toma uma vitamina de <strong>8 em 8 horas</strong> e um xarope de <strong>12 em 12 horas</strong>. Se tomou os dois juntos agora, daqui a <strong>quantas horas</strong> voltará a tomar os dois juntos novamente?',
            explicacaoAcerto: 'Parabéns! Encontros de ciclos usam MMC: MMC(8, 12) = 24 horas! Você concluiu todas as 20 questões do Módulo 7!',
            dicaErro: 'Procure o menor múltiplo comum de 8 e 12: múltiplos de 8 → 8, 16, 24... múltiplos de 12 → 12, 24... Resposta: 24 horas.'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo7_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo7', lista, QUESTOES_MODULO7.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO7.some(q => q.id === numId)) {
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
    const elFatoracaoArea = document.getElementById('exercicio-fatoracao-area');
    const elFatoracaoDica = document.getElementById('exercicio-fatoracao-dica');
    const btnResetarFatoracaoEx = document.getElementById('btn-resetar-fatoracao-ex');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const maquinaExercicio = criarMaquinaFatoracao(
        document.getElementById('palco-fatorar-exercicio'),
        {
            aoConcluir: () => {
                const q = QUESTOES_MODULO7[indiceQuestaoAtual];
                if (q && q.modo === 'fatorar') {
                    registrarAcerto(q);
                }
            },
            aoErrar: (motivo, escolhaTexto) => {
                const q = QUESTOES_MODULO7[indiceQuestaoAtual];
                if (q && q.modo === 'fatorar') {
                    exibirFeedbackErro(q, escolhaTexto, motivo);
                }
            }
        }
    );

    if (btnResetarFatoracaoEx && maquinaExercicio) {
        btnResetarFatoracaoEx.addEventListener('click', () => {
            const q = QUESTOES_MODULO7[indiceQuestaoAtual];
            if (q && q.modo === 'fatorar') {
                tocarSom('clique');
                maquinaExercicio.iniciar(q.numeros);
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
        QUESTOES_MODULO7.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO7.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO7.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO7.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO7.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 7!</h3>
                    <p>Você dominou múltiplos, divisores, números primos, fatoração simultânea e problemas práticos de MMC e MDC!</p>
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
        const q = QUESTOES_MODULO7[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO7.length}`;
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
                    <div class="quadro-md-visual">${q.quadroHTML}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'fatorar') {
            if (elFatoracaoArea) elFatoracaoArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elFatoracaoDica) elFatoracaoDica.textContent = q.dicaFatorar || 'Clique sempre no menor número primo que divide a linha atual!';
            if (maquinaExercicio) {
                maquinaExercicio.iniciar(q.numeros);
            }
        } else if (q.modo === 'teclado') {
            if (elFatoracaoArea) elFatoracaoArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elFatoracaoArea) elFatoracaoArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO7.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO7.length}. Continue assim!`
        );

        atualizarPlacarETrilha();
    }

    function exibirFeedbackErro(questao, respostaDadaTexto, observacao = '') {
        tocarSom('erro');
        aplicarEfeitoCard('efeito-erro');

        abrirModalSite({
            titulo: `Ops! Vamos revisar a Questão ${questao.id}!`,
            mensagem: `Sua resposta foi <strong>"${respostaDadaTexto}"</strong>, mas ainda não é o passo certo.${observacao ? `<br><br>${observacao}` : ''}`,
            dicaHTML: `<strong>Dica Passo a Passo:</strong><br>${questao.dicaErro}`,
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO7.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO7[indiceQuestaoAtual];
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
            if (indiceQuestaoAtual < QUESTOES_MODULO7.length - 1) {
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
