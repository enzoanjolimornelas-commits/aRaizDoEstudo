document.addEventListener("DOMContentLoaded", () => {
    const formulario = document.getElementById('formulario');
    const level = document.getElementById('nivel');
    const questao = document.getElementById('questao');
    const recorde = document.getElementById('recorde');
    const resposta = document.getElementById('resposta');
    const barraTempo = document.getElementById('barra-tempo');
    const barraVidas = document.getElementById('vidas');
    const folhas = document.querySelectorAll('.folha');
    const cardJogo = document.getElementById('card-jogo') || document.querySelector('#velocidade .cardCurso') || document.body;

    const barraPoderes = document.getElementById('barra-poderes');
    const botoesPoder = {
        pular: document.getElementById('btn-poder-pular'),
        tempo: document.getElementById('btn-poder-tempo'),
        trocar: document.getElementById('btn-poder-trocar')
    };
    const contadoresPoder = {
        pular: document.getElementById('cargas-pular'),
        tempo: document.getElementById('cargas-tempo'),
        trocar: document.getElementById('cargas-trocar')
    };

    const containerGeometria = document.createElement('div');
    containerGeometria.id = 'container-geometria';
    if (questao && questao.parentNode) {
        questao.parentNode.insertBefore(containerGeometria, questao);
    }

    const MAX_VIDAS_NORMAL = 3;
    const LIMITE_CARGAS_PODER = 5;
    const MARCOS_NIVEL = [1, 21, 36, 61, 81, 101, 122, 151];
    const CHAVE_CHECKPOINT_NORMAL = 'velocidade_nivel_max_normal';

    const CHECKPOINTS_NORMAL = [
        { nivel: 1, assunto: 'Soma e Subtração Básica' },
        { nivel: 21, assunto: 'Multiplicação e Números Negativos' },
        { nivel: 36, assunto: 'Divisão e Multiplicação' },
        { nivel: 61, assunto: 'Expressões Numéricas' },
        { nivel: 81, assunto: 'Álgebra, Potências e Raízes' },
        { nivel: 101, assunto: 'Geometria Plana' },
        { nivel: 122, assunto: 'Todos os Assuntos Misturados' }
    ];

    const AULAS_POR_ASSUNTO = {
        somaSubtracao: {
            modulo: 'Módulo 2: Soma e Subtração',
            teoria: 'modulos/modulo2.html',
            exercicios: 'modulos/modulo2.html?etapa=exercicios'
        },
        multiplicacao: {
            modulo: 'Módulo 3: Multiplicação e Divisão',
            teoria: 'modulos/modulo3.html',
            exercicios: 'modulos/modulo3.html?etapa=exercicios'
        },
        divisao: {
            modulo: 'Módulo 3: Multiplicação e Divisão',
            teoria: 'modulos/modulo3.html',
            exercicios: 'modulos/modulo3.html?etapa=exercicios'
        },
        expressoes: {
            modulo: 'Módulo 4: Expressões Numéricas',
            teoria: 'modulos/modulo4.html',
            exercicios: 'modulos/modulo4.html?etapa=exercicios'
        },
        potenciaRaiz: {
            modulo: 'Módulo 6: Potências e Raízes',
            teoria: 'modulos/modulo6.html',
            exercicios: 'modulos/modulo6.html?etapa=exercicios'
        },
        algebraEquacao: {
            modulo: 'Módulo 8: Álgebra e Equações',
            teoria: 'modulos/modulo8.html',
            exercicios: 'modulos/modulo8.html?etapa=exercicios'
        },
        geometria: {
            modulo: 'Módulo 10: Geometria Plana',
            teoria: 'modulos/modulo10.html',
            exercicios: 'modulos/modulo10.html?etapa=exercicios'
        }
    };

    let resultado = 0;
    let nivel = 1;
    let nivelInicialNormal = 1;
    let save = 0;
    let tempoTotal = 10;
    let timerJogo = null;
    let inicioContagemMs = 0;
    let duracaoContagemMs = 0;
    let escalaBarraSeg = 10;
    let normalMode = false;
    let vidas = 1;
    let ultimoNivelNotificado = 0;
    let timerAviso = null;
    let jogoAtivo = false;
    let acertosDesdeUltimoPoder = 0;
    let modalErroAbertoEm = 0;
    let subtipoAulaAtual = 'somaSubtracao';

    const cargasPoderes = {
        pular: 0,
        tempo: 0,
        trocar: 0
    };

    if (resposta) {
        resposta.disabled = true;
        resposta.addEventListener('input', () => {
            let limpo = resposta.value.replace(/[^\d-]/g, '');
            if (limpo.includes('-')) {
                const negativo = limpo.startsWith('-');
                limpo = (negativo ? '-' : '') + limpo.replace(/-/g, '');
            }
            if (resposta.value !== limpo) {
                resposta.value = limpo;
            }
        });
    }

    const estatisticasErros = {
        somaSubtracao: 0,
        multiplicacao: 0,
        divisao: 0,
        expressoes: 0,
        algebraPotencia: 0,
        geometria: 0
    };

    let tipoQuestaoAtual = 'somaSubtracao';

    const avisoElemento = document.createElement('div');
    avisoElemento.classList.add('aviso-dificuldade');
    avisoElemento.setAttribute('role', 'status');
    avisoElemento.setAttribute('aria-live', 'polite');
    document.body.appendChild(avisoElemento);

    const modalErro = document.createElement('div');
    modalErro.classList.add('modal-erro-overlay');
    modalErro.innerHTML = `
        <div class="modal-erro-conteudo" role="dialog" aria-modal="true" aria-labelledby="modal-titulo-erro">
            <h3 id="modal-titulo-erro">Ops! Fim da linha ou Vida perdida!</h3>
            <p id="modal-texto-erro"></p>
            <div id="modal-dica-conteudo" class="modal-dica"></div>
            <div id="modal-aula-vinculada" class="modal-aula-vinculada"></div>
            <div id="modal-estatisticas" class="modal-stats"></div>
            <div class="modal-acoes-rodape">
                <button type="button" id="modal-btn-continuar">Continuar Jogando</button>
                <button type="button" id="modal-btn-etapas" class="modal-btn-secundario" style="display: none;">Escolher Outro Assunto Inicial</button>
            </div>
        </div>
    `;
    document.body.appendChild(modalErro);

    const modalTituloErro = document.getElementById('modal-titulo-erro');
    const modalAulaVinculada = document.getElementById('modal-aula-vinculada');
    const modalBtnContinuar = document.getElementById('modal-btn-continuar');
    const modalBtnEtapas = document.getElementById('modal-btn-etapas');
    let callbackModalFechado = null;

    function atualizarUIPoderes() {
        if (!barraPoderes) return;
        if (!normalMode) {
            barraPoderes.style.display = 'none';
            return;
        }
        barraPoderes.style.display = 'flex';
        ['pular', 'tempo', 'trocar'].forEach(chave => {
            const qtd = cargasPoderes[chave];
            const btn = botoesPoder[chave];
            const spanCarga = contadoresPoder[chave];
            if (spanCarga) {
                spanCarga.textContent = `${qtd}/${LIMITE_CARGAS_PODER}`;
            }
            if (btn) {
                const habilitado = jogoAtivo && qtd > 0;
                btn.disabled = !habilitado;
                btn.classList.toggle('com-carga', qtd > 0);
                btn.classList.toggle('sem-carga', qtd <= 0);
                btn.classList.toggle('carga-maxima', qtd >= LIMITE_CARGAS_PODER);
            }
        });
    }

    function animarBotaoPoder(chave) {
        const btn = botoesPoder[chave];
        if (!btn) return;
        btn.classList.remove('poder-recebido');
        void btn.offsetWidth;
        btn.classList.add('poder-recebido');
        setTimeout(() => {
            btn.classList.remove('poder-recebido');
        }, 550);
    }

    function renderizarFolhasVidas(indiceRecuperado = -1) {
        folhas.forEach((folha, idx) => {
            folha.classList.toggle('folha-perdida', idx >= vidas);
            if (idx === indiceRecuperado) {
                folha.classList.remove('folha-recuperada');
                void folha.offsetWidth;
                folha.classList.add('folha-recuperada');
                setTimeout(() => folha.classList.remove('folha-recuperada'), 600);
            }
        });
    }

    function fecharModalErroEContinuar() {
        if (!modalErro.classList.contains('mostrar')) return;
        modalErro.classList.remove('mostrar');
        jogoAtivo = true;
        if (resposta) resposta.disabled = false;
        atualizarUIPoderes();
        if (typeof callbackModalFechado === 'function') {
            const fn = callbackModalFechado;
            callbackModalFechado = null;
            fn();
        }
        if (resposta && !window.matchMedia("(max-width: 768px)").matches) {
            resposta.focus();
        }
    }

    if (modalBtnContinuar) {
        modalBtnContinuar.addEventListener('click', () => {
            fecharModalErroEContinuar();
        });
    }

    function obterAulaVinculadaHTML() {
        const aula = AULAS_POR_ASSUNTO[subtipoAulaAtual] || AULAS_POR_ASSUNTO[tipoQuestaoAtual] || AULAS_POR_ASSUNTO.somaSubtracao;
        return `
            <span class="modal-aula-rotulo">Revisar este assunto na Árvore:</span>
            <strong class="modal-aula-titulo">${aula.modulo}</strong>
            <div class="modal-aula-links">
                <a href="${aula.teoria}" class="btn-link-aula">Ver Teoria da Aula</a>
                <a href="${aula.exercicios}" class="btn-link-aula btn-link-aula-ex">Praticar Exercícios</a>
            </div>
        `;
    }

    function mostrarModalErro(titulo, mensagem, dica, estatisticasTexto, textoBotao, exibirBotaoEtapas, aoFechar) {
        jogoAtivo = false;
        modalErroAbertoEm = performance.now();
        if (resposta) resposta.disabled = true;
        atualizarUIPoderes();
        const textoErro = document.getElementById('modal-texto-erro');
        const dicaConteudo = document.getElementById('modal-dica-conteudo');
        const stats = document.getElementById('modal-estatisticas');
        if (modalTituloErro) modalTituloErro.textContent = titulo;
        if (textoErro) textoErro.textContent = mensagem;
        if (dicaConteudo) dicaConteudo.innerHTML = `<strong>Dica de Estudo:</strong> ${dica}`;
        if (modalAulaVinculada) modalAulaVinculada.innerHTML = obterAulaVinculadaHTML();
        if (stats) stats.innerHTML = `<strong>Áreas para melhorar:</strong><br>${estatisticasTexto}`;
        if (modalBtnContinuar) modalBtnContinuar.textContent = textoBotao;
        if (modalBtnEtapas) {
            modalBtnEtapas.style.display = exibirBotaoEtapas ? 'block' : 'none';
        }
        callbackModalFechado = aoFechar;
        modalErro.classList.add('mostrar');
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
        if (jogoAtivo && resposta && !window.matchMedia("(max-width: 768px)").matches) {
            resposta.focus();
        }
    });

    const headerElement = document.querySelector('header');
    if (headerElement) {
        let headerDiv = headerElement.querySelector('.header-direita') || headerElement.querySelector('div');
        if (!headerDiv) {
            headerDiv = document.createElement('div');
            headerDiv.className = 'header-direita';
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

    function configurarTecladoVirtual() {
        if (!formulario) return;
        const isMobile = window.matchMedia("(max-width: 768px)").matches;
        if (isMobile && resposta) {
            resposta.setAttribute('inputmode', 'none');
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
                if (!jogoAtivo || !resposta) return;
                if (t === '⌫') {
                    resposta.value = resposta.value.slice(0, -1);
                } else if (t === '-') {
                    if (resposta.value.startsWith('-')) {
                        resposta.value = resposta.value.slice(1);
                    } else {
                        resposta.value = '-' + resposta.value;
                    }
                } else {
                    resposta.value += t;
                }
            });

            teclado.appendChild(btn);
        });

        const btnEnviar = document.createElement('button');
        btnEnviar.type = 'submit';
        btnEnviar.textContent = 'Responder';
        btnEnviar.classList.add('tecla-virtual', 'tecla-enviar');
        teclado.appendChild(btnEnviar);

        formulario.appendChild(teclado);
    }

    configurarTecladoVirtual();

    window.addEventListener('resize', () => {
        if (resposta) {
            if (window.matchMedia("(max-width: 768px)").matches) {
                resposta.setAttribute('inputmode', 'none');
            } else {
                resposta.removeAttribute('inputmode');
            }
        }
    });

    function mostrarAviso(titulo, mensagem, duracaoMs = 5500) {
        clearTimeout(timerAviso);
        avisoElemento.innerHTML = `<h4>${titulo}</h4><p>${mensagem}</p>`;
        avisoElemento.classList.add('mostrar');

        timerAviso = setTimeout(() => {
            avisoElemento.classList.remove('mostrar');
        }, duracaoMs);
    }

    let audioCtx = null;

    function tocarSom(tipo) {
        try {
            if (!audioCtx) {
                const AudioClass = window.AudioContext || window.webkitAudioContext;
                if (!AudioClass) return;
                audioCtx = new AudioClass();
            }
            if (audioCtx.state === 'suspended') {
                audioCtx.resume();
            }

            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);

            const agora = audioCtx.currentTime;

            if (tipo === 'acerto') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(523.25, agora);
                osc.frequency.exponentialRampToValueAtTime(880, agora + 0.12);
                gain.gain.setValueAtTime(0.2, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.2);
                osc.start(agora);
                osc.stop(agora + 0.2);
            } else if (tipo === 'levelup') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(440, agora);
                osc.frequency.setValueAtTime(554.37, agora + 0.1);
                osc.frequency.setValueAtTime(659.25, agora + 0.2);
                osc.frequency.setValueAtTime(880, agora + 0.3);
                gain.gain.setValueAtTime(0.25, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.45);
                osc.start(agora);
                osc.stop(agora + 0.45);
            } else if (tipo === 'poder') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(523.25, agora);
                osc.frequency.setValueAtTime(659.25, agora + 0.08);
                osc.frequency.setValueAtTime(783.99, agora + 0.16);
                osc.frequency.setValueAtTime(1046.5, agora + 0.24);
                gain.gain.setValueAtTime(0.22, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.4);
                osc.start(agora);
                osc.stop(agora + 0.4);
            } else if (tipo === 'usarPoder') {
                osc.type = 'sine';
                osc.frequency.setValueAtTime(587.33, agora);
                osc.frequency.exponentialRampToValueAtTime(987.77, agora + 0.16);
                gain.gain.setValueAtTime(0.2, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.22);
                osc.start(agora);
                osc.stop(agora + 0.22);
            } else if (tipo === 'erro') {
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(160, agora);
                osc.frequency.linearRampToValueAtTime(110, agora + 0.25);
                gain.gain.setValueAtTime(0.2, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.25);
                osc.start(agora);
                osc.stop(agora + 0.25);
            } else if (tipo === 'gameover') {
                osc.type = 'triangle';
                osc.frequency.setValueAtTime(300, agora);
                osc.frequency.linearRampToValueAtTime(100, agora + 0.5);
                gain.gain.setValueAtTime(0.3, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.5);
                osc.start(agora);
                osc.stop(agora + 0.5);
            }
        } catch (_) {
        }
    }

    function verificarSaltoDificuldade() {
        if (nivel === ultimoNivelNotificado) return false;

        const marcos = {
            1: { titulo: "Aquecimento!", texto: "Soma e Subtração básica!" },
            21: { titulo: "Subindo o Nível!", texto: "Multiplicação e números negativos!" },
            36: { titulo: "Nova Operação!", texto: "Foco em Divisão e Multiplicação!" },
            61: { titulo: "Desafio Maior!", texto: "Expressões com 3 números!" },
            81: { titulo: "Álgebra e Potências!", texto: "Descubra o valor de X e faça potenciações!" },
            101: { titulo: "Geometria Visual!", texto: "Áreas, perímetros e Pitágoras!" },
            122: { titulo: "Modo Infinito!", texto: "Todos os tipos de questões misturados! Menos tempo!" },
            151: { titulo: "Velocidade Extrema!", texto: "Desafio máximo: apenas 3 segundos por questão!" }
        };

        if (marcos[nivel]) {
            ultimoNivelNotificado = nivel;
            mostrarAviso(marcos[nivel].titulo, marcos[nivel].texto, 6500);
            if (nivel > 1) {
                tocarSom('levelup');
            }
            return true;
        }
        return false;
    }

    function aplicarEfeitoVisual(classe) {
        if (!cardJogo) return;
        cardJogo.classList.remove('efeito-acerto', 'efeito-erro');
        void cardJogo.offsetWidth;
        cardJogo.classList.add(classe);
        setTimeout(() => {
            cardJogo.classList.remove(classe);
        }, 350);
    }

    const random = (range = 1) => Math.ceil(Math.random() * range);
    const randomIntervalo = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    if (level) level.textContent = "Nível " + nivel;

    function carregarRecorde() {
        const chave = normalMode ? "saveNormal" : "saveDificil";
        save = Number(localStorage.getItem(chave)) || 0;
        if (save > 1 && recorde) {
            recorde.textContent = `Recorde: ${save}`;
            recorde.style.display = 'block';
        } else if (recorde) {
            recorde.style.display = 'none';
        }
    }

    function obterNivelMaximoNormal() {
        const salvoCheckpoint = Number(localStorage.getItem(CHAVE_CHECKPOINT_NORMAL)) || 1;
        const salvoRecordeNormal = Number(localStorage.getItem("saveNormal")) || 1;
        return Math.max(1, salvoCheckpoint, salvoRecordeNormal);
    }

    function registrarProgressoNormal() {
        if (!normalMode) return;
        const atualMax = obterNivelMaximoNormal();
        if (nivel > atualMax) {
            localStorage.setItem(CHAVE_CHECKPOINT_NORMAL, String(nivel));
            if (window.RaizFirebase && typeof window.RaizFirebase.salvarVelocidade === 'function') {
                window.RaizFirebase.salvarVelocidade({ nivelMaxNormal: nivel });
            }
        }
    }

    function checarRecorde() {
        if (normalMode) {
            registrarProgressoNormal();
        }
        const chave = normalMode ? "saveNormal" : "saveDificil";
        if (nivel > save) {
            localStorage.setItem(chave, nivel);
            save = nivel;
            if (recorde) {
                recorde.textContent = `Recorde: ${save}`;
                recorde.style.display = 'block';
            }
            if (window.RaizFirebase && typeof window.RaizFirebase.salvarVelocidade === 'function') {
                if (normalMode) {
                    window.RaizFirebase.salvarVelocidade({
                        saveNormal: nivel,
                        nivelMaxNormal: Math.max(nivel, obterNivelMaximoNormal())
                    });
                } else {
                    window.RaizFirebase.salvarVelocidade({ saveDificil: nivel });
                }
            }
            if (typeof atualizarBadgesRecordeDificuldade === 'function') {
                atualizarBadgesRecordeDificuldade();
            }
        }
    }

    function resetarPoderes() {
        cargasPoderes.pular = 0;
        cargasPoderes.tempo = 0;
        cargasPoderes.trocar = 0;
        acertosDesdeUltimoPoder = 0;
        atualizarUIPoderes();
    }

    function tentarSortearPoderAleatorio(houveMarcoDeNivel) {
        if (!normalMode) return;
        acertosDesdeUltimoPoder += 1;
        if (houveMarcoDeNivel || acertosDesdeUltimoPoder < 7) return;

        const chance = acertosDesdeUltimoPoder >= 14 ? 1 : 0.16;
        if (Math.random() > chance) return;

        const opcoesElegiveis = [];
        if (vidas < MAX_VIDAS_NORMAL) {
            opcoesElegiveis.push('vida');
        }
        if (cargasPoderes.pular < LIMITE_CARGAS_PODER) {
            opcoesElegiveis.push('pular');
        }
        if (cargasPoderes.tempo < LIMITE_CARGAS_PODER) {
            opcoesElegiveis.push('tempo');
        }
        if (cargasPoderes.trocar < LIMITE_CARGAS_PODER) {
            opcoesElegiveis.push('trocar');
        }

        if (opcoesElegiveis.length === 0) return;

        acertosDesdeUltimoPoder = 0;
        const sorteado = opcoesElegiveis[randomIntervalo(0, opcoesElegiveis.length - 1)];

        if (sorteado === 'vida') {
            vidas = Math.min(MAX_VIDAS_NORMAL, vidas + 1);
            renderizarFolhasVidas(vidas - 1);
            mostrarAviso('Poder Recebido!', 'Você recuperou uma folha (+1 vida)!', 5500);
        } else if (sorteado === 'pular') {
            const antes = cargasPoderes.pular;
            cargasPoderes.pular = Math.min(LIMITE_CARGAS_PODER, cargasPoderes.pular + 1);
            const ganho = cargasPoderes.pular - antes;
            animarBotaoPoder('pular');
            mostrarAviso('Poder Recebido!', `Pular Questão (+${ganho} carga)! Aperte Q ou toque no botão.`, 5500);
        } else if (sorteado === 'tempo') {
            const antes = cargasPoderes.tempo;
            cargasPoderes.tempo = Math.min(LIMITE_CARGAS_PODER, cargasPoderes.tempo + 2);
            const ganho = cargasPoderes.tempo - antes;
            animarBotaoPoder('tempo');
            mostrarAviso('Poder Recebido!', `+10 Segundos (+${ganho} cargas)! Aperte W ou toque no botão.`, 5500);
        } else if (sorteado === 'trocar') {
            const antes = cargasPoderes.trocar;
            cargasPoderes.trocar = Math.min(LIMITE_CARGAS_PODER, cargasPoderes.trocar + 3);
            const ganho = cargasPoderes.trocar - antes;
            animarBotaoPoder('trocar');
            mostrarAviso('Poder Recebido!', `Trocar Questão (+${ganho} cargas)! Aperte E ou toque no botão.`, 5500);
        }

        tocarSom('poder');
        atualizarUIPoderes();
    }

    function obterDicaEducativa(tipo) {
        switch (tipo) {
            case 'somaSubtracao': return "Lembre-se de alinhar as unidades e revisar se somou ou subtraiu o sinal corretamente.";
            case 'multiplicacao': return "Na multiplicação, repasse a tabuada com calma. Sinais iguais dão positivo, diferentes dão negativo.";
            case 'divisao': return "Na divisão, pense no inverso da multiplicação: qual número multiplicado pelo divisor resulta no dividendo?";
            case 'expressoes': return "Em expressões, siga a ordem das operações: primeiro multiplicações e divisões, depois somas e subtrações.";
            case 'algebraPotencia': return "Em Álgebra e potências, isole o X passando os termos com sinal trocado ou calcule a base multiplicada por ela mesma.";
            case 'geometria': return "Revise as fórmulas: Área do retângulo = base × altura; Triângulo = (base × altura) ÷ 2; Perímetro = soma de todos os lados; Pitágoras: a² + b² = c²; Área do círculo = π × raio × raio; Circunferência = 2 × π × raio.";
            default: return "Revise os cálculos básicos e preste atenção aos sinais e regras matemáticas.";
        }
    }

    function obterTextoEstatisticas() {
        let maiorErro = 'somaSubtracao';
        let maxVal = -1;
        for (const chave in estatisticasErros) {
            if (estatisticasErros[chave] > maxVal) {
                maxVal = estatisticasErros[chave];
                maiorErro = chave;
            }
        }
        const nomesFormatados = {
            somaSubtracao: "Soma e Subtração Básica",
            multiplicacao: "Multiplicação",
            divisao: "Divisão",
            expressoes: "Expressões Numéricas",
            algebraPotencia: "Álgebra e Potências",
            geometria: "Geometria"
        };
        if (maxVal === 0) return "Você ainda não acumula erros significativos! Continue assim.";
        return `Sua área com mais dificuldade atualmente é: <strong>${nomesFormatados[maiorErro]}</strong> (${maxVal} erros registrados). Pratique mais esse tópico!`;
    }

    function perderVida() {
        clearTimeout(timerJogo);
        if (barraTempo) barraTempo.style.transition = 'none';
        if (formulario) formulario.reset();

        vidas = Math.max(0, vidas - 1);
        estatisticasErros[tipoQuestaoAtual]++;
        aplicarEfeitoVisual('efeito-erro');

        if (normalMode) {
            renderizarFolhasVidas();
        }

        const dica = obterDicaEducativa(tipoQuestaoAtual);
        const stats = obterTextoEstatisticas();

        if (vidas <= 0) {
            checarRecorde();
            tocarSom('gameover');
            mostrarModalErro(
                'Fim de Jogo!',
                `As folhas acabaram! Nível atingido: ${nivel}. O resultado correto era: ${resultado}`,
                dica,
                stats,
                'Jogar Novamente.',
                normalMode,
                () => {
                    nivel = normalMode ? nivelInicialNormal : 1;
                    ultimoNivelNotificado = 0;
                    vidas = normalMode ? MAX_VIDAS_NORMAL : 1;
                    if (normalMode) {
                        renderizarFolhasVidas();
                    }
                    resetarPoderes();
                    if (level) level.textContent = "Nível " + nivel;
                    gerarNovaQuestao();
                }
            );
        } else {
            tocarSom('erro');
            mostrarModalErro(
                'Ops! Uma folha caiu!',
                `Resposta correta: ${resultado}. Folhas restantes: ${vidas}`,
                dica,
                stats,
                'Continuar Jogando',
                false,
                () => {
                    gerarNovaQuestao();
                }
            );
        }
    }

    function iniciarCronometro() {
        clearTimeout(timerJogo);
        escalaBarraSeg = tempoTotal;
        duracaoContagemMs = tempoTotal * 1000;
        inicioContagemMs = performance.now();

        if (barraTempo) {
            barraTempo.style.transition = 'none';
            barraTempo.style.width = '100%';
            void barraTempo.offsetWidth;
            barraTempo.style.transition = `width ${tempoTotal}s linear`;
            barraTempo.style.width = '0%';
        }

        timerJogo = setTimeout(() => {
            perderVida();
        }, duracaoContagemMs);
    }

    function adicionarTempoExtra(segundosExtras) {
        clearTimeout(timerJogo);
        const decorridoMs = Math.max(0, performance.now() - inicioContagemMs);
        const restanteAtualMs = Math.max(0, duracaoContagemMs - decorridoMs);
        const novoRestanteMs = restanteAtualMs + segundosExtras * 1000;
        const novoRestanteSeg = novoRestanteMs / 1000;

        escalaBarraSeg = Math.max(escalaBarraSeg, novoRestanteSeg);
        const percentualBarra = Math.min(100, Math.max(5, (novoRestanteSeg / escalaBarraSeg) * 100));

        duracaoContagemMs = novoRestanteMs;
        inicioContagemMs = performance.now();

        if (barraTempo) {
            barraTempo.style.transition = 'none';
            barraTempo.style.width = `${percentualBarra.toFixed(2)}%`;
            void barraTempo.offsetWidth;
            barraTempo.style.transition = `width ${novoRestanteSeg.toFixed(2)}s linear`;
            barraTempo.style.width = '0%';
        }

        timerJogo = setTimeout(() => {
            perderVida();
        }, duracaoContagemMs);
    }

    function limparSVGGeometria() {
        containerGeometria.style.display = 'none';
        containerGeometria.innerHTML = '';
    }

    function gerarFase1(tempoPersonalizado = null) {
        tipoQuestaoAtual = 'somaSubtracao';
        subtipoAulaAtual = 'somaSubtracao';
        tempoTotal = tempoPersonalizado !== null ? tempoPersonalizado : (normalMode ? 10 : 5);
        let numero1 = random(10);
        let numero2 = random(10);
        let operacao;
        switch (random(2)) {
            case 1:
                operacao = '+';
                resultado = numero1 + numero2;
                break;
            case 2:
                operacao = '-';
                if (numero2 > numero1) {
                    [numero1, numero2] = [numero2, numero1];
                }
                resultado = numero1 - numero2;
                break;
        }
        if (questao) questao.textContent = `${numero1} ${operacao} ${numero2}`;
    }

    function gerarFase2(tempoPersonalizado = null) {
        tempoTotal = tempoPersonalizado !== null ? tempoPersonalizado : (normalMode ? 10 : 7);
        let numero1, numero2, operacao;
        switch (random(3)) {
            case 1:
                tipoQuestaoAtual = 'somaSubtracao';
                subtipoAulaAtual = 'somaSubtracao';
                operacao = '-';
                numero1 = randomIntervalo(2, 12);
                numero2 = randomIntervalo(numero1 + 1, 20);
                resultado = numero1 - numero2;
                break;
            case 2:
            case 3:
                tipoQuestaoAtual = 'multiplicacao';
                subtipoAulaAtual = 'multiplicacao';
                operacao = 'x';
                numero1 = randomIntervalo(3, 10);
                numero2 = randomIntervalo(3, 10);
                resultado = numero1 * numero2;
                break;
        }
        if (questao) questao.textContent = `${numero1} ${operacao} ${numero2}`;
    }

    function gerarFase3(tempoPersonalizado = null) {
        tempoTotal = tempoPersonalizado !== null ? tempoPersonalizado : (normalMode ? 15 : 10);
        let numero1, numero2, operacao;
        switch (random(2)) {
            case 1:
                tipoQuestaoAtual = 'multiplicacao';
                subtipoAulaAtual = 'multiplicacao';
                operacao = 'x';
                numero1 = randomIntervalo(4, 12);
                numero2 = randomIntervalo(4, 12);
                resultado = numero1 * numero2;
                break;
            case 2:
                tipoQuestaoAtual = 'divisao';
                subtipoAulaAtual = 'divisao';
                operacao = '÷';
                numero2 = randomIntervalo(3, 12);
                resultado = randomIntervalo(3, 12);
                numero1 = numero2 * resultado;
                break;
        }
        if (questao) questao.textContent = `${numero1} ${operacao} ${numero2}`;
    }

    function gerarFase4(tempoPersonalizado = null) {
        tempoTotal = tempoPersonalizado !== null ? tempoPersonalizado : (normalMode ? 30 : 20);
        let numero1, numero2, numero3, operacao, operacao2;
        switch (random(4)) {
            case 1:
                switch (random(2)) {
                    case 1:
                        tipoQuestaoAtual = 'multiplicacao';
                        subtipoAulaAtual = 'multiplicacao';
                        numero1 = randomIntervalo(6, 16);
                        numero2 = randomIntervalo(6, 16);
                        operacao = 'x';
                        resultado = numero1 * numero2;
                        break;
                    case 2:
                        tipoQuestaoAtual = 'divisao';
                        subtipoAulaAtual = 'divisao';
                        numero2 = randomIntervalo(4, 20);
                        resultado = randomIntervalo(6, 35);
                        numero1 = numero2 * resultado;
                        operacao = '÷';
                        break;
                }
                if (questao) questao.textContent = `${numero1} ${operacao} ${numero2}`;
                break;
            case 2:
            case 3:
            case 4:
                tipoQuestaoAtual = 'expressoes';
                subtipoAulaAtual = 'expressoes';
                switch (random(4)) {
                    case 1:
                        numero1 = randomIntervalo(15, 50);
                        numero2 = randomIntervalo(15, 50);
                        numero3 = randomIntervalo(15, 50);
                        operacao = '+';
                        operacao2 = '-';
                        resultado = numero1 + numero2 - numero3;
                        break;
                    case 2:
                        numero1 = randomIntervalo(3, 10);
                        numero2 = randomIntervalo(3, 10);
                        numero3 = randomIntervalo(2, 8);
                        operacao = 'x';
                        operacao2 = 'x';
                        resultado = numero1 * numero2 * numero3;
                        break;
                    case 3:
                        numero1 = randomIntervalo(4, 12);
                        numero2 = randomIntervalo(4, 12);
                        numero3 = randomIntervalo(10, 50);
                        operacao = 'x';
                        operacao2 = '+';
                        resultado = (numero1 * numero2) + numero3;
                        break;
                    case 4:
                        numero1 = randomIntervalo(10, 50);
                        numero2 = randomIntervalo(4, 12);
                        numero3 = randomIntervalo(4, 12);
                        operacao = '+';
                        operacao2 = 'x';
                        resultado = numero1 + (numero2 * numero3);
                        break;
                }
                if (questao) questao.textContent = `${numero1} ${operacao} ${numero2} ${operacao2} ${numero3}`;
                break;
        }
    }

    function gerarFase5(tempoPersonalizado = null) {
        tipoQuestaoAtual = 'algebraPotencia';
        tempoTotal = tempoPersonalizado !== null ? tempoPersonalizado : (normalMode ? 35 : 30);
        let numero1, numero2, numero3;
        const casoSorteado = random(16);
        subtipoAulaAtual = (casoSorteado >= 7 && casoSorteado <= 13) ? 'potenciaRaiz' : 'algebraEquacao';
        switch (casoSorteado) {
            case 1:
                numero1 = randomIntervalo(5, 25);
                numero2 = randomIntervalo(5, 25);
                resultado = numero2 - numero1;
                if (questao) questao.textContent = `X + ${numero1} = ${numero2}`;
                break;
            case 2:
                numero1 = randomIntervalo(5, 25);
                numero2 = randomIntervalo(5, 25);
                resultado = numero1 + numero2;
                if (questao) questao.textContent = `X - ${numero1} = ${numero2}`;
                break;
            case 3:
                numero3 = randomIntervalo(2, 5);
                resultado = randomIntervalo(-6, 10);
                if (resultado === 0) resultado = 3;
                numero1 = randomIntervalo(4, 20);
                numero2 = numero3 * resultado + numero1;
                if (questao) questao.textContent = `${numero3}X + ${numero1} = ${numero2}`;
                break;
            case 4:
                numero2 = randomIntervalo(2, 5);
                numero3 = numero2 + randomIntervalo(1, 4);
                resultado = randomIntervalo(2, 12);
                numero1 = (numero3 - numero2) * resultado;
                if (questao) questao.textContent = `${numero3}X - ${numero1} = ${numero2}X`;
                break;
            case 5:
                numero2 = randomIntervalo(2, 5);
                numero3 = randomIntervalo(2, 5);
                resultado = randomIntervalo(2, 12);
                numero1 = (numero3 + numero2) * resultado;
                if (questao) questao.textContent = `${numero3}X + ${numero2}X = ${numero1}`;
                break;
            case 6:
                numero1 = randomIntervalo(10, 50);
                numero2 = randomIntervalo(10, 50);
                resultado = 2 * (numero1 + numero2);
                if (questao) questao.textContent = `${numero1} + ${numero2} = X/2`;
                break;
            case 7:
                numero1 = randomIntervalo(4, 20);
                resultado = numero1 * numero1;
                if (questao) questao.textContent = `${numero1}²`;
                break;
            case 8:
                numero1 = randomIntervalo(4, 14);
                numero2 = randomIntervalo(2, 13);
                resultado = numero1 * numero1 - numero2 * numero2;
                if (questao) questao.textContent = `${numero1}² - ${numero2}²`;
                break;
            case 9:
                numero1 = randomIntervalo(4, 14);
                numero2 = randomIntervalo(2, 13);
                resultado = numero1 * numero1 - numero2 * numero2;
                if (questao) questao.textContent = `(${numero1} + ${numero2})(${numero1} - ${numero2})`;
                break;
            case 10:
                numero1 = randomIntervalo(2, 5);
                numero2 = random(2) + 2;
                resultado = Math.pow(numero1, numero2);
                if (questao) questao.textContent = numero2 === 3 ? `${numero1}³` : `${numero1}⁴`;
                break;
            case 11:
                numero1 = randomIntervalo(2, 6);
                numero2 = randomIntervalo(2, 6);
                numero3 = random(2) + 2;
                resultado = Math.pow(numero1 + numero2, numero3);
                if (questao) questao.textContent = numero3 === 3 ? `(${numero1} + ${numero2})³` : `(${numero1} + ${numero2})⁴`;
                break;
            case 12:
                numero1 = Math.pow(randomIntervalo(4, 16), 2);
                resultado = Math.sqrt(numero1);
                if (questao) questao.textContent = `√(${numero1})`;
                break;
            case 13:
                numero1 = Math.pow(randomIntervalo(3, 15), 2);
                numero2 = Math.pow(randomIntervalo(3, 15), 2);
                resultado = Math.sqrt(numero1) + Math.sqrt(numero2);
                if (questao) questao.textContent = `√(${numero1}) + √(${numero2})`;
                break;
            case 14:
                numero1 = Math.pow(2, randomIntervalo(3, 10));
                resultado = Math.log2(numero1);
                if (questao) questao.textContent = `2^X = ${numero1}`;
                break;
            case 15:
                numero1 = Math.pow(10, randomIntervalo(2, 5));
                resultado = Math.log10(numero1);
                if (questao) questao.textContent = `10^X = ${numero1}`;
                break;
            case 16:
                numero1 = randomIntervalo(2, 5);
                numero2 = randomIntervalo(2, 5);
                resultado = numero2 - 1;
                const termos = Array(numero1).fill(`${numero1}^X`).join(' + ');
                if (questao) questao.textContent = `${termos} = ${numero1}^${numero2}`;
                break;
        }
    }

    function gerarQuestaoGeometria(tempoPersonalizado = null) {
        tipoQuestaoAtual = 'geometria';
        subtipoAulaAtual = 'geometria';
        tempoTotal = tempoPersonalizado !== null ? tempoPersonalizado : (normalMode ? 35 : 30);
        containerGeometria.style.display = 'flex';
        const tipoGeo = random(7);
        if (tipoGeo === 1) {
            const b = randomIntervalo(4, 18);
            const h = randomIntervalo(3, 14);
            const pedirArea = random(2) === 1;
            resultado = pedirArea ? b * h : 2 * (b + h);
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 140"><rect x="45" y="20" width="150" height="85" class="svg-forma" /><text x="120" y="125" class="svg-texto">${b}</text><text x="215" y="65" class="svg-texto">${h}</text></svg>`;
            if (questao) questao.textContent = pedirArea ? "Área do retângulo?" : "Perímetro do retângulo?";
        } else if (tipoGeo === 2) {
            const l = randomIntervalo(3, 16);
            const pedirArea = random(2) === 1;
            resultado = pedirArea ? l * l : 4 * l;
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 145"><rect x="75" y="15" width="90" height="90" class="svg-forma" /><text x="120" y="125" class="svg-texto">${l}</text><text x="185" y="60" class="svg-texto">${l}</text></svg>`;
            if (questao) questao.textContent = pedirArea ? "Área do quadrado?" : "Perímetro do quadrado?";
        } else if (tipoGeo === 3) {
            const b = randomIntervalo(2, 10) * 2;
            const h = randomIntervalo(3, 15);
            resultado = (b * h) / 2;
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 145"><polygon points="120,15 45,110 195,110" class="svg-forma" /><line x1="120" y1="15" x2="120" y2="110" class="svg-linha-aux" /><rect x="92" y="54" width="56" height="22" rx="4" class="svg-rotulo-velocidade" /><text x="120" y="65" class="svg-texto">h=${h}</text><rect x="88" y="116" width="64" height="22" rx="4" class="svg-rotulo-velocidade" /><text x="120" y="127" class="svg-texto">b=${b}</text></svg>`;
            if (questao) questao.textContent = "Área do triângulo?";
        } else if (tipoGeo === 4) {
            const triplas = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17], [12, 16, 20]];
            const [c1, c2, hip] = triplas[randomIntervalo(0, triplas.length - 1)];
            resultado = hip;
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 145"><polygon points="55,20 55,110 185,110" class="svg-forma" /><rect x="55" y="96" width="14" height="14" class="svg-canto-velocidade" /><text x="35" y="65" class="svg-texto">${c1}</text><text x="120" y="130" class="svg-texto">${c2}</text><text x="135" y="55" class="svg-texto">X</text></svg>`;
            if (questao) questao.textContent = "Hipotenusa X?";
        } else if (tipoGeo === 5) {
            const triplas = [[3, 4, 5], [6, 8, 10], [5, 12, 13], [9, 12, 15], [8, 15, 17]];
            const [c1, c2, hip] = triplas[randomIntervalo(0, triplas.length - 1)];
            resultado = c2;
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 145"><polygon points="55,20 55,110 185,110" class="svg-forma" /><rect x="55" y="96" width="14" height="14" class="svg-canto-velocidade" /><text x="35" y="65" class="svg-texto">${c1}</text><text x="120" y="130" class="svg-texto">X</text><text x="135" y="55" class="svg-texto">${hip}</text></svg>`;
            if (questao) questao.textContent = "Cateto X?";
        } else if (tipoGeo === 6) {
            const r = randomIntervalo(2, 10);
            const pedirArea = random(2) === 1;
            resultado = pedirArea ? 3 * r * r : 2 * 3 * r;
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 140"><circle cx="120" cy="70" r="50" class="svg-forma" /><line x1="120" y1="70" x2="170" y2="70" class="svg-linha-aux" /><circle cx="120" cy="70" r="3" class="svg-ponto-velocidade" /><text x="145" y="55" class="svg-texto">r = ${r}</text></svg>`;
            if (questao) questao.textContent = pedirArea ? "Área? (use π = 3)" : "Circunferência? (π = 3)";
        } else {
            const l1 = randomIntervalo(4, 15);
            const l2 = randomIntervalo(4, 15);
            const l3 = randomIntervalo(Math.abs(l1 - l2) + 2, l1 + l2 - 1);
            resultado = l1 + l2 + l3;
            containerGeometria.innerHTML = `<svg viewBox="0 0 240 145"><polygon points="120,20 50,110 190,110" class="svg-forma" /><text x="70" y="60" class="svg-texto">${l1}</text><text x="170" y="60" class="svg-texto">${l2}</text><text x="120" y="130" class="svg-texto">${l3}</text></svg>`;
            if (questao) questao.textContent = "Perímetro do triângulo?";
        }
    }

    function sortearConteudoQuestaoPorNivel() {
        limparSVGGeometria();
        if (nivel <= 20) {
            gerarFase1();
        } else if (nivel <= 35) {
            gerarFase2();
        } else if (nivel <= 60) {
            gerarFase3();
        } else if (nivel <= 80) {
            gerarFase4();
        } else if (nivel <= 100) {
            gerarFase5();
        } else if (nivel <= 121) {
            gerarQuestaoGeometria();
        } else if (nivel <= 150) {
            const tempoInfinito = 15;
            switch (random(6)) {
                case 1: gerarFase1(tempoInfinito); break;
                case 2: gerarFase2(tempoInfinito); break;
                case 3: gerarFase3(tempoInfinito); break;
                case 4: gerarFase4(tempoInfinito); break;
                case 5: gerarFase5(tempoInfinito); break;
                case 6: gerarQuestaoGeometria(tempoInfinito + 2); break;
            }
        } else {
            const tempoExtremo = 3;
            switch (random(5)) {
                case 1: gerarFase2(tempoExtremo); break;
                case 2: gerarFase3(tempoExtremo); break;
                case 3: gerarFase4(tempoExtremo); break;
                case 4: gerarFase5(tempoExtremo); break;
                case 5: gerarQuestaoGeometria(tempoExtremo); break;
            }
        }
    }

    function gerarNovaQuestao() {
        clearTimeout(timerJogo);
        const houveMarco = verificarSaltoDificuldade();
        sortearConteudoQuestaoPorNivel();
        iniciarCronometro();
        atualizarUIPoderes();
        return houveMarco;
    }

    function usarPoder(tipo) {
        if (!normalMode || !jogoAtivo) return;
        if (!cargasPoderes[tipo] || cargasPoderes[tipo] <= 0) return;

        if (tipo === 'pular') {
            cargasPoderes.pular -= 1;
            tocarSom('usarPoder');
            aplicarEfeitoVisual('efeito-acerto');
            if (formulario) formulario.reset();
            nivel += 1;
            checarRecorde();
            if (level) level.textContent = "Nível " + nivel;
            const houveMarco = gerarNovaQuestao();
            if (!houveMarco) {
                mostrarAviso('Questão Pulada!', `Você avançou para o Nível ${nivel}!`, 3500);
            }
        } else if (tipo === 'tempo') {
            cargasPoderes.tempo -= 1;
            tocarSom('usarPoder');
            adicionarTempoExtra(10);
            atualizarUIPoderes();
            mostrarAviso('+10 Segundos!', 'Tempo extra adicionado ao cronômetro!', 3500);
        } else if (tipo === 'trocar') {
            cargasPoderes.trocar -= 1;
            tocarSom('usarPoder');
            if (formulario) formulario.reset();
            const textoAnterior = questao ? questao.textContent : '';
            const resultadoAnterior = resultado;
            for (let tentativa = 0; tentativa < 6; tentativa++) {
                sortearConteudoQuestaoPorNivel();
                const novoTexto = questao ? questao.textContent : '';
                if (novoTexto !== textoAnterior || resultado !== resultadoAnterior) {
                    break;
                }
            }
            iniciarCronometro();
            atualizarUIPoderes();
            mostrarAviso('Questão Trocada!', 'Outra questão foi sorteada neste nível!', 3500);
        }

        if (resposta && !window.matchMedia("(max-width: 768px)").matches) {
            resposta.focus();
        }
    }

    ['pular', 'tempo', 'trocar'].forEach(chave => {
        const btn = botoesPoder[chave];
        if (btn) {
            btn.addEventListener('click', () => {
                usarPoder(chave);
            });
        }
    });

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && modalErro.classList.contains('mostrar')) {
            if (e.repeat) return;
            if (performance.now() - modalErroAbertoEm < 140) return;
            e.preventDefault();
            e.stopPropagation();
            fecharModalErroEContinuar();
            return;
        }

        if (e.repeat || e.ctrlKey || e.altKey || e.metaKey) return;
        if (document.activeElement === seletorDaltonismo) return;

        const tecla = (e.key || '').toLowerCase();
        if (tecla === 'q' || tecla === 'w' || tecla === 'e') {
            if (normalMode && jogoAtivo) {
                e.preventDefault();
                if (tecla === 'q') usarPoder('pular');
                else if (tecla === 'w') usarPoder('tempo');
                else if (tecla === 'e') usarPoder('trocar');
            } else if (document.activeElement === resposta) {
                e.preventDefault();
            }
        }
    });

    if (formulario) {
        formulario.addEventListener('submit', (event) => {
            event.preventDefault();
            if (!jogoAtivo || !resposta) return;
            const valorLimpo = resposta.value.trim();
            if (valorLimpo === '' || valorLimpo === '-') return;
            const respostaDoJogador = Number(valorLimpo);
            if (isNaN(respostaDoJogador)) return;

            if (respostaDoJogador === resultado) {
                tocarSom('acerto');
                aplicarEfeitoVisual('efeito-acerto');
                nivel += 1;
                checarRecorde();
                if (level) level.textContent = "Nível " + nivel;
                formulario.reset();
                const houveMarco = gerarNovaQuestao();
                tentarSortearPoderAleatorio(houveMarco || MARCOS_NIVEL.includes(nivel));
            } else {
                perderVida();
            }

            if (jogoAtivo && !window.matchMedia("(max-width: 768px)").matches) {
                resposta.focus();
            }
        });
    }

    const overlayDificuldade = document.createElement("div");
    const caixaDificuldade = document.createElement("div");
    const tituloModal = document.createElement("h3");
    const containerOpcoes = document.createElement("div");
    const normal = document.createElement("div");
    const dificil = document.createElement("div");

    overlayDificuldade.classList.add("modal-dificuldade-overlay");
    caixaDificuldade.classList.add("popup-dificuldade", "popup-dificuldade-com-ranking");
    tituloModal.classList.add("popup-dificuldade-titulo");
    containerOpcoes.classList.add("popup-dificuldade-opcoes");

    normal.classList.add("cardCurso", "card-dificuldade-normal");
    dificil.classList.add("cardCurso", "card-dificuldade-dificil");

    tituloModal.textContent = 'Escolha a Dificuldade';

    const h2F = document.createElement("h2");
    h2F.textContent = 'Modo Normal';
    const h2D = document.createElement("h2");
    h2D.textContent = 'Modo Difícil';

    const pF = document.createElement("p");
    pF.textContent = 'Mais tempo, 3 vidas e poderes aleatórios';
    const pD = document.createElement("p");
    pD.textContent = 'Menos tempo e apenas uma vida';

    const badgeRecNormal = document.createElement("span");
    badgeRecNormal.className = "recorde-modo-badge";
    badgeRecNormal.id = "recorde-card-normal";
    badgeRecNormal.style.display = "none";

    const badgeRecDificil = document.createElement("span");
    badgeRecDificil.className = "recorde-modo-badge";
    badgeRecDificil.id = "recorde-card-dificil";
    badgeRecDificil.style.display = "none";

    function atualizarBadgesRecordeDificuldade() {
        const recNormal = Number(localStorage.getItem("saveNormal")) || 0;
        const recDificil = Number(localStorage.getItem("saveDificil")) || 0;

        if (recNormal > 1) {
            badgeRecNormal.textContent = `Seu Recorde: Nível ${recNormal}`;
            badgeRecNormal.style.display = "inline-flex";
        } else {
            badgeRecNormal.style.display = "none";
        }

        if (recDificil > 1) {
            badgeRecDificil.textContent = `Seu Recorde: Nível ${recDificil}`;
            badgeRecDificil.style.display = "inline-flex";
        } else {
            badgeRecDificil.style.display = "none";
        }
    }

    normal.appendChild(h2F);
    normal.appendChild(pF);
    normal.appendChild(badgeRecNormal);
    dificil.appendChild(h2D);
    dificil.appendChild(pD);
    dificil.appendChild(badgeRecDificil);
    atualizarBadgesRecordeDificuldade();

    containerOpcoes.appendChild(normal);
    containerOpcoes.appendChild(dificil);

    const secaoRanking = document.createElement("section");
    secaoRanking.id = "popup-ranking-velocidade";
    secaoRanking.className = "popup-ranking-secao";
    secaoRanking.setAttribute("aria-label", "Ranking Top 20 do Seja Rápido");

    const rankingTopo = document.createElement("div");
    rankingTopo.className = "popup-ranking-topo";

    const rankingTitulo = document.createElement("h4");
    rankingTitulo.className = "popup-ranking-titulo";
    rankingTitulo.textContent = "Ranking Top 20";

    const rankingAbas = document.createElement("div");
    rankingAbas.className = "popup-ranking-abas";
    rankingAbas.setAttribute("role", "tablist");
    rankingAbas.setAttribute("aria-label", "Escolher ranking por modo");

    const btnAbaRankingNormal = document.createElement("button");
    btnAbaRankingNormal.type = "button";
    btnAbaRankingNormal.id = "aba-ranking-normal";
    btnAbaRankingNormal.className = "btn-aba-ranking ativa";
    btnAbaRankingNormal.setAttribute("role", "tab");
    btnAbaRankingNormal.setAttribute("aria-selected", "true");
    btnAbaRankingNormal.textContent = "Normal";

    const btnAbaRankingDificil = document.createElement("button");
    btnAbaRankingDificil.type = "button";
    btnAbaRankingDificil.id = "aba-ranking-dificil";
    btnAbaRankingDificil.className = "btn-aba-ranking";
    btnAbaRankingDificil.setAttribute("role", "tab");
    btnAbaRankingDificil.setAttribute("aria-selected", "false");
    btnAbaRankingDificil.textContent = "Difícil";

    rankingAbas.appendChild(btnAbaRankingNormal);
    rankingAbas.appendChild(btnAbaRankingDificil);
    rankingTopo.appendChild(rankingTitulo);
    rankingTopo.appendChild(rankingAbas);

    const rankingListaEl = document.createElement("ol");
    rankingListaEl.id = "popup-ranking-lista";
    rankingListaEl.className = "popup-ranking-lista";
    rankingListaEl.setAttribute("aria-live", "polite");

    const rankingRodapeEl = document.createElement("div");
    rankingRodapeEl.id = "popup-ranking-rodape";
    rankingRodapeEl.className = "popup-ranking-rodape";

    secaoRanking.appendChild(rankingTopo);
    secaoRanking.appendChild(rankingListaEl);
    secaoRanking.appendChild(rankingRodapeEl);

    let abaRankingAtiva = 'normal';
    let tokenBuscaRanking = 0;

    function atualizarRodapeRanking() {
        rankingRodapeEl.innerHTML = '';
        const usuario = window.RaizFirebase && typeof window.RaizFirebase.obterUsuarioAtual === 'function'
            ? window.RaizFirebase.obterUsuarioAtual()
            : null;

        if (usuario) {
            const infoSpan = document.createElement("span");
            infoSpan.className = "popup-ranking-dica";
            const primeiroNome = (usuario.displayName || usuario.email || 'sua conta').split(' ')[0];
            infoSpan.textContent = `Participando como ${primeiroNome}`;

            const btnAtualizar = document.createElement("button");
            btnAtualizar.type = "button";
            btnAtualizar.className = "btn-atualizar-ranking";
            btnAtualizar.textContent = "↻ Atualizar";
            btnAtualizar.addEventListener("click", () => {
                carregarRankingPopup(abaRankingAtiva);
            });

            rankingRodapeEl.appendChild(infoSpan);
            rankingRodapeEl.appendChild(btnAtualizar);
        } else {
            const btnEntrarRanking = document.createElement("button");
            btnEntrarRanking.type = "button";
            btnEntrarRanking.className = "btn-ranking-login-google";
            btnEntrarRanking.innerHTML = `
                <svg class="icone-google-svg" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"/>
                    <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"/>
                </svg>
                <span>Entrar com Google para entrar no ranking</span>
            `;
            btnEntrarRanking.addEventListener("click", () => {
                if (window.RaizFirebase && typeof window.RaizFirebase.entrarComGoogle === 'function') {
                    window.RaizFirebase.entrarComGoogle();
                }
            });
            rankingRodapeEl.appendChild(btnEntrarRanking);
        }
    }

    function renderizarMensagemRanking(texto, classeExtra = '') {
        rankingListaEl.innerHTML = '';
        const li = document.createElement("li");
        li.className = `popup-ranking-estado ${classeExtra}`.trim();
        li.textContent = texto;
        rankingListaEl.appendChild(li);
    }

    async function carregarRankingPopup(modo = abaRankingAtiva) {
        abaRankingAtiva = modo === 'dificil' ? 'dificil' : 'normal';
        btnAbaRankingNormal.classList.toggle("ativa", abaRankingAtiva === 'normal');
        btnAbaRankingNormal.setAttribute("aria-selected", String(abaRankingAtiva === 'normal'));
        btnAbaRankingDificil.classList.toggle("ativa", abaRankingAtiva === 'dificil');
        btnAbaRankingDificil.setAttribute("aria-selected", String(abaRankingAtiva === 'dificil'));
        atualizarRodapeRanking();

        if (!window.RaizFirebase || typeof window.RaizFirebase.buscarRankingVelocidade !== 'function') {
            renderizarMensagemRanking('Conectando ao ranking...');
            return;
        }

        const meuToken = ++tokenBuscaRanking;
        renderizarMensagemRanking('Carregando Top 20...');

        try {
            const lista = await window.RaizFirebase.buscarRankingVelocidade(abaRankingAtiva, 20);
            if (meuToken !== tokenBuscaRanking) return;

            if (!lista || lista.length === 0) {
                const rotuloModo = abaRankingAtiva === 'dificil' ? 'Modo Difícil' : 'Modo Normal';
                renderizarMensagemRanking(`Nenhum recorde registrado ainda no ${rotuloModo}. Seja o primeiro!`);
                return;
            }

            const usuario = window.RaizFirebase.obterUsuarioAtual ? window.RaizFirebase.obterUsuarioAtual() : null;
            const meuUid = usuario ? usuario.uid : null;
            rankingListaEl.innerHTML = '';

            lista.slice(0, 20).forEach((item, idx) => {
                const pos = idx + 1;
                const li = document.createElement("li");
                li.className = "popup-ranking-item";
                if (pos === 1) li.classList.add("top-1");
                else if (pos === 2) li.classList.add("top-2");
                else if (pos === 3) li.classList.add("top-3");
                if (meuUid && item.uid === meuUid) li.classList.add("eh-voce");

                const posEl = document.createElement("span");
                posEl.className = "ranking-posicao";
                posEl.textContent = `${pos}º`;

                const inicial = (item.nome && item.nome.trim()[0] ? item.nome.trim()[0] : 'E').toUpperCase();
                let avatarEl;
                if (item.foto) {
                    avatarEl = document.createElement("img");
                    avatarEl.className = "ranking-avatar";
                    avatarEl.src = item.foto;
                    avatarEl.alt = "";
                    avatarEl.width = 26;
                    avatarEl.height = 26;
                    avatarEl.referrerPolicy = "no-referrer";
                    avatarEl.addEventListener("error", () => {
                        const fallback = document.createElement("span");
                        fallback.className = "ranking-avatar ranking-avatar-inicial";
                        fallback.setAttribute("aria-hidden", "true");
                        fallback.textContent = inicial;
                        avatarEl.replaceWith(fallback);
                    });
                } else {
                    avatarEl = document.createElement("span");
                    avatarEl.className = "ranking-avatar ranking-avatar-inicial";
                    avatarEl.setAttribute("aria-hidden", "true");
                    avatarEl.textContent = inicial;
                }

                const nomeEl = document.createElement("span");
                nomeEl.className = "ranking-nome";
                nomeEl.textContent = item.nome || 'Estudante';
                if (meuUid && item.uid === meuUid) {
                    const tagVoce = document.createElement("span");
                    tagVoce.className = "ranking-tag-voce";
                    tagVoce.textContent = "Você";
                    nomeEl.appendChild(tagVoce);
                }

                const nivelEl = document.createElement("strong");
                nivelEl.className = "ranking-nivel";
                nivelEl.textContent = `Nível ${item.nivel}`;

                li.appendChild(posEl);
                li.appendChild(avatarEl);
                li.appendChild(nomeEl);
                li.appendChild(nivelEl);
                rankingListaEl.appendChild(li);
            });
        } catch (erro) {
            if (meuToken !== tokenBuscaRanking) return;
            console.error('[Ranking] Erro ao carregar Top 20:', erro);
            if (erro && erro.code === 'permission-denied') {
                renderizarMensagemRanking('Libere a coleção "rankings" nas regras do Cloud Firestore para exibir o Top 20.', 'erro');
            } else {
                renderizarMensagemRanking('Não foi possível carregar o ranking agora. Tente atualizar.', 'erro');
            }
        }
    }

    btnAbaRankingNormal.addEventListener("click", () => {
        if (abaRankingAtiva !== 'normal') {
            carregarRankingPopup('normal');
        }
    });

    btnAbaRankingDificil.addEventListener("click", () => {
        if (abaRankingAtiva !== 'dificil') {
            carregarRankingPopup('dificil');
        }
    });

    caixaDificuldade.appendChild(tituloModal);
    caixaDificuldade.appendChild(containerOpcoes);
    caixaDificuldade.appendChild(secaoRanking);
    overlayDificuldade.appendChild(caixaDificuldade);

    document.body.appendChild(overlayDificuldade);
    carregarRankingPopup('normal');

    const overlayCheckpoints = document.createElement("div");
    overlayCheckpoints.classList.add("modal-dificuldade-overlay", "modal-checkpoints-overlay");
    overlayCheckpoints.style.display = 'none';

    const caixaCheckpoints = document.createElement("div");
    caixaCheckpoints.classList.add("popup-dificuldade", "caixa-checkpoints");

    const tituloCheckpoints = document.createElement("h3");
    tituloCheckpoints.classList.add("popup-dificuldade-titulo");
    tituloCheckpoints.textContent = 'Escolha o Ponto de Partida';

    const subtituloCheckpoints = document.createElement("p");
    subtituloCheckpoints.classList.add("checkpoints-subtitulo");

    const listaCheckpointsEl = document.createElement("div");
    listaCheckpointsEl.classList.add("checkpoints-lista");

    const btnVoltarDificuldade = document.createElement("button");
    btnVoltarDificuldade.type = "button";
    btnVoltarDificuldade.classList.add("btn-voltar-dificuldade");
    btnVoltarDificuldade.textContent = '← Voltar para Escolha de Modo';

    caixaCheckpoints.appendChild(tituloCheckpoints);
    caixaCheckpoints.appendChild(subtituloCheckpoints);
    caixaCheckpoints.appendChild(listaCheckpointsEl);
    caixaCheckpoints.appendChild(btnVoltarDificuldade);
    overlayCheckpoints.appendChild(caixaCheckpoints);
    document.body.appendChild(overlayCheckpoints);

    function iniciarModoNormalNoNivel(nivelEscolhido) {
        overlayDificuldade.style.display = 'none';
        overlayCheckpoints.style.display = 'none';
        if (barraVidas) barraVidas.style.display = 'flex';
        normalMode = true;
        nivelInicialNormal = nivelEscolhido;
        nivel = nivelEscolhido;
        ultimoNivelNotificado = 0;
        vidas = MAX_VIDAS_NORMAL;
        renderizarFolhasVidas();
        resetarPoderes();
        jogoAtivo = true;
        if (resposta) resposta.disabled = false;
        if (level) level.textContent = "Nível " + nivel;
        carregarRecorde();
        registrarProgressoNormal();
        gerarNovaQuestao();
        if (resposta && !window.matchMedia("(max-width: 768px)").matches) {
            resposta.focus();
        }
    }

    function abrirSelecaoCheckpointsNormal() {
        const maxLiberado = obterNivelMaximoNormal();
        subtituloCheckpoints.textContent = `Maior nível alcançado no Modo Normal: Nível ${maxLiberado}. Inicie em qualquer troca de assunto já desbloqueada:`;
        listaCheckpointsEl.innerHTML = '';

        CHECKPOINTS_NORMAL.forEach(cp => {
            const desbloqueado = maxLiberado >= cp.nivel;
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'btn-checkpoint-item ' + (desbloqueado ? 'liberado' : 'bloqueado');
            btn.disabled = !desbloqueado;

            const iconeSVG = desbloqueado
                ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>'
                : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM9 8V6c0-1.66 1.34-3 3-3s3 1.34 3 3v2H9z"/></svg>';

            const statusTexto = desbloqueado
                ? 'Liberado'
                : `Alcance o Nível ${cp.nivel}`;

            btn.innerHTML = `
                <span class="checkpoint-nivel-badge">Nível ${cp.nivel}</span>
                <span class="checkpoint-assunto-nome">${cp.assunto}</span>
                <span class="checkpoint-status">${iconeSVG}<span>${statusTexto}</span></span>
            `;

            if (desbloqueado) {
                btn.addEventListener('click', () => {
                    tocarSom('acerto');
                    iniciarModoNormalNoNivel(cp.nivel);
                });
            }

            listaCheckpointsEl.appendChild(btn);
        });

        overlayDificuldade.style.display = 'none';
        overlayCheckpoints.style.display = 'flex';
    }

    btnVoltarDificuldade.addEventListener('click', () => {
        overlayCheckpoints.style.display = 'none';
        overlayDificuldade.style.display = 'flex';
        carregarRankingPopup(abaRankingAtiva);
    });

    if (modalBtnEtapas) {
        modalBtnEtapas.addEventListener('click', () => {
            modalErro.classList.remove('mostrar');
            callbackModalFechado = null;
            jogoAtivo = false;
            if (resposta) resposta.disabled = true;
            abrirSelecaoCheckpointsNormal();
        });
    }

    normal.addEventListener('click', () => {
        abrirSelecaoCheckpointsNormal();
    });

    dificil.addEventListener('click', () => {
        overlayDificuldade.style.display = 'none';
        overlayCheckpoints.style.display = 'none';
        if (barraVidas) barraVidas.style.display = 'none';
        normalMode = false;
        nivel = 1;
        ultimoNivelNotificado = 0;
        vidas = 1;
        resetarPoderes();
        jogoAtivo = true;
        if (resposta) resposta.disabled = false;
        if (level) level.textContent = "Nível " + nivel;
        carregarRecorde();
        gerarNovaQuestao();
        if (resposta && !window.matchMedia("(max-width: 768px)").matches) {
            resposta.focus();
        }
    });

    window.addEventListener('raiz-firebase-pronto', () => {
        carregarRankingPopup(abaRankingAtiva);
    });

    window.addEventListener('raiz-progresso-atualizado', () => {
        atualizarBadgesRecordeDificuldade();
        atualizarRodapeRanking();
        if (overlayDificuldade.style.display !== 'none') {
            carregarRankingPopup(abaRankingAtiva);
        }
        if (jogoAtivo) {
            carregarRecorde();
        }
        if (overlayCheckpoints.style.display === 'flex') {
            abrirSelecaoCheckpointsNormal();
        }
    });
});
