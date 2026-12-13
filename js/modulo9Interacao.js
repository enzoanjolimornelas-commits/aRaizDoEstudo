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
        return Number(num).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
    }

    function fracaoQ(cima, baixo) {
        return `<span class="frac-q"><span>${cima}</span><span>${baixo}</span></span>`;
    }

    function raizQ(dentro) {
        return `<span class="rad-q"><span>√</span><span>${dentro}</span></span>`;
    }

    function formatarEquacao2Grau(a, b, c) {
        if (a === 0 && b === 0 && c === 0) return '0 = 0';
        const partes = [];
        if (a !== 0) {
            if (a === 1) partes.push('x²');
            else if (a === -1) partes.push('−x²');
            else partes.push(`${a < 0 ? '−' + Math.abs(a) : a}x²`);
        }
        if (b !== 0) {
            const absB = Math.abs(b) === 1 ? 'x' : `${Math.abs(b)}x`;
            if (partes.length === 0) partes.push(b < 0 ? `−${absB}` : absB);
            else partes.push(b < 0 ? `− ${absB}` : `+ ${absB}`);
        }
        if (c !== 0) {
            if (partes.length === 0) partes.push(c < 0 ? `−${Math.abs(c)}` : `${c}`);
            else partes.push(c < 0 ? `− ${Math.abs(c)}` : `+ ${c}`);
        }
        return `${partes.join(' ')} = 0`;
    }

    const elSeletorIdCoef = document.getElementById('seletor-id-coef');
    const elVisorIdCoef = document.getElementById('visor-id-coef');
    if (elSeletorIdCoef && elVisorIdCoef) {
        const exemplosId = [
            { rotulo: 'x² − 5x + 6 = 0', a: 1, b: -5, c: 6, tipo: 'Equação Completa (a, b e c são diferentes de zero).' },
            { rotulo: 'x² − 16 = 0', a: 1, b: 0, c: -16, tipo: 'Equação Incompleta (falta o termo bx: b = 0).' },
            { rotulo: '2x² − 8x = 0', a: 2, b: -8, c: 0, tipo: 'Equação Incompleta (falta o termo independente: c = 0).' },
            { rotulo: '−x² + 4x − 4 = 0', a: -1, b: 4, c: -4, tipo: 'Equação Completa (note que −x² significa a = −1!).' }
        ];

        function mostrarIdCoef(idx) {
            const ex = exemplosId[idx];
            elSeletorIdCoef.querySelectorAll('.btn-quad-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elVisorIdCoef.innerHTML = `
                <div><strong>a = ${ex.a}</strong> &nbsp;|&nbsp; <strong>b = ${ex.b}</strong> &nbsp;|&nbsp; <strong>c = ${ex.c}</strong></div>
                <div>${ex.tipo}</div>
            `;
        }

        exemplosId.forEach((ex, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-quad-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = ex.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarIdCoef(idx);
            });
            elSeletorIdCoef.appendChild(btn);
        });
        mostrarIdCoef(0);
    }

    const elGeoSvg = document.getElementById('geo-bhaskara-svg');
    const elGeoExplicacao = document.getElementById('geo-explicacao-caixa');
    const botoesModoGeo = document.querySelectorAll('[data-modo-geo]');
    const botoesEtapaGeo = document.querySelectorAll('[data-etapa-geo]');
    let modoGeo = 'numerico';
    let etapaGeo = 1;

    function renderizarProvaGeometrica() {
        if (!elGeoSvg || !elGeoExplicacao) return;

        const ehNum = modoGeo === 'numerico';
        const rotLadoRet = ehNum ? '6' : 'b/a';
        const rotAreaRet = ehNum ? '6x' : '(b/a)x';
        const rotMeiaTira = ehNum ? '3' : 'b/2a';
        const rotAreaTira = ehNum ? '3x' : '(b/2a)x';
        const rotAreaCanto = ehNum ? '9' : 'b²/4a²';

        let svgHTML = `
            <text x="102" y="22" text-anchor="middle" font-family="Courier Prime, monospace" font-size="13" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">x</text>
            <text x="24" y="98" text-anchor="middle" font-family="Courier Prime, monospace" font-size="13" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">x</text>
            <rect x="42" y="32" width="120" height="120" rx="4" fill="#3A5A40" stroke="#3E2723" stroke-width="2.5" class="svg-quad-x2"/>
            <text x="102" y="98" text-anchor="middle" font-family="Courier Prime, monospace" font-size="18" font-weight="bold" fill="#F5F5DC" class="svg-texto-quad">x²</text>
        `;

        if (etapaGeo === 1) {
            svgHTML += `
                <text x="216" y="22" text-anchor="middle" font-family="Courier Prime, monospace" font-size="13" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">${rotLadoRet}</text>
                <rect x="166" y="32" width="100" height="120" rx="4" fill="#8b572a" stroke="#3E2723" stroke-width="2.5" class="svg-tira-bx"/>
                <text x="216" y="98" text-anchor="middle" font-family="Courier Prime, monospace" font-size="15" font-weight="bold" fill="#FFFDF7" class="svg-texto-tira">${rotAreaRet}</text>
            `;
        } else if (etapaGeo === 2) {
            svgHTML += `
                <text x="189" y="22" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">${rotMeiaTira}</text>
                <rect x="164" y="32" width="50" height="120" rx="3" fill="#8b572a" stroke="#3E2723" stroke-width="2.5" class="svg-tira-bx"/>
                <text x="189" y="97" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#FFFDF7" class="svg-texto-tira">${rotAreaTira}</text>

                <text x="20" y="183" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">${rotMeiaTira}</text>
                <rect x="42" y="154" width="120" height="50" rx="3" fill="#8b572a" stroke="#3E2723" stroke-width="2.5" class="svg-tira-bx"/>
                <text x="102" y="184" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#FFFDF7" class="svg-texto-tira">${rotAreaTira}</text>

                <rect x="164" y="154" width="50" height="50" rx="3" fill="none" stroke="#c1121f" stroke-width="2.5" stroke-dasharray="5,4" class="svg-canto-vazio"/>
                <text x="189" y="185" text-anchor="middle" font-family="Courier Prime, monospace" font-size="16" font-weight="bold" fill="#c1121f" class="svg-canto-interrogacao">?</text>
            `;
        } else {
            svgHTML += `
                <text x="189" y="22" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">${rotMeiaTira}</text>
                <rect x="164" y="32" width="50" height="120" rx="2" fill="#8b572a" stroke="#3E2723" stroke-width="2" class="svg-tira-bx"/>
                <text x="189" y="97" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#FFFDF7" class="svg-texto-tira">${rotAreaTira}</text>

                <text x="20" y="183" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">${rotMeiaTira}</text>
                <rect x="42" y="154" width="120" height="50" rx="2" fill="#8b572a" stroke="#3E2723" stroke-width="2" class="svg-tira-bx"/>
                <text x="102" y="184" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12" font-weight="bold" fill="#FFFDF7" class="svg-texto-tira">${rotAreaTira}</text>

                <rect x="164" y="154" width="50" height="50" rx="2" fill="#e9c46a" stroke="#3E2723" stroke-width="2.5" class="svg-canto-fechado"/>
                <text x="189" y="183" text-anchor="middle" font-family="Courier Prime, monospace" font-size="11.5" font-weight="bold" fill="#1F1F1F" class="svg-texto-escuro">${rotAreaCanto}</text>

                <rect x="40" y="30" width="176" height="176" rx="5" fill="none" stroke="#344E41" stroke-width="3" class="svg-moldura-total"/>
                <text x="128" y="228" text-anchor="middle" font-family="Courier Prime, monospace" font-size="12.5" font-weight="bold" fill="#344E41" class="svg-rotulo-externo">Lado total = x + ${rotMeiaTira}</text>
            `;
        }

        elGeoSvg.innerHTML = svgHTML;

        if (ehNum) {
            if (etapaGeo === 1) {
                elGeoExplicacao.innerHTML = `
                    <h3>Etapa 1: Transformando a equação em áreas</h3>
                    <p>Em <strong>x<sup>2</sup> + 6x = 16</strong>, desenhamos um quadrado de lado <strong>x</strong> (área <strong>x<sup>2</sup></strong>) e um retângulo de lados <strong>x</strong> e <strong>6</strong> (área <strong>6x</strong>).</p>
                    <div class="geo-formula-destaque">Área somada = x² + 6x = 16</div>
                    <p>Mas essa figura ainda não é um quadrado único! Clique em <strong>2. Dividir retângulo</strong> para reorganizá-la.</p>
                `;
            } else if (etapaGeo === 2) {
                elGeoExplicacao.innerHTML = `
                    <h3>Etapa 2: Cortar o retângulo em duas tiras iguais</h3>
                    <p>Dividimos o retângulo de largura <strong>6</strong> ao meio: duas tiras de largura <strong>3</strong> (área <strong>3x</strong> cada). Colamos uma à direita e outra embaixo do quadrado <strong>x<sup>2</sup></strong>!</p>
                    <div class="geo-formula-destaque">x² + 3x + 3x = 16 &nbsp;(falta o canto 3 × 3!)</div>
                    <p>Repare no tracejado: falta apenas um quadradinho de lado <strong>3</strong> para fechar um quadrado perfeito!</p>
                `;
            } else {
                elGeoExplicacao.innerHTML = `
                    <h3>Etapa 3: Completar o quadrado nos dois lados!</h3>
                    <p>O quadradinho do canto mede <strong>3 × 3 = 9</strong>. Somamos <strong>+9</strong> à figura e ao outro lado da igualdade (16 + 9 = 25), formando um quadrado perfeito de lado <strong>x + 3</strong>:</p>
                    <div class="geo-formula-destaque">(x + 3)² = 25 ⇒ x + 3 = ±5 ⇒ x₁ = 2 e x₂ = −8</div>
                    <p>Agora mude no topo para <strong>Caso Geral: ax² + bx + c = 0</strong> e veja a Fórmula de Bhaskara nascer do mesmo desenho!</p>
                `;
            }
        } else {
            if (etapaGeo === 1) {
                elGeoExplicacao.innerHTML = `
                    <h3>Etapa 1 (Geral): Isolando e dividindo por a</h3>
                    <p>De <strong>ax<sup>2</sup> + bx + c = 0</strong>, passamos c para a direita e dividimos por <strong>a</strong>: obtemos um quadrado de área <strong>x<sup>2</sup></strong> e um retângulo de largura <strong>b/a</strong>.</p>
                    <div class="geo-formula-destaque">x² + (b/a)x = −c/a</div>
                `;
            } else if (etapaGeo === 2) {
                elGeoExplicacao.innerHTML = `
                    <h3>Etapa 2 (Geral): Duas tiras de largura b/(2a)</h3>
                    <p>A metade de <strong>b/a</strong> é <strong>b/(2a)</strong>! Colocamos uma tira <strong>(b/2a)x</strong> à direita e outra embaixo. Falta um quadradinho no canto de lado <strong>b/(2a)</strong>!</p>
                    <div class="geo-formula-destaque">Área que falta no canto = (b / 2a)² = b² / 4a²</div>
                `;
            } else {
                elGeoExplicacao.innerHTML = `
                    <h3>Etapa 3 (Geral): Nasce a Fórmula de Bhaskara!</h3>
                    <p>Somando o canto <strong>b<sup>2</sup>/(4a<sup>2</sup>)</strong> aos dois lados, o grande quadrado de lado <strong>x + b/(2a)</strong> tem área <strong>(b<sup>2</sup> − 4ac) / (4a<sup>2</sup>)</strong>:</p>
                    <div class="geo-formula-destaque">(x + b/2a)² = (b² − 4ac) / 4a² ⇒ x = (−b ± √Δ) / 2a</div>
                    <p>O famoso <strong>Δ = b<sup>2</sup> − 4ac</strong> e o denominador <strong>2a</strong> vêm diretamente da área e da raiz desse quadrado!</p>
                `;
            }
        }
    }

    if (elGeoSvg) {
        botoesModoGeo.forEach(btn => {
            btn.addEventListener('click', () => {
                modoGeo = btn.dataset.modoGeo;
                botoesModoGeo.forEach(b => b.classList.toggle('ativo', b === btn));
                tocarSom('clique');
                renderizarProvaGeometrica();
            });
        });
        botoesEtapaGeo.forEach(btn => {
            btn.addEventListener('click', () => {
                etapaGeo = Number(btn.dataset.etapaGeo);
                botoesEtapaGeo.forEach(b => b.classList.toggle('ativo', b === btn));
                tocarSom(etapaGeo === 3 ? 'acerto' : 'passo');
                renderizarProvaGeometrica();
            });
        });
        renderizarProvaGeometrica();
    }

    const PASSOS_PROVA_ALGEBRICA = [
        {
            eq: 'ax<sup>2</sup> + bx + c = 0 &nbsp;(a ≠ 0)',
            motivo: '1. Partimos da equação geral completa do 2º grau.'
        },
        {
            eq: 'ax<sup>2</sup> + bx = −c',
            motivo: '2. Subtraímos c dos dois membros para isolar os termos com x.'
        },
        {
            eq: `x<sup>2</sup> + ${fracaoQ('b', 'a')}x = −${fracaoQ('c', 'a')}`,
            motivo: '3. Dividimos os dois membros por a (possível porque a ≠ 0).'
        },
        {
            eq: `x<sup>2</sup> + ${fracaoQ('b', 'a')}x + ${fracaoQ('b<sup>2</sup>', '4a<sup>2</sup>')} = ${fracaoQ('b<sup>2</sup>', '4a<sup>2</sup>')} − ${fracaoQ('c', 'a')}`,
            motivo: '4. Somamos (b / 2a)² = b² / 4a² aos dois lados para completar o quadrado perfeito!'
        },
        {
            eq: `(x + ${fracaoQ('b', '2a')})<sup>2</sup> = ${fracaoQ('b<sup>2</sup> − 4ac', '4a<sup>2</sup>')}`,
            motivo: '5. Fatoramos o quadrado perfeito à esquerda e igualamos o denominador à direita (MMC = 4a²).'
        },
        {
            eq: `x + ${fracaoQ('b', '2a')} = ± ${fracaoQ(raizQ('Δ'), '2a')}`,
            motivo: '6. Chamamos Δ = b² − 4ac e extraímos a raiz quadrada dos dois lados (√(4a²) = 2a).'
        },
        {
            eq: `x = ${fracaoQ('−b ± ' + raizQ('Δ'), '2a')} &nbsp;(Δ = b<sup>2</sup> − 4ac)`,
            motivo: '7. Subtraímos b/(2a) dos dois lados e juntamos no denominador 2a: Fórmula de Bhaskara demonstrada!',
            final: true
        }
    ];

    const elProvaLista = document.getElementById('prova-alg-lista');
    const btnProvaPasso = document.getElementById('btn-prova-passo');
    const btnProvaTudo = document.getElementById('btn-prova-tudo');
    let qtdProvaVisivel = 1;

    function renderizarProvaAlgebrica() {
        if (!elProvaLista) return;
        elProvaLista.innerHTML = '';
        for (let i = 0; i < qtdProvaVisivel; i++) {
            const item = PASSOS_PROVA_ALGEBRICA[i];
            const div = document.createElement('div');
            div.className = 'prova-passo-linha' + (item.final ? ' passo-final-bhaskara' : '');
            div.innerHTML = `
                <div class="prova-equacao-col">${item.eq}</div>
                <div class="prova-motivo-col">${item.motivo}</div>
            `;
            elProvaLista.appendChild(div);
        }
        if (btnProvaPasso) {
            btnProvaPasso.textContent = qtdProvaVisivel >= PASSOS_PROVA_ALGEBRICA.length
                ? 'Recomeçar demonstração'
                : `Próximo passo (${qtdProvaVisivel}/${PASSOS_PROVA_ALGEBRICA.length})`;
        }
    }

    if (elProvaLista) {
        renderizarProvaAlgebrica();
        if (btnProvaPasso) {
            btnProvaPasso.addEventListener('click', () => {
                if (qtdProvaVisivel >= PASSOS_PROVA_ALGEBRICA.length) {
                    qtdProvaVisivel = 1;
                    tocarSom('clique');
                } else {
                    qtdProvaVisivel++;
                    tocarSom(qtdProvaVisivel === PASSOS_PROVA_ALGEBRICA.length ? 'acerto' : 'passo');
                }
                renderizarProvaAlgebrica();
            });
        }
        if (btnProvaTudo) {
            btnProvaTudo.addEventListener('click', () => {
                qtdProvaVisivel = PASSOS_PROVA_ALGEBRICA.length;
                tocarSom('acerto');
                renderizarProvaAlgebrica();
            });
        }
    }

    const elLabPresets = document.getElementById('lab-presets');
    const elLabA = document.getElementById('lab-val-a');
    const elLabB = document.getElementById('lab-val-b');
    const elLabC = document.getElementById('lab-val-c');
    const elLabSaida = document.getElementById('lab-passos-saida');
    const elLabSvg = document.getElementById('lab-parabola-svg');
    let labA = 1;
    let labB = -5;
    let labC = 6;

    function desenharParabolaLab(a, b, c, delta) {
        if (!elLabSvg) return;
        const w = 240;
        const h = 175;
        const eixoY = 105;
        const xv = -b / (2 * a);
        const yv = a * xv * xv + b * xv + c;
        const spanX = 5.5;
        const xMin = xv - spanX;
        const xMax = xv + spanX;
        const escalaY = 7;

        const mapX = (x) => ((x - xMin) / (xMax - xMin)) * (w - 24) + 12;
        const mapY = (y) => Math.max(8, Math.min(h - 8, eixoY - y * escalaY));

        const pts = [];
        for (let s = 0; s <= 50; s++) {
            const x = xMin + (s / 50) * (xMax - xMin);
            const y = a * x * x + b * x + c;
            pts.push(`${mapX(x).toFixed(1)},${mapY(y).toFixed(1)}`);
        }

        let pontosRaizes = '';
        if (delta > 0) {
            const r1 = (-b - Math.sqrt(delta)) / (2 * a);
            const r2 = (-b + Math.sqrt(delta)) / (2 * a);
            pontosRaizes = `
                <circle cx="${mapX(r1).toFixed(1)}" cy="${eixoY}" r="5" fill="#588157" stroke="#3E2723" stroke-width="2" class="svg-ponto-raiz"/>
                <circle cx="${mapX(r2).toFixed(1)}" cy="${eixoY}" r="5" fill="#588157" stroke="#3E2723" stroke-width="2" class="svg-ponto-raiz"/>
            `;
        } else if (delta === 0) {
            const r = -b / (2 * a);
            pontosRaizes = `<circle cx="${mapX(r).toFixed(1)}" cy="${eixoY}" r="5.5" fill="#c68b45" stroke="#3E2723" stroke-width="2" class="svg-ponto-raiz"/>`;
        }

        elLabSvg.innerHTML = `
            <line x1="10" y1="${eixoY}" x2="${w - 10}" y2="${eixoY}" stroke="#3E2723" stroke-width="2" class="svg-eixo-x"/>
            <text x="${w - 14}" y="${eixoY - 6}" text-anchor="end" font-family="Courier Prime, monospace" font-size="10" font-weight="bold" fill="#3E2723" class="svg-rotulo-externo">eixo x</text>
            <polyline fill="none" stroke="#3A5A40" stroke-width="3" points="${pts.join(' ')}" class="svg-curva-parabola"/>
            <circle cx="${mapX(xv).toFixed(1)}" cy="${mapY(yv).toFixed(1)}" r="3.5" fill="#3E2723" class="svg-ponto-vertice"/>
            ${pontosRaizes}
        `;
    }

    function atualizarLabBhaskara() {
        if (!elLabSaida) return;
        if (elLabA) elLabA.textContent = String(labA);
        if (elLabB) elLabB.textContent = String(labB);
        if (elLabC) elLabC.textContent = String(labC);

        const delta = labB * labB - 4 * labA * labC;
        const bStr = labB < 0 ? `(${labB})` : `${labB}`;
        const aStr = labA < 0 ? `(${labA})` : `${labA}`;
        const cStr = labC < 0 ? `(${labC})` : `${labC}`;

        let conclusaoHTML = '';
        if (delta > 0) {
            const raizDelta = Math.sqrt(delta);
            const x1 = (-labB + raizDelta) / (2 * labA);
            const x2 = (-labB - raizDelta) / (2 * labA);
            conclusaoHTML = `
                <div><strong>Δ = ${delta} &gt; 0:</strong> Duas raízes reais diferentes!</div>
                <div>x₁ = <strong>${formatarNumeroBR(x1)}</strong> &nbsp;e&nbsp; x₂ = <strong>${formatarNumeroBR(x2)}</strong> (2 toques no eixo x)</div>
            `;
        } else if (delta === 0) {
            const xUnico = -labB / (2 * labA);
            conclusaoHTML = `
                <div><strong>Δ = 0:</strong> Uma única raiz real dupla!</div>
                <div>x = ${-labB} / ${2 * labA} = <strong>${formatarNumeroBR(xUnico)}</strong> (toca o eixo x em 1 ponto)</div>
            `;
        } else {
            conclusaoHTML = `
                <div><strong>Δ = ${delta} &lt; 0:</strong> Nenhuma raiz real!</div>
                <div>A parábola não encosta no eixo x (não há √(${delta}) nos números reais).</div>
            `;
        }

        elLabSaida.innerHTML = `
            <div><strong>Equação:</strong> ${formatarEquacao2Grau(labA, labB, labC)}</div>
            <div><strong>Discriminante:</strong> Δ = ${bStr}<sup>2</sup> − 4 · ${aStr} · ${cStr} = ${labB * labB} − (${4 * labA * labC}) = <strong>${delta}</strong></div>
            ${conclusaoHTML}
        `;

        desenharParabolaLab(labA, labB, labC, delta);
    }

    if (elLabSaida) {
        const presets = [
            { rotulo: 'Δ > 0 (x² − 5x + 6)', a: 1, b: -5, c: 6 },
            { rotulo: 'Δ = 0 (x² − 6x + 9)', a: 1, b: -6, c: 9 },
            { rotulo: 'Δ < 0 (x² + 2x + 5)', a: 1, b: 2, c: 5 },
            { rotulo: 'Incompleta (2x² − 8)', a: 2, b: 0, c: -8 }
        ];
        if (elLabPresets) {
            presets.forEach((p, idx) => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-quad-pill' + (idx === 0 ? ' ativo' : '');
                btn.textContent = p.rotulo;
                btn.addEventListener('click', () => {
                    labA = p.a;
                    labB = p.b;
                    labC = p.c;
                    elLabPresets.querySelectorAll('.btn-quad-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                    tocarSom('clique');
                    atualizarLabBhaskara();
                });
                elLabPresets.appendChild(btn);
            });
        }

        document.querySelectorAll('[data-lab-c]').forEach(btn => {
            btn.addEventListener('click', () => {
                const campo = btn.dataset.labC;
                const d = Number(btn.dataset.delta);
                if (campo === 'a') {
                    let novo = labA + d;
                    if (novo === 0) novo += d;
                    if (novo < -3 || novo > 3) { tocarSom('erro'); return; }
                    labA = novo;
                } else if (campo === 'b') {
                    const novo = labB + d;
                    if (novo < -8 || novo > 8) { tocarSom('erro'); return; }
                    labB = novo;
                } else {
                    const novo = labC + d;
                    if (novo < -12 || novo > 12) { tocarSom('erro'); return; }
                    labC = novo;
                }
                tocarSom('clique');
                atualizarLabBhaskara();
            });
        });

        atualizarLabBhaskara();
    }

    document.querySelectorAll('#checagem-modulo9 .checagem-item').forEach(item => {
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

    function criarPainelCoeficientes(container, opcoes = {}) {
        if (!container) return null;

        let a = 1;
        let b = 0;
        let c = 0;

        container.innerHTML = `
            <div class="controle-coef-item">
                <span>Coeficiente a (x²)</span>
                <div class="controle-coef-btns">
                    <button type="button" class="btn-coef-fixo" data-c="a" data-d="-1" aria-label="Diminuir a">-</button>
                    <strong data-v="a">1</strong>
                    <button type="button" class="btn-coef-fixo" data-c="a" data-d="1" aria-label="Aumentar a">+</button>
                </div>
            </div>
            <div class="controle-coef-item">
                <span>Coeficiente b (x)</span>
                <div class="controle-coef-btns">
                    <button type="button" class="btn-coef-fixo" data-c="b" data-d="-1" aria-label="Diminuir b">-</button>
                    <strong data-v="b">0</strong>
                    <button type="button" class="btn-coef-fixo" data-c="b" data-d="1" aria-label="Aumentar b">+</button>
                </div>
            </div>
            <div class="controle-coef-item">
                <span>Termo c (sozinho)</span>
                <div class="controle-coef-btns">
                    <button type="button" class="btn-coef-fixo" data-c="c" data-d="-1" aria-label="Diminuir c">-</button>
                    <strong data-v="c">0</strong>
                    <button type="button" class="btn-coef-fixo" data-c="c" data-d="1" aria-label="Aumentar c">+</button>
                </div>
            </div>
        `;

        const vA = container.querySelector('[data-v="a"]');
        const vB = container.querySelector('[data-v="b"]');
        const vC = container.querySelector('[data-v="c"]');

        function atualizar() {
            if (vA) vA.textContent = String(a);
            if (vB) vB.textContent = String(b);
            if (vC) vC.textContent = String(c);
            if (typeof opcoes.aoMudar === 'function') {
                opcoes.aoMudar(a, b, c);
            }
        }

        container.querySelectorAll('.btn-coef-fixo').forEach(btn => {
            btn.addEventListener('click', () => {
                const campo = btn.dataset.c;
                const d = Number(btn.dataset.d);
                if (campo === 'a') {
                    const novo = a + d;
                    if (novo < -6 || novo > 6) { tocarSom('erro'); return; }
                    a = novo;
                } else if (campo === 'b') {
                    const novo = b + d;
                    if (novo < -15 || novo > 15) { tocarSom('erro'); return; }
                    b = novo;
                } else {
                    const novo = c + d;
                    if (novo < -20 || novo > 20) { tocarSom('erro'); return; }
                    c = novo;
                }
                tocarSom('clique');
                atualizar();
            });
        });

        atualizar();

        return {
            obter: () => ({ a, b, c }),
            definir: (na, nb, nc) => {
                a = na;
                b = nb;
                c = nc;
                atualizar();
            }
        };
    }

    const QUESTOES_MODULO9 = [
        {
            id: 1,
            categoria: 'Identificando Coeficientes',
            modo: 'coeficientes',
            aCorreto: 1,
            bCorreto: -5,
            cCorreto: 6,
            quadroHTML: 'x<sup>2</sup> − 5x + 6 = 0',
            dicaCoef: 'Lembre-se do sinal negativo junto ao 5 e de que x² sozinho tem a = 1!',
            enunciado: 'Ajuste no painel os coeficientes <strong>a</strong>, <strong>b</strong> e <strong>c</strong> da equação completa <strong>x<sup>2</sup> − 5x + 6 = 0</strong>:',
            explicacaoAcerto: 'Perfeito! Como não há número escrito antes de x², a = 1; o termo −5x indica b = −5; e o termo independente é c = 6!',
            dicaErro: 'Em x² − 5x + 6 = 0: quem multiplica x² é a = 1; quem multiplica x é b = −5 (com o sinal de menos!); e o número sem x é c = 6.'
        },
        {
            id: 2,
            categoria: 'Coeficientes na Incompleta',
            modo: 'coeficientes',
            aCorreto: 3,
            bCorreto: 0,
            cCorreto: -12,
            quadroHTML: '3x<sup>2</sup> − 12 = 0',
            dicaCoef: 'Observe com atenção se existe algum termo acompanhando x (sem expoente 2)!',
            enunciado: 'Ajuste os coeficientes <strong>a</strong>, <strong>b</strong> e <strong>c</strong> da equação incompleta <strong>3x<sup>2</sup> − 12 = 0</strong>:',
            explicacaoAcerto: 'Exato! O 3 acompanha x² (a = 3), não há termo com x (b = 0) e −12 é o termo independente (c = −12)!',
            dicaErro: 'Cuidado para não colocar −12 no b! Como −12 não tem x, ele é o termo independente c = −12, enquanto b = 0.'
        },
        {
            id: 3,
            categoria: 'Condição do 2º Grau',
            modo: 'multipla',
            quadroHTML: 'ax<sup>2</sup> + bx + c = 0   (a ≠ 0)',
            enunciado: 'Na definição da equação do 2º grau <strong>ax<sup>2</sup> + bx + c = 0</strong>, por que o coeficiente <strong>a</strong> precisa ser obrigatoriamente <strong>diferente de zero</strong>?',
            opcoes: [
                'Porque a aparece no numerador e nunca podemos multiplicar por zero',
                'Porque se a fosse 0, o termo ax² sumiria (0 · x² = 0) e a equação deixaria de ser do 2º grau',
                'Porque b e c nunca podem valer zero',
                'Porque todo coeficiente precisa ser positivo'
            ],
            respostaCorreta: 'Porque se a fosse 0, o termo ax² sumiria (0 · x² = 0) e a equação deixaria de ser do 2º grau',
            explicacaoAcerto: 'Isso mesmo! Sem o termo x², sobraria apenas bx + c = 0 (1º grau). Além disso, na fórmula de Bhaskara dividimos por 2a!',
            dicaErro: 'Se a = 0, então 0 · x² = 0: o termo ao quadrado desaparece e a equação deixa de ser quadrática!'
        },
        {
            id: 4,
            categoria: 'Terreno Quadrado',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> = 49',
            respostaCorreta: 7,
            enunciado: 'Um terreno quadrado tem lado de medida <strong>x metros</strong> e área total de <strong>49 m<sup>2</sup></strong> (<strong>x<sup>2</sup> = 49</strong>). Qual é a medida <strong>x</strong> (em metros) do lado desse terreno?',
            explicacaoAcerto: 'Correto! As raízes de x² = 49 são +7 e −7; como comprimento é positivo, o lado mede 7 metros!',
            dicaErro: 'Extraia a raiz quadrada de 49: 7 × 7 = 49, logo a medida positiva do lado é 7 metros.'
        },
        {
            id: 5,
            categoria: 'Incompleta (b = 0)',
            modo: 'multipla',
            quadroHTML: '2x<sup>2</sup> − 18 = 0',
            enunciado: 'Resolvendo algebricamente a equação incompleta <strong>2x<sup>2</sup> − 18 = 0</strong>, quais são <strong>todas</strong> as suas raízes reais?',
            opcoes: [
                'Apenas x = 3',
                'x₁ = 9 e x₂ = −9',
                'x₁ = 3 e x₂ = 0',
                'x₁ = 3 e x₂ = −3'
            ],
            respostaCorreta: 'x₁ = 3 e x₂ = −3',
            explicacaoAcerto: 'Perfeito! 2x² = 18 → x² = 9 → x = ±√9, resultando nas duas raízes reais: 3 e −3!',
            dicaErro: 'Isole x²: 2x² = 18 → x² = 9. Lembre-se de considerar os dois sinais: tanto (+3)² quanto (−3)² dão 9!'
        },
        {
            id: 6,
            categoria: 'Incompleta (c = 0)',
            modo: 'multipla',
            quadroHTML: 'x<sup>2</sup> − 7x = 0',
            enunciado: 'Colocando <strong>x em evidência</strong> na equação incompleta <strong>x<sup>2</sup> − 7x = 0</strong>, obtemos <strong>x · (x − 7) = 0</strong>. Quais são as duas raízes dessa equação?',
            opcoes: [
                '0 e 7',
                '7 e −7',
                '1 e 7',
                '0 e −7'
            ],
            respostaCorreta: '0 e 7',
            explicacaoAcerto: 'Exato! Se o produto x · (x − 7) vale 0, então x = 0 ou x − 7 = 0 (logo x = 7)!',
            dicaErro: 'Iguale cada fator a zero separadamente: o primeiro fator dá x₁ = 0 e o segundo dá x − 7 = 0 → x₂ = 7.'
        },
        {
            id: 7,
            categoria: 'Fator em Evidência',
            modo: 'teclado',
            quadroHTML: '3x<sup>2</sup> − 15x = 0',
            respostaCorreta: 5,
            enunciado: 'Na equação incompleta <strong>3x<sup>2</sup> − 15x = 0</strong>, uma das raízes é <strong>0</strong>. Digite o valor da <strong>outra raiz</strong>:',
            explicacaoAcerto: 'Muito bem! Colocando 3x em evidência temos 3x · (x − 5) = 0, logo as raízes são 0 e 5!',
            dicaErro: 'Fatore como 3x · (x − 5) = 0. Igualando o segundo fator a zero: x − 5 = 0 → x = 5.'
        },
        {
            id: 8,
            categoria: 'Demonstração Geométrica',
            modo: 'multipla',
            quadroHTML: 'x<sup>2</sup> + 6x = 16',
            enunciado: 'Na <strong>demonstração geométrica</strong> de <strong>x<sup>2</sup> + 6x = 16</strong>, dividimos o retângulo <strong>6x</strong> em duas tiras iguais de <strong>3x</strong> coladas ao quadrado <strong>x<sup>2</sup></strong>. Qual é a área do <strong>quadradinho do canto</strong> que somamos aos dois lados para completar o quadrado <strong>(x + 3)<sup>2</sup></strong>?',
            opcoes: [
                '6, pois o retângulo tinha largura 6',
                '36, pois fazemos 6² = 36',
                '9, pois o quadradinho do canto tem lado 3 e área 3² = 9',
                '16, pois repetimos o número do 2º membro'
            ],
            respostaCorreta: '9, pois o quadradinho do canto tem lado 3 e área 3² = 9',
            explicacaoAcerto: 'Excelente! Cada tira tem largura 3, então o canto vazio mede 3 × 3 = 9, gerando (x + 3)² = 16 + 9 = 25!',
            dicaErro: 'Como cada uma das duas tiras tem largura 6 ÷ 2 = 3, o canto que falta é um quadrado de lado 3: área 3 × 3 = 9!'
        },
        {
            id: 9,
            categoria: 'Demonstração Algébrica (Passo Chave)',
            modo: 'multipla',
            quadroHTML: `x<sup>2</sup> + ${fracaoQ('b', 'a')}x = −${fracaoQ('c', 'a')}`,
            enunciado: 'Na <strong>demonstração algébrica</strong> da fórmula de Bhaskara, após chegar em <strong>x<sup>2</sup> + (b/a)x = −c/a</strong>, qual termo somamos aos <strong>dois membros</strong> para completar o trinômio quadrado perfeito?',
            opcoes: [
                'b² / a², que é o quadrado de b/a',
                'b² / (4a²), que é o quadrado da metade de b/a: (b / 2a)²',
                '4ac, para cancelar o termo independente',
                '2a, que será o denominador final'
            ],
            respostaCorreta: 'b² / (4a²), que é o quadrado da metade de b/a: (b / 2a)²',
            explicacaoAcerto: 'Brilhante! Assim como no desenho pegamos a metade da largura (b/2a) e elevamos ao quadrado, somamos b²/(4a²) aos dois lados!',
            dicaErro: 'Para completar x² + (b/a)x em (x + b/2a)², precisamos somar o quadrado da metade de b/a, que é (b/2a)² = b²/(4a²).'
        },
        {
            id: 10,
            categoria: 'Demonstração Algébrica (Denominador 2a)',
            modo: 'multipla',
            quadroHTML: `(x + ${fracaoQ('b', '2a')})<sup>2</sup> = ${fracaoQ('b<sup>2</sup> − 4ac', '4a<sup>2</sup>')}`,
            enunciado: 'Observando a igualdade acima na demonstração de Bhaskara, de onde surge o denominador <strong>2a</strong> na fórmula final <strong>x = (−b ± √Δ) / (2a)</strong>?',
            opcoes: [
                'De somar a + a no começo da equação',
                'De dividir b² por 2a',
                'De multiplicar o coeficiente a pelo expoente 2 sem motivo geométrico',
                'De extrair a raiz quadrada dos dois lados, pois a raiz quadrada do denominador 4a² é 2a'
            ],
            respostaCorreta: 'De extrair a raiz quadrada dos dois lados, pois a raiz quadrada do denominador 4a² é 2a',
            explicacaoAcerto: 'Perfeito! Ao tirar a raiz quadrada de Δ / (4a²), o numerador vira ±√Δ e o denominador √(4a²) vira 2a!',
            dicaErro: 'Olhe para o denominador 4a² do lado direito: quando tiramos a raiz quadrada dos dois membros, √(4a²) = 2a!'
        },
        {
            id: 11,
            categoria: 'Calculando o Delta (Δ)',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> − 5x + 6 = 0',
            respostaCorreta: 1,
            enunciado: 'Calcule o discriminante <strong>Δ = b<sup>2</sup> − 4ac</strong> da equação <strong>x<sup>2</sup> − 5x + 6 = 0</strong>:',
            explicacaoAcerto: 'Correto! Δ = (−5)² − 4 · 1 · 6 = 25 − 24 = 1!',
            dicaErro: 'Use parênteses no b negativo: (−5)² = +25, e 4 · 1 · 6 = 24. Subtraindo: 25 − 24 = 1.'
        },
        {
            id: 12,
            categoria: 'Delta com c Negativo',
            modo: 'teclado',
            quadroHTML: '2x<sup>2</sup> + 3x − 2 = 0',
            respostaCorreta: 25,
            enunciado: 'Atenção à regra de sinais em <strong>−4ac</strong>! Calcule o discriminante <strong>Δ</strong> da equação <strong>2x<sup>2</sup> + 3x − 2 = 0</strong>:',
            explicacaoAcerto: 'Excelente! Δ = 3² − 4 · 2 · (−2) = 9 − (−16) = 9 + 16 = 25!',
            dicaErro: 'Aqui a = 2, b = 3 e c = −2: b² = 9 e −4 · 2 · (−2) = +16 (menos vezes menos dá mais!). Logo, Δ = 9 + 16 = 25.'
        },
        {
            id: 13,
            categoria: 'Significado do Sinal de Δ',
            modo: 'multipla',
            quadroHTML: 'Δ = −16',
            enunciado: 'Ao resolver uma equação do 2º grau, você encontrou <strong>Δ = −16</strong>. O que isso informa imediatamente?',
            opcoes: [
                'A equação não possui nenhuma raiz real, pois Δ < 0',
                'A equação possui duas raízes reais iguais a −4',
                'A equação possui duas raízes reais diferentes: 4 e −4',
                'Os coeficientes foram somados errados, pois Δ nunca pode ser negativo'
            ],
            respostaCorreta: 'A equação não possui nenhuma raiz real, pois Δ < 0',
            explicacaoAcerto: 'Exato! Quando Δ é negativo, não existe √Δ no conjunto dos números reais, então não há raiz real.',
            dicaErro: 'Lembre-se das três regras de Δ: Δ > 0 → 2 raízes reais diferentes; Δ = 0 → 1 raiz real dupla; Δ < 0 → nenhuma raiz real!'
        },
        {
            id: 14,
            categoria: 'Raiz Real Dupla (Δ = 0)',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> − 6x + 9 = 0',
            respostaCorreta: 3,
            enunciado: 'A equação <strong>x<sup>2</sup> − 6x + 9 = 0</strong> possui <strong>Δ = 0</strong> (uma única raiz real dupla). Digite o valor dessa raiz:',
            explicacaoAcerto: 'Muito bem! Δ = (−6)² − 4·1·9 = 36 − 36 = 0, e x = (−(−6) ± 0) / 2 = 6 / 2 = 3!',
            dicaErro: 'Com Δ = 0, a fórmula fica x = −b / (2a) = −(−6) / (2 · 1) = 6 / 2 = 3.'
        },
        {
            id: 15,
            categoria: 'Arrumando para a Forma Geral',
            modo: 'coeficientes',
            aCorreto: 1,
            bCorreto: 4,
            cCorreto: -5,
            quadroHTML: 'x<sup>2</sup> + 4x = 5',
            dicaCoef: 'Passe o 5 para o 1º membro subtraindo 5 dos dois lados antes de ler a, b e c!',
            enunciado: 'Passe todos os termos de <strong>x<sup>2</sup> + 4x = 5</strong> para o 1º membro (mantendo <strong>a &gt; 0</strong>) até igualar a zero e ajuste os coeficientes <strong>a, b</strong> e <strong>c</strong>:',
            explicacaoAcerto: 'Perfeito! Subtraindo 5 dos dois lados obtemos x² + 4x − 5 = 0, onde a = 1, b = 4 e c = −5!',
            dicaErro: 'Antes de identificar c, o 2º membro precisa ser 0! Subtraia 5 dos dois lados: x² + 4x − 5 = 0 → a = 1, b = 4 e c = −5.'
        },
        {
            id: 16,
            categoria: 'Aplicando Bhaskara',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> + 4x − 5 = 0',
            respostaCorreta: 1,
            enunciado: 'Resolva a equação <strong>x<sup>2</sup> + 4x − 5 = 0</strong> pela fórmula de Bhaskara e digite o valor da sua <strong>raiz positiva</strong>:',
            explicacaoAcerto: 'Correto! Δ = 4² − 4·1·(−5) = 16 + 20 = 36 → x = (−4 ± 6)/2 → x₁ = 1 e x₂ = −5. A raiz positiva é 1!',
            dicaErro: 'Calcule Δ = 16 − 4·1·(−5) = 36 (√36 = 6). Na fórmula: x₁ = (−4 + 6)/2 = 2/2 = 1 e x₂ = (−4 − 6)/2 = −5.'
        },
        {
            id: 17,
            categoria: 'Encontrando a Maior Raiz',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> − 7x + 10 = 0',
            respostaCorreta: 5,
            enunciado: 'Resolva a equação completa <strong>x<sup>2</sup> − 7x + 10 = 0</strong> e digite a <strong>maior</strong> das duas raízes:',
            explicacaoAcerto: 'Excelente! Δ = (−7)² − 4·1·10 = 49 − 40 = 9 → x = (7 ± 3)/2 → raízes 5 e 2. A maior é 5!',
            dicaErro: 'Δ = 49 − 40 = 9 (√9 = 3). Como −b = −(−7) = +7, temos x₁ = (7 + 3)/2 = 5 e x₂ = (7 − 3)/2 = 2.'
        },
        {
            id: 18,
            categoria: 'Cuidado com −b na Fórmula',
            modo: 'multipla',
            quadroHTML: 'x<sup>2</sup> − 6x + 5 = 0',
            enunciado: 'Ao resolver <strong>x<sup>2</sup> − 6x + 5 = 0</strong> (onde <strong>b = −6</strong> e <strong>Δ = 16</strong>), um aluno escreveu <strong>x = (−6 ± 4) / 2</strong>. Qual erro ele cometeu?',
            opcoes: [
                'Deveria ter dividido por 5 no denominador em vez de 2',
                'Calculou √16 errado, pois √16 = 8',
                'Esqueceu que a fórmula usa −b: como b = −6, o numerador deve começar com −(−6) = +6',
                'Não cometeu erro nenhum; as raízes são −1 e −5'
            ],
            respostaCorreta: 'Esqueceu que a fórmula usa −b: como b = −6, o numerador deve começar com −(−6) = +6',
            explicacaoAcerto: 'Olhar certeiro! Com −(−6) = +6, temos x = (6 ± 4)/2, encontrando as raízes corretas 5 e 1!',
            dicaErro: 'A fórmula de Bhaskara começa com −b! Quando b já é negativo (b = −6), temos −b = −(−6) = +6.'
        },
        {
            id: 19,
            categoria: 'Encontrando a Raiz Negativa',
            modo: 'teclado',
            quadroHTML: 'x<sup>2</sup> + 2x − 15 = 0',
            respostaCorreta: -5,
            enunciado: 'Resolva <strong>x<sup>2</sup> + 2x − 15 = 0</strong> e digite o valor da sua <strong>raiz negativa</strong> (use o sinal de menos):',
            explicacaoAcerto: 'Muito bem! Δ = 2² − 4·1·(−15) = 4 + 60 = 64 → x = (−2 ± 8)/2 → x₁ = 3 e x₂ = −5!',
            dicaErro: 'Δ = 4 + 60 = 64 (√64 = 8). Os dois caminhos são (−2 + 8)/2 = 3 e (−2 − 8)/2 = −10/2 = −5.'
        },
        {
            id: 20,
            categoria: 'Desafio Final Geométrico',
            modo: 'teclado',
            quadroHTML: 'x(x + 4) = 21  →  x<sup>2</sup> + 4x − 21 = 0',
            respostaCorreta: 3,
            enunciado: 'Desafio Final! Um jardim retangular tem largura <strong>x metros</strong> e comprimento <strong>(x + 4) metros</strong>, com área total de <strong>21 m<sup>2</sup></strong> (<strong>x<sup>2</sup> + 4x − 21 = 0</strong>). Qual é a largura <strong>x</strong> (em metros) desse jardim?',
            explicacaoAcerto: 'Parabéns! Δ = 4² − 4·1·(−21) = 16 + 84 = 100 → x = (−4 + 10)/2 = 3 metros (3 m × 7 m = 21 m²)! Você concluiu o Módulo 9!',
            dicaErro: 'Em x² + 4x − 21 = 0: Δ = 16 + 84 = 100 (√100 = 10). A raiz positiva é x = (−4 + 10) / 2 = 6 / 2 = 3 metros!'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo9_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo9', lista, QUESTOES_MODULO9.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO9.some(q => q.id === numId)) {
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
    const elCoefArea = document.getElementById('exercicio-coef-area');
    const elCoefDica = document.getElementById('exercicio-coef-dica');
    const elCoefExEq = document.getElementById('coef-ex-equacao');
    const btnResetarCoefEx = document.getElementById('btn-resetar-coef-ex');
    const btnResponderCoef = document.getElementById('btn-responder-coef');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const painelCoefEx = criarPainelCoeficientes(
        document.getElementById('painel-coef-exercicio'),
        {
            aoMudar: (a, b, c) => {
                if (elCoefExEq) {
                    elCoefExEq.textContent = formatarEquacao2Grau(a, b, c);
                }
            }
        }
    );

    if (btnResetarCoefEx && painelCoefEx) {
        btnResetarCoefEx.addEventListener('click', () => {
            painelCoefEx.definir(1, 0, 0);
            tocarSom('clique');
            mostrarAvisoLateral('Painel Reiniciado', 'Os coeficientes voltaram para a = 1, b = 0, c = 0.');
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
        QUESTOES_MODULO9.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO9.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO9.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO9.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO9.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 9!</h3>
                    <p>Você dominou equações do 2º grau completas e incompletas, o discriminante Δ e as demonstrações geométrica e algébrica da Fórmula de Bhaskara!</p>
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
        const q = QUESTOES_MODULO9[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO9.length}`;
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
                    <span class="quadro-visual-legenda">Equação em destaque:</span>
                    <div class="quadro-quad-visual">${q.quadroHTML}</div>
                `;
            } else {
                elQuadroVisual.style.display = 'none';
                elQuadroVisual.innerHTML = '';
            }
        }

        if (q.modo === 'coeficientes') {
            if (elCoefArea) elCoefArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elCoefDica) elCoefDica.textContent = q.dicaCoef || 'Ajuste os coeficientes a, b e c!';
            if (painelCoefEx) {
                painelCoefEx.definir(1, 0, 0);
            }
        } else if (q.modo === 'teclado') {
            if (elCoefArea) elCoefArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elCoefArea) elCoefArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO9.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO9.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO9.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderCoef) {
        btnResponderCoef.addEventListener('click', () => {
            const q = QUESTOES_MODULO9[indiceQuestaoAtual];
            if (!q || q.modo !== 'coeficientes' || !painelCoefEx) return;

            const { a, b, c } = painelCoefEx.obter();
            if (a === q.aCorreto && b === q.bCorreto && c === q.cCorreto) {
                registrarAcerto(q);
                return;
            }

            let obs = '';
            if (a === 0) {
                obs = 'Atenção: o coeficiente a nunca é 0 em uma equação do 2º grau (quando está escrito apenas x², a = 1)!';
            } else if (Math.abs(b) === Math.abs(q.bCorreto) && b !== q.bCorreto) {
                obs = 'Quase lá! Confira o sinal (+ ou −) do coeficiente b.';
            } else if (Math.abs(c) === Math.abs(q.cCorreto) && c !== q.cCorreto) {
                obs = 'Quase lá! Confira o sinal (+ ou −) do termo independente c.';
            }
            exibirFeedbackErro(q, `a = ${a}, b = ${b}, c = ${c}`, obs);
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO9[indiceQuestaoAtual];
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
            if (indiceQuestaoAtual < QUESTOES_MODULO9.length - 1) {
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
