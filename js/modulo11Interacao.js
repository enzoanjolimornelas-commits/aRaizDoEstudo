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
            } else if (tipo === 'maquina') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(260, agora);
                osc.frequency.exponentialRampToValueAtTime(520, agora + 0.16);
                gain.gain.setValueAtTime(0.15, agora);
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
        const arred = Math.round(Number(num) * 1000) / 1000;
        if (Object.is(arred, -0)) return '0';
        return arred.toLocaleString('pt-BR', { maximumFractionDigits: 3 });
    }

    function fracaoF(cima, baixo) {
        return `<span class="frac-f"><span>${cima}</span><span>${baixo}</span></span>`;
    }

    function formatarAfimTexto(a, b) {
        let parteA = '';
        if (a === 1) parteA = 'x';
        else if (a === -1) parteA = '−x';
        else if (a < 0) parteA = `−${Math.abs(a)}x`;
        else parteA = `${a}x`;

        if (b === 0) return parteA;
        if (b > 0) return `${parteA} + ${b}`;
        return `${parteA} − ${Math.abs(b)}`;
    }

    function formatarQuadraticaTexto(a, b, c, usarSupHTML = false) {
        const x2 = usarSupHTML ? 'x<sup>2</sup>' : 'x²';
        let expr = '';
        if (a === 1) expr = x2;
        else if (a === -1) expr = `−${x2}`;
        else if (a < 0) expr = `−${Math.abs(a)}${x2}`;
        else expr = `${a}${x2}`;

        if (b !== 0) {
            const sinalB = b > 0 ? ' + ' : ' − ';
            const absB = Math.abs(b) === 1 ? 'x' : `${Math.abs(b)}x`;
            expr += `${sinalB}${absB}`;
        }

        if (c !== 0) {
            const sinalC = c > 0 ? ' + ' : ' − ';
            expr += `${sinalC}${Math.abs(c)}`;
        }

        return expr;
    }

    // GERADOR SVG DA MÁQUINA INDUSTRIAL (FIEL AO CONCEITO DE ENTRADA x -> FUNIL -> MÁQUINA -> CUBO -> f(x))
    function svgMaquinaIndustrial({
        textoEntrada = 'x',
        subEntrada = '',
        fichaFunil = '',
        textoLei = 'f(x)',
        textoCubo = '',
        textoSaida = 'f(x)',
        subSaida = ''
    } = {}) {
        const tamanhoEntrada = String(textoEntrada).length > 3 ? 32 : 48;
        const tamanhoSaida = String(textoSaida).length > 5 ? 30 : 42;
        const tamanhoVisor = String(textoLei).length > 9 ? 9.6 : 11.2;

        const fichaSVG = fichaFunil !== ''
            ? `
                <g class="maq-ficha-entrada">
                    <circle cx="250" cy="40" r="13" fill="#FFFDF7" stroke="#1D2233" stroke-width="2.4" />
                    <text x="250" y="44" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="11.5" font-weight="bold" fill="#1D2233">${fichaFunil}</text>
                </g>
            `
            : '';

        const subEntradaSVG = subEntrada
            ? `
                <rect x="20" y="154" width="108" height="24" rx="7" fill="#FFFDF7" stroke="#3E2723" stroke-width="1.6" />
                <text x="74" y="170" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="11.5" font-weight="bold" fill="#3E2723">${subEntrada}</text>
            `
            : '';

        const subSaidaSVG = subSaida
            ? `
                <rect x="424" y="154" width="122" height="24" rx="7" fill="#3A5A40" />
                <text x="485" y="170" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="11.5" font-weight="bold" fill="#F5F5DC">${subSaida}</text>
            `
            : '';

        const rotuloCuboSVG = textoCubo !== ''
            ? `<text x="331" y="143" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="${String(textoCubo).length > 3 ? 9.5 : 11.5}" font-weight="bold" fill="#0E2419">${textoCubo}</text>`
            : '';

        return `
            <svg viewBox="0 0 560 192" role="img" aria-label="Máquina industrial de função transformando a entrada ${textoEntrada} na saída ${textoSaida}">
                <!-- ENTRADA X À ESQUERDA -->
                <text x="74" y="132" text-anchor="middle" font-family="'Trebuchet MS', Arial, sans-serif" font-size="${tamanhoEntrada}" font-weight="900" fill="#23282E">${textoEntrada}</text>
                ${subEntradaSVG}

                <!-- SETA CURVA DE ENTRADA ATÉ O FUNIL AMARELO -->
                <path d="M 112 88 C 122 22, 194 14, 219 57" fill="none" stroke="#111111" stroke-width="5.2" stroke-linecap="round" />
                <path d="M 203 50 L 222 61 L 219 39" fill="none" stroke="#111111" stroke-width="5.2" stroke-linecap="round" stroke-linejoin="round" />

                ${fichaSVG}

                <!-- CORPO DA MÁQUINA INDUSTRIAL -->
                <g class="maq-corpo-grupo">
                    <!-- Funil amarelo superior -->
                    <rect x="213" y="57" width="74" height="9" rx="4.5" fill="#F2A922" />
                    <polygon points="219,66 281,66 266,85 234,85" fill="#F2A922" />
                    <rect x="234" y="84" width="32" height="10" fill="#DF9413" />

                    <!-- Módulo lateral lilás/azul-claro com abertura de saída -->
                    <path d="M 280 92 H 315 A 10 10 0 0 1 325 102 V 180 H 280 Z" fill="#9FB1F9" />
                    <rect x="297" y="121" width="15" height="31" rx="1.5" fill="#1D2233" />

                    <!-- Gabinete frontal escuro -->
                    <path d="M 219 92 H 280 A 8 8 0 0 1 288 100 V 180 H 211 V 100 A 8 8 0 0 1 219 92 Z" fill="#1D2233" />

                    <!-- Visor azul superior com a lei de formação -->
                    <rect x="220" y="102" width="59" height="22" rx="3" fill="#4D6BFF" />
                    <text x="249.5" y="116.5" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="${tamanhoVisor}" font-weight="bold" fill="#FFFFFF">${textoLei}</text>

                    <!-- Seletor deslizante inferior -->
                    <rect x="220" y="153" width="59" height="17" rx="3" fill="#AAB8F8" />
                    <g class="maq-chave-knob">
                        <rect x="245" y="153" width="34" height="17" rx="8.5" fill="#4D6BFF" />
                    </g>

                    <!-- Bandeja / esteira de saída e cubo verde processado -->
                    <g class="maq-cubo-saida">
                        <rect x="316" y="126" width="30" height="26" rx="2" fill="#36C986" />
                        <rect x="316" y="126" width="7" height="26" rx="1" fill="#5CE0A3" opacity="0.55" />
                        ${rotuloCuboSVG}
                    </g>
                    <path d="M 297 152 H 335 V 164 H 306 A 9 9 0 0 1 297 155 Z" fill="#AAB8F8" />
                    <path d="M 332 152 H 352 V 156 A 8 8 0 0 1 344 164 H 332 Z" fill="#708BF6" />
                </g>

                <!-- SETA HORIZONTAL PARA A SAÍDA f(x) -->
                <line x1="364" y1="125" x2="432" y2="125" stroke="#181818" stroke-width="2.7" stroke-linecap="round" />
                <path d="M 418 117 L 435 125 L 418 133" fill="none" stroke="#181818" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round" />

                <!-- SAÍDA f(x) À DIREITA -->
                <text x="485" y="135" text-anchor="middle" font-family="'Trebuchet MS', Georgia, sans-serif" font-style="italic" font-size="${tamanhoSaida}" font-weight="900" fill="#23282E">${textoSaida}</text>
                ${subSaidaSVG}
            </svg>
        `;
    }

    // GERADOR SVG DE PLANO CARTESIANO PARA FUNÇÕES AFINS, QUADRÁTICAS E EXPONENCIAIS
    let contadorClipSvg = 0;

    function svgPlanoCartesiano({
        xMin = -5,
        xMax = 5,
        yMin = -5,
        yMax = 7,
        curvas = [],
        pontos = [],
        guias = []
    }) {
        const W = 280;
        const H = 194;
        const padL = 22;
        const padR = 18;
        const padT = 16;
        const padB = 18;
        const plotW = W - padL - padR;
        const plotH = H - padT - padB;

        const mapX = (x) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
        const mapY = (y) => padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;

        const clipId = `clip-fn11-${++contadorClipSvg}`;
        let gradeHTML = '';

        const passoX = (xMax - xMin) > 12 ? 2 : 1;
        for (let gx = Math.ceil(xMin); gx <= Math.floor(xMax); gx += passoX) {
            const px = mapX(gx).toFixed(1);
            gradeHTML += `<line x1="${px}" y1="${padT}" x2="${px}" y2="${padT + plotH}" class="fn11-grade-linha" />`;
        }

        const amplitudeY = yMax - yMin;
        const passoY = amplitudeY > 28 ? 5 : amplitudeY > 14 ? 2 : 1;
        for (let gy = Math.ceil(yMin / passoY) * passoY; gy <= Math.floor(yMax); gy += passoY) {
            const py = mapY(gy).toFixed(1);
            gradeHTML += `<line x1="${padL}" y1="${py}" x2="${padL + plotW}" y2="${py}" class="fn11-grade-linha" />`;
        }

        const yZero = Math.min(padT + plotH, Math.max(padT, mapY(0)));
        const xZero = Math.min(padL + plotW, Math.max(padL, mapX(0)));

        const eixosHTML = `
            <line x1="${padL}" y1="${yZero.toFixed(1)}" x2="${padL + plotW}" y2="${yZero.toFixed(1)}" class="fn11-eixo-linha" />
            <polygon points="${padL + plotW + 5},${yZero.toFixed(1)} ${padL + plotW - 2},${(yZero - 3.5).toFixed(1)} ${padL + plotW - 2},${(yZero + 3.5).toFixed(1)}" class="fn11-eixo-seta" />
            <text x="${padL + plotW + 7}" y="${(yZero + 3.5).toFixed(1)}" class="fn11-eixo-texto">x</text>

            <line x1="${xZero.toFixed(1)}" y1="${padT + plotH}" x2="${xZero.toFixed(1)}" y2="${padT}" class="fn11-eixo-linha" />
            <polygon points="${xZero.toFixed(1)},${padT - 5} ${(xZero - 3.5).toFixed(1)},${padT + 2} ${(xZero + 3.5).toFixed(1)},${padT + 2}" class="fn11-eixo-seta" />
            <text x="${(xZero + 5).toFixed(1)}" y="${padT - 2}" class="fn11-eixo-texto">y</text>
        `;

        let guiasHTML = '';
        guias.forEach((g) => {
            const gx1 = mapX(g.x1).toFixed(1);
            const gy1 = mapY(g.y1).toFixed(1);
            const gx2 = mapX(g.x2).toFixed(1);
            const gy2 = mapY(g.y2).toFixed(1);
            guiasHTML += `<line x1="${gx1}" y1="${gy1}" x2="${gx2}" y2="${gy2}" class="fn11-guia-tracejada" />`;
        });

        let curvasHTML = '';
        const amostras = 130;
        const margemSegurancaY = amplitudeY * 1.4;

        curvas.forEach((c) => {
            const classe = c.classe || 'fn11-curva-principal';
            let d = '';
            let canetaAtiva = false;

            for (let i = 0; i <= amostras; i++) {
                const xv = xMin + (i / amostras) * (xMax - xMin);
                const yv = c.fn(xv);
                if (!Number.isFinite(yv) || yv < yMin - margemSegurancaY || yv > yMax + margemSegurancaY) {
                    canetaAtiva = false;
                    continue;
                }
                const px = mapX(xv).toFixed(1);
                const py = mapY(yv).toFixed(1);
                d += canetaAtiva ? ` L ${px} ${py}` : `M ${px} ${py}`;
                canetaAtiva = true;
            }

            if (d) {
                curvasHTML += `<path d="${d}" class="${classe}" />`;
            }
        });

        let pontosHTML = '';
        pontos.forEach((pt) => {
            if (pt.x < xMin - 0.1 || pt.x > xMax + 0.1 || pt.y < yMin - 0.2 || pt.y > yMax + 0.2) return;
            const px = mapX(pt.x);
            const py = mapY(pt.y);
            const classePonto = pt.classe || 'fn11-ponto-y';
            pontosHTML += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="4.2" class="${classePonto}" />`;

            if (pt.rotulo) {
                const dx = typeof pt.dx === 'number' ? pt.dx : 7;
                const dy = typeof pt.dy === 'number' ? pt.dy : -8;
                const largCaixa = Math.max(32, pt.rotulo.length * 6.4 + 10);
                let tx = px + dx;
                let ty = py + dy;
                tx = Math.max(padL + 2, Math.min(W - padR - largCaixa, tx));
                ty = Math.max(padT + 11, Math.min(H - 6, ty));

                pontosHTML += `
                    <rect x="${(tx - 4).toFixed(1)}" y="${(ty - 10.5).toFixed(1)}" width="${largCaixa.toFixed(1)}" height="14" rx="4" class="fn11-rotulo-fundo" />
                    <text x="${(tx + largCaixa / 2 - 4).toFixed(1)}" y="${ty.toFixed(1)}" text-anchor="middle" class="fn11-rotulo-grafico">${pt.rotulo}</text>
                `;
            }
        });

        return `
            <svg viewBox="0 0 ${W} ${H}" aria-label="Gráfico no plano cartesiano">
                <defs>
                    <clipPath id="${clipId}">
                        <rect x="${padL}" y="${padT}" width="${plotW}" height="${plotH}" />
                    </clipPath>
                </defs>
                ${gradeHTML}
                ${eixosHTML}
                <g clip-path="url(#${clipId})">
                    ${guiasHTML}
                    ${curvasHTML}
                </g>
                ${pontosHTML}
            </svg>
        `;
    }

    // =========================================================================
    // PÁGINA 1: MÁQUINA INDUSTRIAL INTERATIVA DE ENTRADA E SAÍDA
    // =========================================================================
    const elSelProgramaMaq = document.getElementById('seletor-programa-maquina');
    const elVisorMaqX = document.getElementById('visor-maq-x');
    const btnMaqXMenos = document.getElementById('btn-maq-x-menos');
    const btnMaqXMais = document.getElementById('btn-maq-x-mais');
    const btnAcionarMaquina = document.getElementById('btn-acionar-maquina');
    const elPalcoMaquina = document.getElementById('palco-maquina-industrial-svg');
    const elVisorPassosMaq = document.getElementById('visor-passos-maquina');

    if (elSelProgramaMaq && elPalcoMaquina && elVisorPassosMaq) {
        const programasMaquina = [
            {
                rotulo: 'Máquina Afim: 2x + 1',
                visor: '2x + 1',
                tipo: 'Função Afim',
                calcular: (x) => 2 * x + 1,
                passoTexto: (x) => `2 · (${x}) + 1 = ${2 * x} + 1 = ${2 * x + 1}`
            },
            {
                rotulo: 'Máquina Quadrática: x²',
                visor: 'x²',
                tipo: 'Função Quadrática',
                calcular: (x) => x * x,
                passoTexto: (x) => `(${x})² = (${x}) · (${x}) = ${x * x}`
            },
            {
                rotulo: 'Máquina Exponencial: 2ˣ',
                visor: '2ˣ',
                tipo: 'Função Exponencial',
                calcular: (x) => Math.pow(2, x),
                passoTexto: (x) => x >= 0
                    ? `2^${x} = ${formatarNumeroBR(Math.pow(2, x))}`
                    : `2^(${x}) = 1 / 2^${Math.abs(x)} = ${formatarNumeroBR(Math.pow(2, x))}`
            }
        ];

        let idxPrograma = 0;
        let xMaquina = 3;
        let historicoProducao = [
            { x: 1, y: '3' },
            { x: 2, y: '5' },
            { x: 3, y: '7' }
        ];

        function registrarNoHistorico(x, yTxt) {
            historicoProducao = historicoProducao.filter((item) => item.x !== x);
            historicoProducao.push({ x, y: yTxt });
            if (historicoProducao.length > 4) {
                historicoProducao = historicoProducao.slice(historicoProducao.length - 4);
            }
        }

        function renderizarMaquinaTeoria(animar = true) {
            const prog = programasMaquina[idxPrograma];
            const saidaNum = prog.calcular(xMaquina);
            const saidaFmt = formatarNumeroBR(saidaNum);

            if (elVisorMaqX) elVisorMaqX.textContent = String(xMaquina);
            registrarNoHistorico(xMaquina, saidaFmt);

            elPalcoMaquina.innerHTML = svgMaquinaIndustrial({
                textoEntrada: 'x',
                subEntrada: `Entrada: x = ${xMaquina}`,
                fichaFunil: String(xMaquina),
                textoLei: prog.visor,
                textoCubo: saidaFmt,
                textoSaida: 'f(x)',
                subSaida: `f(${xMaquina}) = ${saidaFmt}`
            });

            if (animar) {
                elPalcoMaquina.classList.remove('maquina-processando');
                void elPalcoMaquina.offsetWidth;
                elPalcoMaquina.classList.add('maquina-processando');
            }

            const chipsHTML = historicoProducao.map((h, i) => {
                const ehUltimo = i === historicoProducao.length - 1;
                return `<span class="fn11-hist-chip${ehUltimo ? ' recente' : ''}">${h.x} → ${h.y}</span>`;
            }).join('');

            elVisorPassosMaq.innerHTML = `
                <div>
                    <span><strong>${prog.tipo}:</strong> entrou <strong>x = ${xMaquina}</strong> → cálculo interno: <strong>${prog.passoTexto(xMaquina)}</strong> → saiu <strong>f(${xMaquina}) = ${saidaFmt}</strong></span>
                </div>
                <div class="fn11-historico-chips" aria-label="Histórico de entradas e saídas">
                    <span>Esteira:</span> ${chipsHTML}
                </div>
            `;
        }

        programasMaquina.forEach((prog, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-fn11-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = prog.rotulo;
            btn.addEventListener('click', () => {
                idxPrograma = idx;
                historicoProducao = [];
                elSelProgramaMaq.querySelectorAll('.btn-fn11-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('maquina');
                renderizarMaquinaTeoria(true);
            });
            elSelProgramaMaq.appendChild(btn);
        });

        if (btnMaqXMenos) {
            btnMaqXMenos.addEventListener('click', () => {
                if (xMaquina <= -2) { tocarSom('erro'); return; }
                xMaquina -= 1;
                tocarSom('maquina');
                renderizarMaquinaTeoria(true);
            });
        }

        if (btnMaqXMais) {
            btnMaqXMais.addEventListener('click', () => {
                if (xMaquina >= 5) { tocarSom('erro'); return; }
                xMaquina += 1;
                tocarSom('maquina');
                renderizarMaquinaTeoria(true);
            });
        }

        if (btnAcionarMaquina) {
            btnAcionarMaquina.addEventListener('click', () => {
                tocarSom('maquina');
                renderizarMaquinaTeoria(true);
            });
        }

        renderizarMaquinaTeoria(false);
    }

    // =========================================================================
    // PÁGINA 2: EXPLORADOR INTERATIVO DA FUNÇÃO AFIM f(x) = ax + b
    // =========================================================================
    const elSelAfimPresets = document.getElementById('seletor-afim-presets');
    const elControlesAfim = document.getElementById('controles-afim-teoria');
    const elPalcoAfim = document.getElementById('palco-afim-svg');
    const elTextoAfim = document.getElementById('texto-afim-teoria');

    if (elSelAfimPresets && elControlesAfim && elPalcoAfim && elTextoAfim) {
        const estadoAfim = { a: 2, b: 1 };
        const presetsAfim = [
            { rotulo: '2x + 1 (Sobe)', a: 2, b: 1 },
            { rotulo: '−x + 2 (Desce)', a: -1, b: 2 },
            { rotulo: '2x − 4 (Raiz 2)', a: 2, b: -4 },
            { rotulo: '−2x (Linear b=0)', a: -2, b: 0 }
        ];

        function atualizarAfimTeoria() {
            const { a, b } = estadoAfim;
            const raiz = -b / a;
            const formula = formatarAfimTexto(a, b);

            const visorA = elControlesAfim.querySelector('[data-visor="a"]');
            const visorB = elControlesAfim.querySelector('[data-visor="b"]');
            if (visorA) visorA.textContent = String(a);
            if (visorB) visorB.textContent = String(b);

            elSelAfimPresets.querySelectorAll('.btn-fn11-pill').forEach((btn, idx) => {
                btn.classList.toggle('ativo', presetsAfim[idx].a === a && presetsAfim[idx].b === b);
            });

            const pontos = [
                { x: 0, y: b, classe: 'fn11-ponto-y', rotulo: `(0, ${b})`, dx: 7, dy: -8 }
            ];
            if (Math.abs(raiz) > 0.05) {
                pontos.push({
                    x: raiz,
                    y: 0,
                    classe: 'fn11-ponto-raiz',
                    rotulo: `(${formatarNumeroBR(raiz)}, 0)`,
                    dx: -24,
                    dy: 14
                });
            }

            elPalcoAfim.innerHTML = svgPlanoCartesiano({
                xMin: -5,
                xMax: 5,
                yMin: -6,
                yMax: 6,
                curvas: [{ fn: (x) => a * x + b, classe: 'fn11-curva-principal' }],
                pontos
            });

            const sentido = a > 0
                ? `<strong>Crescente</strong> (a = ${a} &gt; 0: a reta sobe)`
                : `<strong>Decrescente</strong> (a = ${a} &lt; 0: a reta desce)`;

            elTextoAfim.innerHTML = `
                <p><strong>Lei atual:</strong> <span class="mono-f">f(x) = ${formula}</span> — ${sentido}.</p>
                <p><strong>Corte em y:</strong> <span class="mono-f">(0, ${b})</span> &nbsp;|&nbsp; <strong>Raiz (f(x) = 0):</strong> <span class="mono-f">x = ${formatarNumeroBR(raiz)}</span>.</p>
            `;
        }

        presetsAfim.forEach((pr) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-fn11-pill';
            btn.textContent = pr.rotulo;
            btn.addEventListener('click', () => {
                estadoAfim.a = pr.a;
                estadoAfim.b = pr.b;
                tocarSom('clique');
                atualizarAfimTeoria();
            });
            elSelAfimPresets.appendChild(btn);
        });

        [
            { chave: 'a', nome: 'Taxa (a ≠ 0)', min: -4, max: 4, pularZero: true },
            { chave: 'b', nome: 'Início (b)', min: -5, max: 5, pularZero: false }
        ].forEach((sp) => {
            const div = document.createElement('div');
            div.className = 'fn11-controle-item';
            div.innerHTML = `
                <span>${sp.nome}</span>
                <div class="fn11-controle-btns">
                    <button type="button" class="btn-fn11-fixo" data-d="-1" aria-label="Diminuir ${sp.nome}">-</button>
                    <strong data-visor="${sp.chave}">${estadoAfim[sp.chave]}</strong>
                    <button type="button" class="btn-fn11-fixo" data-d="1" aria-label="Aumentar ${sp.nome}">+</button>
                </div>
            `;
            div.querySelectorAll('.btn-fn11-fixo').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const passo = Number(btn.dataset.d);
                    let novo = estadoAfim[sp.chave] + passo;
                    if (sp.pularZero && novo === 0) novo += passo;
                    if (novo < sp.min || novo > sp.max) {
                        tocarSom('erro');
                        return;
                    }
                    estadoAfim[sp.chave] = novo;
                    tocarSom('clique');
                    atualizarAfimTeoria();
                });
            });
            elControlesAfim.appendChild(div);
        });

        atualizarAfimTeoria();
    }

    // =========================================================================
    // PÁGINA 3: EXPLORADOR INTERATIVO DA PARÁBOLA (FUNÇÃO QUADRÁTICA)
    // =========================================================================
    const elSelQuadPresets = document.getElementById('seletor-quad-presets');
    const elPalcoQuad = document.getElementById('palco-quad-svg');
    const elTextoQuad = document.getElementById('texto-quad-teoria');

    if (elSelQuadPresets && elPalcoQuad && elTextoQuad) {
        const modelosQuad = [
            {
                rotulo: 'x² − 4x + 3 (Mínimo)',
                a: 1, b: -4, c: 3,
                xMin: -1, xMax: 5, yMin: -2, yMax: 5,
                nota: 'Como <strong>a = 1 &gt; 0</strong>, a concavidade é para cima (∪). Δ = 4 &gt; 0 → duas raízes reais (x₁ = 1 e x₂ = 3) e valor mínimo no vértice <strong>V(2, −1)</strong>.'
            },
            {
                rotulo: '−x² + 4x (Lucro Máx.)',
                a: -1, b: 4, c: 0,
                xMin: -1, xMax: 5, yMin: -2, yMax: 5,
                nota: 'Como <strong>a = −1 &lt; 0</strong>, a concavidade é para baixo (∩). Raízes x₁ = 0 e x₂ = 4, atingindo o valor <strong>máximo y<sub>v</sub> = 4</strong> em <strong>V(2, 4)</strong>!'
            },
            {
                rotulo: 'x² − 2x + 1 (Δ = 0)',
                a: 1, b: -2, c: 1,
                xMin: -2, xMax: 4, yMin: -1, yMax: 5,
                nota: 'Aqui <strong>Δ = (−2)² − 4·1·1 = 0</strong>: a parábola apenas encosta no eixo x em um único ponto, onde a raiz coincide com o vértice <strong>V(1, 0)</strong>.'
            },
            {
                rotulo: 'x² + 1 (Δ < 0)',
                a: 1, b: 0, c: 1,
                xMin: -3, xMax: 3, yMin: -1, yMax: 6,
                nota: 'Aqui <strong>Δ = 0² − 4·1·1 = −4 &lt; 0</strong>: a parábola fica inteira acima do eixo x (não tem raízes reais) e seu mínimo é <strong>V(0, 1)</strong>.'
            }
        ];

        function mostrarModeloQuad(idx) {
            const m = modelosQuad[idx];
            elSelQuadPresets.querySelectorAll('.btn-fn11-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));

            const delta = m.b * m.b - 4 * m.a * m.c;
            const xv = -m.b / (2 * m.a);
            const yv = -delta / (4 * m.a);

            const pontos = [
                { x: 0, y: m.c, classe: 'fn11-ponto-y', rotulo: `(0, ${m.c})`, dx: 6, dy: -6 },
                { x: xv, y: yv, classe: 'fn11-ponto-vertice', rotulo: `V(${formatarNumeroBR(xv)}, ${formatarNumeroBR(yv)})`, dx: 6, dy: m.a > 0 ? 13 : -9 }
            ];

            if (delta > 0) {
                const r1 = (-m.b - Math.sqrt(delta)) / (2 * m.a);
                const r2 = (-m.b + Math.sqrt(delta)) / (2 * m.a);
                pontos.push({ x: r1, y: 0, classe: 'fn11-ponto-raiz', rotulo: `x₁=${formatarNumeroBR(r1)}`, dx: -34, dy: -8 });
                pontos.push({ x: r2, y: 0, classe: 'fn11-ponto-raiz', rotulo: `x₂=${formatarNumeroBR(r2)}`, dx: 7, dy: -8 });
            }

            elPalcoQuad.innerHTML = svgPlanoCartesiano({
                xMin: m.xMin,
                xMax: m.xMax,
                yMin: m.yMin,
                yMax: m.yMax,
                curvas: [{ fn: (x) => m.a * x * x + m.b * x + m.c, classe: 'fn11-curva-principal' }],
                guias: [
                    { x1: xv, y1: 0, x2: xv, y2: yv },
                    { x1: 0, y1: yv, x2: xv, y2: yv }
                ],
                pontos
            });

            elTextoQuad.innerHTML = `<p>${m.nota}</p>`;
        }

        modelosQuad.forEach((m, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-fn11-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = m.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarModeloQuad(idx);
            });
            elSelQuadPresets.appendChild(btn);
        });

        mostrarModeloQuad(0);
    }

    // =========================================================================
    // PÁGINA 4: SIMULADOR INTERATIVO DA FUNÇÃO EXPONENCIAL f(x) = a · bˣ
    // =========================================================================
    const elSelExpPresets = document.getElementById('seletor-exp-presets');
    const elVisorExpX = document.getElementById('visor-exp-x');
    const btnExpXMenos = document.getElementById('btn-exp-x-menos');
    const btnExpXMais = document.getElementById('btn-exp-x-mais');
    const elPalcoExp = document.getElementById('palco-exp-svg');
    const elTextoExp = document.getElementById('texto-exp-teoria');

    if (elSelExpPresets && elPalcoExp && elTextoExp) {
        const modelosExp = [
            { rotulo: '2ˣ (Dobra)', a: 1, b: 2, formulaHTML: '2<sup>x</sup>', fatorTxt: '× 2 (dobra)', yMax: 17 },
            { rotulo: '3ˣ (Triplica)', a: 1, b: 3, formulaHTML: '3<sup>x</sup>', fatorTxt: '× 3 (triplica)', yMax: 28 },
            { rotulo: '(1/2)ˣ (Metade)', a: 1, b: 0.5, formulaHTML: '(1/2)<sup>x</sup>', fatorTxt: '× 0,5 (cai pela metade)', yMax: 6 },
            { rotulo: '2 · 2ˣ (Início 2)', a: 2, b: 2, formulaHTML: '2 · 2<sup>x</sup>', fatorTxt: '× 2 partindo de a = 2', yMax: 18 }
        ];

        let idxExp = 0;
        let xExp = 3;

        function atualizarExpTeoria() {
            const m = modelosExp[idxExp];
            if (xExp === 4 && m.b === 3) xExp = 3;
            const yVal = m.a * Math.pow(m.b, xExp);
            if (elVisorExpX) elVisorExpX.textContent = String(xExp);

            elPalcoExp.innerHTML = svgPlanoCartesiano({
                xMin: -2.4,
                xMax: 4.4,
                yMin: -1,
                yMax: m.yMax,
                curvas: [{ fn: (x) => m.a * Math.pow(m.b, x), classe: 'fn11-curva-principal' }],
                guias: [
                    { x1: xExp, y1: 0, x2: xExp, y2: yVal },
                    { x1: 0, y1: yVal, x2: xExp, y2: yVal }
                ],
                pontos: [
                    { x: 0, y: m.a, classe: 'fn11-ponto-y', rotulo: `(0, ${m.a})`, dx: -44, dy: -6 },
                    { x: xExp, y: yVal, classe: 'fn11-ponto-vertice', rotulo: `(${xExp}, ${formatarNumeroBR(yVal)})`, dx: -48, dy: -9 }
                ]
            });

            const classificacao = m.b > 1
                ? `<strong>Crescente</strong> (base b = ${formatarNumeroBR(m.b)} &gt; 1)`
                : `<strong>Decrescente</strong> (0 &lt; base b = ${formatarNumeroBR(m.b)} &lt; 1)`;

            elTextoExp.innerHTML = `
                <p><strong>f(x) = ${m.formulaHTML}</strong> — ${classificacao}, ritmo <strong>${m.fatorTxt}</strong>.</p>
                <p>Para <strong>x = ${xExp}</strong>: <span class="mono-f">f(${xExp}) = ${m.a !== 1 ? `${m.a} · ` : ''}${formatarNumeroBR(m.b)}<sup>${xExp}</sup> = ${formatarNumeroBR(yVal)}</span>.</p>
            `;
        }

        modelosExp.forEach((m, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-fn11-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = m.rotulo;
            btn.addEventListener('click', () => {
                idxExp = idx;
                elSelExpPresets.querySelectorAll('.btn-fn11-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                atualizarExpTeoria();
            });
            elSelExpPresets.appendChild(btn);
        });

        if (btnExpXMenos) {
            btnExpXMenos.addEventListener('click', () => {
                if (xExp <= -2) { tocarSom('erro'); return; }
                xExp -= 1;
                tocarSom('clique');
                atualizarExpTeoria();
            });
        }

        if (btnExpXMais) {
            btnExpXMais.addEventListener('click', () => {
                const limiteMax = modelosExp[idxExp].b === 3 ? 3 : 4;
                if (xExp >= limiteMax) { tocarSom('erro'); return; }
                xExp += 1;
                tocarSom('clique');
                atualizarExpTeoria();
            });
        }

        atualizarExpTeoria();
    }

    // =========================================================================
    // PÁGINA 5: 5 EXEMPLOS RESOLVIDOS PASSO A PASSO
    // =========================================================================
    const elSelExemplos = document.getElementById('seletor-exemplos-fn11');
    const elPalcoExemplo = document.getElementById('palco-exemplo-fn11-svg');
    const elTextoExemplo = document.getElementById('texto-exemplo-fn11');

    if (elSelExemplos && elPalcoExemplo && elTextoExemplo) {
        const exemplosFn11 = [
            {
                rotulo: 'Ex. 1: Máquina Industrial',
                modoClaro: true,
                svg: svgMaquinaIndustrial({
                    textoEntrada: 'x = 5',
                    fichaFunil: '5',
                    textoLei: '4x − 3',
                    textoCubo: '17',
                    textoSaida: 'f(5)',
                    subSaida: 'Saída = 17'
                }),
                html: `
                    <h3>Exemplo 1: Entrada e Saída em f(x) = 4x − 3</h3>
                    <p><strong>a) Qual a saída para x = 5?</strong> Substituímos x por 5 na máquina: <span class="mono-f">f(5) = 4 · 5 − 3 = 20 − 3 = 17</span>.</p>
                    <p><strong>b) Qual entrada gerou a saída 25?</strong> Igualamos <span class="mono-f">4x − 3 = 25 → 4x = 28 → x = 7</span>.</p>
                    <p class="fn11-selo-final">f(5) = 17 &nbsp;|&nbsp; Saída 25 veio de x = 7</p>
                `
            },
            {
                rotulo: 'Ex. 2: Função Afim',
                modoClaro: false,
                svg: svgPlanoCartesiano({
                    xMin: -1, xMax: 5, yMin: -7, yMax: 5,
                    curvas: [{ fn: (x) => 2 * x - 6, classe: 'fn11-curva-principal' }],
                    pontos: [
                        { x: 0, y: -6, classe: 'fn11-ponto-y', rotulo: '(0, −6)', dx: 8, dy: 4 },
                        { x: 3, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'Raiz (3, 0)', dx: -36, dy: -9 }
                    ]
                }),
                html: `
                    <h3>Exemplo 2: Reta e Raiz de f(x) = 2x − 6</h3>
                    <p><strong>Passo 1 (Coeficientes):</strong> <span class="mono-f">a = 2 &gt; 0</span> (reta crescente) e <span class="mono-f">b = −6</span> (corta o eixo y em <strong>(0, −6)</strong>).</p>
                    <p><strong>Passo 2 (Zero/Raiz):</strong> Fazemos <span class="mono-f">f(x) = 0 → 2x − 6 = 0 → 2x = 6 → x = 3</span>.</p>
                    <p class="fn11-selo-final">Reta crescente • Raiz x = 3</p>
                `
            },
            {
                rotulo: 'Ex. 3: Quadrática (Raízes)',
                modoClaro: false,
                svg: svgPlanoCartesiano({
                    xMin: -0.5, xMax: 6.5, yMin: -5, yMax: 7,
                    curvas: [{ fn: (x) => x * x - 6 * x + 5, classe: 'fn11-curva-principal' }],
                    pontos: [
                        { x: 0, y: 5, classe: 'fn11-ponto-y', rotulo: '(0, 5)', dx: 7, dy: 4 },
                        { x: 1, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'x₁=1', dx: -26, dy: -8 },
                        { x: 5, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'x₂=5', dx: 6, dy: -8 },
                        { x: 3, y: -4, classe: 'fn11-ponto-vertice', rotulo: 'V(3, −4)', dx: -22, dy: 13 }
                    ]
                }),
                html: `
                    <h3>Exemplo 3: Parábola f(x) = x² − 6x + 5</h3>
                    <p><strong>Passo 1:</strong> <span class="mono-f">a = 1, b = −6, c = 5</span> → corta y em <strong>(0, 5)</strong> e abre para cima.</p>
                    <p><strong>Passo 2 (Zeros):</strong> <span class="mono-f">Δ = (−6)<sup>2</sup> − 4·1·5 = 36 − 20 = 16</span> → <span class="mono-f">x = ${fracaoF('6 ± 4', '2')}</span>.</p>
                    <p class="fn11-selo-final">Raízes: x₁ = 1 e x₂ = 5 • Mínimo V(3, −4)</p>
                `
            },
            {
                rotulo: 'Ex. 4: Lucro Máximo (Vértice)',
                modoClaro: false,
                svg: svgPlanoCartesiano({
                    xMin: 0, xMax: 8, yMin: -3, yMax: 11,
                    curvas: [{ fn: (x) => -x * x + 8 * x - 7, classe: 'fn11-curva-principal' }],
                    guias: [
                        { x1: 4, y1: 0, x2: 4, y2: 9 },
                        { x1: 0, y1: 9, x2: 4, y2: 9 }
                    ],
                    pontos: [
                        { x: 1, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'x₁=1', dx: 6, dy: 12 },
                        { x: 7, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'x₂=7', dx: -32, dy: 12 },
                        { x: 4, y: 9, classe: 'fn11-ponto-vertice', rotulo: 'Máx V(4, 9)', dx: -32, dy: -9 }
                    ]
                }),
                html: `
                    <h3>Exemplo 4: Lucro Industrial L(x) = −x² + 8x − 7</h3>
                    <p><strong>Passo 1:</strong> Como <span class="mono-f">a = −1 &lt; 0</span>, a parábola tem <strong>ponto de máximo</strong> no vértice!</p>
                    <p><strong>Passo 2:</strong> Lotes ideais: <span class="mono-f">x<sub>v</sub> = ${fracaoF('−8', '2 · (−1)')} = 4</span>. Lucro máximo: <span class="mono-f">L(4) = −4<sup>2</sup> + 8·4 − 7 = −16 + 32 − 7 = 9</span>.</p>
                    <p class="fn11-selo-final">4 lotes geram o lucro máximo de 9 mil reais!</p>
                `
            },
            {
                rotulo: 'Ex. 5: Exponencial 3 · 2ˣ',
                modoClaro: false,
                svg: svgPlanoCartesiano({
                    xMin: -1, xMax: 4.3, yMin: -4, yMax: 52,
                    curvas: [{ fn: (x) => 3 * Math.pow(2, x), classe: 'fn11-curva-principal' }],
                    guias: [
                        { x1: 4, y1: 0, x2: 4, y2: 48 },
                        { x1: 0, y1: 48, x2: 4, y2: 48 }
                    ],
                    pontos: [
                        { x: 0, y: 3, classe: 'fn11-ponto-y', rotulo: '(0, 3)', dx: 7, dy: -6 },
                        { x: 4, y: 48, classe: 'fn11-ponto-vertice', rotulo: '(4, 48)', dx: -50, dy: 4 }
                    ]
                }),
                html: `
                    <h3>Exemplo 5: Linha Automatizada P(x) = 3 · 2ˣ</h3>
                    <p><strong>Início (x = 0):</strong> <span class="mono-f">P(0) = 3 · 2<sup>0</sup> = 3 · 1 = 3 peças</span>.</p>
                    <p><strong>Após 4 turnos (x = 4):</strong> calculamos a potência primeiro (<span class="mono-f">2<sup>4</sup> = 16</span>) e multiplicamos: <span class="mono-f">P(4) = 3 · 16 = 48 peças</span>.</p>
                    <p class="fn11-selo-final">P(0) = 3 peças → P(4) = 48 peças</p>
                `
            }
        ];

        function mostrarExemploFn11(idx) {
            const ex = exemplosFn11[idx];
            elSelExemplos.querySelectorAll('.btn-fn11-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elPalcoExemplo.classList.toggle('palco-maquina-claro', Boolean(ex.modoClaro));
            elPalcoExemplo.innerHTML = ex.svg;
            elTextoExemplo.innerHTML = ex.html;
        }

        exemplosFn11.forEach((ex, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-fn11-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = ex.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarExemploFn11(idx);
            });
            elSelExemplos.appendChild(btn);
        });

        mostrarExemploFn11(0);
    }

    // =========================================================================
    // PÁGINA 6: LABORATÓRIO INDUSTRIAL E GRÁFICO DAS FUNÇÕES
    // =========================================================================
    const elLabSeletor = document.getElementById('lab-fn11-seletor');
    const elLabControles = document.getElementById('lab-fn11-controles');
    const elLabSvg = document.getElementById('lab-fn11-svg');
    const elLabSaida = document.getElementById('lab-fn11-saida');

    if (elLabSeletor && elLabControles && elLabSvg && elLabSaida) {
        const basesExpLab = [0.5, 2, 3, 4];
        const estadoLab = {
            modo: 'afim',
            afimA: 2,
            afimB: -2,
            quadA: 1,
            quadB: -2,
            quadC: -3,
            expA: 1,
            expBaseIdx: 1
        };

        const modosLab = [
            { id: 'afim', rotulo: 'Máquina Afim' },
            { id: 'quadratica', rotulo: 'Máquina Quadrática' },
            { id: 'exponencial', rotulo: 'Máquina Exponencial' },
            { id: 'comparar', rotulo: 'Comparar 2x vs x² vs 2ˣ' }
        ];

        function obterSpecsLabFn11() {
            if (estadoLab.modo === 'afim') {
                return [
                    { chave: 'afimA', nome: 'Taxa (a ≠ 0)', min: -4, max: 4, pularZero: true },
                    { chave: 'afimB', nome: 'Valor inicial (b)', min: -6, max: 6, pularZero: false }
                ];
            }
            if (estadoLab.modo === 'quadratica') {
                return [
                    { chave: 'quadA', nome: 'Coef. a (a ≠ 0)', min: -2, max: 2, pularZero: true },
                    { chave: 'quadB', nome: 'Coef. b', min: -6, max: 6, pularZero: false },
                    { chave: 'quadC', nome: 'Coef. c', min: -5, max: 5, pularZero: false }
                ];
            }
            if (estadoLab.modo === 'exponencial') {
                return [
                    { chave: 'expA', nome: 'Valor inicial (a)', min: 1, max: 4, pularZero: false },
                    {
                        chave: 'expBaseIdx',
                        nome: 'Base (b)',
                        min: 0,
                        max: basesExpLab.length - 1,
                        exibir: (idx) => formatarNumeroBR(basesExpLab[idx])
                    }
                ];
            }
            return [];
        }

        function montarTabelaEntradaSaida(xs, calcularFn, cabecalhoSaida = 'Saída f(x)') {
            const colsX = xs.map((x) => `<th>${x}</th>`).join('');
            const colsY = xs.map((x) => `<td>${formatarNumeroBR(calcularFn(x))}</td>`).join('');
            return `
                <table class="fn11-tabela-lab" aria-label="Tabela de entradas e saídas">
                    <tr><th>Entrada x</th>${colsX}</tr>
                    <tr><th>${cabecalhoSaida}</th>${colsY}</tr>
                </table>
            `;
        }

        function renderizarLabFn11() {
            const m = estadoLab.modo;

            if (m === 'afim') {
                const a = estadoLab.afimA;
                const b = estadoLab.afimB;
                const raiz = -b / a;
                const fn = (x) => a * x + b;

                elLabSvg.innerHTML = svgPlanoCartesiano({
                    xMin: -5, xMax: 5, yMin: -8, yMax: 8,
                    curvas: [{ fn, classe: 'fn11-curva-principal' }],
                    pontos: [
                        { x: 0, y: b, classe: 'fn11-ponto-y', rotulo: `(0, ${b})`, dx: 7, dy: -7 },
                        { x: raiz, y: 0, classe: 'fn11-ponto-raiz', rotulo: `(${formatarNumeroBR(raiz)}, 0)`, dx: -24, dy: 13 }
                    ]
                });

                elLabSaida.innerHTML = `
                    <div><strong>Função Afim: f(x) = ${formatarAfimTexto(a, b)}</strong></div>
                    <div>Comportamento: <strong>${a > 0 ? 'Crescente (a > 0)' : 'Decrescente (a < 0)'}</strong> &nbsp;|&nbsp; Corte em y: <strong>(0, ${b})</strong> &nbsp;|&nbsp; Raiz: <strong>x = ${formatarNumeroBR(raiz)}</strong></div>
                    ${montarTabelaEntradaSaida([-2, -1, 0, 1, 2, 3], fn)}
                `;
            } else if (m === 'quadratica') {
                const a = estadoLab.quadA;
                const b = estadoLab.quadB;
                const c = estadoLab.quadC;
                const delta = b * b - 4 * a * c;
                const xv = -b / (2 * a);
                const yv = -delta / (4 * a);
                const fn = (x) => a * x * x + b * x + c;

                const pontos = [
                    { x: 0, y: c, classe: 'fn11-ponto-y', rotulo: `(0, ${c})`, dx: 6, dy: -6 },
                    { x: xv, y: yv, classe: 'fn11-ponto-vertice', rotulo: `V(${formatarNumeroBR(xv)}, ${formatarNumeroBR(yv)})`, dx: 6, dy: a > 0 ? 13 : -8 }
                ];

                let resumoRaizes = 'Sem raízes reais (Δ < 0)';
                if (delta === 0) {
                    resumoRaizes = `Raiz única x = ${formatarNumeroBR(xv)} (Δ = 0)`;
                } else if (delta > 0) {
                    const r1 = (-b - Math.sqrt(delta)) / (2 * a);
                    const r2 = (-b + Math.sqrt(delta)) / (2 * a);
                    const menor = Math.min(r1, r2);
                    const maior = Math.max(r1, r2);
                    resumoRaizes = `Raízes: ${formatarNumeroBR(menor)} e ${formatarNumeroBR(maior)} (Δ = ${delta})`;
                    pontos.push({ x: menor, y: 0, classe: 'fn11-ponto-raiz' });
                    pontos.push({ x: maior, y: 0, classe: 'fn11-ponto-raiz' });
                }

                const yCentro = Math.max(-6, Math.min(6, Math.round(yv)));
                elLabSvg.innerHTML = svgPlanoCartesiano({
                    xMin: Math.round(xv) - 4,
                    xMax: Math.round(xv) + 4,
                    yMin: yCentro - 7,
                    yMax: yCentro + 7,
                    curvas: [{ fn, classe: 'fn11-curva-principal' }],
                    guias: [
                        { x1: xv, y1: 0, x2: xv, y2: yv },
                        { x1: 0, y1: yv, x2: xv, y2: yv }
                    ],
                    pontos
                });

                elLabSaida.innerHTML = `
                    <div><strong>Função Quadrática: f(x) = ${formatarQuadraticaTexto(a, b, c, true)}</strong></div>
                    <div>Concavidade: <strong>${a > 0 ? 'Para cima (mínimo)' : 'Para baixo (máximo)'}</strong> &nbsp;|&nbsp; Vértice: <strong>V(${formatarNumeroBR(xv)}, ${formatarNumeroBR(yv)})</strong></div>
                    <div>${resumoRaizes}</div>
                    ${montarTabelaEntradaSaida([-2, -1, 0, 1, 2, 3], fn)}
                `;
            } else if (m === 'exponencial') {
                const a = estadoLab.expA;
                const b = basesExpLab[estadoLab.expBaseIdx];
                const fn = (x) => a * Math.pow(b, x);
                const yTopo = Math.min(40, Math.max(8, Math.ceil(fn(b > 1 ? 3 : -2)) + 2));

                elLabSvg.innerHTML = svgPlanoCartesiano({
                    xMin: -2.2,
                    xMax: 3.4,
                    yMin: -1,
                    yMax: yTopo,
                    curvas: [{ fn, classe: 'fn11-curva-principal' }],
                    pontos: [
                        { x: 0, y: a, classe: 'fn11-ponto-y', rotulo: `(0, ${a})`, dx: -42, dy: -7 },
                        { x: 2, y: fn(2), classe: 'fn11-ponto-vertice', rotulo: `(2, ${formatarNumeroBR(fn(2))})`, dx: -48, dy: -8 }
                    ]
                });

                const formula = a === 1 ? `${formatarNumeroBR(b)}<sup>x</sup>` : `${a} · ${formatarNumeroBR(b)}<sup>x</sup>`;
                elLabSaida.innerHTML = `
                    <div><strong>Função Exponencial: f(x) = ${formula}</strong></div>
                    <div>Comportamento: <strong>${b > 1 ? 'Crescente (b > 1)' : 'Decrescente (0 < b < 1)'}</strong> &nbsp;|&nbsp; Corte em y: <strong>(0, ${a})</strong></div>
                    ${montarTabelaEntradaSaida([-1, 0, 1, 2, 3], fn)}
                `;
            } else {
                const xs = [0, 1, 2, 3, 4, 5];
                elLabSvg.innerHTML = svgPlanoCartesiano({
                    xMin: 0,
                    xMax: 5.2,
                    yMin: 0,
                    yMax: 34,
                    curvas: [
                        { fn: (x) => 2 * x, classe: 'fn11-curva-sec-1' },
                        { fn: (x) => x * x, classe: 'fn11-curva-sec-2' },
                        { fn: (x) => Math.pow(2, x), classe: 'fn11-curva-principal' }
                    ],
                    pontos: [
                        { x: 5, y: 10, classe: 'fn11-ponto-y', rotulo: '2x→10', dx: -44, dy: -6 },
                        { x: 5, y: 25, classe: 'fn11-ponto-vertice', rotulo: 'x²→25', dx: -46, dy: 4 },
                        { x: 5, y: 32, classe: 'fn11-ponto-raiz', rotulo: '2ˣ→32', dx: -46, dy: -6 }
                    ]
                });

                elLabSaida.innerHTML = `
                    <div class="fn11-legenda-curvas">
                        <span class="fn11-leg-item"><span class="fn11-leg-cor" style="background:#FFD166;"></span> Afim: 2x</span>
                        <span class="fn11-leg-item"><span class="fn11-leg-cor" style="background:#72EFDD;"></span> Quadrática: x²</span>
                        <span class="fn11-leg-item"><span class="fn11-leg-cor" style="background:#80ED99;"></span> Exponencial: 2ˣ</span>
                    </div>
                    <div>Repare como para <strong>x = 5</strong> a exponencial (<strong>32</strong>) já ultrapassa a quadrática (<strong>25</strong>) e dispara longe da afim (<strong>10</strong>):</div>
                    <table class="fn11-tabela-lab" aria-label="Comparação entre 2x, x ao quadrado e 2 elevado a x">
                        <tr><th>x</th>${xs.map((x) => `<th>${x}</th>`).join('')}</tr>
                        <tr><th>Afim (2x)</th>${xs.map((x) => `<td>${2 * x}</td>`).join('')}</tr>
                        <tr><th>Quadrática (x²)</th>${xs.map((x) => `<td>${x * x}</td>`).join('')}</tr>
                        <tr><th>Exponencial (2ˣ)</th>${xs.map((x) => `<td>${Math.pow(2, x)}</td>`).join('')}</tr>
                    </table>
                `;
            }
        }

        function reconstruirControlesLabFn11() {
            elLabControles.innerHTML = '';
            const specs = obterSpecsLabFn11();
            elLabControles.style.display = specs.length > 0 ? 'flex' : 'none';

            specs.forEach((sp) => {
                const item = document.createElement('div');
                item.className = 'fn11-controle-item';
                const valTexto = sp.exibir ? sp.exibir(estadoLab[sp.chave]) : String(estadoLab[sp.chave]);
                item.innerHTML = `
                    <span>${sp.nome}</span>
                    <div class="fn11-controle-btns">
                        <button type="button" class="btn-fn11-fixo" data-d="-1" aria-label="Diminuir ${sp.nome}">-</button>
                        <strong>${valTexto}</strong>
                        <button type="button" class="btn-fn11-fixo" data-d="1" aria-label="Aumentar ${sp.nome}">+</button>
                    </div>
                `;
                const visor = item.querySelector('strong');
                item.querySelectorAll('.btn-fn11-fixo').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const passo = Number(btn.dataset.d);
                        let novo = estadoLab[sp.chave] + passo;
                        if (sp.pularZero && novo === 0) novo += passo;
                        if (novo < sp.min || novo > sp.max) {
                            tocarSom('erro');
                            return;
                        }
                        estadoLab[sp.chave] = novo;
                        if (visor) visor.textContent = sp.exibir ? sp.exibir(novo) : String(novo);
                        tocarSom('clique');
                        renderizarLabFn11();
                    });
                });
                elLabControles.appendChild(item);
            });

            renderizarLabFn11();
        }

        modosLab.forEach((modo, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-fn11-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = modo.rotulo;
            btn.addEventListener('click', () => {
                estadoLab.modo = modo.id;
                elLabSeletor.querySelectorAll('.btn-fn11-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                reconstruirControlesLabFn11();
            });
            elLabSeletor.appendChild(btn);
        });

        reconstruirControlesLabFn11();
    }

    // =========================================================================
    // PÁGINA 7: VERIFICAÇÃO RÁPIDA NA TEORIA
    // =========================================================================
    document.querySelectorAll('#checagem-modulo11 .checagem11-item').forEach((item) => {
        const correta = item.dataset.correta;
        const feedback = item.querySelector('.checagem11-feedback');
        item.querySelectorAll('.checagem11-opcao').forEach((opcao) => {
            opcao.addEventListener('click', () => {
                const acertou = opcao.dataset.opcao === correta;
                item.querySelectorAll('.checagem11-opcao').forEach((o) => o.classList.remove('opcao-errada'));
                opcao.classList.add(acertou ? 'opcao-correta' : 'opcao-errada');
                if (acertou) {
                    item.querySelectorAll('.checagem11-opcao').forEach((o) => { o.disabled = true; });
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

    // =========================================================================
    // 20 EXERCÍCIOS DO MÓDULO 11 (FUNÇÕES I)
    // =========================================================================
    const QUESTOES_MODULO11 = [
        {
            id: 1,
            categoria: 'Entrada, Máquina e Saída',
            modo: 'multipla',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x',
                subEntrada: 'Entrada',
                textoLei: 'Lei f',
                textoSaida: 'f(x)',
                subSaida: 'Saída única'
            }),
            enunciado: 'Observe a <strong>máquina industrial de funções</strong> acima. Sobre a relação de <strong>entrada e saída</strong> que define uma função matemática, qual afirmação está <strong>correta</strong>?',
            opcoes: [
                'Uma mesma entrada x colocada no funil pode produzir duas ou três saídas f(x) diferentes ao mesmo tempo',
                'x representa a entrada (variável independente), a máquina aplica a lei de formação e cada entrada x produz uma única saída f(x)',
                'f(x) significa multiplicar um número f pela letra x',
                'Em uma função, entradas diferentes são proibidas de gerar a mesma saída'
            ],
            respostaCorreta: 'x representa a entrada (variável independente), a máquina aplica a lei de formação e cada entrada x produz uma única saída f(x)',
            explicacaoAcerto: 'Perfeito! Na função, x é a entrada colocada no funil, a máquina aplica a lei de formação e entrega uma única saída f(x) na esteira!',
            dicaErro: 'Lembre-se da regra de ouro da máquina industrial: cada entrada x deve gerar uma única saída f(x) (e f(x) não é multiplicação de f por x, mas sim a saída correspondente a x!).'
        },
        {
            id: 2,
            categoria: 'Máquina Industrial: Saída',
            modo: 'teclado',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x = 6',
                fichaFunil: '6',
                textoLei: '3x + 4',
                textoCubo: '?',
                textoSaida: 'f(6)',
                subSaida: 'Saída = ?'
            }),
            respostaCorreta: 22,
            enunciado: 'Alimentamos o funil da máquina industrial programada com a lei <strong>f(x) = 3x + 4</strong> usando a entrada <strong>x = 6</strong>. Qual número sairá no cubo verde <strong>f(6)</strong>?',
            explicacaoAcerto: 'Exato! Substituindo a entrada x = 6 na máquina: f(6) = 3 · 6 + 4 = 18 + 4 = 22!',
            dicaErro: 'Substitua x por 6 na fórmula da máquina: multiplique 3 × 6 primeiro (18) e depois some 4!'
        },
        {
            id: 3,
            categoria: 'Máquina Industrial: Entrada',
            modo: 'teclado',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x = ?',
                fichaFunil: '?',
                textoLei: '5x − 3',
                textoCubo: '27',
                textoSaida: '27',
                subSaida: 'f(x) = 27'
            }),
            respostaCorreta: 6,
            enunciado: 'A máquina industrial de lei <strong>f(x) = 5x − 3</strong> entregou na esteira o produto final <strong>f(x) = 27</strong>. Qual foi o valor da <strong>entrada x</strong> colocada no funil?',
            explicacaoAcerto: 'Muito bem! Montando 5x − 3 = 27 → 5x = 30 → x = 30 ÷ 5 = 6!',
            dicaErro: 'Aqui já conhecemos a saída (27) e queremos descobrir a entrada x! Resolva 5x − 3 = 27: some 3 aos dois lados (5x = 30) e divida por 5.'
        },
        {
            id: 4,
            categoria: 'Calibrando a Máquina Afim',
            modo: 'construtor',
            tipoConstrutor: 'maquina_afim',
            aInicial: 1,
            bInicial: 1,
            aAlvo: 2,
            bAlvo: 4,
            dicaConstrutor: 'Ajuste b olhando a saída para x = 0 e depois ajuste a taxa a para atingir f(3) = 10!',
            enunciado: 'Calibre os controles <strong>a</strong> e <strong>b</strong> da máquina industrial <strong>f(x) = ax + b</strong> para que a entrada <strong>x = 0</strong> produza saída <strong>4</strong> e a entrada <strong>x = 3</strong> produza saída <strong>10</strong>:',
            explicacaoAcerto: 'Excelente calibragem! Com f(x) = 2x + 4, temos f(0) = 4 e f(3) = 2 · 3 + 4 = 10!',
            dicaErro: 'Como f(0) = b, para sair 4 quando x = 0 precisamos de b = 4. Em seguida, para f(3) = 3a + 4 dar 10, ajuste a = 2!'
        },
        {
            id: 5,
            categoria: 'Identificando as 3 Funções',
            modo: 'multipla',
            enunciado: 'Três máquinas industriais operam com as seguintes leis de formação:<br><strong>Máquina I:</strong> f(x) = 4x − 7 &nbsp;|&nbsp; <strong>Máquina II:</strong> g(x) = 2x<sup>2</sup> − 5x + 1 &nbsp;|&nbsp; <strong>Máquina III:</strong> h(x) = 5<sup>x</sup>.<br>Quais são, na ordem I, II e III, os tipos dessas funções?',
            opcoes: [
                'Quadrática, Afim e Exponencial',
                'Afim, Exponencial e Quadrática',
                'Afim, Quadrática e Exponencial',
                'Exponencial, Quadrática e Afim'
            ],
            respostaCorreta: 'Afim, Quadrática e Exponencial',
            explicacaoAcerto: 'Correto! 4x − 7 tem formato ax + b (Afim); 2x² − 5x + 1 tem grau 2 (Quadrática); e 5ˣ traz a entrada x no expoente (Exponencial)!',
            dicaErro: 'Observe onde aparece o x: em ax + b é Afim (1º grau); quando há x² é Quadrática (2º grau); quando x está no expoente (bˣ) é Exponencial!'
        },
        {
            id: 6,
            categoria: 'Gráfico da Função Afim',
            modo: 'multipla',
            svgQuadro: svgPlanoCartesiano({
                xMin: -1, xMax: 5, yMin: -3, yMax: 8,
                curvas: [{ fn: (x) => -2 * x + 6, classe: 'fn11-curva-principal' }],
                pontos: [
                    { x: 0, y: 6, classe: 'fn11-ponto-y', rotulo: '(0, 6)', dx: 7, dy: -4 },
                    { x: 3, y: 0, classe: 'fn11-ponto-raiz', rotulo: '(3, 0)', dx: 6, dy: -8 }
                ]
            }),
            enunciado: 'Analise o gráfico da função afim <strong>f(x) = −2x + 6</strong> representado acima. Qual alternativa descreve corretamente seu comportamento?',
            opcoes: [
                'É crescente (pois b = 6 > 0) e corta o eixo y no ponto (0, 3)',
                'É decrescente (pois a = −2 < 0), corta o eixo y em (0, 6) e tem raiz x = 3',
                'É uma parábola decrescente com vértice em (3, 6)',
                'É decrescente e sua raiz (onde f(x) = 0) vale x = −2'
            ],
            respostaCorreta: 'É decrescente (pois a = −2 < 0), corta o eixo y em (0, 6) e tem raiz x = 3',
            explicacaoAcerto: 'Isso mesmo! Como a = −2 < 0, a reta desce (decrescente), corta o eixo y em (0, b) = (0, 6) e zera em −2x + 6 = 0 → x = 3!',
            dicaErro: 'Quem indica se a reta sobe ou desce é o coeficiente a que acompanha x (aqui a = −2 < 0, logo desce). O corte em y é (0, b) = (0, 6) e a raiz é onde a reta corta o eixo x!'
        },
        {
            id: 7,
            categoria: 'Função Afim na Indústria',
            modo: 'teclado',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x = 12',
                fichaFunil: '12',
                textoLei: '4x + 15',
                textoCubo: '?',
                textoSaida: 'C(12)',
                subSaida: 'Custo em R$'
            }),
            respostaCorreta: 63,
            enunciado: 'Uma embaladora industrial tem custo fixo de <strong>R$ 15</strong> para ser ligada mais <strong>R$ 4 por caixa</strong> embalada, seguindo a função afim <strong>C(x) = 4x + 15</strong>. Qual é o custo total (em reais) para embalar <strong>12 caixas</strong>?',
            explicacaoAcerto: 'Perfeito! C(12) = 4 · 12 + 15 = 48 + 15 = 63 reais!',
            dicaErro: 'Troque x por 12 em C(x) = 4x + 15: multiplique 4 × 12 = 48 e some o custo fixo 15!'
        },
        {
            id: 8,
            categoria: 'Zero (Raiz) da Função Afim',
            modo: 'teclado',
            svgQuadro: svgPlanoCartesiano({
                xMin: -6, xMax: 2, yMin: -4, yMax: 14,
                curvas: [{ fn: (x) => 3 * x + 12, classe: 'fn11-curva-principal' }],
                pontos: [
                    { x: 0, y: 12, classe: 'fn11-ponto-y', rotulo: '(0, 12)', dx: -50, dy: 4 },
                    { x: -4, y: 0, classe: 'fn11-ponto-raiz', rotulo: '(?, 0)', dx: -16, dy: -9 }
                ]
            }),
            respostaCorreta: -4,
            enunciado: 'Qual é o <strong>zero (ou raiz)</strong> da função afim <strong>f(x) = 3x + 12</strong>, isto é, o valor da entrada <strong>x</strong> para o qual a saída vale <strong>f(x) = 0</strong>?',
            explicacaoAcerto: 'Exato! Fazendo 3x + 12 = 0 → 3x = −12 → x = −12 ÷ 3 = −4!',
            dicaErro: 'Para achar a raiz, iguale a saída a zero: 3x + 12 = 0. Passe o +12 subtraindo (3x = −12) e divida por 3 (atenção ao sinal negativo!).'
        },
        {
            id: 9,
            categoria: 'Taxa de Variação (Coeficiente a)',
            modo: 'teclado',
            svgQuadro: svgPlanoCartesiano({
                xMin: -1, xMax: 4.5, yMin: -1, yMax: 13,
                curvas: [{ fn: (x) => 3 * x + 2, classe: 'fn11-curva-principal' }],
                guias: [
                    { x1: 3, y1: 0, x2: 3, y2: 11 },
                    { x1: 0, y1: 11, x2: 3, y2: 11 }
                ],
                pontos: [
                    { x: 0, y: 2, classe: 'fn11-ponto-y', rotulo: '(0, 2)', dx: 7, dy: 3 },
                    { x: 3, y: 11, classe: 'fn11-ponto-vertice', rotulo: '(3, 11)', dx: -46, dy: -6 }
                ]
            }),
            respostaCorreta: 3,
            enunciado: 'O gráfico de uma função afim <strong>f(x) = ax + b</strong> passa pelos pontos <strong>(0, 2)</strong> e <strong>(3, 11)</strong>. Sabendo que <strong>b = 2</strong>, qual é o valor da taxa de variação <strong>a</strong>?',
            explicacaoAcerto: 'Excelente! Como f(3) = 11 e b = 2, temos a · 3 + 2 = 11 → 3a = 9 → a = 3!',
            dicaErro: 'Substitua o ponto (x = 3, y = 11) em f(x) = ax + 2: fica 3a + 2 = 11. Subtraia 2 dos dois lados (3a = 9) e divida por 3!'
        },
        {
            id: 10,
            categoria: 'Entrada Negativa na Quadrática',
            modo: 'teclado',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x = −3',
                fichaFunil: '−3',
                textoLei: 'x² − 2x + 1',
                textoCubo: '?',
                textoSaida: 'f(−3)',
                subSaida: 'Saída = ?'
            }),
            respostaCorreta: 16,
            enunciado: 'Colocamos a entrada negativa <strong>x = −3</strong> na máquina quadrática <strong>f(x) = x<sup>2</sup> − 2x + 1</strong>. Qual é o valor da saída <strong>f(−3)</strong>?',
            explicacaoAcerto: 'Certíssimo! Com parênteses: f(−3) = (−3)² − 2·(−3) + 1 = 9 + 6 + 1 = 16!',
            dicaErro: 'Cuidado com os sinais! Use parênteses: (−3)² = +9, e −2 · (−3) = +6. Depois some tudo: 9 + 6 + 1!'
        },
        {
            id: 11,
            categoria: 'Concavidade da Parábola',
            modo: 'multipla',
            svgQuadro: svgPlanoCartesiano({
                xMin: -0.5, xMax: 4.5, yMin: -4, yMax: 7,
                curvas: [{ fn: (x) => -2 * x * x + 8 * x - 3, classe: 'fn11-curva-principal' }],
                pontos: [
                    { x: 2, y: 5, classe: 'fn11-ponto-vertice', rotulo: 'Topo V', dx: -20, dy: -9 }
                ]
            }),
            enunciado: 'Observe a parábola da função quadrática <strong>f(x) = −2x<sup>2</sup> + 8x − 3</strong>. O que o coeficiente <strong>a = −2</strong> garante sobre esse gráfico?',
            opcoes: [
                'Concavidade voltada para cima (∪) e presença de um valor mínimo no vértice',
                'Concavidade voltada para baixo (∩) e presença de um valor máximo no vértice',
                'O gráfico é uma linha reta decrescente que corta y em −2',
                'A função não possui vértice porque a é negativo'
            ],
            respostaCorreta: 'Concavidade voltada para baixo (∩) e presença de um valor máximo no vértice',
            explicacaoAcerto: 'Exato! Quando a < 0 (aqui a = −2), a parábola abre para baixo (∩) e seu vértice é o ponto mais alto (valor máximo)!',
            dicaErro: 'Olhe o sinal de a (que acompanha x²): se a > 0, abre para cima (mínimo); se a < 0, abre para baixo (máximo)!'
        },
        {
            id: 12,
            categoria: 'Zeros da Função Quadrática',
            modo: 'teclado',
            svgQuadro: svgPlanoCartesiano({
                xMin: 0, xMax: 7, yMin: -3, yMax: 11,
                curvas: [{ fn: (x) => x * x - 7 * x + 10, classe: 'fn11-curva-principal' }],
                pontos: [
                    { x: 2, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'x₁', dx: -10, dy: -8 },
                    { x: 5, y: 0, classe: 'fn11-ponto-raiz', rotulo: 'x₂ = ?', dx: -12, dy: -8 }
                ]
            }),
            respostaCorreta: 5,
            enunciado: 'A parábola da função <strong>f(x) = x<sup>2</sup> − 7x + 10</strong> corta o eixo x em duas raízes reais (<strong>x₁</strong> e <strong>x₂</strong>). Qual é o valor da <strong>maior raiz</strong> dessa função?',
            explicacaoAcerto: 'Muito bem! Δ = (−7)² − 4·1·10 = 49 − 40 = 9 → x = (7 ± 3)/2 → raízes 2 e 5. A maior raiz é 5!',
            dicaErro: 'Iguale x² − 7x + 10 = 0: calcule Δ = (−7)² − 4·1·10 = 9 e aplique x = (7 ± √9) / 2. As duas raízes são 2 e 5 — digite a maior!'
        },
        {
            id: 13,
            categoria: 'Vértice: Entrada de Mínimo (xᵥ)',
            modo: 'teclado',
            svgQuadro: svgPlanoCartesiano({
                xMin: 0, xMax: 10, yMin: 0, yMax: 34,
                curvas: [{ fn: (x) => x * x - 10 * x + 32, classe: 'fn11-curva-principal' }],
                guias: [
                    { x1: 5, y1: 0, x2: 5, y2: 7 }
                ],
                pontos: [
                    { x: 5, y: 7, classe: 'fn11-ponto-vertice', rotulo: 'Mín (xᵥ = ?, 7)', dx: -40, dy: -9 }
                ]
            }),
            respostaCorreta: 5,
            enunciado: 'Em um forno industrial, o gasto de energia segue a função quadrática <strong>C(x) = x<sup>2</sup> − 10x + 32</strong>, onde <strong>x</strong> é a regulagem de potência. Qual valor de <strong>x</strong> (<strong>x<sub>v</sub> do vértice</strong>) gera o <strong>menor gasto possível</strong>?',
            explicacaoAcerto: 'Perfeito! Usando xᵥ = −b / (2a) com a = 1 e b = −10: xᵥ = −(−10) / (2 · 1) = 10 ÷ 2 = 5!',
            dicaErro: 'O gasto mínimo ocorre na coordenada x do vértice: xᵥ = −b / (2a). Aqui a = 1 e b = −10, então calcule −(−10) ÷ (2 × 1)!'
        },
        {
            id: 14,
            categoria: 'Vértice: Lucro Máximo (yᵥ)',
            modo: 'teclado',
            svgQuadro: svgPlanoCartesiano({
                xMin: 0, xMax: 6, yMin: -6, yMax: 6,
                curvas: [{ fn: (x) => -x * x + 6 * x - 5, classe: 'fn11-curva-principal' }],
                guias: [
                    { x1: 3, y1: 0, x2: 3, y2: 4 },
                    { x1: 0, y1: 4, x2: 3, y2: 4 }
                ],
                pontos: [
                    { x: 1, y: 0, classe: 'fn11-ponto-raiz', rotulo: '1', dx: -6, dy: 13 },
                    { x: 5, y: 0, classe: 'fn11-ponto-raiz', rotulo: '5', dx: -4, dy: 13 },
                    { x: 3, y: 4, classe: 'fn11-ponto-vertice', rotulo: 'V(3, yᵥ=?)', dx: -26, dy: -9 }
                ]
            }),
            respostaCorreta: 4,
            enunciado: 'O lucro diário (em milhares de reais) de uma fábrica ao produzir <strong>x</strong> lotes é dado por <strong>L(x) = −x<sup>2</sup> + 6x − 5</strong>. Qual é o <strong>lucro máximo (y<sub>v</sub>)</strong> alcançado no topo da parábola?',
            explicacaoAcerto: 'Brilhante! Em xᵥ = −6 / (2 · (−1)) = 3 lotes, o lucro máximo é L(3) = −3² + 6·3 − 5 = −9 + 18 − 5 = 4 (mil reais)!',
            dicaErro: 'Atenção: a pergunta pede o lucro máximo yᵥ (a saída no vértice)! Ache xᵥ = −6 / (2 · (−1)) = 3 e substitua x = 3 em L(x) = −x² + 6x − 5: −9 + 18 − 5 = 4.'
        },
        {
            id: 15,
            categoria: 'Construindo uma Parábola',
            modo: 'construtor',
            tipoConstrutor: 'parabola',
            aInicial: 1,
            cInicial: 1,
            aAlvo: -1,
            cAlvo: 4,
            dicaConstrutor: 'Escolha um valor negativo para a (concavidade para baixo) e ajuste c para o topo bater em (0, 4) com raízes −2 e 2!',
            enunciado: 'Ajuste os coeficientes <strong>a</strong> e <strong>c</strong> da função quadrática <strong>f(x) = ax<sup>2</sup> + c</strong> para construir uma parábola com <strong>concavidade para baixo</strong>, vértice em <strong>(0, 4)</strong> e raízes em <strong>x = −2</strong> e <strong>x = 2</strong>:',
            explicacaoAcerto: 'Excelente! Em f(x) = −x² + 4 temos concavidade para baixo (a = −1), topo em (0, 4) e raízes ±2 (pois −(±2)² + 4 = 0)!',
            dicaErro: 'Para o vértice em x = 0 bater na altura 4, ajuste c = 4. Depois, para abrir para baixo e zerar em x = 2 (a·2² + 4 = 0 → 4a = −4), escolha a = −1!'
        },
        {
            id: 16,
            categoria: 'Propriedades da Exponencial',
            modo: 'multipla',
            svgQuadro: svgPlanoCartesiano({
                xMin: -2.2, xMax: 2.6, yMin: -0.8, yMax: 6.5,
                curvas: [
                    { fn: (x) => Math.pow(2, x), classe: 'fn11-curva-principal' },
                    { fn: (x) => Math.pow(0.5, x), classe: 'fn11-curva-sec-1' }
                ],
                pontos: [
                    { x: 0, y: 1, classe: 'fn11-ponto-y', rotulo: '(0, 1)', dx: 7, dy: -6 }
                ]
            }),
            enunciado: 'Observe as curvas de <strong>f(x) = 2<sup>x</sup></strong> e <strong>g(x) = (1/2)<sup>x</sup></strong>. Sobre toda função exponencial da forma <strong>f(x) = b<sup>x</sup></strong> (com <strong>b &gt; 0</strong> e <strong>b ≠ 1</strong>), qual afirmação está <strong>correta</strong>?',
            opcoes: [
                'É crescente quando 0 < b < 1 e decrescente quando b > 1',
                'Corta sempre o eixo y no ponto (0, 0), pois todo número elevado a zero dá zero',
                'É crescente quando b > 1, decrescente quando 0 < b < 1, e passa sempre por (0, 1) porque b⁰ = 1',
                'Aceita base b = 1 e base negativa b = −2 como funções exponenciais crescentes'
            ],
            respostaCorreta: 'É crescente quando b > 1, decrescente quando 0 < b < 1, e passa sempre por (0, 1) porque b⁰ = 1',
            explicacaoAcerto: 'Certíssimo! Em f(x) = bˣ, b > 1 gera crescimento exponencial, 0 < b < 1 gera decaimento exponencial e f(0) = b⁰ = 1!',
            dicaErro: 'Lembre-se: todo número positivo elevado a 0 vale 1 (f(0) = 1). Quando a base b é maior que 1 (ex.: 2ˣ), a função cresce; quando fica entre 0 e 1 (ex.: 0,5ˣ), ela decresce!'
        },
        {
            id: 17,
            categoria: 'Máquina Industrial Exponencial',
            modo: 'teclado',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x = 5',
                fichaFunil: '5',
                textoLei: '2ˣ',
                textoCubo: '?',
                textoSaida: 'f(5)',
                subSaida: '2⁵ = ?'
            }),
            respostaCorreta: 32,
            enunciado: 'Colocamos a entrada <strong>x = 5</strong> no funil de uma máquina exponencial programada com a lei <strong>f(x) = 2<sup>x</sup></strong>. Qual será o valor da saída <strong>f(5)</strong>?',
            explicacaoAcerto: 'Isso mesmo! f(5) = 2⁵ = 2 × 2 × 2 × 2 × 2 = 32 (não confunda com 2 × 5 = 10)!',
            dicaErro: 'Na exponencial 2⁵ multiplicamos a base 2 por ela mesma 5 vezes: 2 × 2 = 4 → × 2 = 8 → × 2 = 16 → × 2 = 32!'
        },
        {
            id: 18,
            categoria: 'Produção Exponencial a · bˣ',
            modo: 'teclado',
            quadroMaquina: true,
            svgQuadro: svgMaquinaIndustrial({
                textoEntrada: 'x = 3',
                fichaFunil: '3',
                textoLei: '5 · 3ˣ',
                textoCubo: '?',
                textoSaida: 'P(3)',
                subSaida: '5 · 3³ = ?'
            }),
            respostaCorreta: 135,
            enunciado: 'Uma linha robotizada começa com <strong>5 peças</strong> e <strong>triplica</strong> a produção a cada ciclo <strong>x</strong>, seguindo a função exponencial <strong>P(x) = 5 · 3<sup>x</sup></strong>. Quantas peças são produzidas no ciclo <strong>x = 3</strong>?',
            explicacaoAcerto: 'Excelente! Calculando a potência primeiro: 3³ = 27, e depois 5 × 27 = 135 peças!',
            dicaErro: 'Resolva a potência 3³ primeiro (3 × 3 × 3 = 27) e só depois multiplique pelo valor inicial 5 (nunca faça 15³!). Quanto dá 5 × 27?'
        },
        {
            id: 19,
            categoria: 'Calibrando Máquina Exponencial',
            modo: 'construtor',
            tipoConstrutor: 'maquina_exp',
            aInicial: 1,
            bInicial: 2,
            aAlvo: 3,
            bAlvo: 2,
            dicaConstrutor: 'Lembre-se de que f(0) = a · b⁰ = a! Depois escolha a base b que multiplica até chegar em 24 no ciclo x = 3.',
            enunciado: 'Calibre o valor inicial <strong>a</strong> e a base <strong>b</strong> da máquina exponencial <strong>f(x) = a · b<sup>x</sup></strong> para que <strong>f(0) = 3</strong> e <strong>f(3) = 24</strong>:',
            explicacaoAcerto: 'Perfeito! Com a = 3 e b = 2, temos f(x) = 3 · 2ˣ → f(0) = 3 · 1 = 3 e f(3) = 3 · 2³ = 3 · 8 = 24!',
            dicaErro: 'Como f(0) = a · b⁰ = a, ajuste a = 3 para garantir f(0) = 3. Depois precisamos de 3 · b³ = 24 → b³ = 8 → b = 2!'
        },
        {
            id: 20,
            categoria: 'Desafio Final: Afim vs Exponencial',
            modo: 'teclado',
            svgQuadro: svgPlanoCartesiano({
                xMin: 0, xMax: 7.4, yMin: 0, yMax: 136,
                curvas: [
                    { fn: (x) => 10 * x + 4, classe: 'fn11-curva-sec-1' },
                    { fn: (x) => Math.pow(2, x), classe: 'fn11-curva-principal' }
                ],
                pontos: [
                    { x: 7, y: 74, classe: 'fn11-ponto-y', rotulo: 'A(7)=74', dx: -56, dy: 12 },
                    { x: 7, y: 128, classe: 'fn11-ponto-vertice', rotulo: 'B(7)=128', dx: -62, dy: -4 }
                ]
            }),
            respostaCorreta: 54,
            enunciado: 'Desafio Final! Uma fábrica compara duas máquinas: a <strong>Máquina Afim A(x) = 10x + 4</strong> e a <strong>Máquina Exponencial B(x) = 2<sup>x</sup></strong>. Para a entrada <strong>x = 7</strong>, quantas unidades a máquina exponencial produz <strong>a mais</strong> do que a máquina afim (<strong>B(7) − A(7)</strong>)?',
            explicacaoAcerto: 'Parabéns! B(7) = 2⁷ = 128 e A(7) = 10·7 + 4 = 74; a diferença é 128 − 74 = 54 unidades! Você concluiu todas as questões do Módulo 11: Funções I!',
            dicaErro: 'Passo 1: calcule a máquina exponencial B(7) = 2⁷ = 128. Passo 2: calcule a máquina afim A(7) = 10 × 7 + 4 = 74. Passo 3: subtraia 128 − 74!'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo11_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo11', lista, QUESTOES_MODULO11.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach((id) => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO11.some((q) => q.id === numId)) {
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
    const elConstrutorArea = document.getElementById('exercicio-construtor-area');
    const elConstrutorDica = document.getElementById('exercicio-construtor-dica');
    const elConstrutorControles = document.getElementById('painel-construtor-controles');
    const elConstrutorStatus = document.getElementById('construtor-status-texto');
    const btnResetarConstrutor = document.getElementById('btn-resetar-construtor');
    const btnResponderConstrutor = document.getElementById('btn-responder-construtor');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const estadoConstrutorEx = {
        a: 1,
        b: 1,
        c: 1
    };

    function atualizarQuadroConstrutor(q) {
        if (!q || q.modo !== 'construtor' || !elQuadroVisual) return;
        let svgAtual = '';
        let textoStatus = '';
        let ehMaquina = false;

        if (q.tipoConstrutor === 'maquina_afim') {
            ehMaquina = true;
            const { a, b } = estadoConstrutorEx;
            const lei = formatarAfimTexto(a, b);
            const s0 = b;
            const s3 = a * 3 + b;
            svgAtual = svgMaquinaIndustrial({
                textoEntrada: 'x = 3',
                subEntrada: `f(0) = ${s0}`,
                fichaFunil: '3',
                textoLei: lei,
                textoCubo: String(s3),
                textoSaida: `f(3) = ${s3}`,
                subSaida: `Alvo: f(0)=4, f(3)=10`
            });
            textoStatus = `Máquina atual: <strong>f(x) = ${lei}</strong> → gera <strong>f(0) = ${s0}</strong> e <strong>f(3) = ${s3}</strong>`;
        } else if (q.tipoConstrutor === 'parabola') {
            const { a, c } = estadoConstrutorEx;
            const lei = formatarQuadraticaTexto(a, 0, c, false);
            const leiHTML = formatarQuadraticaTexto(a, 0, c, true);
            const pontos = [
                { x: 0, y: c, classe: 'fn11-ponto-vertice', rotulo: `V(0, ${c})`, dx: 7, dy: a > 0 ? 13 : -8 }
            ];
            if (-c / a > 0) {
                const r = Math.sqrt(-c / a);
                pontos.push({ x: -r, y: 0, classe: 'fn11-ponto-raiz', rotulo: formatarNumeroBR(-r), dx: -26, dy: -8 });
                pontos.push({ x: r, y: 0, classe: 'fn11-ponto-raiz', rotulo: formatarNumeroBR(r), dx: 7, dy: -8 });
            }
            svgAtual = svgPlanoCartesiano({
                xMin: -4, xMax: 4, yMin: -6, yMax: 6,
                curvas: [{ fn: (x) => a * x * x + c, classe: 'fn11-curva-principal' }],
                pontos
            });
            textoStatus = `Parábola atual: <strong>f(x) = ${leiHTML}</strong> (${a < 0 ? 'abre p/ baixo' : 'abre p/ cima'}, vértice em (0, ${c}))`;
            void lei;
        } else if (q.tipoConstrutor === 'maquina_exp') {
            ehMaquina = true;
            const { a, b } = estadoConstrutorEx;
            const s0 = a;
            const s3 = a * Math.pow(b, 3);
            const lei = a === 1 ? `${b}ˣ` : `${a} · ${b}ˣ`;
            svgAtual = svgMaquinaIndustrial({
                textoEntrada: 'x = 3',
                subEntrada: `f(0) = ${s0}`,
                fichaFunil: '3',
                textoLei: lei,
                textoCubo: String(s3),
                textoSaida: `f(3) = ${s3}`,
                subSaida: 'Alvo: f(0)=3, f(3)=24'
            });
            textoStatus = `Máquina atual: <strong>f(x) = ${a} · ${b}<sup>x</sup></strong> → gera <strong>f(0) = ${s0}</strong> e <strong>f(3) = ${s3}</strong>`;
        }

        elQuadroVisual.style.display = 'flex';
        elQuadroVisual.innerHTML = `
            <span class="quadro-visual-legenda">${ehMaquina ? 'Máquina em calibragem:' : 'Gráfico em construção:'}</span>
            <div class="quadro-fn11-svg${ehMaquina ? ' quadro-fn11-maquina' : ''}">${svgAtual}</div>
        `;
        if (elConstrutorStatus) {
            elConstrutorStatus.innerHTML = textoStatus;
        }
    }

    function montarPainelConstrutor(q) {
        if (!elConstrutorControles) return;
        elConstrutorControles.innerHTML = '';

        let controles = [];
        if (q.tipoConstrutor === 'maquina_afim') {
            estadoConstrutorEx.a = q.aInicial;
            estadoConstrutorEx.b = q.bInicial;
            controles = [
                { chave: 'a', nome: 'Taxa (a ≠ 0)', min: -4, max: 5, pularZero: true },
                { chave: 'b', nome: 'Valor inicial (b)', min: -4, max: 6, pularZero: false }
            ];
        } else if (q.tipoConstrutor === 'parabola') {
            estadoConstrutorEx.a = q.aInicial;
            estadoConstrutorEx.c = q.cInicial;
            controles = [
                { chave: 'a', nome: 'Coef. a (a ≠ 0)', min: -3, max: 3, pularZero: true },
                { chave: 'c', nome: 'Altura c', min: -5, max: 6, pularZero: false }
            ];
        } else if (q.tipoConstrutor === 'maquina_exp') {
            estadoConstrutorEx.a = q.aInicial;
            estadoConstrutorEx.b = q.bInicial;
            controles = [
                { chave: 'a', nome: 'Valor inicial (a)', min: 1, max: 5, pularZero: false },
                { chave: 'b', nome: 'Base (b)', min: 2, max: 4, pularZero: false }
            ];
        }

        controles.forEach((ctrl) => {
            const div = document.createElement('div');
            div.className = 'fn11-controle-item';
            div.innerHTML = `
                <span>${ctrl.nome}</span>
                <div class="fn11-controle-btns">
                    <button type="button" class="btn-fn11-fixo" data-d="-1" aria-label="Diminuir ${ctrl.nome}">-</button>
                    <strong>${estadoConstrutorEx[ctrl.chave]}</strong>
                    <button type="button" class="btn-fn11-fixo" data-d="1" aria-label="Aumentar ${ctrl.nome}">+</button>
                </div>
            `;
            const visor = div.querySelector('strong');
            div.querySelectorAll('.btn-fn11-fixo').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const passo = Number(btn.dataset.d);
                    let novo = estadoConstrutorEx[ctrl.chave] + passo;
                    if (ctrl.pularZero && novo === 0) novo += passo;
                    if (novo < ctrl.min || novo > ctrl.max) {
                        tocarSom('erro');
                        return;
                    }
                    estadoConstrutorEx[ctrl.chave] = novo;
                    if (visor) visor.textContent = String(novo);
                    tocarSom('clique');
                    atualizarQuadroConstrutor(q);
                });
            });
            elConstrutorControles.appendChild(div);
        });

        atualizarQuadroConstrutor(q);
    }

    if (btnResetarConstrutor) {
        btnResetarConstrutor.addEventListener('click', () => {
            const q = QUESTOES_MODULO11[indiceQuestaoAtual];
            if (!q || q.modo !== 'construtor') return;
            montarPainelConstrutor(q);
            tocarSom('clique');
            mostrarAvisoLateral('Máquina Reiniciada', 'Os parâmetros voltaram à configuração inicial da questão.');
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

        teclas.forEach((t) => {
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
        QUESTOES_MODULO11.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO11.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO11.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO11.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO11.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 11!</h3>
                    <p>Você dominou o conceito de entrada e saída com a máquina industrial, além das funções afins, quadráticas e exponenciais!</p>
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
        const q = QUESTOES_MODULO11[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO11.length}`;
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

        if (q.modo !== 'construtor' && elQuadroVisual) {
            if (q.svgQuadro) {
                elQuadroVisual.style.display = 'flex';
                elQuadroVisual.innerHTML = `
                    <span class="quadro-visual-legenda">${q.quadroMaquina ? 'Máquina da questão:' : 'Gráfico da questão:'}</span>
                    <div class="quadro-fn11-svg${q.quadroMaquina ? ' quadro-fn11-maquina' : ''}">${q.svgQuadro}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'construtor') {
            if (elConstrutorArea) elConstrutorArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elConstrutorDica) elConstrutorDica.textContent = q.dicaConstrutor || 'Calibre os parâmetros usando - e +!';
            montarPainelConstrutor(q);
        } else if (q.modo === 'teclado') {
            if (elConstrutorArea) elConstrutorArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? formatarNumeroBR(q.respostaCorreta) : '';
            }
        } else {
            if (elConstrutorArea) elConstrutorArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO11.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO11.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO11.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderConstrutor) {
        btnResponderConstrutor.addEventListener('click', () => {
            const q = QUESTOES_MODULO11[indiceQuestaoAtual];
            if (!q || q.modo !== 'construtor') return;

            if (q.tipoConstrutor === 'maquina_afim') {
                const { a, b } = estadoConstrutorEx;
                if (a === q.aAlvo && b === q.bAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `f(x) = ${formatarAfimTexto(a, b)}`,
                        `Com essa calibragem, f(0) = <strong>${b}</strong> e f(3) = <strong>${3 * a + b}</strong> (o objetivo é f(0) = 4 e f(3) = 10).`
                    );
                }
            } else if (q.tipoConstrutor === 'parabola') {
                const { a, c } = estadoConstrutorEx;
                if (a === q.aAlvo && c === q.cAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `f(x) = ${formatarQuadraticaTexto(a, 0, c, false)}`,
                        `Atualmente a = <strong>${a}</strong> (${a < 0 ? 'abre para baixo' : 'abre para cima'}), o vértice está em <strong>(0, ${c})</strong> e f(2) = <strong>${a * 4 + c}</strong>.`
                    );
                }
            } else if (q.tipoConstrutor === 'maquina_exp') {
                const { a, b } = estadoConstrutorEx;
                if (a === q.aAlvo && b === q.bAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `f(x) = ${a} · ${b}ˣ`,
                        `Com essa calibragem, f(0) = <strong>${a}</strong> e f(3) = <strong>${a * Math.pow(b, 3)}</strong> (o objetivo é f(0) = 3 e f(3) = 24).`
                    );
                }
            }
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO11[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const bruto = elInputResposta ? elInputResposta.value.trim().replace(/\s+/g, '') : '';
            if (bruto === '' || bruto === '-' || bruto === ',') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um valor numérico antes de responder.');
                return;
            }

            const normalizado = bruto.replace(',', '.');
            const valorUsuario = Number(normalizado);
            if (isNaN(valorUsuario)) {
                mostrarAvisoLateral('Número Inválido!', 'Digite apenas números válidos.');
                return;
            }

            if (Math.abs(valorUsuario - q.respostaCorreta) < 0.001) {
                registrarAcerto(q);
            } else {
                exibirFeedbackErro(q, formatarNumeroBR(valorUsuario));
            }
        });
    }

    function verificarRespostaMultipla(questao, opcaoEscolhida, botaoClicado) {
        if (opcaoEscolhida === questao.respostaCorreta) {
            if (elOpcoes) {
                elOpcoes.querySelectorAll('.btn-opcao-exercicio').forEach((b) => {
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
            if (indiceQuestaoAtual < QUESTOES_MODULO11.length - 1) {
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
