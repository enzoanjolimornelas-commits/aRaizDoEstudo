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

            if (tipo === 'engrenagem') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(340, agora);
                osc.frequency.exponentialRampToValueAtTime(510, agora + 0.06);
                gain.gain.setValueAtTime(0.12, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.07);
                osc.start(agora);
                osc.stop(agora + 0.07);
            } else if (tipo === 'vaium') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(440, agora);
                osc.frequency.exponentialRampToValueAtTime(740, agora + 0.16);
                gain.gain.setValueAtTime(0.18, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.18);
                osc.start(agora);
                osc.stop(agora + 0.18);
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

    const estoqueAdicao = document.getElementById('estoque-adicao');
    const cestaParcela1 = document.getElementById('cesta-parcela-1');
    const cestaParcela2 = document.getElementById('cesta-parcela-2');
    const tituloParcela1 = document.getElementById('titulo-parcela-1');
    const tituloParcela2 = document.getElementById('titulo-parcela-2');
    const listaResultadoSoma = document.getElementById('lista-resultado-soma');
    const textoResultadoSoma = document.getElementById('texto-resultado-soma');
    const btnResetarAdicao = document.getElementById('btn-resetar-adicao');

    function atualizarPlacarAdicao() {
        if (!cestaParcela1 || !cestaParcela2) return;
        const lista1 = cestaParcela1.querySelector('.cesta-frutas-lista');
        const lista2 = cestaParcela2.querySelector('.cesta-frutas-lista');
        const qtd1 = lista1 ? lista1.querySelectorAll('.fruta').length : 0;
        const qtd2 = lista2 ? lista2.querySelectorAll('.fruta').length : 0;
        const total = qtd1 + qtd2;

        if (tituloParcela1) tituloParcela1.textContent = `1ª Cesta (Parcela): ${qtd1}`;
        if (tituloParcela2) tituloParcela2.textContent = `2ª Cesta (Parcela): ${qtd2}`;
        if (textoResultadoSoma) {
            textoResultadoSoma.textContent = `${qtd1} (1ª Parcela) + ${qtd2} (2ª Parcela) = Soma: ${total} fruta${total === 1 ? '' : 's'}.`;
        }

        if (listaResultadoSoma) {
            listaResultadoSoma.innerHTML = '';
            for (let i = 0; i < total; i++) {
                const img = document.createElement('img');
                img.src = '../img/Fresh_Red_Apple_PNG_Clip_Art_Image.png';
                img.alt = 'Maçã somada';
                img.className = 'fruta-resultado-item';
                listaResultadoSoma.appendChild(img);
            }
        }
    }

    function moverFrutaAdicaoParaZona(frutaEl, zonaEl) {
        if (!frutaEl || !zonaEl) return;
        const destinoContainer = zonaEl.classList.contains('cesta')
            ? zonaEl.querySelector('.cesta-frutas-lista')
            : zonaEl;
        if (!destinoContainer || destinoContainer === frutaEl.parentElement) return;

        destinoContainer.appendChild(frutaEl);
        tocarSom('engrenagem');
        atualizarPlacarAdicao();
    }

    const estoqueSubtracao = document.getElementById('estoque-subtracao');
    const cestaMinuendo = document.getElementById('cesta-minuendo');
    const cestaSubtraendo = document.getElementById('cesta-subtraendo');
    const listaMinuendo = document.getElementById('lista-minuendo');
    const listaSubtraendo = document.getElementById('lista-subtraendo');
    const tituloMinuendo = document.getElementById('titulo-minuendo');
    const tituloSubtraendo = document.getElementById('titulo-subtraendo');
    const listaResultadoSubtracao = document.getElementById('lista-resultado-subtracao');
    const textoResultadoSubtracao = document.getElementById('texto-resultado-subtracao');
    const btnResetarSubtracao = document.getElementById('btn-resetar-subtracao');

    function atualizarPlacarSubtracao() {
        if (!listaMinuendo || !listaSubtraendo) return;
        const qtd1 = listaMinuendo.querySelectorAll('.fruta-sub').length;
        const qtd2 = listaSubtraendo.querySelectorAll('.fruta-sub').length;
        const diferenca = qtd1 - qtd2;

        if (tituloMinuendo) {
            tituloMinuendo.textContent = `1ª Cesta (Minuendo): ${qtd1}`;
        }
        if (tituloSubtraendo) {
            tituloSubtraendo.textContent = `2ª Cesta (Subtraendo): ${qtd2}`;
        }
        if (textoResultadoSubtracao) {
            if (diferenca >= 0) {
                textoResultadoSubtracao.textContent = `${qtd1} (1ª Cesta) - ${qtd2} (2ª Cesta) = Resto: ${diferenca} fruta${diferenca === 1 ? '' : 's'}.`;
            } else {
                textoResultadoSubtracao.textContent = `${qtd1} (1ª Cesta) - ${qtd2} (2ª Cesta) = ${diferenca} (coloque mais maçãs na 1ª Cesta!)`;
            }
        }

        if (listaResultadoSubtracao) {
            listaResultadoSubtracao.innerHTML = '';
            const totalMostrar = Math.max(0, diferenca);
            for (let i = 0; i < totalMostrar; i++) {
                const img = document.createElement('img');
                img.src = '../img/Fresh_Red_Apple_PNG_Clip_Art_Image.png';
                img.alt = 'Maçã restante';
                img.className = 'fruta-resultado-item';
                listaResultadoSubtracao.appendChild(img);
            }
        }
    }

    function moverFrutaSubtracaoParaZona(frutaEl, zonaEl) {
        if (!frutaEl || !zonaEl) return;
        const destinoContainer = zonaEl.classList.contains('cesta')
            ? zonaEl.querySelector('.cesta-frutas-lista')
            : zonaEl;
        if (!destinoContainer || destinoContainer === frutaEl.parentElement) return;

        destinoContainer.appendChild(frutaEl);
        tocarSom('engrenagem');
        atualizarPlacarSubtracao();
    }

    function configurarArrasteFrutas(seletorFrutas, seletorZonas, aoMover, aoClicarAlternar) {
        const listaFrutas = document.querySelectorAll(seletorFrutas);
        const zonas = Array.from(document.querySelectorAll(seletorZonas));

        listaFrutas.forEach(fruta => {
            let fantasma = null;
            let iniciouArraste = false;
            let startX = 0;
            let startY = 0;

            fruta.addEventListener('pointerdown', (e) => {
                e.preventDefault();
                startX = e.clientX;
                startY = e.clientY;
                iniciouArraste = false;
                fruta.setPointerCapture(e.pointerId);

                const onMove = (ev) => {
                    const dx = ev.clientX - startX;
                    const dy = ev.clientY - startY;
                    if (!iniciouArraste && Math.hypot(dx, dy) > 6) {
                        iniciouArraste = true;
                        fruta.classList.add('arrastando-ativa');
                        fantasma = document.createElement('img');
                        fantasma.src = fruta.src;
                        fantasma.className = 'fruta-fantasma';
                        document.body.appendChild(fantasma);
                    }

                    if (iniciouArraste && fantasma) {
                        fantasma.style.left = `${ev.clientX}px`;
                        fantasma.style.top = `${ev.clientY}px`;

                        zonas.forEach(z => {
                            const rect = z.getBoundingClientRect();
                            const dentro = ev.clientX >= rect.left && ev.clientX <= rect.right &&
                                           ev.clientY >= rect.top && ev.clientY <= rect.bottom;
                            z.classList.toggle('zona-destaque', dentro);
                        });
                    }
                };

                const onUp = (ev) => {
                    fruta.removeEventListener('pointermove', onMove);
                    fruta.removeEventListener('pointerup', onUp);
                    fruta.removeEventListener('pointercancel', onUp);
                    fruta.classList.remove('arrastando-ativa');
                    zonas.forEach(z => z.classList.remove('zona-destaque'));

                    if (fantasma) {
                        fantasma.remove();
                        fantasma = null;
                    }

                    if (iniciouArraste) {
                        const zonaAlvo = zonas.find(z => {
                            const rect = z.getBoundingClientRect();
                            return ev.clientX >= rect.left && ev.clientX <= rect.right &&
                                   ev.clientY >= rect.top && ev.clientY <= rect.bottom;
                        });
                        if (zonaAlvo) {
                            aoMover(fruta, zonaAlvo);
                        }
                    } else if (typeof aoClicarAlternar === 'function') {
                        aoClicarAlternar(fruta);
                    }
                };

                fruta.addEventListener('pointermove', onMove);
                fruta.addEventListener('pointerup', onUp);
                fruta.addEventListener('pointercancel', onUp);
            });
        });
    }

    configurarArrasteFrutas(
        '.fruta',
        '#estoque-adicao, #cesta-parcela-1, #cesta-parcela-2',
        moverFrutaAdicaoParaZona,
        (fruta) => {
            const pai = fruta.parentElement;
            if (pai === estoqueAdicao && cestaParcela1 && cestaParcela2) {
                const l1 = cestaParcela1.querySelector('.cesta-frutas-lista');
                const l2 = cestaParcela2.querySelector('.cesta-frutas-lista');
                const destino = (l1 && l2 && l1.children.length <= l2.children.length) ? cestaParcela1 : cestaParcela2;
                moverFrutaAdicaoParaZona(fruta, destino);
            } else if (estoqueAdicao) {
                moverFrutaAdicaoParaZona(fruta, estoqueAdicao);
            }
        }
    );

    configurarArrasteFrutas(
        '.fruta-sub',
        '#estoque-subtracao, #cesta-minuendo, #cesta-subtraendo',
        moverFrutaSubtracaoParaZona,
        (fruta) => {
            const pai = fruta.parentElement;
            if (pai === estoqueSubtracao && cestaMinuendo && cestaSubtraendo) {
                const l1 = cestaMinuendo.querySelector('.cesta-frutas-lista');
                const l2 = cestaSubtraendo.querySelector('.cesta-frutas-lista');
                const destino = (l1 && l2 && l1.children.length <= l2.children.length) ? cestaMinuendo : cestaSubtraendo;
                moverFrutaSubtracaoParaZona(fruta, destino);
            } else if (estoqueSubtracao) {
                moverFrutaSubtracaoParaZona(fruta, estoqueSubtracao);
            }
        }
    );

    [cestaParcela1, cestaParcela2].forEach(cesta => {
        if (!cesta) return;
        cesta.addEventListener('click', (e) => {
            if (e.target.closest('.fruta')) return;
            const frutaDisponivel = estoqueAdicao ? estoqueAdicao.querySelector('.fruta') : null;
            if (frutaDisponivel) {
                moverFrutaAdicaoParaZona(frutaDisponivel, cesta);
            }
        });
    });

    [cestaMinuendo, cestaSubtraendo].forEach(cesta => {
        if (!cesta) return;
        cesta.addEventListener('click', (e) => {
            if (e.target.closest('.fruta-sub')) return;
            const frutaDisponivel = estoqueSubtracao ? estoqueSubtracao.querySelector('.fruta-sub') : null;
            if (frutaDisponivel) {
                moverFrutaSubtracaoParaZona(frutaDisponivel, cesta);
            }
        });
    });

    if (btnResetarAdicao && estoqueAdicao) {
        btnResetarAdicao.addEventListener('click', () => {
            document.querySelectorAll('#picnic .fruta').forEach(f => estoqueAdicao.appendChild(f));
            tocarSom('engrenagem');
            atualizarPlacarAdicao();
            mostrarAvisoLateral('Piquenique Reiniciado', 'Todas as maçãs voltaram para a toalha!');
        });
    }

    if (btnResetarSubtracao && estoqueSubtracao) {
        btnResetarSubtracao.addEventListener('click', () => {
            document.querySelectorAll('#picnic-subtracao .fruta-sub').forEach(f => estoqueSubtracao.appendChild(f));
            tocarSom('engrenagem');
            atualizarPlacarSubtracao();
            mostrarAvisoLateral('Piquenique Reiniciado', 'Todas as maçãs voltaram para a toalha!');
        });
    }

    atualizarPlacarAdicao();
    atualizarPlacarSubtracao();

    function fmtComSinal(n) {
        if (n > 0) return `+${n}`;
        if (n < 0) return `−${Math.abs(n)}`;
        return '0';
    }

    function fmtPrimeiroTermo(n) {
        if (n < 0) return `−${Math.abs(n)}`;
        return String(n);
    }

    function obterPaletaReta() {
        const daltonico = document.body.classList.contains('modo-daltonico');
        return daltonico
            ? {
                eixo: '#1F1F1F',
                zero: '#1F1F1F',
                positivo: '#0072B2',
                positivoBg: '#E1F0FA',
                negativo: '#D55E00',
                negativoBg: '#FCE8DC',
                partida: '#5C4004',
                partidaBg: '#F6E2B3'
            }
            : {
                eixo: '#3E2723',
                zero: '#3E2723',
                positivo: '#2D6A4F',
                positivoBg: '#E3F1E1',
                negativo: '#C1121F',
                negativoBg: '#FDE8E8',
                partida: '#6D4C41',
                partidaBg: '#EADBC8'
            };
    }

    // Página 5: Explorador clicável da reta numérica (-6 a +6)
    const trilhaExplorador = document.getElementById('reta-explorador-trilha');
    const infoExplorador = document.getElementById('reta-explorador-info');
    let valorExploradorAtual = -3;

    function renderizarExploradorReta() {
        if (!trilhaExplorador || !infoExplorador) return;
        trilhaExplorador.innerHTML = '';

        const setaEsq = document.createElement('span');
        setaEsq.className = 'reta-seta-ponta esq';
        setaEsq.setAttribute('aria-hidden', 'true');
        setaEsq.textContent = '←';
        trilhaExplorador.appendChild(setaEsq);

        for (let n = -6; n <= 6; n++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            const classeTipo = n < 0 ? 'no-negativo' : (n > 0 ? 'no-positivo' : 'no-zero');
            btn.className = `reta-no-btn ${classeTipo}`;
            if (n === valorExploradorAtual) {
                btn.classList.add('selecionado');
            } else if (valorExploradorAtual !== 0 && n === -valorExploradorAtual) {
                btn.classList.add('oposto-ativo');
            }
            btn.textContent = fmtComSinal(n);
            btn.setAttribute('aria-label', `Número inteiro ${fmtComSinal(n)}`);
            btn.addEventListener('click', () => {
                valorExploradorAtual = n;
                tocarSom('engrenagem');
                renderizarExploradorReta();
            });
            trilhaExplorador.appendChild(btn);
        }

        const setaDir = document.createElement('span');
        setaDir.className = 'reta-seta-ponta dir';
        setaDir.setAttribute('aria-hidden', 'true');
        setaDir.textContent = '→';
        trilhaExplorador.appendChild(setaDir);

        const dist = Math.abs(valorExploradorAtual);
        if (valorExploradorAtual === 0) {
            infoExplorador.innerHTML = `
                <p><strong>Selecionado: 0 (Origem da Reta)</strong> — Ponto central que separa os negativos dos positivos. O zero <strong>não é positivo nem negativo</strong>!</p>
                <p><strong>No dia a dia:</strong> andar térreo do prédio, 0 °C no termômetro ou cofrinho sem saldo nem dívida. Seu oposto é o próprio <strong>0</strong>.</p>
            `;
        } else if (valorExploradorAtual < 0) {
            infoExplorador.innerHTML = `
                <p><strong>Selecionado: −${dist} (Inteiro Negativo)</strong> — Está a <strong>${dist} ${dist === 1 ? 'unidade' : 'unidades'} à esquerda do zero</strong>.</p>
                <p><strong>No dia a dia:</strong> ${dist}º subsolo no elevador, frio de −${dist} °C ou dever R$ ${dist}. Seu <strong>oposto (simétrico)</strong> destacado do outro lado é <strong>+${dist}</strong> (juntos se anulam: −${dist} + ${dist} = 0)!</p>
            `;
        } else {
            infoExplorador.innerHTML = `
                <p><strong>Selecionado: +${dist} ou ${dist} (Inteiro Positivo)</strong> — Está a <strong>${dist} ${dist === 1 ? 'unidade' : 'unidades'} à direita do zero</strong>.</p>
                <p><strong>No dia a dia:</strong> ${dist}º andar acima do térreo, +${dist} °C no termômetro ou ter R$ ${dist} no cofrinho. Seu <strong>oposto (simétrico)</strong> destacado do outro lado é <strong>−${dist}</strong> (+${dist} − ${dist} = 0)!</p>
            `;
        }
    }

    renderizarExploradorReta();

    // Página 8: Laboratório interativo de saltos na reta numérica
    const svgLabReta = document.getElementById('reta-lab-svg');
    const expLabReta = document.getElementById('reta-lab-explicacao');
    const visorLabA = document.getElementById('reta-a-valor');
    const visorLabB = document.getElementById('reta-b-valor');
    const btnAMenos = document.getElementById('reta-a-menos');
    const btnAMais = document.getElementById('reta-a-mais');
    const btnBMenos = document.getElementById('reta-b-menos');
    const btnBMais = document.getElementById('reta-b-mais');
    const btnOpMais = document.getElementById('reta-op-mais');
    const btnOpMenos = document.getElementById('reta-op-menos');
    const btnAnimarReta = document.getElementById('btn-reta-animar');
    const botoesAtalhoReta = Array.from(document.querySelectorAll('.btn-atalho-reta'));

    let labA = 3;
    let labOp = '-';
    let labB = 5;
    let timerAnimacaoReta = null;

    function pararAnimacaoReta() {
        if (timerAnimacaoReta) {
            clearInterval(timerAnimacaoReta);
            timerAnimacaoReta = null;
        }
    }

    function desenharRetaSVG(svgEl, config) {
        if (!svgEl) return;
        const {
            min = -12,
            max = 12,
            partida = 0,
            deslocamento = 0,
            passosVisiveis = Math.abs(deslocamento),
            destaquesExtras = null,
            altura = 190
        } = config;

        const cores = obterPaletaReta();
        const largura = 820;
        const xIni = 46;
        const xFim = largura - 46;
        const yEixo = altura === 190 ? 122 : 96;
        const totalPassosEixo = max - min;
        const xDe = (val) => xIni + ((val - min) / totalPassosEixo) * (xFim - xIni);

        let partes = [];

        // Definições de setas
        partes.push(`
            <defs>
                <marker id="seta-dir-${svgEl.id}" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
                    <path d="M0,0.5 L7.5,4 L0,7.5 Z" fill="${cores.positivo}" />
                </marker>
                <marker id="seta-esq-${svgEl.id}" markerWidth="8" markerHeight="8" refX="6.5" refY="4" orient="auto">
                    <path d="M0,0.5 L7.5,4 L0,7.5 Z" fill="${cores.negativo}" />
                </marker>
            </defs>
        `);

        // Faixas sutis de fundo para negativos e positivos
        const xZero = xDe(0);
        partes.push(`<rect x="${xIni - 16}" y="${yEixo - 16}" width="${xZero - (xIni - 16)}" height="32" rx="6" fill="${cores.negativoBg}" opacity="0.55" />`);
        partes.push(`<rect x="${xZero}" y="${yEixo - 16}" width="${(xFim + 16) - xZero}" height="32" rx="6" fill="${cores.positivoBg}" opacity="0.55" />`);

        // Linha principal do eixo com pontas de seta
        partes.push(`<line x1="${xIni - 22}" y1="${yEixo}" x2="${xFim + 22}" y2="${yEixo}" stroke="${cores.eixo}" stroke-width="3.5" stroke-linecap="round" />`);
        partes.push(`<polygon points="${xIni - 28},${yEixo} ${xIni - 17},${yEixo - 6} ${xIni - 17},${yEixo + 6}" fill="${cores.eixo}" />`);
        partes.push(`<polygon points="${xFim + 28},${yEixo} ${xFim + 17},${yEixo - 6} ${xFim + 17},${yEixo + 6}" fill="${cores.eixo}" />`);

        // Marcas e rótulos dos inteiros
        for (let v = min; v <= max; v++) {
            const x = xDe(v);
            const ehZero = v === 0;
            const tamTick = ehZero ? 13 : 7;
            const corTexto = ehZero ? cores.zero : (v < 0 ? cores.negativo : cores.positivo);
            const fonteTam = totalPassosEixo > 16 ? 11.5 : 13.5;

            partes.push(`<line x1="${x}" y1="${yEixo - tamTick}" x2="${x}" y2="${yEixo + tamTick}" stroke="${cores.eixo}" stroke-width="${ehZero ? 3 : 2}" />`);
            partes.push(`<text x="${x}" y="${yEixo + 27}" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="${fonteTam}" font-weight="bold" fill="${corTexto}">${fmtComSinal(v)}</text>`);
        }

        // Modo estático de comparação/destaque para exercícios (sem salto)
        if (Array.isArray(destaquesExtras) && destaquesExtras.length > 0) {
            destaquesExtras.forEach(item => {
                const x = xDe(item.valor);
                const cor = item.valor < 0 ? cores.negativo : (item.valor > 0 ? cores.positivo : cores.zero);
                partes.push(`<circle cx="${x}" cy="${yEixo}" r="9" fill="${cor}" stroke="#FFFDF7" stroke-width="2.5" />`);
                if (item.rotulo) {
                    const larguraTag = Math.max(44, item.rotulo.length * 8.5 + 14);
                    partes.push(`<rect x="${x - larguraTag / 2}" y="${yEixo - 48}" width="${larguraTag}" height="24" rx="7" fill="${cor}" />`);
                    partes.push(`<text x="${x}" y="${yEixo - 32}" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="12.5" font-weight="bold" fill="#FFFFFF">${item.rotulo}</text>`);
                }
            });
            svgEl.innerHTML = partes.join('');
            return;
        }

        // Saltos animados passo a passo
        const dir = Math.sign(deslocamento);
        const corSalto = dir >= 0 ? cores.positivo : cores.negativo;
        const markerId = dir >= 0 ? `seta-dir-${svgEl.id}` : `seta-esq-${svgEl.id}`;
        const posAtual = partida + dir * passosVisiveis;
        const xPartida = xDe(partida);
        const xAtual = xDe(posAtual);

        // Pequenos pulos unitários
        for (let p = 1; p <= passosVisiveis; p++) {
            const x1 = xDe(partida + dir * (p - 1));
            const x2 = xDe(partida + dir * p);
            const xm = (x1 + x2) / 2;
            const yTopoPulo = yEixo - 24;
            partes.push(`<path d="M ${x1} ${yEixo - 6} Q ${xm} ${yTopoPulo} ${x2} ${yEixo - 6}" fill="none" stroke="${corSalto}" stroke-width="2.2" stroke-dasharray="3,2" opacity="0.85" />`);
        }

        // Arco principal com seta e etiqueta do movimento
        if (deslocamento === 0) {
            partes.push(`<rect x="${xPartida - 54}" y="${yEixo - 62}" width="108" height="24" rx="12" fill="${cores.zero}" />`);
            partes.push(`<text x="${xPartida}" y="${yEixo - 46}" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="12" font-weight="bold" fill="#F5F5DC">0 passos</text>`);
        } else if (passosVisiveis > 0) {
            const xMeio = (xPartida + xAtual) / 2;
            const alturaArco = Math.min(82, 46 + passosVisiveis * 3);
            const yControle = yEixo - alturaArco;
            partes.push(`<path d="M ${xPartida} ${yEixo - 9} Q ${xMeio} ${yControle} ${xAtual} ${yEixo - 11}" fill="none" stroke="${corSalto}" stroke-width="3.4" marker-end="url(#${markerId})" />`);

            const textoArco = dir > 0
                ? `+${passosVisiveis} ${passosVisiveis === 1 ? 'passo' : 'passos'} →`
                : `← −${passosVisiveis} ${passosVisiveis === 1 ? 'passo' : 'passos'}`;
            const largBadge = textoArco.length * 8 + 18;
            const xBadge = Math.max(largBadge / 2 + 6, Math.min(largura - largBadge / 2 - 6, xMeio));
            const yBadge = Math.max(22, yEixo - alturaArco * 0.62 - 14);
            partes.push(`<rect x="${xBadge - largBadge / 2}" y="${yBadge - 15}" width="${largBadge}" height="23" rx="11" fill="${corSalto}" />`);
            partes.push(`<text x="${xBadge}" y="${yBadge + 1}" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="12" font-weight="bold" fill="#FFFFFF">${textoArco}</text>`);
        }

        // Marcador de partida (abaixo do eixo para nunca cruzar os arcos)
        partes.push(`<circle cx="${xPartida}" cy="${yEixo}" r="7.5" fill="${cores.partidaBg}" stroke="${cores.eixo}" stroke-width="3" />`);
        const rotPartida = `Partida: ${fmtComSinal(partida)}`;
        const largPartida = rotPartida.length * 7.6 + 14;
        const xTagPartida = Math.max(largPartida / 2 + 4, Math.min(largura - largPartida / 2 - 4, xPartida));
        if (altura === 190) {
            partes.push(`<rect x="${xTagPartida - largPartida / 2}" y="${yEixo + 38}" width="${largPartida}" height="21" rx="7" fill="${cores.partidaBg}" stroke="${cores.eixo}" stroke-width="1.5" />`);
            partes.push(`<text x="${xTagPartida}" y="${yEixo + 53}" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="11.5" font-weight="bold" fill="${cores.eixo}">${rotPartida}</text>`);
        }

        // Marcador atual / chegada
        const corChegada = posAtual < 0 ? cores.negativo : (posAtual > 0 ? cores.positivo : cores.zero);
        partes.push(`<circle cx="${xAtual}" cy="${yEixo}" r="10" fill="${corChegada}" stroke="#FFFDF7" stroke-width="3" />`);

        svgEl.innerHTML = partes.join('');
    }

    function atualizarExplicacaoLab(passosVisiveis) {
        if (!expLabReta) return;
        const deslocamento = labOp === '+' ? labB : -labB;
        const totalPassos = Math.abs(deslocamento);
        const resultado = labA + deslocamento;
        const emAnimacao = passosVisiveis < totalPassos;

        let textoEquacao = '';
        if (labB < 0) {
            const sinalSimplificado = deslocamento >= 0 ? '+' : '−';
            textoEquacao = `${fmtPrimeiroTermo(labA)} ${labOp === '+' ? '+' : '−'} (${fmtComSinal(labB)})  =  ${fmtPrimeiroTermo(labA)} ${sinalSimplificado} ${Math.abs(labB)}  =  ${fmtComSinal(resultado)}`;
        } else {
            textoEquacao = `${fmtPrimeiroTermo(labA)} ${labOp === '+' ? '+' : '−'} ${labB}  =  ${fmtComSinal(resultado)}`;
        }

        let fraseReta = '';
        if (deslocamento === 0) {
            fraseReta = `Partimos de <strong>${fmtComSinal(labA)}</strong> e damos <strong>0 passos</strong>, permanecendo em <strong>${fmtComSinal(resultado)}</strong>.`;
        } else {
            const direcao = deslocamento > 0 ? 'para a DIREITA (→)' : 'para a ESQUERDA (←)';
            const motivoParenteses = labB < 0
                ? (labOp === '-'
                    ? ` (subtrair <strong>${fmtComSinal(labB)}</strong> vira <strong>+${Math.abs(labB)}</strong>, o oposto!)`
                    : ` (somar <strong>${fmtComSinal(labB)}</strong> equivale a tirar <strong>${Math.abs(labB)}</strong>)`)
                : '';
            const statusPasso = emAnimacao
                ? `Saltando passo ${passosVisiveis} de ${totalPassos} (posição atual: <strong>${fmtComSinal(labA + Math.sign(deslocamento) * passosVisiveis)}</strong>)...`
                : `chegando ao resultado <strong>${fmtComSinal(resultado)}</strong>!`;
            fraseReta = `Começamos em <strong>${fmtComSinal(labA)}</strong> e caminhamos <strong>${totalPassos} ${totalPassos === 1 ? 'casa' : 'casas'} ${direcao}</strong>${motivoParenteses}, ${statusPasso}`;
        }

        let inicioCofre = labA > 0
            ? `Você tinha <strong>${labA}</strong>`
            : (labA < 0 ? `Você devia <strong>${Math.abs(labA)}</strong>` : 'Você começou com saldo <strong>0</strong>');

        let acaoCofre = '';
        if (labB === 0) {
            acaoCofre = 'e não ganhou nem gastou nada';
        } else if (labOp === '+' && labB > 0) {
            acaoCofre = `e ganhou mais <strong>${labB}</strong>`;
        } else if (labOp === '+' && labB < 0) {
            acaoCofre = `e assumiu uma dívida de <strong>${Math.abs(labB)}</strong>`;
        } else if (labOp === '-' && labB > 0) {
            acaoCofre = `e gastou/retirou <strong>${labB}</strong>`;
        } else {
            acaoCofre = `e teve uma dívida de <strong>${Math.abs(labB)}</strong> cancelada (ganhou <strong>+${Math.abs(labB)}</strong>!)`;
        }

        let fimCofre = resultado > 0
            ? `ficando com <strong>+${resultado}</strong> (positivo).`
            : (resultado < 0 ? `ficando com dívida de <strong>−${Math.abs(resultado)}</strong> (negativo).` : 'terminando exatamente no <strong>0</strong>!');

        expLabReta.innerHTML = `
            <div class="reta-exp-equacao">${textoEquacao}</div>
            <div class="reta-exp-linhas">
                <p><strong>Na Reta:</strong> ${fraseReta}</p>
                <p><strong>No Cofrinho:</strong> ${inicioCofre} ${acaoCofre}, ${fimCofre}</p>
            </div>
        `;
    }

    function sincronizarBotoesAtalho() {
        botoesAtalhoReta.forEach(btn => {
            const corresponde = Number(btn.dataset.a) === labA &&
                                btn.dataset.op === labOp &&
                                Number(btn.dataset.b) === labB;
            btn.classList.toggle('ativo', corresponde);
        });
    }

    function atualizarLaboratorioReta(animar = false) {
        if (!svgLabReta) return;
        pararAnimacaoReta();

        if (visorLabA) visorLabA.textContent = fmtComSinal(labA);
        if (visorLabB) visorLabB.textContent = fmtComSinal(labB);
        if (btnAMenos) btnAMenos.disabled = labA <= -6;
        if (btnAMais) btnAMais.disabled = labA >= 6;
        if (btnBMenos) btnBMenos.disabled = labB <= -6;
        if (btnBMais) btnBMais.disabled = labB >= 6;
        if (btnOpMais) btnOpMais.classList.toggle('ativo', labOp === '+');
        if (btnOpMenos) btnOpMenos.classList.toggle('ativo', labOp === '-');
        sincronizarBotoesAtalho();

        const deslocamento = labOp === '+' ? labB : -labB;
        const totalPassos = Math.abs(deslocamento);

        if (!animar || totalPassos === 0) {
            desenharRetaSVG(svgLabReta, {
                min: -12,
                max: 12,
                partida: labA,
                deslocamento,
                passosVisiveis: totalPassos
            });
            atualizarExplicacaoLab(totalPassos);
            return;
        }

        let passo = 0;
        desenharRetaSVG(svgLabReta, {
            min: -12,
            max: 12,
            partida: labA,
            deslocamento,
            passosVisiveis: 0
        });
        atualizarExplicacaoLab(0);

        timerAnimacaoReta = setInterval(() => {
            passo++;
            desenharRetaSVG(svgLabReta, {
                min: -12,
                max: 12,
                partida: labA,
                deslocamento,
                passosVisiveis: passo
            });
            atualizarExplicacaoLab(passo);

            if (passo >= totalPassos) {
                pararAnimacaoReta();
                tocarSom('acerto');
            } else {
                tocarSom('engrenagem');
            }
        }, 340);
    }

    if (btnAMenos) {
        btnAMenos.addEventListener('click', () => {
            if (labA > -6) {
                labA--;
                tocarSom('engrenagem');
                atualizarLaboratorioReta(false);
            }
        });
    }
    if (btnAMais) {
        btnAMais.addEventListener('click', () => {
            if (labA < 6) {
                labA++;
                tocarSom('engrenagem');
                atualizarLaboratorioReta(false);
            }
        });
    }
    if (btnBMenos) {
        btnBMenos.addEventListener('click', () => {
            if (labB > -6) {
                labB--;
                tocarSom('engrenagem');
                atualizarLaboratorioReta(false);
            }
        });
    }
    if (btnBMais) {
        btnBMais.addEventListener('click', () => {
            if (labB < 6) {
                labB++;
                tocarSom('engrenagem');
                atualizarLaboratorioReta(false);
            }
        });
    }
    if (btnOpMais) {
        btnOpMais.addEventListener('click', () => {
            labOp = '+';
            tocarSom('engrenagem');
            atualizarLaboratorioReta(false);
        });
    }
    if (btnOpMenos) {
        btnOpMenos.addEventListener('click', () => {
            labOp = '-';
            tocarSom('engrenagem');
            atualizarLaboratorioReta(false);
        });
    }
    if (btnAnimarReta) {
        btnAnimarReta.addEventListener('click', () => {
            atualizarLaboratorioReta(true);
        });
    }

    botoesAtalhoReta.forEach(btn => {
        btn.addEventListener('click', () => {
            labA = Number(btn.dataset.a) || 0;
            labOp = btn.dataset.op === '+' ? '+' : '-';
            labB = Number(btn.dataset.b) || 0;
            atualizarLaboratorioReta(true);
        });
    });

    atualizarLaboratorioReta(false);

    function criarControladorPascalina(containerMaquina, opcoes = {}) {
        if (!containerMaquina) return null;

        const filas = Array.from(containerMaquina.querySelectorAll('.fila'));
        const totalColunas = filas.length;
        const digitos = filas.map(f => {
            const p = f.querySelector('p');
            return p ? (Number(p.textContent) || 0) : 0;
        });

        const maxValor = Math.pow(10, totalColunas) - 1;

        function obterValorTotal() {
            let total = 0;
            for (let i = 0; i < totalColunas; i++) {
                total = total * 10 + digitos[i];
            }
            return total;
        }

        function atualizarVisores(colunasDestacadas = []) {
            filas.forEach((fila, idx) => {
                const p = fila.querySelector('p');
                if (p) p.textContent = String(digitos[idx]);

                if (colunasDestacadas.includes(idx)) {
                    fila.classList.remove('destaque-vai-um');
                    void fila.offsetWidth;
                    fila.classList.add('destaque-vai-um');
                    setTimeout(() => fila.classList.remove('destaque-vai-um'), 650);
                }
            });

            if (typeof opcoes.aoMudar === 'function') {
                opcoes.aoMudar(obterValorTotal(), [...digitos]);
            }
        }

        function definirValor(novoValor) {
            const limpo = Math.max(0, Math.min(maxValor, Math.floor(Number(novoValor) || 0)));
            const str = String(limpo).padStart(totalColunas, '0');
            for (let i = 0; i < totalColunas; i++) {
                digitos[i] = Number(str[i]);
            }
            atualizarVisores();
        }

        function alterarOrdem(indiceColuna, delta) {
            const filaAlvo = filas[indiceColuna];
            const ordemNum = Number(filaAlvo.dataset.ordem) || (totalColunas - indiceColuna);
            const nomeOrdem = filaAlvo.dataset.nomeOrdem || `${ordemNum}ª Ordem`;
            const fator = Math.pow(10, totalColunas - 1 - indiceColuna);
            const valorAntes = obterValorTotal();
            const valorDepois = valorAntes + delta * fator;

            if (valorDepois > maxValor || valorDepois < 0) {
                tocarSom('erro');
                return;
            }

            const digitosAntes = [...digitos];
            const strDepois = String(valorDepois).padStart(totalColunas, '0');
            const colunasAlteradas = [];

            for (let i = 0; i < totalColunas; i++) {
                digitos[i] = Number(strDepois[i]);
                if (digitos[i] !== digitosAntes[i]) {
                    colunasAlteradas.push(i);
                }
            }

            const houveVaiUmOuEmprestimo = colunasAlteradas.length > 1;
            tocarSom(houveVaiUmOuEmprestimo ? 'vaium' : 'engrenagem');
            atualizarVisores(colunasAlteradas);

            if (opcoes.mostrarAvisos && houveVaiUmOuEmprestimo) {
                const maisAltaIdx = Math.min(...colunasAlteradas);
                const filaDestino = filas[maisAltaIdx];
                const ordemDestino = filaDestino.dataset.ordem;
                const nomeDestino = filaDestino.dataset.nomeOrdem;

                if (delta > 0) {
                    mostrarAvisoLateral(
                        `Vai Um! (${ordemNum}ª para ${ordemDestino}ª Ordem)`,
                        `A ${ordemNum}ª Ordem (${nomeOrdem}) completou 10 e somou +1 na ${ordemDestino}ª Ordem (${nomeDestino})!`
                    );
                } else {
                    mostrarAvisoLateral(
                        'Empréstimo entre Ordens!',
                        `A ${ordemNum}ª Ordem (${nomeOrdem}) pediu 1 unidade emprestada da ${ordemDestino}ª Ordem (${nomeDestino})!`
                    );
                }
            }
        }

        filas.forEach((fila, idx) => {
            const setaCima = fila.querySelector('.seta-cima') || fila.querySelectorAll('img')[0];
            const setaBaixo = fila.querySelector('.seta-baixo') || fila.querySelectorAll('img')[1];

            if (setaCima) {
                setaCima.addEventListener('click', (e) => {
                    e.preventDefault();
                    alterarOrdem(idx, 1);
                });
            }
            if (setaBaixo) {
                setaBaixo.addEventListener('click', (e) => {
                    e.preventDefault();
                    alterarOrdem(idx, -1);
                });
            }
        });

        atualizarVisores();

        return {
            obterValorTotal,
            definirValor
        };
    }

    const QUESTOES_MODULO2 = [
        {
            id: 1,
            categoria: 'Adição na Pascalina',
            modo: 'pascalina',
            valorInicial: 123,
            respostaCorreta: 377,
            dicaPascalina: 'A Pascalina iniciou em 123. Aumente 2 nas Centenas, 5 nas Dezenas e 4 nas Unidades!',
            enunciado: 'A Pascalina começa marcando <strong>123</strong>. Gire as setas da máquina abaixo para <strong>somar 254</strong> (<strong>123 + 254</strong>) e clique em Responder com a Pascalina.',
            explicacaoAcerto: 'Excelente! 123 + 254 = 377 (3 Centenas, 7 Dezenas e 7 Unidades).',
            dicaErro: 'Some ordem com ordem a partir de 123: Centenas: 1 + 2 = 3; Dezenas: 2 + 5 = 7; Unidades: 3 + 4 = 7. Forme 377 na Pascalina.'
        },
        {
            id: 2,
            categoria: 'Adição com Vai-Um na Pascalina',
            modo: 'pascalina',
            valorInicial: 48,
            respostaCorreta: 83,
            dicaPascalina: 'Partindo de 48, aumente 3 Dezenas (+30) e 5 Unidades (+5) nas setas da máquina!',
            enunciado: 'Partindo de <strong>48</strong> na Pascalina, faça a adição <strong>48 + 35</strong> girando as rodas da máquina. Observe o <em>"vai-um"</em> das Unidades para as Dezenas!',
            explicacaoAcerto: 'Muito bem! 48 + 35 = 83. As 8 + 5 = 13 unidades deixam 3 na 1ª ordem e passam +1 dezena para a 2ª ordem!',
            dicaErro: 'Na 1ª ordem (Unidades), 8 + 5 = 13: ficam 3 unidades e vai 1 dezena para a 2ª ordem (4 + 3 + 1 = 8 dezenas). Deixe a Pascalina em 83.'
        },
        {
            id: 3,
            categoria: 'Adição na Pascalina',
            modo: 'pascalina',
            valorInicial: 275,
            respostaCorreta: 423,
            dicaPascalina: 'Partindo de 275, adicione 1 Centena, 4 Dezenas e 8 Unidades nas rodas da Pascalina!',
            enunciado: 'Com a Pascalina marcando <strong>275</strong>, realize a adição <strong>275 + 148</strong> girando as rodas da máquina.',
            explicacaoAcerto: 'Perfeito! 275 + 148 = 423 com vai-um nas dezenas e nas centenas!',
            dicaErro: 'Unidades: 5 + 8 = 13 (fica 3 e vai 1). Dezenas: 7 + 4 + 1 = 12 (fica 2 e vai 1). Centenas: 2 + 1 + 1 = 4. Forme 423 na Pascalina.'
        },
        {
            id: 4,
            categoria: 'Subtração na Pascalina',
            modo: 'pascalina',
            valorInicial: 589,
            respostaCorreta: 343,
            dicaPascalina: 'A Pascalina inicia em 589. Gire as setas de baixo: -2 nas Centenas, -4 nas Dezenas e -6 nas Unidades!',
            enunciado: 'A Pascalina marca <strong>589</strong>. Use as setas de baixo da máquina para <strong>subtrair 246</strong> (<strong>589 - 246</strong>).',
            explicacaoAcerto: 'Correto! 589 - 246 = 343 formado na Pascalina!',
            dicaErro: 'Subtraia em cada ordem girando as setas de baixo: Centenas: 5 - 2 = 3; Dezenas: 8 - 4 = 4; Unidades: 9 - 6 = 3. Forme 343.'
        },
        {
            id: 5,
            categoria: 'Subtração com Empréstimo na Pascalina',
            modo: 'pascalina',
            valorInicial: 94,
            respostaCorreta: 57,
            dicaPascalina: 'Partindo de 94, diminua 3 Dezenas (-30) e 7 Unidades (-7) nas setas de baixo!',
            enunciado: 'Partindo de <strong>94</strong> na Pascalina, calcule <strong>94 - 37</strong> girando as rodas da máquina e observe o empréstimo da Dezena para a Unidade!',
            explicacaoAcerto: 'Muito bem! 94 - 37 = 57!',
            dicaErro: 'Ao tirar 7 unidades de 4, a máquina empresta 1 dezena (14 - 7 = 7 unidades) e restam 8 - 3 = 5 dezenas. Deixe a Pascalina em 57.'
        },
        {
            id: 6,
            categoria: 'Subtração na Pascalina',
            modo: 'pascalina',
            valorInicial: 1000,
            respostaCorreta: 755,
            dicaPascalina: 'Começando em 1.000, diminua 2 Centenas, 4 Dezenas e 5 Unidades nas setas de baixo!',
            enunciado: 'Partindo de <strong>1.000</strong> na Pascalina, gire as setas de baixo para calcular <strong>1.000 - 245</strong>.',
            explicacaoAcerto: 'Excelente! 1.000 - 245 = 755!',
            dicaErro: 'Tirando 2 centenas, 4 dezenas e 5 unidades de 1.000 na máquina, obtemos 755.'
        },
        {
            id: 7,
            categoria: 'Conceitos da Adição',
            modo: 'multipla',
            enunciado: 'Na operação de adição <strong>15 + 24 = 39</strong>, como são chamados os números <strong>15 e 24</strong> e como é chamado o resultado <strong>39</strong>?',
            opcoes: [
                '15 e 24 são as somas, e 39 é a parcela',
                '15 é o minuendo, 24 é o subtraendo e 39 é o resto',
                '15 e 24 são as parcelas, e 39 é a soma ou total',
                '15 e 24 são as diferenças, e 39 é o produto'
            ],
            respostaCorreta: '15 e 24 são as parcelas, e 39 é a soma ou total',
            explicacaoAcerto: 'Correto! Na adição, os números que juntamos são as parcelas e o resultado final é a soma ou total.',
            dicaErro: 'Lembre-se da teoria: os valores que somamos recebem o nome de parcelas, enquanto o resultado da adição é chamado de soma ou total.'
        },
        {
            id: 8,
            categoria: 'Conceitos da Subtração',
            modo: 'multipla',
            enunciado: 'Na subtração <strong>50 - 18 = 32</strong>, qual é o nome dado ao resultado <strong>32</strong>?',
            opcoes: [
                'Soma ou total',
                'Resto ou diferença',
                'Parcela',
                'Subtraendo'
            ],
            respostaCorreta: 'Resto ou diferença',
            explicacaoAcerto: 'Isso mesmo! Na subtração, 50 é o minuendo, 18 é o subtraendo e 32 é o resto ou diferença!',
            dicaErro: 'Na subtração, a quantidade inicial (50) é o minuendo, o que tiramos (18) é o subtraendo, e o que sobra (32) é o resto ou diferença.'
        },
        {
            id: 9,
            categoria: 'Adição no Teclado',
            modo: 'teclado',
            respostaCorreta: 92,
            enunciado: 'Em um piquenique, a primeira cesta tem <strong>47 maçãs</strong> e a segunda cesta tem <strong>45 maçãs</strong>. Quantas maçãs há no total (<strong>47 + 45</strong>)?',
            explicacaoAcerto: 'Muito bem! 47 + 45 = 92 maçãs no total!',
            dicaErro: 'Some as unidades: 7 + 5 = 12 (fica 2 e vai 1 dezena). Some as dezenas: 4 + 4 + 1 = 9 dezenas. Total: 92.'
        },
        {
            id: 10,
            categoria: 'Subtração no Teclado',
            modo: 'teclado',
            respostaCorreta: 264,
            enunciado: 'Calcule o resto ou diferença da subtração <strong>500 - 236</strong>:',
            explicacaoAcerto: 'Excelente! 500 - 236 = 264!',
            dicaErro: 'As 5 centenas emprestam 1 centena, deixando 4 centenas, 9 dezenas e 10 unidades: 10 - 6 = 4 unidades; 9 - 3 = 6 dezenas; 4 - 2 = 2 centenas. Total: 264.'
        },
        {
            id: 11,
            categoria: 'Operações Inversas',
            modo: 'multipla',
            enunciado: 'Se sabemos que <strong>140 + 85 = 225</strong>, qual é o resultado de <strong>225 - 85</strong> sem precisar refazer toda a conta?',
            opcoes: [
                '310, pois devemos somar 225 com 85',
                '85, pois as parcelas são iguais',
                '155, pois tiramos 70',
                '140, pois a subtração é a operação inversa da adição'
            ],
            respostaCorreta: '140, pois a subtração é a operação inversa da adição',
            explicacaoAcerto: 'Perfeito! Como a subtração desfaz o que a adição juntou, tirar 85 de 225 devolve exatamente a primeira parcela (140)!',
            dicaErro: 'A adição e a subtração são operações inversas: se juntamos 140 com 85 e deu 225, ao retirar 85 de 225 voltamos exatamente para 140.'
        },
        {
            id: 12,
            categoria: 'Problema de Adição e Subtração',
            modo: 'teclado',
            respostaCorreta: 65,
            enunciado: 'Uma árvore tinha <strong>80 maçãs</strong>. Caíram <strong>25 maçãs</strong> pela manhã, mas nasceram <strong>10 maçãs</strong> novas. Com quantas maçãs a árvore ficou (<strong>80 - 25 + 10</strong>)?',
            explicacaoAcerto: 'Correto! 80 - 25 = 55, e 55 + 10 = 65 maçãs!',
            dicaErro: 'Faça em duas etapas: primeiro retire as 25 que caíram (80 - 25 = 55) e depois acrescente as 10 novas (55 + 10 = 65).'
        },
        {
            id: 13,
            categoria: 'Comparação na Reta Numérica',
            modo: 'multipla',
            retaVisual: {
                min: -6,
                max: 6,
                legenda: 'Compare a posição de −5 e −2 na reta numérica:',
                destaquesExtras: [
                    { valor: -5, rotulo: '−5' },
                    { valor: -2, rotulo: '−2' }
                ]
            },
            enunciado: 'Observando os números inteiros <strong>−5</strong> e <strong>−2</strong> destacados na reta numérica acima, qual afirmação é <strong>verdadeira</strong>?',
            opcoes: [
                '−5 é maior que −2, porque 5 é maior que 2',
                '−2 é maior que −5, pois está mais à direita na reta numérica',
                'Os dois são maiores que zero',
                '−5 e −2 têm o mesmo valor na reta'
            ],
            respostaCorreta: '−2 é maior que −5, pois está mais à direita na reta numérica',
            explicacaoAcerto: 'Exato! Na reta numérica, quanto mais à direita, maior é o número: −2 > −5 (assim como −2 °C é menos frio que −5 °C!).',
            dicaErro: 'Lembre-se: nos números negativos, quem está mais perto do zero (mais à direita) é o maior! Compare na reta: −2 fica à direita de −5.'
        },
        {
            id: 14,
            categoria: 'Números Opostos na Reta',
            modo: 'teclado',
            retaVisual: {
                min: -6,
                max: 6,
                legenda: 'Use a reta como espelho a partir do zero (origem):',
                destaquesExtras: [
                    { valor: 0, rotulo: 'Origem' },
                    { valor: 4, rotulo: '+4' }
                ]
            },
            respostaCorreta: -4,
            enunciado: 'Observe o <strong>+4</strong> na reta acima (4 passos à direita do zero). Qual é o número inteiro <strong>oposto (simétrico)</strong> de <strong>+4</strong>, situado à mesma distância no lado negativo?',
            explicacaoAcerto: 'Muito bem! O oposto de +4 é −4: ambos estão a 4 passos do zero em lados contrários (+4 − 4 = 0)!',
            dicaErro: 'Conte 4 unidades para a esquerda a partir do zero na reta acima. Use o sinal de menos (-) para digitar −4!'
        },
        {
            id: 15,
            categoria: 'Subtração Abaixo de Zero',
            modo: 'teclado',
            retaVisual: {
                min: -6,
                max: 6,
                legenda: 'Parta do +3 na reta acima e caminhe 7 casas para a esquerda (←):',
                destaquesExtras: [
                    { valor: 3, rotulo: 'Início: +3' }
                ]
            },
            respostaCorreta: -4,
            enunciado: 'A temperatura em uma cidade serrana era de <strong>+3 °C</strong> à tarde. À noite, ela caiu <strong>7 °C</strong> (<strong>3 − 7</strong>). Qual temperatura o termômetro passou a marcar?',
            explicacaoAcerto: 'Perfeito! Partindo do +3 e andando 7 casas para a esquerda, passamos pelo 0 e chegamos a −4 °C!',
            dicaErro: 'Conte 7 passos para a esquerda na reta saindo do +3: +2, +1, 0, −1, −2, −3, −4!'
        },
        {
            id: 16,
            categoria: 'Soma Partindo de Negativo',
            modo: 'teclado',
            retaVisual: {
                min: -6,
                max: 6,
                legenda: 'Parta do −3 na reta acima e caminhe 5 casas para a direita (→):',
                destaquesExtras: [
                    { valor: -3, rotulo: 'Início: −3' }
                ]
            },
            respostaCorreta: 2,
            enunciado: 'Um elevador estava no <strong>3º subsolo (−3)</strong> e subiu <strong>5 andares</strong> (<strong>−3 + 5</strong>). Em qual andar ele parou?',
            explicacaoAcerto: 'Isso mesmo! Saindo de −3 e andando 5 casas para a direita (ou pagando uma dívida de 3 com 5), chegamos ao +2!',
            dicaErro: 'Conte 5 passos para a direita na reta saindo do −3: −2, −1, 0, +1, +2!'
        },
        {
            id: 17,
            categoria: 'Juntando Números Negativos',
            modo: 'teclado',
            respostaCorreta: -9,
            enunciado: 'No cofrinho, Lucas tinha uma dívida de <strong>R$ 4 (−4)</strong> e fez outra compra ficando devendo mais <strong>R$ 5 (−5)</strong>. Qual é o resultado de <strong>−4 − 5</strong>?',
            explicacaoAcerto: 'Correto! Duas dívidas se somam na direção negativa: −4 − 5 = −9!',
            dicaErro: 'Cuidado: em −4 − 5 você começa no −4 na reta e anda mais 5 casas para a esquerda! Juntando dívida de 4 com dívida de 5, você deve 9 (−9).'
        },
        {
            id: 18,
            categoria: 'Adição com Número Negativo',
            modo: 'multipla',
            enunciado: 'Como podemos simplificar e resolver a operação <strong>6 + (−8)</strong> usando a reta numérica ou a regra do cofrinho?',
            opcoes: [
                '6 + 8 = +14, pois sinais diferentes viram mais',
                '6 − 8 = −2, pois adicionar uma dívida de 8 faz andar 8 casas para a esquerda',
                '6 − 8 = +2, pois o resultado é sempre positivo',
                '−6 − 8 = −14, pois os dois números ficam negativos'
            ],
            respostaCorreta: '6 − 8 = −2, pois adicionar uma dívida de 8 faz andar 8 casas para a esquerda',
            explicacaoAcerto: 'Excelente! + (−8) equivale a − 8: quem tem 6 e assume uma dívida de 8 paga os 6 e fica devendo 2 (−2)!',
            dicaErro: 'Quando aparece + (−8), estamos adicionando uma dívida de 8, ou seja, 6 − 8. Tenho 6 e devo 8 → saldo −2!'
        },
        {
            id: 19,
            categoria: 'Subtraindo um Negativo − (−)',
            modo: 'teclado',
            respostaCorreta: 7,
            enunciado: 'Em um jogo, Ana tinha <strong>2 pontos</strong> e uma penalidade de <strong>−5 pontos</strong> foi <strong>cancelada/retirada</strong>! Calcule o resultado de <strong>2 − (−5)</strong>:',
            explicacaoAcerto: 'Brilhante! Cancelar uma dívida de 5 (ou pegar o oposto de −5) equivale a somar +5: 2 − (−5) = 2 + 5 = 7!',
            dicaErro: 'Lembre-se: retirar uma dívida aumenta seu saldo! Dois sinais de menos colados no parêntese viram mais: 2 − (−5) = 2 + 5.'
        },
        {
            id: 20,
            categoria: 'Desafio Final na Reta Numérica',
            modo: 'teclado',
            respostaCorreta: 3,
            enunciado: 'Desafio Final! Um submarino começou em <strong>−8</strong> metros, subiu <strong>5</strong> metros e depois teve um recuo de <strong>−6</strong> cancelado. Calcule <strong>−8 + 5 − (−6)</strong>:',
            explicacaoAcerto: 'Parabéns! −8 + 5 = −3, e −3 − (−6) = −3 + 6 = +3! Você dominou a adição, a subtração, a reta numérica e os números inteiros!',
            dicaErro: 'Resolva por partes: primeiro −8 + 5 = −3 (devo 8 e pago 5 → devo 3). Depois − (−6) vira + 6: −3 + 6 = 3!'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo2_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo2', lista, QUESTOES_MODULO2.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO2.some(q => q.id === numId)) {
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
    const elPascalinaArea = document.getElementById('exercicio-pascalina-area');
    const elPascalinaDica = document.getElementById('exercicio-pascalina-dica');
    const elPascalinaExValor = document.getElementById('pascalina-ex-valor');
    const btnResetarPascalinaEx = document.getElementById('btn-resetar-pascalina-ex');
    const btnResponderPascalina = document.getElementById('btn-responder-pascalina');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const pascalinaExercicio = criarControladorPascalina(
        document.getElementById('pascalina-exercicio'),
        {
            mostrarAvisos: true,
            aoMudar: (valor) => {
                if (elPascalinaExValor) {
                    elPascalinaExValor.textContent = formatarNumeroBR(valor);
                }
            }
        }
    );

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

    if (btnResetarPascalinaEx && pascalinaExercicio) {
        btnResetarPascalinaEx.addEventListener('click', () => {
            const q = QUESTOES_MODULO2[indiceQuestaoAtual];
            if (q && q.modo === 'pascalina') {
                pascalinaExercicio.definirValor(q.valorInicial || 0);
                tocarSom('engrenagem');
                mostrarAvisoLateral('Pascalina Reiniciada', `Número inicial ${formatarNumeroBR(q.valorInicial || 0)} colocado de volta na máquina.`);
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
        QUESTOES_MODULO2.forEach((q, idx) => {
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
        if (pilulaAtiva && typeof pilulaAtiva.scrollIntoView === 'function') {
            pilulaAtiva.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
        }
    }

    function atualizarPlacarETrilha() {
        if (elPlacar) {
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO2.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO2.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO2.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO2.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 2!</h3>
                    <p>Você dominou a Adição, a Subtração, a Reta Numérica e as operações com números inteiros positivos e negativos!</p>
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
        const q = QUESTOES_MODULO2[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO2.length}`;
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
            if (q.retaVisual) {
                elQuadroVisual.style.display = 'flex';
                elQuadroVisual.innerHTML = `
                    <span class="quadro-visual-legenda">${q.retaVisual.legenda || 'Observe a reta numérica:'}</span>
                    <div class="exercicio-reta-wrap">
                        <svg id="exercicio-reta-svg-${q.id}" class="exercicio-reta-svg" viewBox="0 0 820 145" role="img" aria-label="Reta numérica da questão"></svg>
                    </div>
                `;
                const svgEx = document.getElementById(`exercicio-reta-svg-${q.id}`);
                desenharRetaSVG(svgEx, {
                    min: q.retaVisual.min ?? -6,
                    max: q.retaVisual.max ?? 6,
                    partida: q.retaVisual.partida ?? 0,
                    deslocamento: q.retaVisual.deslocamento ?? 0,
                    passosVisiveis: Math.abs(q.retaVisual.deslocamento ?? 0),
                    destaquesExtras: q.retaVisual.destaquesExtras || null,
                    altura: 145
                });
            } else if (q.quadroTokens && q.quadroTokens.length > 0) {
                elQuadroVisual.style.display = 'flex';
                const tokensHTML = q.quadroTokens.map(t => {
                    if (t.ponto) {
                        return `<span class="digito-ponto">${t.ponto}</span>`;
                    }
                    return `<span class="digito-caixa ${t.destaque ? 'destacado' : ''}">${t.texto}</span>`;
                }).join('');
                elQuadroVisual.innerHTML = `
                    <span class="quadro-visual-legenda">${q.quadroLegenda || 'Observe o número abaixo:'}</span>
                    <div class="quadro-visual-numero">${tokensHTML}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'pascalina') {
            if (elPascalinaArea) elPascalinaArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elPascalinaDica) elPascalinaDica.textContent = q.dicaPascalina || 'Gire as rodas da Pascalina para calcular!';

            if (pascalinaExercicio) {
                pascalinaExercicio.definirValor(q.valorInicial || 0);
            }
        } else if (q.modo === 'teclado') {
            if (elPascalinaArea) elPascalinaArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';

            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elPascalinaArea) elPascalinaArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO2.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO2.length}. Continue assim!`
        );

        atualizarPlacarETrilha();
    }

    function exibirFeedbackErro(questao, respostaDadaTexto) {
        tocarSom('erro');
        aplicarEfeitoCard('efeito-erro');

        abrirModalSite({
            titulo: `Ops! Vamos revisar a Questão ${questao.id}!`,
            mensagem: `Sua resposta foi <strong>"${respostaDadaTexto}"</strong>, mas ainda não é a resposta certa.`,
            dicaHTML: `<strong>Dica Passo a Passo:</strong><br>${questao.dicaErro}`,
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO2.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderPascalina) {
        btnResponderPascalina.addEventListener('click', () => {
            const q = QUESTOES_MODULO2[indiceQuestaoAtual];
            if (!q || q.modo !== 'pascalina' || !pascalinaExercicio) return;

            const valorNaPascalina = pascalinaExercicio.obterValorTotal();
            if (valorNaPascalina === q.respostaCorreta) {
                registrarAcerto(q);
            } else {
                exibirFeedbackErro(q, formatarNumeroBR(valorNaPascalina));
            }
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO2[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const textoDigitado = elInputResposta
                ? elInputResposta.value.replace(/−/g, '-').replace(/\s+/g, '')
                : '';
            if (textoDigitado === '' || textoDigitado === '-' || textoDigitado === '+') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um número antes de responder.');
                return;
            }

            const valorUsuario = Number(textoDigitado);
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
            if (indiceQuestaoAtual < QUESTOES_MODULO2.length - 1) {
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

    const observadorModoCor = new MutationObserver(() => {
        atualizarLaboratorioReta(false);
        const qAtual = QUESTOES_MODULO2[indiceQuestaoAtual];
        if (qAtual && qAtual.retaVisual) {
            renderizarQuestaoAtual();
        }
    });
    observadorModoCor.observe(document.body, { attributes: true, attributeFilter: ['class'] });
});
