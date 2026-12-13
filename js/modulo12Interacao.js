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
                osc.frequency.setValueAtTime(370, agora);
                osc.frequency.exponentialRampToValueAtTime(540, agora + 0.06);
                gain.gain.setValueAtTime(0.11, agora);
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
        const arred = Math.round(Number(num) * 100) / 100;
        if (Object.is(arred, -0)) return '0';
        return arred.toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    }

    // =========================================================================
    // GERADORES VISUAIS SVG (MALHA DE 100, BARRAS, ETIQUETA, SUCESSIVAS)
    // =========================================================================
    function svgMalha100(partes, {
        tituloDireita = '',
        subtituloDireita = '',
        clicavel = false
    } = {}) {
        const p = Math.max(0, Math.min(100, Math.round(partes)));
        const tam = 13.2;
        const gap = 2.4;
        const startX = 16;
        const startY = 15;
        let celulas = '';

        for (let idx = 0; idx < 100; idx++) {
            const col = idx % 10;
            const lin = Math.floor(idx / 10);
            const x = (startX + col * (tam + gap)).toFixed(1);
            const y = (startY + lin * (tam + gap)).toFixed(1);
            const cheia = idx < p;
            const attrClick = clicavel ? ` data-celula-svg="${idx + 1}" style="cursor:pointer;"` : '';
            celulas += `<rect x="${x}" y="${y}" width="${tam}" height="${tam}" rx="2.2" class="${cheia ? 'pct12-svg-celula-cheia' : 'pct12-svg-celula-vazia'}"${attrClick} />`;
        }

        const txtPrincipal = tituloDireita !== '' ? tituloDireita : `${p}%`;
        const txtSec = subtituloDireita !== '' ? subtituloDireita : `${p} de 100`;
        const txtRestante = `Faltam: ${100 - p}`;

        return `
            <svg viewBox="0 0 296 184" role="img" aria-label="Malha de 100 partes iguais com ${p} partes pintadas">
                ${celulas}
                <rect x="182" y="34" width="102" height="114" rx="10" fill="rgba(0,0,0,0.24)" stroke="rgba(163,177,138,0.5)" stroke-width="1.4" />
                <text x="233" y="68" text-anchor="middle" font-size="22" class="pct12-svg-texto">${txtPrincipal}</text>
                <text x="233" y="94" text-anchor="middle" font-size="11.5" class="pct12-svg-subtexto">${txtSec}</text>
                <line x1="196" y1="108" x2="270" y2="108" stroke="rgba(245,245,220,0.25)" stroke-width="1" />
                <text x="233" y="130" text-anchor="middle" font-size="11" class="pct12-svg-subtexto">${txtRestante}</text>
            </svg>
        `;
    }

    function svgBarraPorcentagem({
        percentual = 35,
        rotuloTopo = 'Escala de 100 partes (100%)',
        rotuloParte = '',
        rotuloTodo = '100%'
    } = {}) {
        const p = Math.max(0, Number(percentual) || 0);
        const maxEscala = p > 100 ? Math.max(150, Math.ceil(p / 10) * 10) : 100;
        const largTotalEscala = 252;
        const x0 = 24;
        const yBarra = 64;
        const altBarra = 34;

        const larg100 = (100 / maxEscala) * largTotalEscala;
        const largBase = (Math.min(100, p) / maxEscala) * largTotalEscala;
        const largExtra = p > 100 ? ((Math.min(maxEscala, p) - 100) / maxEscala) * largTotalEscala : 0;

        let marcas = '';
        for (let m = 10; m < 100; m += 10) {
            const xm = (x0 + (m / maxEscala) * largTotalEscala).toFixed(1);
            marcas += `<line x1="${xm}" y1="${yBarra}" x2="${xm}" y2="${yBarra + altBarra}" stroke="rgba(62,39,35,0.35)" stroke-width="1" />`;
        }

        const extraSVG = largExtra > 0
            ? `<rect x="${(x0 + larg100).toFixed(1)}" y="${yBarra}" width="${largExtra.toFixed(1)}" height="${altBarra}" rx="4" class="pct12-svg-fill-ouro" />`
            : '';

        const txtFatia = rotuloParte || `${formatarNumeroBR(p)}%`;

        return `
            <svg viewBox="0 0 300 148" role="img" aria-label="Barra proporcional representando ${formatarNumeroBR(p)} por cento">
                <text x="150" y="28" text-anchor="middle" font-size="12" class="pct12-svg-subtexto">${rotuloTopo}</text>

                <rect x="${x0}" y="${yBarra}" width="${larg100.toFixed(1)}" height="${altBarra}" rx="6" class="pct12-svg-trilha" />
                ${largBase > 0 ? `<rect x="${x0}" y="${yBarra}" width="${largBase.toFixed(1)}" height="${altBarra}" rx="5" class="pct12-svg-fill-verde" />` : ''}
                ${extraSVG}
                ${marcas}
                <rect x="${x0}" y="${yBarra}" width="${larg100.toFixed(1)}" height="${altBarra}" rx="6" fill="none" stroke="rgba(245,245,220,0.75)" stroke-width="1.8" />

                <text x="${x0}" y="120" text-anchor="start" font-size="11.5" class="pct12-svg-texto">Fatia: ${txtFatia}</text>
                <text x="${(x0 + larg100).toFixed(1)}" y="120" text-anchor="end" font-size="11.5" class="pct12-svg-subtexto">${rotuloTodo}</text>
            </svg>
        `;
    }

    function svgEtiquetaPreco({
        precoOriginal = 200,
        modo = 'desconto',
        taxa = 20,
        ocultarFinal = false,
        ocultarTaxa = false,
        valorFinalForcado = null
    } = {}) {
        const ehDesconto = modo === 'desconto';
        const pctFinal = ehDesconto ? (100 - taxa) : (100 + taxa);
        const valorFinal = valorFinalForcado !== null
            ? valorFinalForcado
            : (precoOriginal * pctFinal) / 100;

        const sinal = ehDesconto ? '−' : '+';
        const textoBadge = ocultarTaxa ? `${sinal}?%` : `${sinal}${formatarNumeroBR(taxa)}%`;
        const textoFinal = ocultarFinal ? 'R$ ?' : `R$ ${formatarNumeroBR(valorFinal)}`;
        const textoPctFinal = ocultarTaxa ? '?% do original' : `${formatarNumeroBR(pctFinal)}% do original`;

        const escalaMax = Math.max(140, pctFinal + 10);
        const w100 = (100 / escalaMax) * 236;
        const wNovo = (Math.max(0, pctFinal) / escalaMax) * 236;

        return `
            <svg viewBox="0 0 300 166" role="img" aria-label="Etiqueta de preço de ${precoOriginal} reais com ${ehDesconto ? 'desconto' : 'acréscimo'}">
                <!-- Cartão de etiqueta -->
                <rect x="18" y="14" width="264" height="72" rx="11" fill="rgba(0,0,0,0.26)" stroke="rgba(163,177,138,0.65)" stroke-width="1.6" />
                <circle cx="34" cy="50" r="5" fill="#EADBC8" />

                <text x="52" y="38" font-size="11" class="pct12-svg-subtexto">Original (100%): R$ ${formatarNumeroBR(precoOriginal)}</text>
                <text x="52" y="68" font-size="19" class="pct12-svg-texto">Final: ${textoFinal}</text>

                <rect x="204" y="25" width="66" height="28" rx="7" class="${ehDesconto ? 'pct12-svg-fill-coral' : 'pct12-svg-fill-ouro'}" />
                <text x="237" y="44" text-anchor="middle" font-family="'Courier Prime', monospace" font-size="13.5" font-weight="bold" fill="#1F1F1F">${textoBadge}</text>

                <!-- Comparação de barras 100% vs novo -->
                <text x="22" y="108" font-size="10.2" class="pct12-svg-subtexto">100%</text>
                <rect x="56" y="98" width="${w100.toFixed(1)}" height="13" rx="4" class="pct12-svg-trilha" />

                <text x="22" y="132" font-size="10.2" class="pct12-svg-texto">Novo</text>
                <rect x="56" y="122" width="${wNovo.toFixed(1)}" height="13" rx="4" class="${ehDesconto ? 'pct12-svg-fill-verde' : 'pct12-svg-fill-ouro'}" />

                <text x="150" y="154" text-anchor="middle" font-size="11" class="pct12-svg-subtexto">${textoPctFinal}</text>
            </svg>
        `;
    }

    function svgSucessivas({
        inicial = 100,
        t1 = 20,
        t2 = -20,
        ocultarFinal = false
    } = {}) {
        const apos1 = inicial * (1 + t1 / 100);
        const apos2 = apos1 * (1 + t2 / 100);
        const s1 = t1 >= 0 ? `+${t1}%` : `−${Math.abs(t1)}%`;
        const s2 = t2 >= 0 ? `+${t2}%` : `−${Math.abs(t2)}%`;
        const txtFinal = ocultarFinal ? 'R$ ?' : `R$ ${formatarNumeroBR(apos2)}`;

        return `
            <svg viewBox="0 0 310 154" role="img" aria-label=" Duas etapas percentuais sucessivas">
                <!-- Etapa 0 -->
                <rect x="10" y="48" width="76" height="62" rx="9" fill="rgba(0,0,0,0.25)" stroke="#A3B18A" stroke-width="1.5" />
                <text x="48" y="70" text-anchor="middle" font-size="10" class="pct12-svg-subtexto">Início (100%)</text>
                <text x="48" y="94" text-anchor="middle" font-size="13.5" class="pct12-svg-texto">R$ ${formatarNumeroBR(inicial)}</text>

                <!-- Seta 1 -->
                <text x="101" y="64" text-anchor="middle" font-size="11" class="pct12-svg-texto">${s1}</text>
                <line x1="89" y1="79" x2="112" y2="79" stroke="#FFD166" stroke-width="2.4" />
                <polygon points="115,79 108,74 108,84" fill="#FFD166" />

                <!-- Etapa 1 -->
                <rect x="117" y="48" width="78" height="62" rx="9" fill="rgba(0,0,0,0.25)" stroke="#FFD166" stroke-width="1.5" />
                <text x="156" y="70" text-anchor="middle" font-size="9.6" class="pct12-svg-subtexto">Novo 100%!</text>
                <text x="156" y="94" text-anchor="middle" font-size="13.5" class="pct12-svg-texto">R$ ${formatarNumeroBR(apos1)}</text>

                <!-- Seta 2 -->
                <text x="210" y="64" text-anchor="middle" font-size="11" class="pct12-svg-texto">${s2}</text>
                <line x1="198" y1="79" x2="221" y2="79" stroke="#6EE7B7" stroke-width="2.4" />
                <polygon points="224,79 217,74 217,84" fill="#6EE7B7" />

                <!-- Etapa 2 -->
                <rect x="226" y="48" width="76" height="62" rx="9" fill="rgba(0,0,0,0.32)" stroke="#6EE7B7" stroke-width="1.8" />
                <text x="264" y="70" text-anchor="middle" font-size="10" class="pct12-svg-subtexto">Final</text>
                <text x="264" y="94" text-anchor="middle" font-size="13.5" class="pct12-svg-texto">${txtFinal}</text>

                <text x="155" y="136" text-anchor="middle" font-size="10.5" class="pct12-svg-subtexto">A 2ª taxa incide sobre R$ ${formatarNumeroBR(apos1)}!</text>
            </svg>
        `;
    }

    // =========================================================================
    // PÁGINA 1: MALHA INTERATIVA DE 100 QUADRADINHOS
    // =========================================================================
    const elMalhaRapida = document.getElementById('seletor-malha-rapida');
    const elVisorMalha = document.getElementById('visor-malha-teoria');
    const elMalha100 = document.getElementById('malha-100-teoria');
    const elResumoMalha = document.getElementById('resumo-malha-teoria');
    const btnMalhaMenos10 = document.getElementById('btn-malha-menos10');
    const btnMalhaMenos1 = document.getElementById('btn-malha-menos1');
    const btnMalhaMais1 = document.getElementById('btn-malha-mais1');
    const btnMalhaMais10 = document.getElementById('btn-malha-mais10');

    if (elMalha100 && elResumoMalha) {
        let partesTeoria = 35;
        const atalhosMalha = [0, 1, 10, 25, 50, 75, 100];
        const botoesCelulas = [];

        for (let i = 1; i <= 100; i++) {
            const cel = document.createElement('button');
            cel.type = 'button';
            cel.className = 'pct12-celula';
            cel.setAttribute('aria-label', `Pintar ${i} de 100 partes (${i}%)`);
            cel.addEventListener('click', () => {
                partesTeoria = (partesTeoria === 1 && i === 1) ? 0 : i;
                tocarSom('clique');
                atualizarMalhaTeoria();
            });
            elMalha100.appendChild(cel);
            botoesCelulas.push(cel);
        }

        function atualizarMalhaTeoria() {
            if (elVisorMalha) elVisorMalha.textContent = `${partesTeoria}%`;
            botoesCelulas.forEach((cel, idx) => {
                cel.classList.toggle('pintada', idx < partesTeoria);
            });

            if (elMalhaRapida) {
                elMalhaRapida.querySelectorAll('.btn-pct12-pill').forEach((btn, idx) => {
                    btn.classList.toggle('ativo', atalhosMalha[idx] === partesTeoria);
                });
            }

            const decTxt = formatarNumeroBR(partesTeoria / 100);
            const rest = 100 - partesTeoria;
            elResumoMalha.innerHTML = `
                <p><strong>Pintadas:</strong> <strong>${partesTeoria} partes de 100 = ${partesTeoria}%</strong> (escrita direta: <span class="mono-p">${partesTeoria}/100 = ${decTxt}</span>).</p>
                <p><strong>Sem pintar:</strong> <strong>${rest} partes de 100 = ${rest}%</strong> (pois ${partesTeoria}% + ${rest}% = 100%).</p>
            `;
        }

        if (elMalhaRapida) {
            atalhosMalha.forEach((val) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-pct12-pill';
                btn.textContent = `${val}%`;
                btn.addEventListener('click', () => {
                    partesTeoria = val;
                    tocarSom('clique');
                    atualizarMalhaTeoria();
                });
                elMalhaRapida.appendChild(btn);
            });
        }

        function ajustarMalha(delta) {
            const novo = Math.max(0, Math.min(100, partesTeoria + delta));
            if (novo === partesTeoria) {
                tocarSom('erro');
                return;
            }
            partesTeoria = novo;
            tocarSom('clique');
            atualizarMalhaTeoria();
        }

        if (btnMalhaMenos10) btnMalhaMenos10.addEventListener('click', () => ajustarMalha(-10));
        if (btnMalhaMenos1) btnMalhaMenos1.addEventListener('click', () => ajustarMalha(-1));
        if (btnMalhaMais1) btnMalhaMais1.addEventListener('click', () => ajustarMalha(1));
        if (btnMalhaMais10) btnMalhaMais10.addEventListener('click', () => ajustarMalha(10));

        atualizarMalhaTeoria();
    }

    // =========================================================================
    // PÁGINA 2: DECOMPOSIÇÃO MENTAL COM 10%, 5% E 1%
    // =========================================================================
    const elSelValorMental = document.getElementById('seletor-valor-mental');
    const elSelTaxaMental = document.getElementById('seletor-taxa-mental');
    const elPalcoMental = document.getElementById('palco-barra-mental-svg');
    const elTextoMental = document.getElementById('texto-mental-teoria');

    if (elSelValorMental && elSelTaxaMental && elPalcoMental && elTextoMental) {
        const valores = [80, 160, 240, 400];
        const taxas = [
            {
                p: 15,
                rotulo: '15% (10% + 5%)',
                explicar: (v) => {
                    const p10 = v / 10;
                    const p5 = p10 / 2;
                    return `<strong>10%</strong> de ${v} = <strong>${formatarNumeroBR(p10)}</strong> e <strong>5%</strong> (metade de 10%) = <strong>${formatarNumeroBR(p5)}</strong> → somando: <span class="mono-p">${formatarNumeroBR(p10)} + ${formatarNumeroBR(p5)} = <strong>${formatarNumeroBR(p10 + p5)}</strong></span>!`;
                }
            },
            {
                p: 25,
                rotulo: '25% (÷ 4)',
                explicar: (v) => `Como 25 cabe <strong>4 vezes em 100</strong>, basta dividir por 4 (metade da metade): <span class="mono-p">${v} ÷ 2 = ${v / 2} → ÷ 2 = <strong>${formatarNumeroBR(v / 4)}</strong></span>!`
            },
            {
                p: 35,
                rotulo: '35% (3×10% + 5%)',
                explicar: (v) => {
                    const p10 = v / 10;
                    const p30 = p10 * 3;
                    const p5 = p10 / 2;
                    return `<strong>30%</strong> (3 × ${formatarNumeroBR(p10)}) = <strong>${formatarNumeroBR(p30)}</strong> mais <strong>5%</strong> (${formatarNumeroBR(p5)}) → <span class="mono-p">${formatarNumeroBR(p30)} + ${formatarNumeroBR(p5)} = <strong>${formatarNumeroBR(p30 + p5)}</strong></span>!`;
                }
            },
            {
                p: 12,
                rotulo: '12% (10% + 2×1%)',
                explicar: (v) => {
                    const p10 = v / 10;
                    const p1 = v / 100;
                    return `<strong>10%</strong> = <strong>${formatarNumeroBR(p10)}</strong> e <strong>1%</strong> = <strong>${formatarNumeroBR(p1)}</strong> (logo 2% = ${formatarNumeroBR(2 * p1)}) → <span class="mono-p">${formatarNumeroBR(p10)} + ${formatarNumeroBR(2 * p1)} = <strong>${formatarNumeroBR(p10 + 2 * p1)}</strong></span>!`;
                }
            }
        ];

        let idxVal = 2; // 240
        let idxTaxa = 0; // 15%

        function atualizarMentalTeoria() {
            const v = valores[idxVal];
            const t = taxas[idxTaxa];
            const res = (t.p * v) / 100;

            elSelValorMental.querySelectorAll('.btn-pct12-pill').forEach((b, i) => b.classList.toggle('ativo', i === idxVal));
            elSelTaxaMental.querySelectorAll('.btn-pct12-pill').forEach((b, i) => b.classList.toggle('ativo', i === idxTaxa));

            elPalcoMental.innerHTML = svgBarraPorcentagem({
                percentual: t.p,
                rotuloTopo: `${t.p}% de R$ ${v} (1% vale R$ ${formatarNumeroBR(v / 100)})`,
                rotuloParte: `${t.p}% = R$ ${formatarNumeroBR(res)}`,
                rotuloTodo: `100% = R$ ${v}`
            });

            elTextoMental.innerHTML = `<p>${t.explicar(v)}</p>`;
        }

        valores.forEach((v, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-pct12-pill';
            btn.textContent = `Total ${v}`;
            btn.addEventListener('click', () => {
                idxVal = idx;
                tocarSom('clique');
                atualizarMentalTeoria();
            });
            elSelValorMental.appendChild(btn);
        });

        taxas.forEach((t, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-pct12-pill';
            btn.textContent = t.rotulo;
            btn.addEventListener('click', () => {
                idxTaxa = idx;
                tocarSom('clique');
                atualizarMentalTeoria();
            });
            elSelTaxaMental.appendChild(btn);
        });

        atualizarMentalTeoria();
    }

    // =========================================================================
    // PÁGINA 3: SIMULADOR DE TANQUE (PARTE VS TODO -> ESCALA DE 100)
    // =========================================================================
    const elControlesTanque = document.getElementById('controles-tanque-teoria');
    const elPalcoTanque = document.getElementById('palco-tanque-svg');
    const elTextoTanque = document.getElementById('texto-tanque-teoria');

    if (elControlesTanque && elPalcoTanque && elTextoTanque) {
        const todosOpcoes = [10, 20, 25, 40, 50, 80, 200];
        let idxTodo = 2; // 25
        let parteTanque = 18; // 18 de 25 = 72%

        function atualizarTanque() {
            const todo = todosOpcoes[idxTodo];
            if (parteTanque > todo) parteTanque = todo;
            const pct = (parteTanque / todo) * 100;

            const visorParte = elControlesTanque.querySelector('[data-visor="parte"]');
            const visorTodo = elControlesTanque.querySelector('[data-visor="todo"]');
            if (visorParte) visorParte.textContent = String(parteTanque);
            if (visorTodo) visorTodo.textContent = String(todo);

            elPalcoTanque.innerHTML = svgBarraPorcentagem({
                percentual: pct,
                rotuloTopo: `${parteTanque} em ${todo} equivale a ${formatarNumeroBR(pct)} partes em 100`,
                rotuloParte: `${formatarNumeroBR(pct)}%`,
                rotuloTodo: `Todo = ${todo} (100%)`
            });

            elTextoTanque.innerHTML = `
                <p><strong>Cálculo na escala de 100:</strong> <span class="mono-p">(${parteTanque} ÷ ${todo}) × 100 = <strong>${formatarNumeroBR(pct)}%</strong></span>.</p>
                <p>Isso significa que <strong>${parteTanque} de ${todo}</strong> tem exatamente a mesma proporção que <strong>${formatarNumeroBR(pct)} partes de 100</strong>!</p>
            `;
        }

        const ctrlParte = document.createElement('div');
        ctrlParte.className = 'pct12-controle-item';
        ctrlParte.innerHTML = `
            <span>Parte escolhida</span>
            <div class="pct12-controle-btns">
                <button type="button" class="btn-pct12-fixo" data-d="-1" aria-label="Diminuir parte">-</button>
                <strong data-visor="parte">${parteTanque}</strong>
                <button type="button" class="btn-pct12-fixo" data-d="1" aria-label="Aumentar parte">+</button>
            </div>
        `;
        ctrlParte.querySelectorAll('.btn-pct12-fixo').forEach((btn) => {
            btn.addEventListener('click', () => {
                const todo = todosOpcoes[idxTodo];
                const passo = todo >= 80 ? 4 : 1;
                const novo = parteTanque + Number(btn.dataset.d) * passo;
                if (novo < 0 || novo > todo) {
                    tocarSom('erro');
                    return;
                }
                parteTanque = novo;
                tocarSom('clique');
                atualizarTanque();
            });
        });

        const ctrlTodo = document.createElement('div');
        ctrlTodo.className = 'pct12-controle-item';
        ctrlTodo.innerHTML = `
            <span>Todo (100%)</span>
            <div class="pct12-controle-btns">
                <button type="button" class="btn-pct12-fixo" data-d="-1" aria-label="Diminuir todo">-</button>
                <strong data-visor="todo">${todosOpcoes[idxTodo]}</strong>
                <button type="button" class="btn-pct12-fixo" data-d="1" aria-label="Aumentar todo">+</button>
            </div>
        `;
        ctrlTodo.querySelectorAll('.btn-pct12-fixo').forEach((btn) => {
            btn.addEventListener('click', () => {
                const novoIdx = idxTodo + Number(btn.dataset.d);
                if (novoIdx < 0 || novoIdx >= todosOpcoes.length) {
                    tocarSom('erro');
                    return;
                }
                const proporcaoAntiga = parteTanque / todosOpcoes[idxTodo];
                idxTodo = novoIdx;
                parteTanque = Math.round(proporcaoAntiga * todosOpcoes[idxTodo]);
                tocarSom('clique');
                atualizarTanque();
            });
        });

        elControlesTanque.appendChild(ctrlParte);
        elControlesTanque.appendChild(ctrlTodo);
        atualizarTanque();
    }

    // =========================================================================
    // PÁGINA 4: SIMULADOR DE ETIQUETA (DESCONTO E ACRÉSCIMO)
    // =========================================================================
    const elSelModoEtiqueta = document.getElementById('seletor-modo-etiqueta');
    const elCtrlEtiqueta = document.getElementById('controles-etiqueta-teoria');
    const elPalcoEtiqueta = document.getElementById('palco-etiqueta-svg');
    const elTextoEtiqueta = document.getElementById('texto-etiqueta-teoria');

    if (elSelModoEtiqueta && elCtrlEtiqueta && elPalcoEtiqueta && elTextoEtiqueta) {
        const estadoEtiqueta = {
            modo: 'desconto',
            preco: 200,
            taxa: 20
        };

        function atualizarEtiquetaTeoria() {
            const { modo, preco, taxa } = estadoEtiqueta;
            const ehDesc = modo === 'desconto';
            const variacao = (preco * taxa) / 100;
            const pctNovo = ehDesc ? 100 - taxa : 100 + taxa;
            const fator = pctNovo / 100;
            const finalVal = ehDesc ? preco - variacao : preco + variacao;

            const vPreco = elCtrlEtiqueta.querySelector('[data-visor="preco"]');
            const vTaxa = elCtrlEtiqueta.querySelector('[data-visor="taxa"]');
            if (vPreco) vPreco.textContent = `R$ ${preco}`;
            if (vTaxa) vTaxa.textContent = `${taxa}%`;

            elPalcoEtiqueta.innerHTML = svgEtiquetaPreco({
                precoOriginal: preco,
                modo,
                taxa
            });

            elTextoEtiqueta.innerHTML = `
                <p><strong>${ehDesc ? 'Valor descontado' : 'Valor acrescentado'} (${taxa}%):</strong> <span class="mono-p">R$ ${formatarNumeroBR(variacao)}</span> → ${preco} ${ehDesc ? '−' : '+'} ${formatarNumeroBR(variacao)} = <strong>R$ ${formatarNumeroBR(finalVal)}</strong>.</p>
                <p><strong>Pelo fator direto (${pctNovo}%):</strong> <span class="mono-p">${preco} × ${formatarNumeroBR(fator)} = <strong>R$ ${formatarNumeroBR(finalVal)}</strong></span>.</p>
            `;
        }

        [
            { id: 'desconto', rotulo: 'Desconto (−%)' },
            { id: 'acrescimo', rotulo: 'Acréscimo (+%)' }
        ].forEach((m, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-pct12-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = m.rotulo;
            btn.addEventListener('click', () => {
                estadoEtiqueta.modo = m.id;
                elSelModoEtiqueta.querySelectorAll('.btn-pct12-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                atualizarEtiquetaTeoria();
            });
            elSelModoEtiqueta.appendChild(btn);
        });

        [
            { chave: 'preco', nome: 'Valor (100%)', passo: 50, min: 50, max: 500, fmt: (v) => `R$ ${v}` },
            { chave: 'taxa', nome: 'Taxa (%)', passo: 5, min: 5, max: 60, fmt: (v) => `${v}%` }
        ].forEach((sp) => {
            const div = document.createElement('div');
            div.className = 'pct12-controle-item';
            div.innerHTML = `
                <span>${sp.nome}</span>
                <div class="pct12-controle-btns">
                    <button type="button" class="btn-pct12-fixo" data-d="-1" aria-label="Diminuir ${sp.nome}">-</button>
                    <strong data-visor="${sp.chave}">${sp.fmt(estadoEtiqueta[sp.chave])}</strong>
                    <button type="button" class="btn-pct12-fixo" data-d="1" aria-label="Aumentar ${sp.nome}">+</button>
                </div>
            `;
            div.querySelectorAll('.btn-pct12-fixo').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const novo = estadoEtiqueta[sp.chave] + Number(btn.dataset.d) * sp.passo;
                    if (novo < sp.min || novo > sp.max) {
                        tocarSom('erro');
                        return;
                    }
                    estadoEtiqueta[sp.chave] = novo;
                    tocarSom('clique');
                    atualizarEtiquetaTeoria();
                });
            });
            elCtrlEtiqueta.appendChild(div);
        });

        atualizarEtiquetaTeoria();
    }

    // =========================================================================
    // PÁGINA 5: 5 EXEMPLOS RESOLVIDOS PASSO A PASSO
    // =========================================================================
    const elSelExemplos = document.getElementById('seletor-exemplos-pct12');
    const elPalcoExemplo = document.getElementById('palco-exemplo-pct12-svg');
    const elTextoExemplo = document.getElementById('texto-exemplo-pct12');

    if (elSelExemplos && elPalcoExemplo && elTextoExemplo) {
        const exemplosPct = [
            {
                rotulo: 'Ex. 1: Partes de 100',
                svg: svgMalha100(68),
                html: `
                    <h3>Exemplo 1: Pesquisa com 100 moradores</h3>
                    <p><strong>Situação:</strong> De 100 moradores entrevistados em um bairro, <strong>68</strong> aprovam a nova ciclovia.</p>
                    <p><strong>Leitura direta:</strong> 68 partes em 100 = <strong>68% de aprovação</strong>, e os demais <span class="mono-p">100 − 68 = 32</span> representam <strong>32%</strong>.</p>
                    <p class="pct12-selo-final">Aprovam: 68% &nbsp;|&nbsp; Não aprovam: 32%</p>
                `
            },
            {
                rotulo: 'Ex. 2: p% de um Total',
                svg: svgBarraPorcentagem({
                    percentual: 18,
                    rotuloTopo: '18% de 350 funcionários',
                    rotuloParte: '18% = 63',
                    rotuloTodo: '100% = 350'
                }),
                html: `
                    <h3>Exemplo 2: 18% de 350 funcionários</h3>
                    <p><strong>Passo 1:</strong> Multiplicamos 18 por 350: <span class="mono-p">18 × 350 = 6300</span>.</p>
                    <p><strong>Passo 2:</strong> Dividimos por 100 partes: <span class="mono-p">6300 ÷ 100 = 63</span> (ou <span class="mono-p">0,18 × 350 = 63</span>).</p>
                    <p class="pct12-selo-final">18% de 350 = 63 funcionários</p>
                `
            },
            {
                rotulo: 'Ex. 3: Achar a Taxa %',
                svg: svgBarraPorcentagem({
                    percentual: 72,
                    rotuloTopo: '18 acertos em uma prova de 25 questões',
                    rotuloParte: '18/25 = 72%',
                    rotuloTodo: '25 questões (100%)'
                }),
                html: `
                    <h3>Exemplo 3: 18 acertos em 25 questões</h3>
                    <p><strong>Caminho 1 (Escala de 100):</strong> Como <span class="mono-p">25 × 4 = 100</span>, multiplicamos os acertos por 4: <span class="mono-p">18 × 4 = 72</span> partes em 100!</p>
                    <p><strong>Caminho 2 (Fórmula):</strong> <span class="mono-p">(18 ÷ 25) × 100 = 0,72 × 100 = 72%</span>.</p>
                    <p class="pct12-selo-final">Aproveitamento: 72% da prova</p>
                `
            },
            {
                rotulo: 'Ex. 4: Desconto na Loja',
                svg: svgEtiquetaPreco({
                    precoOriginal: 180,
                    modo: 'desconto',
                    taxa: 25
                }),
                html: `
                    <h3>Exemplo 4: Jaqueta de R$ 180 com 25% de desconto</h3>
                    <p><strong>Passo 1 (Desconto):</strong> 25% é a quarta parte → <span class="mono-p">180 ÷ 4 = R$ 45</span> economizados.</p>
                    <p><strong>Passo 2 (Preço pago = 75%):</strong> <span class="mono-p">180 − 45 = R$ 135</span> (ou <span class="mono-p">180 × 0,75 = 135</span>).</p>
                    <p class="pct12-selo-final">Desconto: R$ 45 &nbsp;|&nbsp; Preço final: R$ 135</p>
                `
            },
            {
                rotulo: 'Ex. 5: Taxas Sucessivas',
                svg: svgSucessivas({
                    inicial: 200,
                    t1: 20,
                    t2: -20
                }),
                html: `
                    <h3>Exemplo 5: R$ 200 sobe 20% e depois cai 20%</h3>
                    <p><strong>1ª etapa (+20%):</strong> 20% de 200 é 40 → vai para <strong>R$ 240</strong> (que vira o novo 100%).</p>
                    <p><strong>2ª etapa (−20% sobre 240):</strong> 20% de 240 é <strong>48</strong> → <span class="mono-p">240 − 48 = R$ 192</span>!</p>
                    <p class="pct12-selo-final">Termina em R$ 192 (queda acumulada de 4%!)</p>
                `
            }
        ];

        function mostrarExemploPct(idx) {
            elSelExemplos.querySelectorAll('.btn-pct12-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elPalcoExemplo.innerHTML = exemplosPct[idx].svg;
            elTextoExemplo.innerHTML = exemplosPct[idx].html;
        }

        exemplosPct.forEach((ex, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-pct12-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = ex.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarExemploPct(idx);
            });
            elSelExemplos.appendChild(btn);
        });

        mostrarExemploPct(0);
    }

    // =========================================================================
    // PÁGINA 6: LABORATÓRIO VISUAL DE PORCENTAGEM
    // =========================================================================
    const elLabSeletor = document.getElementById('lab-pct12-seletor');
    const elLabControles = document.getElementById('lab-pct12-controles');
    const elLabSvg = document.getElementById('lab-pct12-svg');
    const elLabSaida = document.getElementById('lab-pct12-saida');

    if (elLabSeletor && elLabControles && elLabSvg && elLabSaida) {
        const estadoLab = {
            modo: 'malha_total',
            totalMalha: 300,
            pctMalha: 24,
            valorComp: 200,
            taxaComp: 25,
            baseSuc: 100,
            t1Suc: 20,
            t2Suc: -10
        };

        const modosLab = [
            { id: 'malha_total', rotulo: '1% na Malha de 100' },
            { id: 'comparar_desc_acr', rotulo: 'Desconto vs Acréscimo' },
            { id: 'sucessivas', rotulo: 'Porcentagens Sucessivas' }
        ];

        function obterSpecsLab() {
            if (estadoLab.modo === 'malha_total') {
                return [
                    { chave: 'totalMalha', nome: 'Total (100%)', passo: 50, min: 50, max: 600, fmt: (v) => String(v) },
                    { chave: 'pctMalha', nome: 'Partes pintadas (%)', passo: 4, min: 0, max: 100, fmt: (v) => `${v}%` }
                ];
            }
            if (estadoLab.modo === 'comparar_desc_acr') {
                return [
                    { chave: 'valorComp', nome: 'Preço Base (100%)', passo: 50, min: 50, max: 500, fmt: (v) => `R$ ${v}` },
                    { chave: 'taxaComp', nome: 'Taxa (%)', passo: 5, min: 5, max: 60, fmt: (v) => `${v}%` }
                ];
            }
            return [
                { chave: 'baseSuc', nome: 'Valor Inicial', passo: 100, min: 100, max: 400, fmt: (v) => `R$ ${v}` },
                { chave: 't1Suc', nome: '1ª Taxa (%)', passo: 10, min: -40, max: 50, fmt: (v) => (v >= 0 ? `+${v}%` : `${v}%`) },
                { chave: 't2Suc', nome: '2ª Taxa (%)', passo: 10, min: -40, max: 50, fmt: (v) => (v >= 0 ? `+${v}%` : `${v}%`) }
            ];
        }

        function renderizarLabPct() {
            if (estadoLab.modo === 'malha_total') {
                const tot = estadoLab.totalMalha;
                const p = estadoLab.pctMalha;
                const umPorCento = tot / 100;
                const resultado = p * umPorCento;

                elLabSvg.innerHTML = svgMalha100(p, {
                    tituloDireita: formatarNumeroBR(resultado),
                    subtituloDireita: `${p}% de ${tot}`
                });

                elLabSaida.innerHTML = `
                    <div><strong>Dividindo ${tot} em 100 quadradinhos iguais:</strong></div>
                    <div>Cada <strong>1 quadradinho (1%)</strong> vale: ${tot} ÷ 100 = <strong>${formatarNumeroBR(umPorCento)}</strong></div>
                    <div>Pintando <strong>${p} quadradinhos (${p}%)</strong>: ${p} × ${formatarNumeroBR(umPorCento)} = <strong>${formatarNumeroBR(resultado)}</strong></div>
                    <div>Restante sem pintar (${100 - p}%): <strong>${formatarNumeroBR(tot - resultado)}</strong></div>
                `;
            } else if (estadoLab.modo === 'comparar_desc_acr') {
                const v = estadoLab.valorComp;
                const t = estadoLab.taxaComp;
                const fatia = (v * t) / 100;
                const comDesc = v - fatia;
                const comAcr = v + fatia;

                elLabSvg.innerHTML = svgBarraPorcentagem({
                    percentual: 100 + t,
                    rotuloTopo: `Base R$ ${v} • Fatia de ${t}% = R$ ${formatarNumeroBR(fatia)}`,
                    rotuloParte: `−${t}% → R$ ${formatarNumeroBR(comDesc)}`,
                    rotuloTodo: `+${t}% → R$ ${formatarNumeroBR(comAcr)}`
                });

                elLabSaida.innerHTML = `
                    <div><strong>Valor original (100%): R$ ${v}</strong> &nbsp;|&nbsp; Fatia de ${t}% = <strong>R$ ${formatarNumeroBR(fatia)}</strong></div>
                    <div>• <strong>Com desconto de ${t}% (${100 - t}%):</strong> ${v} × ${formatarNumeroBR((100 - t) / 100)} = <strong>R$ ${formatarNumeroBR(comDesc)}</strong></div>
                    <div>• <strong>Com acréscimo de ${t}% (${100 + t}%):</strong> ${v} × ${formatarNumeroBR((100 + t) / 100)} = <strong>R$ ${formatarNumeroBR(comAcr)}</strong></div>
                `;
            } else {
                const { baseSuc, t1Suc, t2Suc } = estadoLab;
                const f1 = 1 + t1Suc / 100;
                const f2 = 1 + t2Suc / 100;
                const v1 = baseSuc * f1;
                const v2 = v1 * f2;
                const taxaAcumulada = (f1 * f2 - 1) * 100;
                const somaIng = t1Suc + t2Suc;

                elLabSvg.innerHTML = svgSucessivas({
                    inicial: baseSuc,
                    t1: t1Suc,
                    t2: t2Suc
                });

                const sinalAc = taxaAcumulada >= 0 ? '+' : '';
                const sinalIng = somaIng >= 0 ? '+' : '';

                elLabSaida.innerHTML = `
                    <div><strong>1ª etapa (${t1Suc >= 0 ? '+' : ''}${t1Suc}%):</strong> R$ ${baseSuc} → <strong>R$ ${formatarNumeroBR(v1)}</strong> (fator ×${formatarNumeroBR(f1)})</div>
                    <div><strong>2ª etapa (${t2Suc >= 0 ? '+' : ''}${t2Suc}% sobre ${formatarNumeroBR(v1)}):</strong> → <strong>R$ ${formatarNumeroBR(v2)}</strong> (fator ×${formatarNumeroBR(f2)})</div>
                    <div><strong>Variação real acumulada:</strong> <strong>${sinalAc}${formatarNumeroBR(taxaAcumulada)}%</strong> (somar direto daria ${sinalIng}${somaIng}%!)</div>
                `;
            }
        }

        function reconstruirControlesLab() {
            elLabControles.innerHTML = '';
            const specs = obterSpecsLab();

            specs.forEach((sp) => {
                const div = document.createElement('div');
                div.className = 'pct12-controle-item';
                div.innerHTML = `
                    <span>${sp.nome}</span>
                    <div class="pct12-controle-btns">
                        <button type="button" class="btn-pct12-fixo" data-d="-1" aria-label="Diminuir ${sp.nome}">-</button>
                        <strong>${sp.fmt(estadoLab[sp.chave])}</strong>
                        <button type="button" class="btn-pct12-fixo" data-d="1" aria-label="Aumentar ${sp.nome}">+</button>
                    </div>
                `;
                const visor = div.querySelector('strong');
                div.querySelectorAll('.btn-pct12-fixo').forEach((btn) => {
                    btn.addEventListener('click', () => {
                        const novo = estadoLab[sp.chave] + Number(btn.dataset.d) * sp.passo;
                        if (novo < sp.min || novo > sp.max) {
                            tocarSom('erro');
                            return;
                        }
                        estadoLab[sp.chave] = novo;
                        if (visor) visor.textContent = sp.fmt(novo);
                        tocarSom('clique');
                        renderizarLabPct();
                    });
                });
                elLabControles.appendChild(div);
            });

            renderizarLabPct();
        }

        modosLab.forEach((m, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-pct12-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = m.rotulo;
            btn.addEventListener('click', () => {
                estadoLab.modo = m.id;
                elLabSeletor.querySelectorAll('.btn-pct12-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                reconstruirControlesLab();
            });
            elLabSeletor.appendChild(btn);
        });

        reconstruirControlesLab();
    }

    // =========================================================================
    // PÁGINA 7: VERIFICAÇÃO RÁPIDA NA TEORIA
    // =========================================================================
    document.querySelectorAll('#checagem-modulo12 .checagem12-item').forEach((item) => {
        const correta = item.dataset.correta;
        const feedback = item.querySelector('.checagem12-feedback');
        item.querySelectorAll('.checagem12-opcao').forEach((opcao) => {
            opcao.addEventListener('click', () => {
                const acertou = opcao.dataset.opcao === correta;
                item.querySelectorAll('.checagem12-opcao').forEach((o) => o.classList.remove('opcao-errada'));
                opcao.classList.add(acertou ? 'opcao-correta' : 'opcao-errada');
                if (acertou) {
                    item.querySelectorAll('.checagem12-opcao').forEach((o) => { o.disabled = true; });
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
    // 20 EXERCÍCIOS DO MÓDULO 12 (PORCENTAGEM)
    // =========================================================================
    const QUESTOES_MODULO12 = [
        {
            id: 1,
            categoria: 'Partes de 100',
            modo: 'multipla',
            svgQuadro: svgMalha100(37),
            enunciado: 'Observe a malha dividida em <strong>100 partes iguais</strong>, com <strong>37 quadradinhos pintados</strong>. O que significa dizer que essa região representa <strong>37%</strong> do todo?',
            opcoes: [
                'Que o inteiro foi dividido em 37 partes iguais e pegamos 100 delas',
                'Que tomamos 37 partes de um todo dividido em 100 partes iguais, restando 63 partes (63%) sem pintar',
                'Que ainda faltam 73 partes para completar 100%',
                'Que 37% vale sempre mais do que a metade do inteiro'
            ],
            respostaCorreta: 'Que tomamos 37 partes de um todo dividido em 100 partes iguais, restando 63 partes (63%) sem pintar',
            explicacaoAcerto: 'Perfeito! "Por cento" significa em cada 100: 37% são 37 partes de 100, sobrando 100 − 37 = 63 partes (63%)!',
            dicaErro: 'Lembre-se: o símbolo % significa "partes de 100". Se 37 quadradinhos de 100 estão pintados, restam 100 − 37 = 63 sem pintar!'
        },
        {
            id: 2,
            categoria: 'Pintando na Malha de 100',
            modo: 'construtor',
            tipoConstrutor: 'malha100',
            partesInicial: 20,
            partesAlvo: 42,
            dicaConstrutor: 'Use os botões -10, -1, +1, +10 (ou clique direto nos quadradinhos da malha) até pintar 42%!',
            enunciado: 'Represente visualmente <strong>42%</strong> pintando a quantidade exata de quadradinhos correspondente na <strong>malha de 100 partes</strong> acima:',
            explicacaoAcerto: 'Excelente! 42% corresponde exatamente a 42 quadradinhos pintados de um total de 100 partes iguais!',
            dicaErro: 'Como a malha possui 100 quadradinhos iguais, cada quadradinho vale 1%. Deixe exatamente 42 quadradinhos pintados!'
        },
        {
            id: 3,
            categoria: 'Completando o Todo (100%)',
            modo: 'teclado',
            svgQuadro: svgMalha100(64, { tituloDireita: '64%', subtituloDireita: 'Carregado' }),
            respostaCorreta: 36,
            enunciado: 'O painel de uma bateria dividida na escala de 100 mostra que <strong>64%</strong> da carga já está preenchida. Quantos <strong>por cento (%)</strong> ainda faltam para atingir a carga completa (<strong>100%</strong>)?',
            explicacaoAcerto: 'Exato! O todo completo vale 100 partes (100%). Faltam 100 − 64 = 36%!',
            dicaErro: 'A carga total corresponde a 100%. Subtraia de 100 as 64 partes que já estão carregadas: 100 − 64!'
        },
        {
            id: 4,
            categoria: 'Atalhos na Base 100',
            modo: 'multipla',
            svgQuadro: svgMalha100(25, { tituloDireita: '25%', subtituloDireita: '25 de 100' }),
            enunciado: 'Observando quantas vezes cada fatia cabe dentro de <strong>100</strong>, qual alternativa relaciona corretamente as porcentagens aos seus <strong>atalhos de cálculo mental</strong>?',
            opcoes: [
                '50% divide por 5; 25% divide por 25; e 10% divide por 100',
                '50% divide por 2; 25% divide por 4; 20% divide por 5; e 10% divide por 10',
                '25% divide por 3; e 20% divide por 2',
                '10% divide por 2; e 1% divide por 10'
            ],
            respostaCorreta: '50% divide por 2; 25% divide por 4; 20% divide por 5; e 10% divide por 10',
            explicacaoAcerto: 'Isso mesmo! 50 cabe 2× em 100 (÷2), 25 cabe 4× em 100 (÷4), 20 cabe 5× em 100 (÷5) e 10 cabe 10× em 100 (÷10)!',
            dicaErro: 'Veja quantas vezes a porcentagem cabe dentro de 100: 100 ÷ 50 = 2; 100 ÷ 25 = 4; 100 ÷ 20 = 5; e 100 ÷ 10 = 10!'
        },
        {
            id: 5,
            categoria: 'Cálculo Mental com 10% e 5%',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 15,
                rotuloTopo: 'Quanto vale 15% de 240?',
                rotuloParte: '15% = ?',
                rotuloTodo: '100% = 240'
            }),
            respostaCorreta: 36,
            enunciado: 'Usando a decomposição <strong>15% = 10% + 5%</strong> (ou a regra geral), calcule quanto é <strong>15% de 240</strong>:',
            explicacaoAcerto: 'Muito bem! 10% de 240 vale 24, e 5% (metade de 10%) vale 12. Somando 24 + 12 = 36!',
            dicaErro: 'Ache 10% de 240 dividindo por 10 (= 24). Como 5% é metade de 10%, 5% vale 12. Agora some 24 + 12!'
        },
        {
            id: 6,
            categoria: 'Blocos de 100',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 28,
                rotuloTopo: '28 partes a cada 100 → em 300 (3 blocos de 100)',
                rotuloParte: '28% = ?',
                rotuloTodo: '100% = 300'
            }),
            respostaCorreta: 84,
            enunciado: 'Se <strong>28%</strong> significa pegar <strong>28 partes a cada 100</strong>, quanto vale <strong>28% de 300</strong>?',
            explicacaoAcerto: 'Perfeito! Como 300 possui 3 blocos de 100, pegamos 28 × 3 = 84!',
            dicaErro: 'Em cada 100 pegamos 28. Como 300 são três grupos de 100, basta multiplicar 28 × 3!'
        },
        {
            id: 7,
            categoria: 'Porcentagem no Cotidiano',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 40,
                rotuloTopo: '40% de 450 estudantes',
                rotuloParte: '40% = ?',
                rotuloTodo: '100% = 450'
            }),
            respostaCorreta: 180,
            enunciado: 'Em uma escola com <strong>450 estudantes</strong>, <strong>40%</strong> participam das oficinas esportivas. Quantos estudantes participam dessas oficinas?',
            explicacaoAcerto: 'Excelente! 10% de 450 é 45, logo 40% (4 × 45) = 180 estudantes!',
            dicaErro: 'Calcule (40 × 450) ÷ 100, ou ache 10% de 450 (= 45) e multiplique por 4!'
        },
        {
            id: 8,
            categoria: 'Atenção: 5% não é 50%!',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 5,
                rotuloTopo: 'Taxa de entrega: 5% de R$ 160',
                rotuloParte: '5% = R$ ?',
                rotuloTodo: '100% = R$ 160'
            }),
            respostaCorreta: 8,
            enunciado: 'Um aplicativo cobra uma taxa de entrega igual a <strong>5%</strong> sobre um pedido de <strong>R$ 160</strong>. Qual é o valor (em reais) dessa taxa?',
            explicacaoAcerto: 'Certíssimo! 10% de 160 é 16, então 5% (metade de 10%) vale R$ 8 (e não R$ 80, que seria 50%)!',
            dicaErro: 'Cuidado para não calcular 50% (80)! 5% são apenas 5 partes de 100: ache 10% de 160 (= 16) e pegue a metade (= 8).'
        },
        {
            id: 9,
            categoria: 'Descobrindo a Taxa (%)',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 72,
                rotuloTopo: '18 acertos em um simulado de 25 questões',
                rotuloParte: '?%',
                rotuloTodo: 'Todo = 25 (100%)'
            }),
            respostaCorreta: 72,
            enunciado: 'Em um simulado com <strong>25 questões</strong>, Lucas acertou <strong>18 questões</strong>. Qual foi a <strong>porcentagem (%)</strong> de acertos de Lucas? (Digite apenas o número)',
            explicacaoAcerto: 'Exato! Levando de 25 para 100 (× 4), temos 18 × 4 = 72 partes de 100, ou seja, 72%!',
            dicaErro: 'Use (Parte ÷ Todo) × 100 = (18 ÷ 25) × 100, ou repare que 25 × 4 = 100 e multiplique 18 × 4!'
        },
        {
            id: 10,
            categoria: 'Taxa Percentual na Inspeção',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 15,
                rotuloTopo: '12 peças com defeito em um lote de 80 peças',
                rotuloParte: '?%',
                rotuloTodo: 'Lote = 80 (100%)'
            }),
            respostaCorreta: 15,
            enunciado: 'Na inspeção de um lote com <strong>80 peças</strong>, foram encontradas <strong>12 peças</strong> com defeito. Quantos <strong>por cento (%)</strong> do lote apresentaram defeito?',
            explicacaoAcerto: 'Muito bem! (12 ÷ 80) × 100 = 1200 ÷ 80 = 15%!',
            dicaErro: 'Multiplique a parte por 100 e divida pelo total do lote: (12 × 100) ÷ 80 = 1200 ÷ 80!'
        },
        {
            id: 11,
            categoria: 'Proporção na Malha de 100',
            modo: 'construtor',
            tipoConstrutor: 'malha100',
            partesInicial: 30,
            partesAlvo: 60,
            dicaConstrutor: 'Se a cada 5 árvores 3 são macieiras, em 100 árvores (20 grupos de 5) quantas serão?',
            enunciado: 'Em um pomar, <strong>3 a cada 5 árvores</strong> são macieiras. Pinte na <strong>malha de 100 partes</strong> a porcentagem correspondente de macieiras nesse pomar:',
            explicacaoAcerto: 'Brilhante! 3 em cada 5 equivale a (3 ÷ 5) × 100 = 60 partes em 100, ou seja, 60%!',
            dicaErro: 'Como 100 contém 20 grupos de 5 (5 × 20 = 100), multiplique 3 × 20 para descobrir quantas partes de 100 pintar!'
        },
        {
            id: 12,
            categoria: 'Descobrindo o Todo (100%)',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 30,
                rotuloTopo: '30% da estante = 27 livros de aventura',
                rotuloParte: '30% = 27',
                rotuloTodo: '100% = ?'
            }),
            respostaCorreta: 90,
            enunciado: 'Em uma estante, há <strong>27 livros</strong> de aventura, e essa quantidade representa exatamente <strong>30%</strong> do total de livros. Quantos livros há ao todo (<strong>100%</strong>) na estante?',
            explicacaoAcerto: 'Perfeito! Se 30% = 27 livros, dividindo por 3 achamos 10% = 9 livros, e multiplicando por 10 achamos 100% = 90 livros!',
            dicaErro: 'Não calcule 30% de 27! Aqui 27 já é os 30%. Divida 27 por 3 para achar quanto vale 10% (= 9) e multiplique por 10 para chegar aos 100%!'
        },
        {
            id: 13,
            categoria: 'Preço Final com Desconto',
            modo: 'teclado',
            svgQuadro: svgEtiquetaPreco({
                precoOriginal: 180,
                modo: 'desconto',
                taxa: 25,
                ocultarFinal: true
            }),
            respostaCorreta: 135,
            enunciado: 'Um fone de ouvido custa <strong>R$ 180</strong> e está com <strong>25% de desconto</strong> à vista. Qual é o <strong>preço final pago</strong> (em reais) com o desconto?',
            explicacaoAcerto: 'Correto! 25% de 180 é 180 ÷ 4 = R$ 45 de desconto, então o valor pago é 180 − 45 = R$ 135!',
            dicaErro: 'Calcule primeiro o desconto de 25% (180 ÷ 4 = 45) e subtraia do preço original: 180 − 45 (atenção: a questão pede o preço pago, não o desconto!).'
        },
        {
            id: 14,
            categoria: 'Valor com Acréscimo',
            modo: 'teclado',
            svgQuadro: svgEtiquetaPreco({
                precoOriginal: 250,
                modo: 'acrescimo',
                taxa: 12,
                ocultarFinal: true
            }),
            respostaCorreta: 280,
            enunciado: 'A mensalidade de um curso custava <strong>R$ 250</strong> e passou por um <strong>reajuste (acréscimo) de 12%</strong>. Qual passou a ser o <strong>novo valor</strong> (em reais) da mensalidade?',
            explicacaoAcerto: 'Excelente! 12% de 250 = (12 × 250) ÷ 100 = R$ 30 de aumento → 250 + 30 = R$ 280!',
            dicaErro: 'Calcule o aumento de 12% sobre 250: (12 × 250) ÷ 100 = 30. Depois some ao valor inicial: 250 + 30!'
        },
        {
            id: 15,
            categoria: 'Fator Multiplicativo',
            modo: 'multipla',
            enunciado: 'Para calcular em uma única multiplicação um <strong>desconto de 18%</strong> e, em outra conta, um <strong>acréscimo de 35%</strong> sobre um preço P, por quais fatores devemos multiplicar P, respectivamente?',
            opcoes: [
                'Multiplicar por 0,18 no desconto e por 0,35 no acréscimo',
                'Multiplicar por 0,82 no desconto (100% − 18% = 82%) e por 1,35 no acréscimo (100% + 35% = 135%)',
                'Multiplicar por 1,18 no desconto e por 0,65 no acréscimo',
                'Multiplicar por 8,2 no desconto e por 13,5 no acréscimo'
            ],
            respostaCorreta: 'Multiplicar por 0,82 no desconto (100% − 18% = 82%) e por 1,35 no acréscimo (100% + 35% = 135%)',
            explicacaoAcerto: 'Certíssimo! Tirando 18 partes de 100 sobram 82% (× 0,82); somando 35 partes a 100 ficamos com 135% (× 1,35)!',
            dicaErro: 'Multiplicar por 0,18 acha só o desconto, não o valor final! No desconto fazemos 100% − 18% = 82% (0,82), e no acréscimo 100% + 35% = 135% (1,35).'
        },
        {
            id: 16,
            categoria: 'Calibrando uma Promoção',
            modo: 'construtor',
            tipoConstrutor: 'etiqueta',
            precoBase: 200,
            modoInicial: 'desconto',
            taxaInicial: 15,
            modoAlvo: 'desconto',
            taxaAlvo: 35,
            dicaConstrutor: 'De R$ 200 para R$ 130 o preço caiu R$ 70. Quantos % R$ 70 representa de R$ 200?',
            enunciado: 'Um produto de <strong>R$ 200</strong> precisa ficar com preço final de <strong>R$ 130</strong> na vitrine. Ajuste a operação e a <strong>porcentagem (%)</strong> da etiqueta acima para atingir exatamente R$ 130:',
            explicacaoAcerto: 'Perfeito! Um desconto de 35% sobre R$ 200 retira R$ 70 (35 × 2) e deixa o preço final em R$ 130!',
            dicaErro: 'Para cair de R$ 200 para R$ 130 precisamos de um Desconto de R$ 70. Como cada 1% de 200 vale R$ 2, divida 70 por 2 para encontrar a taxa!'
        },
        {
            id: 17,
            categoria: 'Descobrindo o % de Desconto',
            modo: 'teclado',
            svgQuadro: svgEtiquetaPreco({
                precoOriginal: 120,
                modo: 'desconto',
                taxa: 25,
                ocultarTaxa: true,
                valorFinalForcado: 90
            }),
            respostaCorreta: 25,
            enunciado: 'Uma mochila que custava <strong>R$ 120</strong> foi vendida na promoção por <strong>R$ 90</strong>. De quantos <strong>por cento (%)</strong> foi o desconto aplicado?',
            explicacaoAcerto: 'Muito bem! O desconto em reais foi 120 − 90 = R$ 30. Comparando com o original 120: (30 ÷ 120) × 100 = 25%!',
            dicaErro: 'Passo 1: ache o valor economizado (120 − 90 = R$ 30). Passo 2: veja quantos % 30 representa do preço original 120 fazendo (30 × 100) ÷ 120!'
        },
        {
            id: 18,
            categoria: 'Porcentagem Acima de 100%',
            modo: 'teclado',
            svgQuadro: svgBarraPorcentagem({
                percentual: 150,
                rotuloTopo: 'Meta (100%) = 60 cestas • Atingido = 150%',
                rotuloParte: '150% = ? cestas',
                rotuloTodo: '100% = 60'
            }),
            respostaCorreta: 90,
            enunciado: 'Uma campanha solidária tinha como meta arrecadar <strong>60 cestas básicas</strong> (<strong>100%</strong>), mas superou o esperado e atingiu <strong>150% da meta</strong>! Quantas cestas foram arrecadadas?',
            explicacaoAcerto: 'Excelente! 150% = 100% (60 cestas) + 50% (30 cestas) = 90 cestas arrecadadas!',
            dicaErro: '150% corresponde ao total inteiro (100% = 60) mais a metade dele (50% = 30). Some 60 + 30!'
        },
        {
            id: 19,
            categoria: 'Aumento Seguido de Desconto',
            modo: 'multipla',
            svgQuadro: svgSucessivas({
                inicial: 100,
                t1: 20,
                t2: -20
            }),
            enunciado: 'Um item de <strong>R$ 100</strong> sobe <strong>20%</strong> (indo para R$ 120) e em seguida recebe <strong>20% de desconto</strong>. Por que o preço final termina em <strong>R$ 96</strong> em vez de voltar para R$ 100?',
            opcoes: [
                'Porque houve erro na subtração: 120 − 20 deveria dar 100',
                'Porque os 20% de desconto são calculados sobre o novo total maior de R$ 120 (retirando R$ 24), e não sobre os R$ 100 iniciais',
                'Porque descontos valem sempre o dobro dos aumentos',
                'Porque 20% significa sempre subtrair 24 reais de qualquer preço'
            ],
            respostaCorreta: 'Porque os 20% de desconto são calculados sobre o novo total maior de R$ 120 (retirando R$ 24), e não sobre os R$ 100 iniciais',
            explicacaoAcerto: 'Exato! Na 2ª etapa o novo 100% é R$ 120, e 20% de 120 vale R$ 24 (maior que os R$ 20 do aumento inicial), levando a 120 − 24 = R$ 96!',
            dicaErro: 'Repare na base de cada porcentagem: +20% de 100 soma R$ 20, mas −20% de 120 retira R$ 24!'
        },
        {
            id: 20,
            categoria: 'Desafio Final: Descontos Sucessivos',
            modo: 'teclado',
            svgQuadro: svgSucessivas({
                inicial: 200,
                t1: -20,
                t2: -10,
                ocultarFinal: true
            }),
            respostaCorreta: 144,
            enunciado: 'Desafio Final! Um patinete de <strong>R$ 200</strong> entra em liquidação com <strong>20% de desconto</strong> e, pagando no PIX, o cliente ganha <strong>mais 10% de desconto</strong> sobre o valor já reduzido. Qual é o <strong>preço final no PIX</strong> (em reais)?',
            explicacaoAcerto: 'Parabéns! Após −20%, R$ 200 cai para R$ 160; depois −10% de 160 retira R$ 16, fechando em 160 − 16 = R$ 144! Você concluiu o Módulo 12: Porcentagem!',
            dicaErro: 'Não some 20% + 10% = 30%! Faça etapa por etapa: 1) tire 20% de 200 (200 − 40 = 160); 2) tire 10% do novo valor 160 (160 − 16 = 144)!'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo12_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo12', lista, QUESTOES_MODULO12.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach((id) => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO12.some((q) => q.id === numId)) {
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
        partes: 20,
        modo: 'desconto',
        taxa: 15
    };

    function atualizarQuadroConstrutor(q) {
        if (!q || q.modo !== 'construtor' || !elQuadroVisual) return;

        if (q.tipoConstrutor === 'malha100') {
            const p = estadoConstrutorEx.partes;
            elQuadroVisual.style.display = 'flex';
            elQuadroVisual.innerHTML = `
                <span class="quadro-visual-legenda">Malha de 100 partes (clique nos quadradinhos ou use os botões):</span>
                <div class="quadro-pct12-svg quadro-pct12-escuro">${svgMalha100(p, { clicavel: true })}</div>
            `;

            elQuadroVisual.querySelectorAll('[data-celula-svg]').forEach((rect) => {
                rect.addEventListener('click', () => {
                    const num = Number(rect.getAttribute('data-celula-svg'));
                    estadoConstrutorEx.partes = (estadoConstrutorEx.partes === 1 && num === 1) ? 0 : num;
                    const visor = elConstrutorControles ? elConstrutorControles.querySelector('[data-visor-malha]') : null;
                    if (visor) visor.textContent = `${estadoConstrutorEx.partes}%`;
                    tocarSom('clique');
                    atualizarQuadroConstrutor(q);
                });
            });

            if (elConstrutorStatus) {
                elConstrutorStatus.innerHTML = `Pintadas: <strong>${p} de 100 partes (${p}%)</strong>`;
            }
        } else if (q.tipoConstrutor === 'etiqueta') {
            const { modo, taxa } = estadoConstrutorEx;
            const ehDesc = modo === 'desconto';
            const precoFinal = (q.precoBase * (ehDesc ? 100 - taxa : 100 + taxa)) / 100;
            elQuadroVisual.style.display = 'flex';
            elQuadroVisual.innerHTML = `
                <span class="quadro-visual-legenda">Etiqueta em calibragem:</span>
                <div class="quadro-pct12-svg quadro-pct12-escuro">${svgEtiquetaPreco({
                    precoOriginal: q.precoBase,
                    modo,
                    taxa
                })}</div>
            `;
            if (elConstrutorStatus) {
                elConstrutorStatus.innerHTML = `${ehDesc ? 'Desconto' : 'Acréscimo'} de <strong>${taxa}%</strong> → Preço atual: <strong>R$ ${formatarNumeroBR(precoFinal)}</strong>`;
            }
        }
    }

    function montarPainelConstrutor(q) {
        if (!elConstrutorControles) return;
        elConstrutorControles.innerHTML = '';

        if (q.tipoConstrutor === 'malha100') {
            estadoConstrutorEx.partes = q.partesInicial;
            const div = document.createElement('div');
            div.className = 'pct12-controle-item';
            div.innerHTML = `
                <span>Partes pintadas (de 100)</span>
                <div class="pct12-controle-btns">
                    <button type="button" class="btn-pct12-passo" data-d="-10" aria-label="Diminuir 10 partes">-10</button>
                    <button type="button" class="btn-pct12-fixo" data-d="-1" aria-label="Diminuir 1 parte">-</button>
                    <strong data-visor-malha="1">${estadoConstrutorEx.partes}%</strong>
                    <button type="button" class="btn-pct12-fixo" data-d="1" aria-label="Aumentar 1 parte">+</button>
                    <button type="button" class="btn-pct12-passo" data-d="10" aria-label="Aumentar 10 partes">+10</button>
                </div>
            `;
            const visor = div.querySelector('strong');
            div.querySelectorAll('button').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const novo = Math.max(0, Math.min(100, estadoConstrutorEx.partes + Number(btn.dataset.d)));
                    if (novo === estadoConstrutorEx.partes) {
                        tocarSom('erro');
                        return;
                    }
                    estadoConstrutorEx.partes = novo;
                    if (visor) visor.textContent = `${novo}%`;
                    tocarSom('clique');
                    atualizarQuadroConstrutor(q);
                });
            });
            elConstrutorControles.appendChild(div);
        } else if (q.tipoConstrutor === 'etiqueta') {
            estadoConstrutorEx.modo = q.modoInicial;
            estadoConstrutorEx.taxa = q.taxaInicial;

            const divModo = document.createElement('div');
            divModo.className = 'pct12-controle-item';
            divModo.innerHTML = `
                <span>Operação</span>
                <div class="pct12-pills">
                    <button type="button" class="btn-pct12-pill ativo" data-modo="desconto">Desconto (−)</button>
                    <button type="button" class="btn-pct12-pill" data-modo="acrescimo">Acréscimo (+)</button>
                </div>
            `;
            divModo.querySelectorAll('.btn-pct12-pill').forEach((btn) => {
                btn.addEventListener('click', () => {
                    estadoConstrutorEx.modo = btn.dataset.modo;
                    divModo.querySelectorAll('.btn-pct12-pill').forEach((b) => b.classList.toggle('ativo', b === btn));
                    tocarSom('clique');
                    atualizarQuadroConstrutor(q);
                });
            });

            const divTaxa = document.createElement('div');
            divTaxa.className = 'pct12-controle-item';
            divTaxa.innerHTML = `
                <span>Taxa (%)</span>
                <div class="pct12-controle-btns">
                    <button type="button" class="btn-pct12-fixo" data-d="-5" aria-label="Diminuir taxa em 5 por cento">-</button>
                    <strong>${estadoConstrutorEx.taxa}%</strong>
                    <button type="button" class="btn-pct12-fixo" data-d="5" aria-label="Aumentar taxa em 5 por cento">+</button>
                </div>
            `;
            const visorTaxa = divTaxa.querySelector('strong');
            divTaxa.querySelectorAll('.btn-pct12-fixo').forEach((btn) => {
                btn.addEventListener('click', () => {
                    const novo = estadoConstrutorEx.taxa + Number(btn.dataset.d);
                    if (novo < 5 || novo > 60) {
                        tocarSom('erro');
                        return;
                    }
                    estadoConstrutorEx.taxa = novo;
                    if (visorTaxa) visorTaxa.textContent = `${novo}%`;
                    tocarSom('clique');
                    atualizarQuadroConstrutor(q);
                });
            });

            elConstrutorControles.appendChild(divModo);
            elConstrutorControles.appendChild(divTaxa);
        }

        atualizarQuadroConstrutor(q);
    }

    if (btnResetarConstrutor) {
        btnResetarConstrutor.addEventListener('click', () => {
            const q = QUESTOES_MODULO12[indiceQuestaoAtual];
            if (!q || q.modo !== 'construtor') return;
            montarPainelConstrutor(q);
            tocarSom('clique');
            mostrarAvisoLateral('Painel Reiniciado', 'Os valores voltaram ao estado inicial da questão.');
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

        teclas.forEach((t) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.textContent = t;
            btn.classList.add('tecla-virtual');
            if (t === ',' || t === '⌫') {
                btn.classList.add('tecla-acao');
            }
            if (t === '⌫') {
                btn.setAttribute('aria-label', 'Apagar');
            }

            btn.addEventListener('click', () => {
                if (t === '⌫') {
                    elInputResposta.value = elInputResposta.value.slice(0, -1);
                } else if (t === ',') {
                    if (!elInputResposta.value.includes(',') && !elInputResposta.value.includes('.')) {
                        elInputResposta.value = elInputResposta.value === '' ? '0,' : elInputResposta.value + ',';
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
        QUESTOES_MODULO12.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO12.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO12.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO12.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO12.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 12!</h3>
                    <p>Você dominou porcentagem como partes de 100, atalhos mentais, descontos, acréscimos e taxas sucessivas!</p>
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
        const q = QUESTOES_MODULO12[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO12.length}`;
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
                    <span class="quadro-visual-legenda">Representação visual:</span>
                    <div class="quadro-pct12-svg quadro-pct12-escuro">${q.svgQuadro}</div>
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
            if (elConstrutorDica) elConstrutorDica.textContent = q.dicaConstrutor || 'Ajuste os controles abaixo!';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO12.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO12.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO12.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderConstrutor) {
        btnResponderConstrutor.addEventListener('click', () => {
            const q = QUESTOES_MODULO12[indiceQuestaoAtual];
            if (!q || q.modo !== 'construtor') return;

            if (q.tipoConstrutor === 'malha100') {
                const p = estadoConstrutorEx.partes;
                if (p === q.partesAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `${p} partes de 100 (${p}%)`,
                        `Você deixou <strong>${p}</strong> quadradinhos pintados e <strong>${100 - p}</strong> sem pintar.`
                    );
                }
            } else if (q.tipoConstrutor === 'etiqueta') {
                const { modo, taxa } = estadoConstrutorEx;
                const ehDesc = modo === 'desconto';
                const precoAtual = (q.precoBase * (ehDesc ? 100 - taxa : 100 + taxa)) / 100;
                if (modo === q.modoAlvo && taxa === q.taxaAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `${ehDesc ? 'Desconto' : 'Acréscimo'} de ${taxa}%`,
                        `Com essa configuração, o preço final está em <strong>R$ ${formatarNumeroBR(precoAtual)}</strong> (o objetivo é R$ 130).`
                    );
                }
            }
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO12[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const bruto = elInputResposta ? elInputResposta.value.trim().replace(/%/g, '').replace(/\s+/g, '') : '';
            if (bruto === '' || bruto === ',') {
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
            if (indiceQuestaoAtual < QUESTOES_MODULO12.length - 1) {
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
