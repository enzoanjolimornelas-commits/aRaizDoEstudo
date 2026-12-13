const aside = document.getElementById('sobre');
let frases = [
    ["Antes de escalar grandes galhos é preciso garantir que suas raízes estejam firmes na terra...", "Para aprender assuntos mais complexos, primeiro deve-se fortalecer as bases da matemática."],
    ["É impossível ser um matemático sem ser um poeta da alma.", "-Sofya Kovalevskaya"],
    ["A Geometria é o conhecimento do que existe eternamente.", "-Pitágoras"]
];
let i = 0;

function trocarFrase() {
    if (!aside) return;
    aside.innerHTML = '';

    const h2 = document.createElement('h2');
    const p = document.createElement('p');

    h2.textContent = frases[i][0];
    p.textContent = frases[i][1];

    aside.appendChild(h2);
    aside.appendChild(p);

    i++;

    if (i >= frases.length) {
        i = 0;
    }
}

const MODOS_DALTONISMO = ['deuteranopia', 'protanopia', 'tritanopia', 'alto-contraste'];

function normalizarModoDaltonismo(valor) {
    if (valor === 'acessivel') return 'deuteranopia';
    if (MODOS_DALTONISMO.includes(valor)) return valor;
    return 'padrao';
}

function aplicarModoDaltonismo(modo) {
    const modoNormalizado = normalizarModoDaltonismo(modo);
    document.body.classList.remove(
        'modo-daltonico',
        'modo-deuteranopia',
        'modo-protanopia',
        'modo-tritanopia',
        'modo-alto-contraste'
    );

    if (modoNormalizado !== 'padrao') {
        document.body.classList.add('modo-daltonico', `modo-${modoNormalizado}`);
    }

    localStorage.setItem('modoDaltonismo', modoNormalizado);
}

window.aplicarModoDaltonismo = aplicarModoDaltonismo;
window.normalizarModoDaltonismo = normalizarModoDaltonismo;

document.addEventListener('DOMContentLoaded', () => {
    const seletorDaltonismo = document.createElement('select');
    seletorDaltonismo.id = 'seletor-daltonismo';
    seletorDaltonismo.setAttribute('aria-label', 'Modo de cores e acessibilidade para daltonismo');
    seletorDaltonismo.innerHTML = `
        <option value="padrao">Cores Padrão</option>
        <option value="deuteranopia">Deuteranopia (Verde-Vermelho)</option>
        <option value="protanopia">Protanopia (Vermelho-Verde)</option>
        <option value="tritanopia">Tritanopia (Azul-Amarelo)</option>
        <option value="alto-contraste">Alto Contraste</option>
    `;

    const modoSalvo = normalizarModoDaltonismo(localStorage.getItem('modoDaltonismo'));
    seletorDaltonismo.value = modoSalvo;
    aplicarModoDaltonismo(modoSalvo);

    seletorDaltonismo.addEventListener('change', (e) => {
        aplicarModoDaltonismo(e.target.value);
    });

    const headerElement = document.querySelector('header');
    if (headerElement) {
        let headerDiv = headerElement.querySelector('.header-direita');
        if (!headerDiv) {
            const filhosDiv = Array.from(headerElement.children).filter(el => el.tagName === 'DIV');
            headerDiv = filhosDiv[filhosDiv.length - 1] || null;
        }
        if (!headerDiv) {
            headerDiv = document.createElement('div');
            headerElement.appendChild(headerDiv);
        }
        headerDiv.classList.add('header-controles-direita');
        const seletorAntigo = headerDiv.querySelector('#seletor-daltonismo');
        if (seletorAntigo) seletorAntigo.remove();
        const authExistente = headerDiv.querySelector('#firebase-auth-container');
        if (authExistente) {
            headerDiv.insertBefore(seletorDaltonismo, authExistente);
        } else {
            headerDiv.appendChild(seletorDaltonismo);
        }
    }

    const campoPesquisa = document.getElementById('pesquisar');
    const nosRaiz = document.querySelectorAll('.no-raiz');
    if (nosRaiz.length > 0) {
        nosRaiz.forEach((no, idx) => {
            const strongTitulo = no.querySelector('.rotulo-no-raiz strong');
            if (strongTitulo && !no.querySelector('.pilula-nome-modulo')) {
                const pilula = document.createElement('span');
                pilula.className = 'pilula-nome-modulo';
                const textoOriginal = strongTitulo.textContent.trim();
                const textoCurto = textoOriginal
                    .replace(/^1 2 3\.\.\.\s*\((.+)\)$/i, '1. $1')
                    .replace(/^Módulo\s+(\d+):\s*/i, '$1. ');
                pilula.textContent = textoCurto || `Módulo ${idx + 1}`;
                no.appendChild(pilula);
            }

            const linkCirculo = no.querySelector('.circulo-modulo');
            if (linkCirculo) {
                linkCirculo.addEventListener('click', (e) => {
                    const isMobileView = window.matchMedia('(max-width: 768px)').matches;
                    if (isMobileView && !no.classList.contains('popover-aberto')) {
                        e.preventDefault();
                        e.stopPropagation();
                        nosRaiz.forEach(outro => outro.classList.remove('popover-aberto'));
                        no.classList.add('popover-aberto');
                    }
                });
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.no-raiz')) {
                nosRaiz.forEach(no => no.classList.remove('popover-aberto'));
            }
        });
    }

    if (campoPesquisa && nosRaiz.length > 0) {
        campoPesquisa.addEventListener('input', (e) => {
            const termo = e.target.value.trim().toLowerCase();
            nosRaiz.forEach(no => {
                const nome = (no.dataset.nome || '').toLowerCase();
                if (!termo || nome.includes(termo)) {
                    no.classList.remove('oculto-busca');
                } else {
                    no.classList.add('oculto-busca');
                }
            });
        });
    }

    const TOTAL_MODULOS_ARVORE = 10;
    const TOTAL_QUESTOES_MODULO = 20;

    function obterResumoProgressoArvore() {
        if (window.RaizFirebase && typeof window.RaizFirebase.obterResumoArvore === 'function') {
            return window.RaizFirebase.obterResumoArvore();
        }

        const modulos = {};
        let modulosConcluidos = 0;
        let questoesConcluidasTotal = 0;
        const totalQuestoes = TOTAL_MODULOS_ARVORE * TOTAL_QUESTOES_MODULO;

        for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
            const modId = `modulo${m}`;
            let lista = [];
            try {
                const salvo = JSON.parse(localStorage.getItem(`${modId}_questoes_concluidas`));
                if (Array.isArray(salvo)) {
                    const unicas = new Set();
                    salvo.forEach((id) => {
                        const num = Number(id);
                        if (Number.isInteger(num) && num >= 1 && num <= TOTAL_QUESTOES_MODULO) {
                            unicas.add(num);
                        }
                    });
                    lista = Array.from(unicas);
                }
            } catch (_) {
                lista = [];
            }

            const concluidas = lista.length;
            const concluido = concluidas >= TOTAL_QUESTOES_MODULO;
            if (concluido) modulosConcluidos += 1;
            questoesConcluidasTotal += concluidas;

            modulos[modId] = {
                numero: m,
                concluidas,
                total: TOTAL_QUESTOES_MODULO,
                percentual: Math.round((concluidas / TOTAL_QUESTOES_MODULO) * 100),
                concluido
            };
        }

        const percentualArvore = Math.round(((questoesConcluidasTotal / totalQuestoes) * 100) * 10) / 10;
        return {
            modulos,
            modulosConcluidos,
            totalModulos: TOTAL_MODULOS_ARVORE,
            questoesConcluidasTotal,
            totalQuestoes,
            percentualArvore,
            percentualFormatado: Number.isInteger(percentualArvore)
                ? `${percentualArvore}%`
                : `${percentualArvore.toFixed(1).replace('.', ',')}%`
        };
    }

    function garantirPainelProgressoArvore() {
        const secaoArvore = document.getElementById('arvore-modulos');
        if (!secaoArvore) return null;

        let painel = document.getElementById('progresso-arvore');
        if (!painel) {
            painel = document.createElement('section');
            painel.id = 'progresso-arvore';
            painel.className = 'progresso-arvore-card';
            painel.setAttribute('aria-label', 'Progresso concluído na árvore de estudos');
            painel.innerHTML = `
                <div class="progresso-arvore-topo">
                    <span class="progresso-arvore-titulo">Progresso na Árvore</span>
                    <strong class="progresso-arvore-percentual" id="arvore-porcentagem">0%</strong>
                </div>
                <div class="progresso-arvore-trilha" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" aria-label="Porcentagem concluída na árvore">
                    <div class="progresso-arvore-barra" id="arvore-progresso-barra" style="width: 0%;"></div>
                </div>
                <div class="progresso-arvore-rodape">
                    <span class="progresso-arvore-detalhes" id="arvore-progresso-detalhes">0 de 10 módulos concluídos • 0 de 200 questões</span>
                    <span class="progresso-arvore-status" id="arvore-progresso-status">Entre com Google para salvar seu progresso na nuvem</span>
                </div>
            `;
            secaoArvore.parentNode.insertBefore(painel, secaoArvore);
        }
        return painel;
    }

    function atualizarProgressoNaArvore() {
        if (nosRaiz.length === 0) return;

        const resumo = obterResumoProgressoArvore();
        const painel = garantirPainelProgressoArvore();

        if (painel) {
            const elPorcentagem = painel.querySelector('#arvore-porcentagem');
            const elBarra = painel.querySelector('#arvore-progresso-barra');
            const elTrilha = painel.querySelector('.progresso-arvore-trilha');
            const elDetalhes = painel.querySelector('#arvore-progresso-detalhes');
            const elStatus = painel.querySelector('#arvore-progresso-status');

            if (elPorcentagem) elPorcentagem.textContent = resumo.percentualFormatado;
            if (elBarra) elBarra.style.width = `${Math.min(100, Math.max(0, resumo.percentualArvore))}%`;
            if (elTrilha) elTrilha.setAttribute('aria-valuenow', String(Math.round(resumo.percentualArvore)));
            if (elDetalhes) {
                elDetalhes.textContent = `${resumo.modulosConcluidos} de ${resumo.totalModulos} módulos concluídos • ${resumo.questoesConcluidasTotal} de ${resumo.totalQuestoes} questões`;
            }

            if (elStatus) {
                const usuario = window.RaizFirebase && typeof window.RaizFirebase.obterUsuarioAtual === 'function'
                    ? window.RaizFirebase.obterUsuarioAtual()
                    : null;
                if (usuario) {
                    const primeiroNome = (usuario.displayName || usuario.email || 'sua conta').split(' ')[0];
                    elStatus.textContent = `Progresso salvo na nuvem (${primeiroNome})`;
                    elStatus.classList.add('sincronizado');
                } else {
                    elStatus.textContent = 'Entre com Google para salvar seu progresso na nuvem';
                    elStatus.classList.remove('sincronizado');
                }
            }
        }

        nosRaiz.forEach((no) => {
            const classeNum = Array.from(no.classList).find((c) => /^no-raiz-\d+$/.test(c));
            if (!classeNum) return;
            const numModulo = parseInt(classeNum.replace('no-raiz-', ''), 10);
            if (isNaN(numModulo) || numModulo < 1 || numModulo > TOTAL_MODULOS_ARVORE) return;

            const dadosMod = resumo.modulos[`modulo${numModulo}`];
            if (!dadosMod) return;

            const wrapper = no.querySelector('.circulo-modulo-wrapper');
            const rotulo = no.querySelector('.rotulo-no-raiz');
            const acoes = no.querySelector('.acoes-no-raiz');

            no.classList.toggle('modulo-concluido', dadosMod.concluido);

            if (wrapper) {
                let seloCheck = wrapper.querySelector('.selo-check-circulo');
                if (dadosMod.concluido) {
                    if (!seloCheck) {
                        seloCheck = document.createElement('span');
                        seloCheck.className = 'selo-check-circulo';
                        seloCheck.setAttribute('aria-label', 'Módulo Concluído');
                        seloCheck.setAttribute('title', 'Módulo Concluído');
                        seloCheck.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>';
                        wrapper.appendChild(seloCheck);
                    }
                } else if (seloCheck) {
                    seloCheck.remove();
                }
            }

            let badgeNo = no.querySelector('.badge-modulo-concluido');
            if (dadosMod.concluido) {
                if (!badgeNo) {
                    badgeNo = document.createElement('span');
                    badgeNo.className = 'badge-modulo-concluido';
                    badgeNo.textContent = '✓ Módulo Concluído';
                    no.appendChild(badgeNo);
                }
            } else if (badgeNo) {
                badgeNo.remove();
            }

            if (rotulo) {
                let statusEl = rotulo.querySelector('.status-modulo-arvore');
                if (!statusEl) {
                    statusEl = document.createElement('div');
                    statusEl.className = 'status-modulo-arvore';
                    if (acoes) {
                        rotulo.insertBefore(statusEl, acoes);
                    } else {
                        rotulo.appendChild(statusEl);
                    }
                }
                if (dadosMod.concluido) {
                    statusEl.className = 'status-modulo-arvore concluido';
                    statusEl.textContent = '✓ Módulo Concluído';
                } else if (dadosMod.concluidas > 0) {
                    statusEl.className = 'status-modulo-arvore em-andamento';
                    statusEl.textContent = `${dadosMod.concluidas} / ${dadosMod.total} questões (${dadosMod.percentual}%)`;
                } else {
                    statusEl.className = 'status-modulo-arvore';
                    statusEl.textContent = `0 / ${dadosMod.total} questões (0%)`;
                }
            }
        });
    }

    atualizarProgressoNaArvore();
    window.atualizarProgressoNaArvore = atualizarProgressoNaArvore;

    window.addEventListener('raiz-progresso-atualizado', () => {
        atualizarProgressoNaArvore();
    });

    window.addEventListener('storage', () => {
        atualizarProgressoNaArvore();
    });

    if (aside) {
        trocarFrase();
        setInterval(() => {
            trocarFrase();
        }, 6000);
    }
});
