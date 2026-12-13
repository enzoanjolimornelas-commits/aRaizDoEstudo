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

    function fracaoG(cima, baixo) {
        return `<span class="frac-g"><span>${cima}</span><span>${baixo}</span></span>`;
    }

    function extrairNumeroGeo(val, padrao) {
        if (typeof val === 'number' && !isNaN(val)) return val;
        const m = String(val).replace(',', '.').match(/-?\d+(\.\d+)?/);
        return m ? parseFloat(m[0]) : padrao;
    }

    function svgRetangulo(txtBase, txtAltura, bNum = null, hNum = null, escFixa = null) {
        const bVal = bNum !== null ? bNum : extrairNumeroGeo(txtBase, 12);
        const hVal = hNum !== null ? hNum : extrairNumeroGeo(txtAltura, 7);
        const esc = escFixa !== null ? escFixa : Math.min(156 / bVal, 104 / hVal, 11.5);
        const w = bVal * esc;
        const h = hVal * esc;
        const x = (232 - w) / 2;
        const y = (146 - h) / 2;
        return `<svg viewBox="0 0 260 176"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" class="svg-forma" /><text x="${(x + w / 2).toFixed(1)}" y="${(y + h + 19).toFixed(1)}" class="svg-texto">${txtBase}</text><text x="${(x + w + 24).toFixed(1)}" y="${(y + h / 2).toFixed(1)}" class="svg-texto">${txtAltura}</text></svg>`;
    }

    function svgQuadrado(txtLado, lNum = null, escFixa = null) {
        const lVal = lNum !== null ? lNum : extrairNumeroGeo(txtLado, 10);
        const esc = escFixa !== null ? escFixa : Math.min(104 / lVal, 11.5);
        const s = lVal * esc;
        const x = (232 - s) / 2;
        const y = (146 - s) / 2;
        return `<svg viewBox="0 0 260 176"><rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${s.toFixed(1)}" height="${s.toFixed(1)}" class="svg-forma" /><text x="${(x + s / 2).toFixed(1)}" y="${(y + s + 19).toFixed(1)}" class="svg-texto">${txtLado}</text><text x="${(x + s + 24).toFixed(1)}" y="${(y + s / 2).toFixed(1)}" class="svg-texto">${txtLado}</text></svg>`;
    }

    function svgTrianguloArea(txtBase, txtAltura, bNum = null, hNum = null, escFixa = null) {
        const bVal = bNum !== null ? bNum : extrairNumeroGeo(txtBase, 12);
        const hVal = hNum !== null ? hNum : extrairNumeroGeo(txtAltura, 8);
        const esc = escFixa !== null ? escFixa : Math.min(160 / bVal, 104 / hVal, 11);
        const w = bVal * esc;
        const h = hVal * esc;
        const cx = 122;
        const yTopo = (146 - h) / 2;
        const yBase = yTopo + h;
        const xEsq = cx - w / 2;
        const xDir = cx + w / 2;
        const yMeio = (yTopo + yBase) / 2;

        let rotuloAltura = '';
        if (h >= 50 && w >= 80) {
            rotuloAltura = `<rect x="${(cx - 28).toFixed(1)}" y="${(yMeio - 11).toFixed(1)}" width="56" height="22" rx="4" class="svg-rotulo-caixa" /><text x="${cx}" y="${yMeio.toFixed(1)}" class="svg-texto">h=${txtAltura}</text>`;
        } else {
            const xRot = xDir + 30;
            rotuloAltura = `<line x1="${xDir.toFixed(1)}" y1="${yTopo.toFixed(1)}" x2="${(xDir + 10).toFixed(1)}" y2="${yTopo.toFixed(1)}" class="svg-linha-aux" /><text x="${xRot.toFixed(1)}" y="${yMeio.toFixed(1)}" class="svg-texto">h=${txtAltura}</text>`;
        }

        return `<svg viewBox="0 0 260 176"><polygon points="${cx},${yTopo.toFixed(1)} ${xEsq.toFixed(1)},${yBase.toFixed(1)} ${xDir.toFixed(1)},${yBase.toFixed(1)}" class="svg-forma" /><line x1="${cx}" y1="${yTopo.toFixed(1)}" x2="${cx}" y2="${yBase.toFixed(1)}" class="svg-linha-aux" />${rotuloAltura}<text x="${cx}" y="${(yBase + 20).toFixed(1)}" class="svg-texto">b=${txtBase}</text></svg>`;
    }

    function svgTrianguloLados(l1, l2, l3) {
        const a = extrairNumeroGeo(l1, 7);
        const b = extrairNumeroGeo(l2, 7);
        const c = extrairNumeroGeo(l3, 7);
        const pxUnit = (a * a + c * c - b * b) / (2 * c);
        const pyUnit = Math.sqrt(Math.max(0.5, a * a - pxUnit * pxUnit));
        const minX = Math.min(0, pxUnit);
        const maxX = Math.max(c, pxUnit);
        const spanX = Math.max(1, maxX - minX);
        const esc = Math.min(156 / spanX, 102 / pyUnit, 14);

        const wTotal = spanX * esc;
        const hTotal = pyUnit * esc;
        const offsetX = (260 - wTotal) / 2 - minX * esc;
        const yBase = (150 + hTotal) / 2;

        const xA = offsetX;
        const xB = offsetX + c * esc;
        const xP = offsetX + pxUnit * esc;
        const yP = yBase - hTotal;

        const mEsqX = (xA + xP) / 2 - 15;
        const mEsqY = (yBase + yP) / 2 - 4;
        const mDirX = (xB + xP) / 2 + 15;
        const mDirY = (yBase + yP) / 2 - 4;

        return `<svg viewBox="0 0 260 176"><polygon points="${xP.toFixed(1)},${yP.toFixed(1)} ${xA.toFixed(1)},${yBase.toFixed(1)} ${xB.toFixed(1)},${yBase.toFixed(1)}" class="svg-forma" /><text x="${mEsqX.toFixed(1)}" y="${mEsqY.toFixed(1)}" class="svg-texto">${l1}</text><text x="${mDirX.toFixed(1)}" y="${mDirY.toFixed(1)}" class="svg-texto">${l2}</text><text x="${((xA + xB) / 2).toFixed(1)}" y="${(yBase + 20).toFixed(1)}" class="svg-texto">${l3}</text></svg>`;
    }

    function svgTrianguloRetangulo(c1, c2, hip, c1Num = null, c2Num = null, escFixa = null) {
        let v1 = c1Num !== null ? c1Num : extrairNumeroGeo(c1, NaN);
        let v2 = c2Num !== null ? c2Num : extrairNumeroGeo(c2, NaN);
        const vHip = extrairNumeroGeo(hip, NaN);
        if (isNaN(v1) && !isNaN(v2) && !isNaN(vHip) && vHip > v2) {
            v1 = Math.sqrt(vHip * vHip - v2 * v2);
        } else if (isNaN(v2) && !isNaN(v1) && !isNaN(vHip) && vHip > v1) {
            v2 = Math.sqrt(vHip * vHip - v1 * v1);
        }
        if (isNaN(v1)) v1 = 6;
        if (isNaN(v2)) v2 = 8;

        const esc = escFixa !== null ? escFixa : Math.min(156 / v2, 104 / v1, 16);
        const alt = v1 * esc;
        const larg = v2 * esc;
        const xEsq = (250 - larg) / 2 + 6;
        const xDir = xEsq + larg;
        const yTopo = (146 - alt) / 2;
        const yBase = yTopo + alt;
        const tamReto = Math.max(6, Math.min(13, Math.min(alt, larg) * 0.34));

        const nx = alt / Math.hypot(larg, alt);
        const ny = larg / Math.hypot(larg, alt);
        const hMeioX = (xEsq + xDir) / 2 + nx * 16;
        const hMeioY = (yTopo + yBase) / 2 - ny * 16;

        return `<svg viewBox="0 0 260 176"><polygon points="${xEsq.toFixed(1)},${yTopo.toFixed(1)} ${xEsq.toFixed(1)},${yBase.toFixed(1)} ${xDir.toFixed(1)},${yBase.toFixed(1)}" class="svg-forma" /><rect x="${xEsq.toFixed(1)}" y="${(yBase - tamReto).toFixed(1)}" width="${tamReto.toFixed(1)}" height="${tamReto.toFixed(1)}" class="svg-canto-reto" /><text x="${(xEsq - 18).toFixed(1)}" y="${((yTopo + yBase) / 2).toFixed(1)}" class="svg-texto">${c1}</text><text x="${((xEsq + xDir) / 2).toFixed(1)}" y="${(yBase + 19).toFixed(1)}" class="svg-texto">${c2}</text><text x="${hMeioX.toFixed(1)}" y="${hMeioY.toFixed(1)}" class="svg-texto">${hip}</text></svg>`;
    }

    function svgTrapezio(B, b, h, BNum = null, bNum = null, hNum = null, escFixa = null) {
        const valB = BNum !== null ? BNum : extrairNumeroGeo(B, 12);
        const valb = bNum !== null ? bNum : extrairNumeroGeo(b, 7);
        const valh = hNum !== null ? hNum : extrairNumeroGeo(h, 6);
        const maiorL = Math.max(valB, valb);
        const esc = escFixa !== null ? escFixa : Math.min(156 / maiorL, 96 / valh, 11);

        const wB = valB * esc;
        const wb = valb * esc;
        const alt = valh * esc;
        const cx = 118;
        const yTopo = (150 - alt) / 2;
        const yBase = yTopo + alt;

        const xTopoEsq = cx - wb / 2;
        const xTopoDir = cx + wb / 2;
        const xBaseEsq = cx - wB / 2;
        const xBaseDir = cx + wB / 2;
        const xLinhaH = valb <= valB ? xTopoEsq : xBaseEsq;
        const xMaxDir = Math.max(xTopoDir, xBaseDir);

        return `<svg viewBox="0 0 260 176"><polygon points="${xTopoEsq.toFixed(1)},${yTopo.toFixed(1)} ${xTopoDir.toFixed(1)},${yTopo.toFixed(1)} ${xBaseDir.toFixed(1)},${yBase.toFixed(1)} ${xBaseEsq.toFixed(1)},${yBase.toFixed(1)}" class="svg-forma" /><line x1="${xLinhaH.toFixed(1)}" y1="${yTopo.toFixed(1)}" x2="${xLinhaH.toFixed(1)}" y2="${yBase.toFixed(1)}" class="svg-linha-aux" /><text x="${cx}" y="${(yTopo - 12).toFixed(1)}" class="svg-texto">b=${b}</text><text x="${cx}" y="${(yBase + 19).toFixed(1)}" class="svg-texto">B=${B}</text><text x="${(xMaxDir + 28).toFixed(1)}" y="${((yTopo + yBase) / 2).toFixed(1)}" class="svg-texto">h=${h}</text></svg>`;
    }

    function svgLosango(D, d, DNum = null, dNum = null, escFixa = null) {
        const valD = DNum !== null ? DNum : extrairNumeroGeo(D, 12);
        const vald = dNum !== null ? dNum : extrairNumeroGeo(d, 8);
        const esc = escFixa !== null ? escFixa : Math.min(156 / valD, 102 / vald, 11);

        const w = valD * esc;
        const alt = vald * esc;
        const cx = 116;
        const cy = 80;
        const xEsq = cx - w / 2;
        const xDir = cx + w / 2;
        const yTopo = cy - alt / 2;
        const yBaixo = cy + alt / 2;

        return `<svg viewBox="0 0 260 176"><polygon points="${cx},${yTopo.toFixed(1)} ${xDir.toFixed(1)},${cy} ${cx},${yBaixo.toFixed(1)} ${xEsq.toFixed(1)},${cy}" class="svg-forma" /><line x1="${xEsq.toFixed(1)}" y1="${cy}" x2="${xDir.toFixed(1)}" y2="${cy}" class="svg-linha-aux" /><line x1="${cx}" y1="${yTopo.toFixed(1)}" x2="${cx}" y2="${yBaixo.toFixed(1)}" class="svg-linha-aux" /><text x="${cx}" y="${(yBaixo + 20).toFixed(1)}" class="svg-texto">D=${D}</text><text x="${(xDir + 30).toFixed(1)}" y="${cy}" class="svg-texto">d=${d}</text></svg>`;
    }

    function svgCirculo(rotuloRaio, raioPx = 44, mostrarDiametro = false, rotuloDiametro = '') {
        const r = Math.max(6, Math.min(58, raioPx));
        const cy = 76;
        if (mostrarDiametro) {
            return `<svg viewBox="0 0 260 176"><circle cx="130" cy="${cy}" r="${r.toFixed(1)}" class="svg-forma" /><line x1="${(130 - r).toFixed(1)}" y1="${cy}" x2="${(130 + r).toFixed(1)}" y2="${cy}" class="svg-linha-aux" /><circle cx="130" cy="${cy}" r="3" class="svg-ponto-centro" /><text x="130" y="${(cy + r + 20).toFixed(1)}" class="svg-texto">${rotuloDiametro}</text></svg>`;
        }
        return `<svg viewBox="0 0 260 176"><circle cx="130" cy="${cy}" r="${r.toFixed(1)}" class="svg-forma" /><line x1="130" y1="${cy}" x2="${(130 + r).toFixed(1)}" y2="${cy}" class="svg-linha-aux" /><circle cx="130" cy="${cy}" r="3" class="svg-ponto-centro" /><text x="130" y="${(cy + r + 20).toFixed(1)}" class="svg-texto">${rotuloRaio}</text></svg>`;
    }

    function svgAngulo(graus) {
        const vx = 120;
        const vy = 110;
        const comp = 78;
        const rad = (graus * Math.PI) / 180;
        const x2 = vx + comp * Math.cos(rad);
        const y2 = vy - comp * Math.sin(rad);
        const rArco = 28;
        const ax = vx + rArco * Math.cos(rad);
        const ay = vy - rArco * Math.sin(rad);

        let marcador = '';
        if (graus === 90) {
            marcador = `<rect x="${vx}" y="${vy - 18}" width="18" height="18" class="svg-canto-reto" />`;
        } else {
            marcador = `<path d="M ${vx} ${vy} L ${vx + rArco} ${vy} A ${rArco} ${rArco} 0 0 0 ${ax.toFixed(1)} ${ay.toFixed(1)} Z" class="svg-arco-angulo" />`;
        }

        const meiaRad = rad / 2;
        const tx = vx + 46 * Math.cos(meiaRad);
        const ty = vy - 46 * Math.sin(meiaRad);

        return `
            <svg viewBox="0 0 240 142">
                ${marcador}
                <line x1="${vx}" y1="${vy}" x2="${vx + comp}" y2="${vy}" class="svg-forma" />
                <line x1="${vx}" y1="${vy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" class="svg-forma" />
                <circle cx="${vx}" cy="${vy}" r="4" class="svg-ponto-centro" />
                <text x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" class="svg-texto">${graus}°</text>
            </svg>
        `;
    }

    function classificarAngulo(graus) {
        if (graus < 90) {
            return {
                nome: 'Ângulo Agudo (< 90°)',
                desc: 'Abertura menor que 90°, mais fechada que o canto de um caderno.'
            };
        }
        if (graus === 90) {
            return {
                nome: 'Ângulo Reto (= 90°)',
                desc: 'Forma um canto perfeito de 90° (marcado pelo quadradinho), como o encontro entre o chão e a parede.'
            };
        }
        if (graus < 180) {
            return {
                nome: 'Ângulo Obtuso (entre 90° e 180°)',
                desc: 'Abertura maior que 90° e menor que 180°, mais aberta que um canto reto.'
            };
        }
        return {
            nome: 'Ângulo Raso (= 180°)',
            desc: 'Abertura igual a 180°: as duas semirretas formam uma linha reta!'
        };
    }

    const elSeletorElementos = document.getElementById('seletor-elementos-geo');
    const elPalcoElementos = document.getElementById('palco-elementos-svg');
    const elTextoElementos = document.getElementById('texto-elementos-geo');
    if (elSeletorElementos && elPalcoElementos && elTextoElementos) {
        const elementos = [
            {
                rotulo: 'Ponto',
                svg: `<svg viewBox="0 0 240 130"><circle cx="120" cy="65" r="5" class="svg-ponto-centro" /><text x="120" y="92" class="svg-texto">Ponto A</text></svg>`,
                desc: '<strong>Ponto:</strong> indica uma posição exata no espaço, sem tamanho, largura ou espessura.'
            },
            {
                rotulo: 'Reta',
                svg: `<svg viewBox="0 0 240 130"><line x1="30" y1="68" x2="210" y2="68" class="svg-forma" /><polygon points="24,68 38,61 38,75" class="svg-ponto-centro" /><polygon points="216,68 202,61 202,75" class="svg-ponto-centro" /><text x="120" y="44" class="svg-texto">Reta r (infinita)</text></svg>`,
                desc: '<strong>Reta:</strong> uma linha contínua e infinita nos dois sentidos, sem começo nem fim.'
            },
            {
                rotulo: 'Segmento',
                svg: `<svg viewBox="0 0 240 130"><line x1="55" y1="68" x2="185" y2="68" class="svg-forma" /><circle cx="55" cy="68" r="4.5" class="svg-ponto-centro" /><circle cx="185" cy="68" r="4.5" class="svg-ponto-centro" /><text x="55" y="94" class="svg-texto">A</text><text x="185" y="94" class="svg-texto">B</text><text x="120" y="45" class="svg-texto">Segmento AB</text></svg>`,
                desc: '<strong>Segmento de reta:</strong> pedaço da reta limitado entre dois pontos (tem começo e fim, podendo ser medido com régua).'
            },
            {
                rotulo: 'Semirreta',
                svg: `<svg viewBox="0 0 240 130"><line x1="50" y1="68" x2="205" y2="68" class="svg-forma" /><circle cx="50" cy="68" r="4.5" class="svg-ponto-centro" /><polygon points="214,68 199,61 199,75" class="svg-ponto-centro" /><text x="50" y="94" class="svg-texto">Origem O</text></svg>`,
                desc: '<strong>Semirreta:</strong> tem um ponto de origem definido e segue infinitamente em um único sentido.'
            },
            {
                rotulo: 'Plano',
                svg: `<svg viewBox="0 0 240 130"><polygon points="62,28 202,28 178,102 38,102" class="svg-forma" /><text x="120" y="68" class="svg-texto">Plano α (2D)</text></svg>`,
                desc: '<strong>Plano:</strong> superfície lisa, reta e infinita em duas dimensões (comprimento e largura).'
            }
        ];

        function mostrarElemento(idx) {
            elSeletorElementos.querySelectorAll('.btn-geo10-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elPalcoElementos.innerHTML = elementos[idx].svg;
            elTextoElementos.innerHTML = `<p>${elementos[idx].desc}</p>`;
        }

        elementos.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-geo10-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = item.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarElemento(idx);
            });
            elSeletorElementos.appendChild(btn);
        });
        mostrarElemento(0);
    }

    const elSeletorAngulosRapidos = document.getElementById('seletor-angulos-rapidos');
    const elVisorGrausTeoria = document.getElementById('visor-graus-teoria');
    const elPalcoAngulo = document.getElementById('palco-angulo-svg');
    const elTextoAngulo = document.getElementById('texto-angulo-geo');
    const btnAnguloMenos = document.getElementById('btn-angulo-menos');
    const btnAnguloMais = document.getElementById('btn-angulo-mais');
    let grausTeoria = 90;

    if (elPalcoAngulo && elTextoAngulo) {
        const rapidos = [
            { rotulo: 'Agudo (45°)', g: 45 },
            { rotulo: 'Reto (90°)', g: 90 },
            { rotulo: 'Obtuso (135°)', g: 135 },
            { rotulo: 'Raso (180°)', g: 180 }
        ];

        function atualizarAnguloTeoria() {
            if (elVisorGrausTeoria) elVisorGrausTeoria.textContent = `${grausTeoria}°`;
            elPalcoAngulo.innerHTML = svgAngulo(grausTeoria);
            const info = classificarAngulo(grausTeoria);
            elTextoAngulo.innerHTML = `<p><strong>${info.nome}:</strong> ${info.desc}</p>`;
            if (elSeletorAngulosRapidos) {
                elSeletorAngulosRapidos.querySelectorAll('.btn-geo10-pill').forEach((b, i) => {
                    b.classList.toggle('ativo', rapidos[i].g === grausTeoria);
                });
            }
        }

        if (elSeletorAngulosRapidos) {
            rapidos.forEach(item => {
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = 'btn-geo10-pill';
                btn.textContent = item.rotulo;
                btn.addEventListener('click', () => {
                    grausTeoria = item.g;
                    tocarSom('clique');
                    atualizarAnguloTeoria();
                });
                elSeletorAngulosRapidos.appendChild(btn);
            });
        }

        if (btnAnguloMenos) {
            btnAnguloMenos.addEventListener('click', () => {
                if (grausTeoria <= 15) { tocarSom('erro'); return; }
                grausTeoria -= 15;
                tocarSom('clique');
                atualizarAnguloTeoria();
            });
        }
        if (btnAnguloMais) {
            btnAnguloMais.addEventListener('click', () => {
                if (grausTeoria >= 180) { tocarSom('erro'); return; }
                grausTeoria += 15;
                tocarSom('clique');
                atualizarAnguloTeoria();
            });
        }

        atualizarAnguloTeoria();
    }

    const elSelTri = document.getElementById('seletor-triangulos-geo');
    const elPalcoTri = document.getElementById('palco-triangulos-svg');
    const elTextoTri = document.getElementById('texto-triangulos-geo');
    if (elSelTri && elPalcoTri && elTextoTri) {
        const triangulos = [
            {
                rotulo: 'Equilátero',
                svg: svgTrianguloLados('6', '6', '6'),
                desc: '<strong>Triângulo Equilátero:</strong> possui os <strong>3 lados de mesma medida</strong> (e os 3 ângulos internos iguais a 60°).'
            },
            {
                rotulo: 'Isósceles',
                svg: svgTrianguloLados('8', '8', '5'),
                desc: '<strong>Triângulo Isósceles:</strong> possui <strong>2 lados de mesma medida</strong> e uma base diferente.'
            },
            {
                rotulo: 'Escaleno',
                svg: `<svg viewBox="0 0 240 145"><polygon points="92,22 42,110 198,110" class="svg-forma" /><text x="50" y="60" class="svg-texto">6</text><text x="155" y="56" class="svg-texto">9</text><text x="120" y="130" class="svg-texto">11</text></svg>`,
                desc: '<strong>Triângulo Escaleno:</strong> possui os <strong>3 lados com medidas todas diferentes</strong>.'
            },
            {
                rotulo: 'Retângulo (90°)',
                svg: svgTrianguloRetangulo('3', '4', '5'),
                desc: '<strong>Triângulo Retângulo:</strong> quanto aos ângulos, possui <strong>um ângulo reto (90°)</strong> formado pelos dois catetos.'
            }
        ];

        function mostrarTri(idx) {
            elSelTri.querySelectorAll('.btn-geo10-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elPalcoTri.innerHTML = triangulos[idx].svg;
            elTextoTri.innerHTML = `<p>${triangulos[idx].desc}</p>`;
        }

        triangulos.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-geo10-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = item.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarTri(idx);
            });
            elSelTri.appendChild(btn);
        });
        mostrarTri(0);
    }

    const elSelQuad = document.getElementById('seletor-quadrilateros-geo');
    const elPalcoQuad = document.getElementById('palco-quadrilateros-svg');
    const elTextoQuad = document.getElementById('texto-quadrilateros-geo');
    if (elSelQuad && elPalcoQuad && elTextoQuad) {
        const quadrilateros = [
            {
                rotulo: 'Quadrado',
                svg: svgQuadrado('L'),
                desc: '<strong>Quadrado:</strong> 4 lados iguais e 4 ângulos retos (90°). Perímetro = 4L e Área = L².'
            },
            {
                rotulo: 'Retângulo',
                svg: svgRetangulo('b', 'h'),
                desc: '<strong>Retângulo:</strong> lados opostos iguais e 4 ângulos retos (90°). Perímetro = 2(b + h) e Área = b × h.'
            },
            {
                rotulo: 'Paralelogramo',
                svg: `<svg viewBox="0 0 240 142"><polygon points="72,26 196,26 168,108 44,108" class="svg-forma" /><line x1="72" y1="26" x2="72" y2="108" class="svg-linha-aux" /><text x="87" y="68" class="svg-texto">h</text><text x="108" y="128" class="svg-texto">b</text></svg>`,
                desc: '<strong>Paralelogramo:</strong> dois pares de lados opostos paralelos e de mesma medida (Área = b × h).'
            },
            {
                rotulo: 'Losango',
                svg: svgLosango('D', 'd'),
                desc: '<strong>Losango:</strong> 4 lados de mesma medida e duas diagonais (D maior e d menor) que se cruzam formando 90°.'
            },
            {
                rotulo: 'Trapézio',
                svg: svgTrapezio('B', 'b', 'h'),
                desc: '<strong>Trapézio:</strong> possui apenas um par de lados paralelos, chamados de base maior (B) e base menor (b).'
            }
        ];

        function mostrarQuad(idx) {
            elSelQuad.querySelectorAll('.btn-geo10-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elPalcoQuad.innerHTML = quadrilateros[idx].svg;
            elTextoQuad.innerHTML = `<p>${quadrilateros[idx].desc}</p>`;
        }

        quadrilateros.forEach((item, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-geo10-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = item.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarQuad(idx);
            });
            elSelQuad.appendChild(btn);
        });
        mostrarQuad(0);
    }

    const elSelExemplos = document.getElementById('seletor-exemplos-geo');
    const elPalcoExemplo = document.getElementById('palco-exemplo-svg');
    const elTextoExemplo = document.getElementById('texto-exemplo-geo');
    if (elSelExemplos && elPalcoExemplo && elTextoExemplo) {
        const exemplosPDF = [
            {
                rotulo: 'Ex. 1: Retângulo',
                svg: svgRetangulo('12 m', '7 m', 12, 7),
                html: `
                    <h3>Exemplo 1: Quadra retangular de 12 m por 7 m</h3>
                    <p><strong>Perímetro (soma dos 4 lados):</strong> P = 2 × (12 + 7) = 2 × 19 = <strong>38 m</strong>.</p>
                    <p><strong>Área (superfície interna):</strong> A = b × h = 12 × 7 = <strong>84 m<sup>2</sup></strong>.</p>
                    <p class="geo10-selo-final">P = 38 m &nbsp;|&nbsp; A = 84 m²</p>
                `
            },
            {
                rotulo: 'Ex. 2: Quadrado',
                svg: svgQuadrado('15 cm', 15),
                html: `
                    <h3>Exemplo 2: Azulejo quadrado de lado 15 cm</h3>
                    <p><strong>Passo 1:</strong> Fórmula da área do quadrado → <span class="mono-g">A = L<sup>2</sup></span>.</p>
                    <p><strong>Passo 2:</strong> Substituímos L = 15 → <span class="mono-g">A = 15<sup>2</sup> = 15 × 15</span>.</p>
                    <p class="geo10-selo-final">Área do azulejo: A = 225 cm²</p>
                `
            },
            {
                rotulo: 'Ex. 3: Triângulo',
                svg: svgTrianguloArea('14', '6'),
                html: `
                    <h3>Exemplo 3: Placa triangular (b = 14 cm, h = 6 cm)</h3>
                    <p><strong>Passo 1:</strong> Aplicamos <span class="mono-g">A = ${fracaoG('b × h', '2')} = ${fracaoG('14 × 6', '2')}</span>.</p>
                    <p><strong>Passo 2:</strong> Multiplicamos no numerador (14 × 6 = 84) e dividimos por 2: <span class="mono-g">84 ÷ 2 = 42</span>.</p>
                    <p class="geo10-selo-final">Área da placa: A = 42 cm²</p>
                `
            },
            {
                rotulo: 'Ex. 4: Trapézio',
                svg: svgTrapezio('10', '6', '5'),
                html: `
                    <h3>Exemplo 4: Canteiro em trapézio (B = 10 m, b = 6 m, h = 5 m)</h3>
                    <p><strong>Passo 1:</strong> Somamos as bases nos parênteses: <span class="mono-g">A = ${fracaoG('(10 + 6) × 5', '2')} = ${fracaoG('16 × 5', '2')}</span>.</p>
                    <p><strong>Passo 2:</strong> Multiplicamos 16 × 5 = 80 e dividimos por 2: <span class="mono-g">80 ÷ 2 = 40</span>.</p>
                    <p class="geo10-selo-final">Área do canteiro: A = 40 m²</p>
                `
            },
            {
                rotulo: 'Ex. 5: Círculo',
                svg: svgCirculo('r = 5 cm', 48),
                html: `
                    <h3>Exemplo 5: Tampa circular (r = 5 cm, π = 3,14)</h3>
                    <p><strong>Passo 1:</strong> Aplicamos <span class="mono-g">A = π × r<sup>2</sup> = 3,14 × 5<sup>2</sup></span>.</p>
                    <p><strong>Passo 2:</strong> Calculamos a potência primeiro (<span class="mono-g">5<sup>2</sup> = 25</span>) e multiplicamos: <span class="mono-g">3,14 × 25 = 78,5</span>.</p>
                    <p class="geo10-selo-final">Área da tampa: A = 78,5 cm²</p>
                `
            }
        ];

        function mostrarExemplo(idx) {
            elSelExemplos.querySelectorAll('.btn-geo10-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
            elPalcoExemplo.innerHTML = exemplosPDF[idx].svg;
            elTextoExemplo.innerHTML = exemplosPDF[idx].html;
        }

        exemplosPDF.forEach((ex, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-geo10-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = ex.rotulo;
            btn.addEventListener('click', () => {
                tocarSom('clique');
                mostrarExemplo(idx);
            });
            elSelExemplos.appendChild(btn);
        });
        mostrarExemplo(0);
    }

    const elLabSeletor = document.getElementById('lab-geo-seletor');
    const elLabControles = document.getElementById('lab-geo-controles');
    const elLabSvg = document.getElementById('lab-geo-svg');
    const elLabSaida = document.getElementById('lab-geo-saida');

    if (elLabSeletor && elLabControles && elLabSvg && elLabSaida) {
        const ESCALA_LAB = 7.4;

        const estadoLab = {
            forma: 'retangulo',
            b: 10,
            h: 6,
            L: 8,
            cat1: 6,
            cat2: 8,
            B: 12,
            bMenor: 6,
            D: 10,
            d: 6,
            r: 5
        };

        const formasLab = [
            { id: 'retangulo', rotulo: 'Retângulo' },
            { id: 'quadrado', rotulo: 'Quadrado' },
            { id: 'triangulo', rotulo: 'Triângulo' },
            { id: 'pitagoras', rotulo: 'Triâng. Retângulo' },
            { id: 'trapezio', rotulo: 'Trapézio' },
            { id: 'losango', rotulo: 'Losango' },
            { id: 'circulo', rotulo: 'Círculo' }
        ];

        function obterSpecsLab() {
            if (estadoLab.forma === 'retangulo') {
                return [
                    { chave: 'b', nome: 'Base (b)', min: 2, max: 18 },
                    { chave: 'h', nome: 'Altura (h)', min: 2, max: 14 }
                ];
            }
            if (estadoLab.forma === 'quadrado') {
                return [{ chave: 'L', nome: 'Lado (L)', min: 2, max: 14 }];
            }
            if (estadoLab.forma === 'triangulo') {
                return [
                    { chave: 'b', nome: 'Base (b)', min: 2, max: 18 },
                    { chave: 'h', nome: 'Altura (h)', min: 2, max: 14 }
                ];
            }
            if (estadoLab.forma === 'pitagoras') {
                return [
                    { chave: 'cat1', nome: 'Cateto vertical (b)', min: 2, max: 14 },
                    { chave: 'cat2', nome: 'Cateto da base (c)', min: 2, max: 16 }
                ];
            }
            if (estadoLab.forma === 'trapezio') {
                return [
                    { chave: 'B', nome: 'Base maior (B)', min: 2, max: 18 },
                    { chave: 'bMenor', nome: 'Base menor (b)', min: 2, max: 18 },
                    { chave: 'h', nome: 'Altura (h)', min: 2, max: 13 }
                ];
            }
            if (estadoLab.forma === 'losango') {
                return [
                    { chave: 'D', nome: 'Diagonal horiz. (D)', min: 2, max: 18 },
                    { chave: 'd', nome: 'Diagonal vert. (d)', min: 2, max: 14 }
                ];
            }
            return [{ chave: 'r', nome: 'Raio (r)', min: 1, max: 9 }];
        }

        function renderizarSaidaLab() {
            const f = estadoLab.forma;
            if (f === 'retangulo') {
                const { b, h } = estadoLab;
                const notaQuadrado = b === h ? ' (base = altura: formou um quadrado!)' : '';
                elLabSvg.innerHTML = svgRetangulo(`${b}`, `${h}`, b, h, ESCALA_LAB);
                elLabSaida.innerHTML = `
                    <div><strong>Retângulo (${b} × ${h})${notaQuadrado}:</strong></div>
                    <div>Perímetro: P = 2 × (${b} + ${h}) = 2 × ${b + h} = <strong>${2 * (b + h)}</strong></div>
                    <div>Área: A = b × h = ${b} × ${h} = <strong>${b * h}</strong></div>
                `;
            } else if (f === 'quadrado') {
                const { L } = estadoLab;
                elLabSvg.innerHTML = svgQuadrado(`${L}`, L, ESCALA_LAB);
                elLabSaida.innerHTML = `
                    <div><strong>Quadrado de lado L = ${L}:</strong></div>
                    <div>Perímetro: P = 4 × ${L} = <strong>${4 * L}</strong></div>
                    <div>Área: A = ${L}<sup>2</sup> = ${L} × ${L} = <strong>${L * L}</strong></div>
                `;
            } else if (f === 'triangulo') {
                const { b, h } = estadoLab;
                elLabSvg.innerHTML = svgTrianguloArea(`${b}`, `${h}`, b, h, ESCALA_LAB);
                elLabSaida.innerHTML = `
                    <div><strong>Triângulo (base ${b}, altura ${h}):</strong></div>
                    <div>Fórmula: A = (b × h) ÷ 2</div>
                    <div>Cálculo: (${b} × ${h}) ÷ 2 = ${b * h} ÷ 2 = <strong>${formatarNumeroBR((b * h) / 2)}</strong></div>
                `;
            } else if (f === 'pitagoras') {
                const { cat1, cat2 } = estadoLab;
                const somaQuad = cat1 * cat1 + cat2 * cat2;
                const hip = Math.sqrt(somaQuad);
                const ehInteiro = Number.isInteger(hip);
                const txtHip = ehInteiro ? `${hip}` : `≈${formatarNumeroBR(hip)}`;
                elLabSvg.innerHTML = svgTrianguloRetangulo(`${cat1}`, `${cat2}`, txtHip, cat1, cat2, ESCALA_LAB);
                elLabSaida.innerHTML = `
                    <div><strong>Triângulo Retângulo (catetos ${cat1} e ${cat2}):</strong></div>
                    <div>Hipotenusa: a² = ${cat1}² + ${cat2}² = ${cat1 * cat1} + ${cat2 * cat2} = ${somaQuad} → a = √${somaQuad} ${ehInteiro ? '=' : '≈'} <strong>${formatarNumeroBR(hip)}</strong></div>
                    <div>Perímetro ${ehInteiro ? '=' : '≈'} <strong>${formatarNumeroBR(cat1 + cat2 + hip)}</strong> &nbsp;|&nbsp; Área = (${cat1} × ${cat2}) ÷ 2 = <strong>${formatarNumeroBR((cat1 * cat2) / 2)}</strong></div>
                `;
            } else if (f === 'trapezio') {
                const { B, bMenor, h } = estadoLab;
                elLabSvg.innerHTML = svgTrapezio(`${B}`, `${bMenor}`, `${h}`, B, bMenor, h, ESCALA_LAB);
                elLabSaida.innerHTML = `
                    <div><strong>Trapézio (B = ${B}, b = ${bMenor}, h = ${h}):</strong></div>
                    <div>Soma das bases: ${B} + ${bMenor} = ${B + bMenor}</div>
                    <div>Área: (${B + bMenor} × ${h}) ÷ 2 = ${(B + bMenor) * h} ÷ 2 = <strong>${formatarNumeroBR(((B + bMenor) * h) / 2)}</strong></div>
                `;
            } else if (f === 'losango') {
                const { D, d } = estadoLab;
                elLabSvg.innerHTML = svgLosango(`${D}`, `${d}`, D, d, ESCALA_LAB);
                elLabSaida.innerHTML = `
                    <div><strong>Losango (D = ${D}, d = ${d}):</strong></div>
                    <div>Fórmula: A = (D × d) ÷ 2</div>
                    <div>Cálculo: (${D} × ${d}) ÷ 2 = ${D * d} ÷ 2 = <strong>${formatarNumeroBR((D * d) / 2)}</strong></div>
                `;
            } else {
                const { r } = estadoLab;
                elLabSvg.innerHTML = svgCirculo(`r = ${r}`, r * 6.2);
                elLabSaida.innerHTML = `
                    <div><strong>Círculo de raio r = ${r} (diâmetro d = ${2 * r}):</strong></div>
                    <div>Com π = 3,14 → C = <strong>${formatarNumeroBR(2 * 3.14 * r)}</strong> &nbsp;|&nbsp; A = 3,14 × ${r * r} = <strong>${formatarNumeroBR(3.14 * r * r)}</strong></div>
                    <div>Com π = 3 → C = 2 × 3 × ${r} = <strong>${6 * r}</strong> &nbsp;|&nbsp; A = 3 × ${r * r} = <strong>${3 * r * r}</strong></div>
                `;
            }
        }

        function reconstruirControlesLab() {
            elLabControles.innerHTML = '';
            const specs = obterSpecsLab();
            specs.forEach(sp => {
                const item = document.createElement('div');
                item.className = 'geo10-controle-item';
                const valTexto = sp.exibir ? sp.exibir(estadoLab[sp.chave]) : String(estadoLab[sp.chave]);
                item.innerHTML = `
                    <span>${sp.nome}</span>
                    <div class="geo10-controle-btns">
                        <button type="button" class="btn-geo10-fixo" data-d="-1" aria-label="Diminuir ${sp.nome}">-</button>
                        <strong>${valTexto}</strong>
                        <button type="button" class="btn-geo10-fixo" data-d="1" aria-label="Aumentar ${sp.nome}">+</button>
                    </div>
                `;
                const visor = item.querySelector('strong');
                item.querySelectorAll('.btn-geo10-fixo').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const novo = estadoLab[sp.chave] + Number(btn.dataset.d);
                        if (novo < sp.min || novo > sp.max) {
                            tocarSom('erro');
                            return;
                        }
                        estadoLab[sp.chave] = novo;
                        if (visor) visor.textContent = sp.exibir ? sp.exibir(novo) : String(novo);
                        tocarSom('clique');
                        renderizarSaidaLab();
                    });
                });
                elLabControles.appendChild(item);
            });
            renderizarSaidaLab();
        }

        formasLab.forEach((f, idx) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-geo10-pill' + (idx === 0 ? ' ativo' : '');
            btn.textContent = f.rotulo;
            btn.addEventListener('click', () => {
                estadoLab.forma = f.id;
                elLabSeletor.querySelectorAll('.btn-geo10-pill').forEach((b, i) => b.classList.toggle('ativo', i === idx));
                tocarSom('clique');
                reconstruirControlesLab();
            });
            elLabSeletor.appendChild(btn);
        });

        reconstruirControlesLab();
    }

    document.querySelectorAll('#checagem-modulo10 .checagem10-item').forEach(item => {
        const correta = item.dataset.correta;
        const feedback = item.querySelector('.checagem10-feedback');
        item.querySelectorAll('.checagem10-opcao').forEach(opcao => {
            opcao.addEventListener('click', () => {
                const acertou = opcao.dataset.opcao === correta;
                item.querySelectorAll('.checagem10-opcao').forEach(o => o.classList.remove('opcao-errada'));
                opcao.classList.add(acertou ? 'opcao-correta' : 'opcao-errada');
                if (acertou) {
                    item.querySelectorAll('.checagem10-opcao').forEach(o => { o.disabled = true; });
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

    const QUESTOES_MODULO10 = [
        {
            id: 1,
            categoria: 'Elementos Fundamentais',
            modo: 'multipla',
            svgQuadro: `<svg viewBox="0 0 240 130"><line x1="50" y1="65" x2="190" y2="65" class="svg-forma" /><circle cx="50" cy="65" r="4.5" class="svg-ponto-centro" /><circle cx="190" cy="65" r="4.5" class="svg-ponto-centro" /><text x="50" y="92" class="svg-texto">A</text><text x="190" y="92" class="svg-texto">B</text></svg>`,
            enunciado: 'Observe a figura limitada pelos pontos <strong>A</strong> e <strong>B</strong>, que possui começo e fim definidos e pode ser medida com uma régua. Qual elemento fundamental da geometria plana ela representa?',
            opcoes: [
                'Reta infinita nos dois sentidos',
                'Segmento de reta AB',
                'Semirreta de origem A',
                'Plano bidimensional'
            ],
            respostaCorreta: 'Segmento de reta AB',
            explicacaoAcerto: 'Perfeito! O segmento de reta é o pedaço da reta limitado entre dois pontos (tem começo e fim).',
            dicaErro: 'A reta não tem começo nem fim e a semirreta só tem origem de um lado. Quando há dois pontos limitando o início e o fim, temos um segmento de reta!'
        },
        {
            id: 2,
            categoria: 'Construindo um Ângulo',
            modo: 'construtor',
            tipoConstrutor: 'angulo',
            grausInicial: 60,
            grausAlvo: 135,
            dicaConstrutor: 'Use os botões - e + (de 15° em 15°) para abrir o ângulo no desenho!',
            enunciado: 'Ajuste a abertura entre as duas semirretas no quadro acima para construir um <strong>ângulo obtuso de 135°</strong>:',
            explicacaoAcerto: 'Excelente! 135° está entre 90° e 180°, formando um ângulo obtuso (mais aberto que um canto reto)!',
            dicaErro: 'Um ângulo reto mede 90° e um raso mede 180°. Use os botões + e - até o visor indicar exatamente 135°.'
        },
        {
            id: 3,
            categoria: 'Classificação de Ângulos',
            modo: 'multipla',
            svgQuadro: svgAngulo(90),
            enunciado: 'Sobre a medida dos <strong>ângulos em graus (°)</strong>, qual das alternativas abaixo está <strong>totalmente correta</strong>?',
            opcoes: [
                'O ângulo agudo mede mais de 90° e o obtuso mede menos de 90°',
                'O ângulo reto mede 180° e forma uma linha reta',
                'O ângulo raso mede 90° e é representado por um quadradinho no vértice',
                'O ângulo agudo é menor que 90°, o reto é igual a 90°, o obtuso fica entre 90° e 180° e o raso mede 180°'
            ],
            respostaCorreta: 'O ângulo agudo é menor que 90°, o reto é igual a 90°, o obtuso fica entre 90° e 180° e o raso mede 180°',
            explicacaoAcerto: 'Isso mesmo! Agudo (< 90°), reto (= 90°), obtuso (entre 90° e 180°) e raso (= 180°)!',
            dicaErro: 'Lembre-se da ordem crescente de abertura: agudo (< 90°), reto (= 90°, canto perfeito), obtuso (entre 90° e 180°) e raso (= 180°, meia-volta).'
        },
        {
            id: 4,
            categoria: 'Polígonos: Triângulos e Quadriláteros',
            modo: 'multipla',
            svgQuadro: svgTrianguloLados('7', '7', '4'),
            enunciado: 'Observe o triângulo de lados <strong>7, 7 e 4</strong> e relembre os polígonos estudados. Qual afirmação está <strong>correta</strong>?',
            opcoes: [
                'Esse triângulo é isósceles (2 lados iguais), enquanto o trapézio é o quadrilátero que tem apenas um par de lados paralelos',
                'Esse triângulo é equilátero, pois possui dois lados iguais a 7',
                'Esse triângulo é escaleno, pois a base mede 4',
                'Todo losango possui apenas 3 lados diferentes'
            ],
            respostaCorreta: 'Esse triângulo é isósceles (2 lados iguais), enquanto o trapézio é o quadrilátero que tem apenas um par de lados paralelos',
            explicacaoAcerto: 'Correto! Com 2 lados iguais (7 e 7), o triângulo é isósceles; e o trapézio tem apenas um par de bases paralelas (B e b)!',
            dicaErro: 'Equilátero tem 3 lados iguais, isósceles tem 2 lados iguais e escaleno tem os 3 lados diferentes.'
        },
        {
            id: 5,
            categoria: 'Perímetro do Retângulo',
            modo: 'teclado',
            svgQuadro: svgRetangulo('11', '6'),
            respostaCorreta: 34,
            enunciado: 'Qual é o <strong>perímetro</strong> do retângulo representado na figura acima?',
            explicacaoAcerto: 'Exato! Somando os quatro lados do contorno: P = 2 × (11 + 6) = 2 × 17 = 34!',
            dicaErro: 'Cuidado para não somar apenas dois lados! O retângulo tem duas bases de 11 e duas alturas de 6: P = 11 + 6 + 11 + 6 = 34.'
        },
        {
            id: 6,
            categoria: 'Área do Retângulo',
            modo: 'teclado',
            svgQuadro: svgRetangulo('13', '7'),
            respostaCorreta: 91,
            enunciado: 'Qual é a <strong>área</strong> do retângulo de base <strong>13</strong> e altura <strong>7</strong> mostrado na figura?',
            explicacaoAcerto: 'Muito bem! A = b × h = 13 × 7 = 91!',
            dicaErro: 'Na área do retângulo multiplicamos a base pela altura (sem dividir por 2): A = 13 × 7 = 91.'
        },
        {
            id: 7,
            categoria: 'Perímetro do Quadrado',
            modo: 'teclado',
            svgQuadro: svgQuadrado('9'),
            respostaCorreta: 36,
            enunciado: 'Qual é o <strong>perímetro</strong> do quadrado de lado <strong>9</strong>?',
            explicacaoAcerto: 'Correto! Como o quadrado tem 4 lados iguais a 9, P = 4 × 9 = 36!',
            dicaErro: 'O perímetro é a soma dos 4 lados iguais do quadrado: P = 4 × 9 = 36 (não confunda com a área 9² = 81!).'
        },
        {
            id: 8,
            categoria: 'Área do Quadrado',
            modo: 'teclado',
            svgQuadro: svgQuadrado('14'),
            respostaCorreta: 196,
            enunciado: 'Um piso quadrado tem lado medindo <strong>14 cm</strong>. Qual é a <strong>área</strong> (em cm<sup>2</sup>) desse piso?',
            explicacaoAcerto: 'Excelente! A = L² = 14 × 14 = 196 cm²!',
            dicaErro: 'Aplique A = L² = 14 × 14 (cuidado: 14² não é 14 × 2 e nem 14 × 4!). Multiplicando 14 × 14 obtemos 196.'
        },
        {
            id: 9,
            categoria: 'Construindo Perímetro e Área',
            modo: 'construtor',
            tipoConstrutor: 'retangulo',
            bInicial: 5,
            hInicial: 3,
            perimetroAlvo: 20,
            areaAlvo: 24,
            dicaConstrutor: 'Procure dois números cuja soma seja 10 (pois 2 × 10 = 20) e cujo produto seja 24!',
            enunciado: 'Ajuste a <strong>base</strong> e a <strong>altura</strong> da figura para construir um retângulo que tenha simultaneamente <strong>perímetro igual a 20</strong> e <strong>área igual a 24</strong>:',
            explicacaoAcerto: 'Brilhante! Com lados 6 e 4, o perímetro vale 2 × (6 + 4) = 20 e a área vale 6 × 4 = 24!',
            dicaErro: 'Se P = 2 × (b + h) = 20, então b + h = 10. Quais dois números que somam 10 também dão b × h = 24? Teste 6 e 4!'
        },
        {
            id: 10,
            categoria: 'Perímetro do Triângulo',
            modo: 'teclado',
            svgQuadro: svgTrianguloLados('10', '12', '9'),
            respostaCorreta: 31,
            enunciado: 'Qual é o <strong>perímetro</strong> do triângulo cujos lados medem <strong>10</strong>, <strong>12</strong> e <strong>9</strong>?',
            explicacaoAcerto: 'Perfeito! O perímetro é a soma de todos os lados do contorno: 10 + 12 + 9 = 31!',
            dicaErro: 'Para achar o perímetro do triângulo, basta somar as medidas dos seus três lados: 10 + 12 + 9.'
        },
        {
            id: 11,
            categoria: 'Área do Triângulo',
            modo: 'teclado',
            svgQuadro: svgTrianguloArea('10', '9'),
            respostaCorreta: 45,
            enunciado: 'Calcule a <strong>área</strong> do triângulo de base <strong>b = 10</strong> e altura <strong>h = 9</strong>:',
            explicacaoAcerto: 'Exato! A = (b × h) ÷ 2 = (10 × 9) ÷ 2 = 90 ÷ 2 = 45!',
            dicaErro: 'Não esqueça de dividir por 2 na área do triângulo! Faça (10 × 9) ÷ 2 = 90 ÷ 2 = 45.'
        },
        {
            id: 12,
            categoria: 'Triângulo Retângulo: Hipotenusa',
            modo: 'teclado',
            svgQuadro: svgTrianguloRetangulo('6', '8', 'X'),
            respostaCorreta: 10,
            enunciado: 'No triângulo retângulo acima, os catetos que formam o ângulo de 90° medem <strong>6</strong> e <strong>8</strong>. Qual é a medida da <strong>hipotenusa X</strong>?',
            explicacaoAcerto: 'Excelente! X² = 6² + 8² = 36 + 64 = 100 → X = √100 = 10!',
            dicaErro: 'Pelo Teorema de Pitágoras: X² = 6² + 8² = 36 + 64 = 100. Agora extraia a raiz quadrada de 100!'
        },
        {
            id: 13,
            categoria: 'Triângulo Retângulo: Cateto',
            modo: 'teclado',
            svgQuadro: svgTrianguloRetangulo('5', 'X', '13'),
            respostaCorreta: 12,
            enunciado: 'Neste triângulo retângulo, um cateto mede <strong>5</strong> e a hipotenusa (oposta aos 90°) mede <strong>13</strong>. Qual é o valor do outro <strong>cateto X</strong>?',
            explicacaoAcerto: 'Muito bem! 5² + X² = 13² → 25 + X² = 169 → X² = 169 − 25 = 144 → X = √144 = 12!',
            dicaErro: 'Aqui 13 já é a hipotenusa! Monte 5² + X² = 13² → 25 + X² = 169 → X² = 144 e tire a raiz quadrada de 144.'
        },
        {
            id: 14,
            categoria: 'Área do Trapézio',
            modo: 'teclado',
            svgQuadro: svgTrapezio('14', '8', '4'),
            respostaCorreta: 44,
            enunciado: 'Calcule a <strong>área</strong> do trapézio de base maior <strong>B = 14 m</strong>, base menor <strong>b = 8 m</strong> e altura <strong>h = 4 m</strong>:',
            explicacaoAcerto: 'Correto! A = ((14 + 8) × 4) ÷ 2 = (22 × 4) ÷ 2 = 88 ÷ 2 = 44 m²!',
            dicaErro: 'Use A = ((B + b) × h) ÷ 2: primeiro some as bases (14 + 8 = 22), multiplique pela altura 4 (88) e divida por 2!'
        },
        {
            id: 15,
            categoria: 'Área do Losango',
            modo: 'teclado',
            svgQuadro: svgLosango('12', '8'),
            respostaCorreta: 48,
            enunciado: 'Um losango possui diagonal maior <strong>D = 12 cm</strong> e diagonal menor <strong>d = 8 cm</strong>. Qual é a sua <strong>área</strong> (em cm<sup>2</sup>)?',
            explicacaoAcerto: 'Perfeito! A = (D × d) ÷ 2 = (12 × 8) ÷ 2 = 96 ÷ 2 = 48 cm²!',
            dicaErro: 'Multiplique as duas diagonais e divida por 2: A = (12 × 8) ÷ 2 = 96 ÷ 2 = 48.'
        },
        {
            id: 16,
            categoria: 'Perímetro vs Área no Cotidiano',
            modo: 'multipla',
            svgQuadro: svgCirculo('r', 46),
            enunciado: 'Qual alternativa diferencia corretamente <strong>circunferência e círculo</strong>, assim como <strong>perímetro e área</strong>?',
            opcoes: [
                'Circunferência é a região interna preenchida em cm², e círculo é apenas o contorno em cm',
                'Para colocar grama em todo o chão de um campo usamos o perímetro, e para cercar a borda usamos a área',
                'Circunferência é a linha do contorno (medida em unidades simples como cm ou m), enquanto o círculo inclui a superfície interna preenchida (área em cm² ou m²)',
                'O raio de um círculo vale sempre o dobro do seu diâmetro (r = 2d)'
            ],
            respostaCorreta: 'Circunferência é a linha do contorno (medida em unidades simples como cm ou m), enquanto o círculo inclui a superfície interna preenchida (área em cm² ou m²)',
            explicacaoAcerto: 'Exato! Contorno/perímetro usa unidades simples (cm, m), superfície interna/área usa unidades quadradas (cm², m²), e d = 2r!',
            dicaErro: 'Lembre-se: circunferência é só a linha da borda (contorno), círculo é a borda + interior preenchido (área), e o diâmetro é o dobro do raio (d = 2r).'
        },
        {
            id: 17,
            categoria: 'Raio e Diâmetro no Círculo',
            modo: 'construtor',
            tipoConstrutor: 'circulo',
            rInicial: 3,
            rAlvo: 6,
            dicaConstrutor: 'Lembre-se da relação d = 2r: o raio mede metade do diâmetro!',
            enunciado: 'Uma roda circular tem <strong>diâmetro total d = 12 cm</strong> de uma borda à outra passando pelo centro. Ajuste o <strong>raio r</strong> da figura acima para corresponder a essa roda:',
            explicacaoAcerto: 'Certíssimo! Como d = 2r, uma roda com diâmetro 12 cm possui raio r = 12 ÷ 2 = 6 cm!',
            dicaErro: 'O diâmetro atravessa o círculo inteiro (d = 2r). Divida 12 por 2 para encontrar o raio r!'
        },
        {
            id: 18,
            categoria: 'Comprimento da Circunferência',
            modo: 'teclado',
            svgQuadro: svgCirculo('r = 5', 46),
            respostaCorreta: 30,
            enunciado: 'Qual é o <strong>comprimento da circunferência</strong> (o contorno completo) de raio <strong>r = 5</strong>? <strong>(Use π = 3)</strong>',
            explicacaoAcerto: 'Muito bem! C = 2 × π × r = 2 × 3 × 5 = 30!',
            dicaErro: 'A fórmula do comprimento da circunferência é C = 2 × π × r. Com π = 3 e r = 5, calcule 2 × 3 × 5!'
        },
        {
            id: 19,
            categoria: 'Área do Círculo (π = 3)',
            modo: 'teclado',
            svgQuadro: svgCirculo('r = 6', 48),
            respostaCorreta: 108,
            enunciado: 'Qual é a <strong>área do círculo</strong> de raio <strong>r = 6</strong>? <strong>(Use π = 3)</strong>',
            explicacaoAcerto: 'Excelente! Calculando a potência primeiro: r² = 6² = 36, e A = 3 × 36 = 108!',
            dicaErro: 'Use A = π × r²! Eleve o raio ao quadrado primeiro (6² = 6 × 6 = 36, e não 12!) e depois multiplique por π = 3: 3 × 36 = 108.'
        },
        {
            id: 20,
            categoria: 'Desafio Final (Diâmetro e π = 3,14)',
            modo: 'teclado',
            svgQuadro: svgCirculo('r = ?', 46, true, 'd = 6 cm'),
            respostaCorreta: 28.26,
            enunciado: 'Desafio Final! O mostrador circular de um relógio possui <strong>diâmetro d = 6 cm</strong>. Considerando <strong>π = 3,14</strong>, qual é a <strong>área</strong> (em cm<sup>2</sup>) desse mostrador? (Use vírgula nos decimais)',
            explicacaoAcerto: 'Parabéns! Do diâmetro d = 6 cm achamos o raio r = 3 cm; depois r² = 3² = 9 e A = 3,14 × 9 = 28,26 cm²! Você concluiu o Módulo 10!',
            dicaErro: 'Passo 1: ache o raio dividindo o diâmetro por 2 (r = 6 ÷ 2 = 3 cm). Passo 2: calcule r² = 3² = 9. Passo 3: multiplique 3,14 × 9 = 28,26!'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo10_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo10', lista, QUESTOES_MODULO10.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO10.some(q => q.id === numId)) {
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
        graus: 60,
        b: 5,
        h: 3,
        r: 3
    };

    function atualizarQuadroConstrutor(q) {
        if (!q || q.modo !== 'construtor' || !elQuadroVisual) return;
        let svgAtual = '';
        let textoStatus = '';

        if (q.tipoConstrutor === 'angulo') {
            svgAtual = svgAngulo(estadoConstrutorEx.graus);
            const info = classificarAngulo(estadoConstrutorEx.graus);
            textoStatus = `Abertura atual: <strong>${estadoConstrutorEx.graus}°</strong> (${info.nome})`;
        } else if (q.tipoConstrutor === 'retangulo') {
            const { b, h } = estadoConstrutorEx;
            svgAtual = svgRetangulo(`${b}`, `${h}`, b, h, 8.0);
            textoStatus = `Retângulo montado: <strong>${b} × ${h}</strong> (lados proporcionais)`;
        } else if (q.tipoConstrutor === 'circulo') {
            const { r } = estadoConstrutorEx;
            svgAtual = svgCirculo(`r = ${r} cm`, r * 5.6);
            textoStatus = `Raio escolhido: <strong>r = ${r} cm</strong>`;
        }

        elQuadroVisual.style.display = 'flex';
        elQuadroVisual.innerHTML = `
            <span class="quadro-visual-legenda">Figura em construção:</span>
            <div class="quadro-geo10-svg">${svgAtual}</div>
        `;
        if (elConstrutorStatus) {
            elConstrutorStatus.innerHTML = textoStatus;
        }
    }

    function montarPainelConstrutor(q) {
        if (!elConstrutorControles) return;
        elConstrutorControles.innerHTML = '';

        let controles = [];
        if (q.tipoConstrutor === 'angulo') {
            estadoConstrutorEx.graus = q.grausInicial || 60;
            controles = [{ chave: 'graus', nome: 'Abertura (°)', passo: 15, min: 15, max: 180, sufixo: '°' }];
        } else if (q.tipoConstrutor === 'retangulo') {
            estadoConstrutorEx.b = q.bInicial || 5;
            estadoConstrutorEx.h = q.hInicial || 3;
            controles = [
                { chave: 'b', nome: 'Base (b)', passo: 1, min: 1, max: 14, sufixo: '' },
                { chave: 'h', nome: 'Altura (h)', passo: 1, min: 1, max: 12, sufixo: '' }
            ];
        } else if (q.tipoConstrutor === 'circulo') {
            estadoConstrutorEx.r = q.rInicial || 3;
            controles = [{ chave: 'r', nome: 'Raio (r)', passo: 1, min: 1, max: 10, sufixo: ' cm' }];
        }

        controles.forEach(ctrl => {
            const div = document.createElement('div');
            div.className = 'geo10-controle-item';
            div.innerHTML = `
                <span>${ctrl.nome}</span>
                <div class="geo10-controle-btns">
                    <button type="button" class="btn-geo10-fixo" data-d="-1" aria-label="Diminuir ${ctrl.nome}">-</button>
                    <strong>${estadoConstrutorEx[ctrl.chave]}${ctrl.sufixo}</strong>
                    <button type="button" class="btn-geo10-fixo" data-d="1" aria-label="Aumentar ${ctrl.nome}">+</button>
                </div>
            `;
            const visor = div.querySelector('strong');
            div.querySelectorAll('.btn-geo10-fixo').forEach(btn => {
                btn.addEventListener('click', () => {
                    const novo = estadoConstrutorEx[ctrl.chave] + Number(btn.dataset.d) * ctrl.passo;
                    if (novo < ctrl.min || novo > ctrl.max) {
                        tocarSom('erro');
                        return;
                    }
                    estadoConstrutorEx[ctrl.chave] = novo;
                    if (visor) visor.textContent = `${novo}${ctrl.sufixo}`;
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
            const q = QUESTOES_MODULO10[indiceQuestaoAtual];
            if (!q || q.modo !== 'construtor') return;
            montarPainelConstrutor(q);
            tocarSom('clique');
            mostrarAvisoLateral('Figura Reiniciada', 'As medidas voltaram ao estado inicial da questão.');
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
        QUESTOES_MODULO10.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO10.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO10.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO10.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO10.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 10!</h3>
                    <p>Você dominou ângulos, polígonos, perímetro, áreas, círculo, circunferência e o Teorema de Pitágoras na geometria plana!</p>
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
        const q = QUESTOES_MODULO10[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO10.length}`;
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
                    <span class="quadro-visual-legenda">Figura da questão:</span>
                    <div class="quadro-geo10-svg">${q.svgQuadro}</div>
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
            if (elConstrutorDica) elConstrutorDica.textContent = q.dicaConstrutor || 'Ajuste as medidas da figura!';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO10.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO10.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO10.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderConstrutor) {
        btnResponderConstrutor.addEventListener('click', () => {
            const q = QUESTOES_MODULO10[indiceQuestaoAtual];
            if (!q || q.modo !== 'construtor') return;

            if (q.tipoConstrutor === 'angulo') {
                if (estadoConstrutorEx.graus === q.grausAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(q, `${estadoConstrutorEx.graus}°`);
                }
            } else if (q.tipoConstrutor === 'retangulo') {
                const { b, h } = estadoConstrutorEx;
                const p = 2 * (b + h);
                const a = b * h;
                if (p === q.perimetroAlvo && a === q.areaAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `base = ${b} e altura = ${h}`,
                        `Com essas medidas, o perímetro atual é <strong>${p}</strong> e a área atual é <strong>${a}</strong>.`
                    );
                }
            } else if (q.tipoConstrutor === 'circulo') {
                if (estadoConstrutorEx.r === q.rAlvo) {
                    registrarAcerto(q);
                } else {
                    exibirFeedbackErro(
                        q,
                        `r = ${estadoConstrutorEx.r} cm`,
                        `Com raio ${estadoConstrutorEx.r} cm, o diâmetro seria <strong>${2 * estadoConstrutorEx.r} cm</strong>.`
                    );
                }
            }
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO10[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const bruto = elInputResposta ? elInputResposta.value.trim().replace(/\s+/g, '') : '';
            if (bruto === '' || bruto === ',') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um valor numérico antes de responder.');
                return;
            }

            const normalizado = bruto.replace(',', '.');
            const valorUsuario = Number(normalizado);
            if (isNaN(valorUsuario)) {
                mostrarAvisoLateral('Número Inválido!', 'Digite apenas números (use vírgula para decimais).');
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
            if (indiceQuestaoAtual < QUESTOES_MODULO10.length - 1) {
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
