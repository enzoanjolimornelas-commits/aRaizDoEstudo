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
                osc.frequency.setValueAtTime(340, agora);
                osc.frequency.exponentialRampToValueAtTime(510, agora + 0.06);
                gain.gain.setValueAtTime(0.12, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.07);
                osc.start(agora);
                osc.stop(agora + 0.07);
            } else if (tipo === 'moeda') {
                osc.type = 'square';
                osc.frequency.setValueAtTime(988, agora);
                osc.frequency.setValueAtTime(1319, agora + 0.05);
                gain.gain.setValueAtTime(0.06, agora);
                gain.gain.exponentialRampToValueAtTime(0.01, agora + 0.16);
                osc.start(agora);
                osc.stop(agora + 0.16);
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

    function plural(qtd, singular, pluralTexto) {
        return qtd === 1 ? singular : pluralTexto;
    }

    function criarEstrela() {
        const estrela = document.createElement('span');
        estrela.className = 'item-estrela';
        estrela.setAttribute('aria-hidden', 'true');
        return estrela;
    }

    function renderizarGrupos(palco, grupos, porGrupo, soltos = 0) {
        if (!palco) return;
        palco.innerHTML = '';

        if (grupos === 0 && soltos === 0) {
            const vazio = document.createElement('p');
            vazio.className = 'grupos-vazio';
            vazio.textContent = 'Nenhum grupo ainda. Use os botões para montar!';
            palco.appendChild(vazio);
            return;
        }

        for (let g = 0; g < grupos; g++) {
            const caixa = document.createElement('div');
            caixa.className = 'grupo-caixa';
            for (let i = 0; i < porGrupo; i++) {
                caixa.appendChild(criarEstrela());
            }
            if (porGrupo === 0) {
                caixa.classList.add('grupo-caixa-vazia');
            }
            palco.appendChild(caixa);
        }

        if (soltos > 0) {
            const caixaSoltos = document.createElement('div');
            caixaSoltos.className = 'grupo-caixa grupo-soltos';
            const rotulo = document.createElement('span');
            rotulo.className = 'grupo-soltos-rotulo';
            rotulo.textContent = 'Sobraram';
            caixaSoltos.appendChild(rotulo);
            for (let i = 0; i < soltos; i++) {
                caixaSoltos.appendChild(criarEstrela());
            }
            palco.appendChild(caixaSoltos);
        }

        palco.setAttribute('aria-label', `${grupos} ${plural(grupos, 'grupo', 'grupos')} com ${porGrupo} ${plural(porGrupo, 'estrela', 'estrelas')} em cada${soltos > 0 ? ` e ${soltos} ${plural(soltos, 'estrela solta', 'estrelas soltas')}` : ''}`);
    }

    document.querySelectorAll('.cena-estrelas[data-grupos]').forEach(cena => {
        cena.classList.add('grupos-palco');
        renderizarGrupos(
            cena,
            Number(cena.dataset.grupos) || 0,
            Number(cena.dataset.porGrupo) || 0,
            Number(cena.dataset.soltos) || 0
        );
    });

    function criarMontadorGrupos(container, opcoes = {}) {
        if (!container) return null;

        const config = {
            maxGrupos: opcoes.maxGrupos || 10,
            maxPorGrupo: opcoes.maxPorGrupo || 10,
            rotuloGrupos: opcoes.rotuloGrupos || 'Grupos',
            rotuloPorGrupo: opcoes.rotuloPorGrupo || 'Em cada grupo'
        };

        let grupos = opcoes.inicialGrupos || 0;
        let porGrupo = opcoes.inicialPorGrupo || 0;

        container.innerHTML = `
            <div class="montador-controles">
                <div class="controle-contador" data-alvo="grupos">
                    <span class="controle-rotulo"></span>
                    <div class="controle-botoes">
                        <button type="button" class="btn-contador" data-delta="-1">-</button>
                        <strong class="controle-valor">0</strong>
                        <button type="button" class="btn-contador" data-delta="1">+</button>
                    </div>
                </div>
                <div class="controle-contador" data-alvo="porGrupo">
                    <span class="controle-rotulo"></span>
                    <div class="controle-botoes">
                        <button type="button" class="btn-contador" data-delta="-1">-</button>
                        <strong class="controle-valor">0</strong>
                        <button type="button" class="btn-contador" data-delta="1">+</button>
                    </div>
                </div>
            </div>
            <div class="grupos-palco montador-palco" aria-live="polite"></div>
        `;

        const controleGrupos = container.querySelector('[data-alvo="grupos"]');
        const controlePorGrupo = container.querySelector('[data-alvo="porGrupo"]');
        const palco = container.querySelector('.montador-palco');

        function atualizarRotulos() {
            controleGrupos.querySelector('.controle-rotulo').textContent = config.rotuloGrupos;
            controlePorGrupo.querySelector('.controle-rotulo').textContent = config.rotuloPorGrupo;
            controleGrupos.querySelectorAll('.btn-contador').forEach(b => {
                b.setAttribute('aria-label', `${b.dataset.delta === '1' ? 'Aumentar' : 'Diminuir'}: ${config.rotuloGrupos}`);
            });
            controlePorGrupo.querySelectorAll('.btn-contador').forEach(b => {
                b.setAttribute('aria-label', `${b.dataset.delta === '1' ? 'Aumentar' : 'Diminuir'}: ${config.rotuloPorGrupo}`);
            });
        }

        function atualizar() {
            controleGrupos.querySelector('.controle-valor').textContent = String(grupos);
            controlePorGrupo.querySelector('.controle-valor').textContent = String(porGrupo);
            renderizarGrupos(palco, grupos, porGrupo);
            if (typeof opcoes.aoMudar === 'function') {
                opcoes.aoMudar(grupos, porGrupo);
            }
        }

        function alterar(alvo, delta) {
            if (alvo === 'grupos') {
                const novo = grupos + delta;
                if (novo < 0 || novo > config.maxGrupos) {
                    tocarSom('erro');
                    mostrarAvisoLateral('Limite de grupos', `Aqui dá para montar de 0 até ${config.maxGrupos} grupos.`);
                    return;
                }
                grupos = novo;
            } else {
                const novo = porGrupo + delta;
                if (novo < 0 || novo > config.maxPorGrupo) {
                    tocarSom('erro');
                    mostrarAvisoLateral('Limite por grupo', `Cada grupo pode ter de 0 até ${config.maxPorGrupo} estrelas.`);
                    return;
                }
                porGrupo = novo;
            }
            tocarSom('clique');
            atualizar();
        }

        [controleGrupos, controlePorGrupo].forEach(controle => {
            controle.querySelectorAll('.btn-contador').forEach(btn => {
                btn.addEventListener('click', () => {
                    alterar(controle.dataset.alvo, Number(btn.dataset.delta));
                });
            });
        });

        atualizarRotulos();
        atualizar();

        return {
            obter: () => ({ grupos, porGrupo }),
            definir: (g, p) => {
                grupos = Math.max(0, Math.min(config.maxGrupos, g));
                porGrupo = Math.max(0, Math.min(config.maxPorGrupo, p));
                atualizar();
            },
            definirRotulos: (rotuloG, rotuloP) => {
                config.rotuloGrupos = rotuloG || 'Grupos';
                config.rotuloPorGrupo = rotuloP || 'Em cada grupo';
                atualizarRotulos();
            }
        };
    }

    const cenaCinema = document.getElementById('cena-cinema');
    const elCinemaContagem = document.getElementById('cinema-contagem');
    const btnCinemaRapido = document.getElementById('btn-cinema-rapido');
    const elCinemaRevelacao = document.getElementById('cinema-revelacao');

    if (cenaCinema) {
        const fileiras = Number(cenaCinema.dataset.fileiras) || 4;
        const porFileira = Number(cenaCinema.dataset.porFileira) || 6;
        let contadas = 0;

        for (let f = 0; f < fileiras; f++) {
            const linha = document.createElement('div');
            linha.className = 'cinema-fileira';

            const rotuloFileira = document.createElement('span');
            rotuloFileira.className = 'cinema-fileira-rotulo';
            rotuloFileira.textContent = `${f + 1}ª`;
            linha.appendChild(rotuloFileira);

            for (let c = 0; c < porFileira; c++) {
                const cadeira = document.createElement('button');
                cadeira.type = 'button';
                cadeira.className = 'cadeira';
                cadeira.setAttribute('aria-label', `Cadeira ${c + 1} da fileira ${f + 1}`);
                cadeira.addEventListener('click', () => {
                    if (cadeira.classList.contains('contada')) return;
                    contadas++;
                    cadeira.classList.add('contada');
                    cadeira.textContent = String(contadas);
                    tocarSom('clique');
                    if (elCinemaContagem) elCinemaContagem.textContent = String(contadas);
                    if (contadas === fileiras * porFileira) {
                        mostrarAvisoLateral('Você contou todas!', `São ${fileiras * porFileira} cadeiras. Agora veja o jeito rápido de chegar no mesmo número.`);
                    }
                });
                linha.appendChild(cadeira);
            }

            const somaFileira = document.createElement('span');
            somaFileira.className = 'cinema-fileira-soma';
            somaFileira.textContent = String(porFileira);
            linha.appendChild(somaFileira);

            cenaCinema.appendChild(linha);
        }

        if (btnCinemaRapido && elCinemaRevelacao) {
            btnCinemaRapido.addEventListener('click', () => {
                const abrir = elCinemaRevelacao.hidden;
                elCinemaRevelacao.hidden = !abrir;
                cenaCinema.classList.toggle('mostrar-somas', abrir);
                btnCinemaRapido.textContent = abrir ? 'Esconder o jeito rápido' : 'Mostrar o jeito rápido';
                tocarSom(abrir ? 'acerto' : 'clique');
            });
        }
    }

    const elSomaRepetida = document.getElementById('teoria-soma-repetida');
    const elMultiplicacao = document.getElementById('teoria-multiplicacao');
    const elLeitura = document.getElementById('teoria-leitura');
    const btnTrocarOrdem = document.getElementById('btn-trocar-ordem');

    function atualizarLadoALado(grupos, porGrupo) {
        const total = grupos * porGrupo;
        if (elSomaRepetida) {
            if (grupos === 0) {
                elSomaRepetida.textContent = 'Nenhum grupo: 0';
            } else {
                elSomaRepetida.textContent = `${Array(grupos).fill(porGrupo).join(' + ')} = ${total}`;
            }
        }
        if (elMultiplicacao) {
            elMultiplicacao.textContent = `${grupos} × ${porGrupo} = ${total}`;
        }
        if (elLeitura) {
            elLeitura.textContent = `${grupos} ${plural(grupos, 'grupo', 'grupos')} de ${porGrupo} ${plural(porGrupo, 'estrela', 'estrelas')}: ${grupos} vezes ${porGrupo} é igual a ${total}.`;
        }
    }

    const montadorTeoria = criarMontadorGrupos(document.getElementById('montador-teoria'), {
        maxGrupos: 6,
        maxPorGrupo: 6,
        inicialGrupos: 3,
        inicialPorGrupo: 4,
        rotuloGrupos: 'Grupos',
        rotuloPorGrupo: 'Estrelas em cada grupo',
        aoMudar: atualizarLadoALado
    });

    if (btnTrocarOrdem && montadorTeoria) {
        btnTrocarOrdem.addEventListener('click', () => {
            const { grupos, porGrupo } = montadorTeoria.obter();
            montadorTeoria.definir(porGrupo, grupos);
            tocarSom('clique');
            mostrarAvisoLateral(
                'A ordem mudou, o total não!',
                `${grupos} × ${porGrupo} e ${porGrupo} × ${grupos} dão ${grupos * porGrupo}. Muda só a arrumação dos grupos.`
            );
        });
    }

    const elCofre = document.getElementById('cofre');
    const elCofreRestantes = document.getElementById('cofre-restantes');
    const elPessoas = document.getElementById('cofrinho-pessoas');
    const elCofrinhoTotal = document.getElementById('cofrinho-total');
    const elCofrinhoDivisor = document.getElementById('cofrinho-divisor');
    const elRotuloDivisor = document.getElementById('cofrinho-rotulo-divisor');
    const elCofrinhoResultado = document.getElementById('cofrinho-resultado');
    const btnCofrinhoPasso = document.getElementById('btn-cofrinho-passo');
    const btnCofrinhoTudo = document.getElementById('btn-cofrinho-tudo');
    const btnCofrinhoRecomecar = document.getElementById('btn-cofrinho-recomecar');
    const botoesModoCofrinho = document.querySelectorAll('.cofrinho-modo-btn');

    const cofrinho = {
        modo: 'repartir',
        total: 13,
        divisorRepartir: 3,
        divisorGrupos: 4,
        restantes: 13,
        entregues: 0,
        timer: null
    };

    function divisorAtual() {
        return cofrinho.modo === 'repartir' ? cofrinho.divisorRepartir : cofrinho.divisorGrupos;
    }

    function criarMoeda() {
        const moeda = document.createElement('img');
        moeda.src = '../img/moeda.png';
        moeda.alt = '';
        moeda.className = 'moeda';
        return moeda;
    }

    function criarPessoa(numero) {
        const pessoa = document.createElement('div');
        pessoa.className = 'pessoa-card';
        pessoa.innerHTML = `
            <div class="pessoa-topo">
                <img src="../img/pessoa.png" alt="" class="pessoa-img">
                <span class="pessoa-nome">Pessoa ${numero}</span>
                <span class="pessoa-qtd">0</span>
            </div>
            <div class="pessoa-moedas"></div>
        `;
        return pessoa;
    }

    function pararAnimacaoCofrinho() {
        if (cofrinho.timer) {
            clearInterval(cofrinho.timer);
            cofrinho.timer = null;
        }
    }

    function montarCofrinho() {
        pararAnimacaoCofrinho();
        cofrinho.restantes = cofrinho.total;
        cofrinho.entregues = 0;

        if (elCofre) {
            elCofre.innerHTML = '';
            for (let i = 0; i < cofrinho.total; i++) {
                elCofre.appendChild(criarMoeda());
            }
        }

        if (elPessoas) {
            elPessoas.innerHTML = '';
            if (cofrinho.modo === 'repartir') {
                for (let p = 1; p <= cofrinho.divisorRepartir; p++) {
                    elPessoas.appendChild(criarPessoa(p));
                }
            } else {
                const aviso = document.createElement('p');
                aviso.className = 'pessoas-vazio';
                aviso.textContent = `Cada pessoa vai receber um grupo de ${cofrinho.divisorGrupos} ${plural(cofrinho.divisorGrupos, 'moeda', 'moedas')}. Quantas pessoas conseguem receber?`;
                elPessoas.appendChild(aviso);
            }
        }

        if (elCofrinhoTotal) elCofrinhoTotal.textContent = String(cofrinho.total);
        if (elCofrinhoDivisor) elCofrinhoDivisor.textContent = String(divisorAtual());
        if (elRotuloDivisor) elRotuloDivisor.textContent = cofrinho.modo === 'repartir' ? 'Pessoas' : 'Moedas em cada grupo';
        if (btnCofrinhoPasso) btnCofrinhoPasso.textContent = cofrinho.modo === 'repartir' ? 'Dar uma moeda' : 'Formar um grupo';
        if (btnCofrinhoPasso) btnCofrinhoPasso.disabled = false;
        if (btnCofrinhoTudo) btnCofrinhoTudo.disabled = false;

        atualizarTextoCofrinho();
    }

    function atualizarTextoCofrinho(finalizado = false) {
        if (elCofreRestantes) elCofreRestantes.textContent = String(cofrinho.restantes);
        if (!elCofrinhoResultado) return;

        const divisor = divisorAtual();
        const quociente = Math.floor(cofrinho.total / divisor);
        const resto = cofrinho.total % divisor;
        const textoResto = resto > 0 ? `, resto ${resto}` : '';

        if (cofrinho.modo === 'repartir') {
            if (finalizado) {
                elCofrinhoResultado.textContent = resto > 0
                    ? `${cofrinho.total} ÷ ${divisor} = ${quociente}${textoResto}. Cada pessoa recebeu ${quociente} ${plural(quociente, 'moeda', 'moedas')} e ${resto} ${plural(resto, 'ficou', 'ficaram')} no cofrinho, porque não dá para dar mais uma rodada igual para todos.`
                    : `${cofrinho.total} ÷ ${divisor} = ${quociente}. Cada pessoa recebeu ${quociente} ${plural(quociente, 'moeda', 'moedas')} e não sobrou nada no cofrinho.`;
            } else if (cofrinho.entregues === 0) {
                elCofrinhoResultado.textContent = `${cofrinho.total} ${plural(cofrinho.total, 'moeda', 'moedas')} no cofrinho para repartir igualmente entre ${divisor} ${plural(divisor, 'pessoa', 'pessoas')}.`;
            } else {
                const rodadasCompletas = Math.floor(cofrinho.entregues / divisor);
                elCofrinhoResultado.textContent = `Já foram entregues ${cofrinho.entregues} ${plural(cofrinho.entregues, 'moeda', 'moedas')}. Rodadas completas: ${rodadasCompletas}.`;
            }
        } else {
            const gruposFormados = Math.floor(cofrinho.entregues / divisor);
            if (finalizado) {
                elCofrinhoResultado.textContent = resto > 0
                    ? `${cofrinho.total} ÷ ${divisor} = ${quociente}${textoResto}. Deu para formar ${quociente} ${plural(quociente, 'grupo', 'grupos')} de ${divisor} e ${resto} ${plural(resto, 'moeda ficou', 'moedas ficaram')} no cofrinho.`
                    : `${cofrinho.total} ÷ ${divisor} = ${quociente}. Deu para formar ${quociente} ${plural(quociente, 'grupo', 'grupos')} de ${divisor} sem sobrar nada.`;
            } else if (gruposFormados === 0) {
                elCofrinhoResultado.textContent = `Quantos grupos de ${divisor} ${plural(divisor, 'moeda', 'moedas')} cabem em ${cofrinho.total}?`;
            } else {
                elCofrinhoResultado.textContent = `Grupos formados até agora: ${gruposFormados}.`;
            }
        }
    }

    function finalizarCofrinho() {
        pararAnimacaoCofrinho();
        if (btnCofrinhoPasso) btnCofrinhoPasso.disabled = true;
        if (btnCofrinhoTudo) btnCofrinhoTudo.disabled = true;
        atualizarTextoCofrinho(true);
        const divisor = divisorAtual();
        const resto = cofrinho.total % divisor;
        tocarSom('acerto');
        if (resto > 0) {
            mostrarAvisoLateral('Sobrou resto!', `${resto} ${plural(resto, 'moeda ficou', 'moedas ficaram')} no cofrinho. Esse é o resto da divisão.`);
        } else {
            mostrarAvisoLateral('Divisão exata!', 'Todas as moedas foram divididas e o resto é 0.');
        }
    }

    function moverMoedaPara(destino) {
        const moeda = elCofre ? elCofre.querySelector('.moeda') : null;
        if (!moeda || !destino) return false;
        destino.appendChild(moeda);
        moeda.classList.remove('moeda-chegando');
        void moeda.offsetWidth;
        moeda.classList.add('moeda-chegando');
        cofrinho.restantes--;
        cofrinho.entregues++;
        return true;
    }

    function passoCofrinho() {
        const divisor = divisorAtual();

        if (cofrinho.modo === 'repartir') {
            const posicaoNaRodada = cofrinho.entregues % divisor;
            if (posicaoNaRodada === 0 && cofrinho.restantes < divisor) {
                finalizarCofrinho();
                return false;
            }
            const cards = elPessoas ? elPessoas.querySelectorAll('.pessoa-card') : [];
            const card = cards[posicaoNaRodada];
            if (!card) return false;
            moverMoedaPara(card.querySelector('.pessoa-moedas'));
            const qtd = card.querySelector('.pessoa-qtd');
            if (qtd) qtd.textContent = String(card.querySelectorAll('.moeda').length);
            tocarSom('moeda');
            atualizarTextoCofrinho();
            if ((cofrinho.entregues % divisor === 0) && cofrinho.restantes < divisor) {
                finalizarCofrinho();
            }
            return true;
        }

        if (cofrinho.restantes < divisor) {
            finalizarCofrinho();
            return false;
        }

        if (elPessoas) {
            const aviso = elPessoas.querySelector('.pessoas-vazio');
            if (aviso) aviso.remove();
            const numero = elPessoas.querySelectorAll('.pessoa-card').length + 1;
            const card = criarPessoa(numero);
            elPessoas.appendChild(card);
            const destino = card.querySelector('.pessoa-moedas');
            for (let i = 0; i < divisor; i++) {
                moverMoedaPara(destino);
            }
            const qtd = card.querySelector('.pessoa-qtd');
            if (qtd) qtd.textContent = String(divisor);
        }
        tocarSom('moeda');
        atualizarTextoCofrinho();
        if (cofrinho.restantes < divisor) {
            finalizarCofrinho();
        }
        return true;
    }

    function alterarCofrinho(campo, delta) {
        if (campo === 'total') {
            const novo = cofrinho.total + delta;
            if (novo < 1 || novo > 30) {
                tocarSom('erro');
                mostrarAvisoLateral('Limite do cofrinho', 'O cofrinho guarda de 1 até 30 moedas.');
                return;
            }
            cofrinho.total = novo;
        } else if (cofrinho.modo === 'repartir') {
            const novo = cofrinho.divisorRepartir + delta;
            if (novo < 1 || novo > 6) {
                tocarSom('erro');
                mostrarAvisoLateral('Limite de pessoas', 'Escolha de 1 até 6 pessoas.');
                return;
            }
            cofrinho.divisorRepartir = novo;
        } else {
            const novo = cofrinho.divisorGrupos + delta;
            if (novo < 1 || novo > 10) {
                tocarSom('erro');
                mostrarAvisoLateral('Limite do grupo', 'Cada grupo pode ter de 1 até 10 moedas.');
                return;
            }
            cofrinho.divisorGrupos = novo;
        }
        tocarSom('clique');
        montarCofrinho();
    }

    if (elCofre) {
        const ligar = (id, campo, delta) => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', () => alterarCofrinho(campo, delta));
        };
        ligar('btn-cofrinho-total-menos', 'total', -1);
        ligar('btn-cofrinho-total-mais', 'total', 1);
        ligar('btn-cofrinho-divisor-menos', 'divisor', -1);
        ligar('btn-cofrinho-divisor-mais', 'divisor', 1);

        botoesModoCofrinho.forEach(btn => {
            btn.addEventListener('click', () => {
                cofrinho.modo = btn.dataset.modo;
                botoesModoCofrinho.forEach(b => {
                    const ativo = b === btn;
                    b.classList.toggle('ativo', ativo);
                    b.setAttribute('aria-pressed', String(ativo));
                });
                tocarSom('clique');
                montarCofrinho();
            });
        });

        if (btnCofrinhoPasso) {
            btnCofrinhoPasso.addEventListener('click', () => {
                pararAnimacaoCofrinho();
                passoCofrinho();
            });
        }

        if (btnCofrinhoTudo) {
            btnCofrinhoTudo.addEventListener('click', () => {
                if (cofrinho.timer) return;
                cofrinho.timer = setInterval(() => {
                    const continuou = passoCofrinho();
                    if (!continuou) pararAnimacaoCofrinho();
                }, cofrinho.modo === 'repartir' ? 220 : 420);
            });
        }

        if (btnCofrinhoRecomecar) {
            btnCofrinhoRecomecar.addEventListener('click', () => {
                tocarSom('clique');
                montarCofrinho();
            });
        }

        montarCofrinho();
    }

    document.querySelectorAll('.checagem-item').forEach(item => {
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

    const elTabSeletor = document.getElementById('tabuada-seletor');
    const elTabTitulo = document.getElementById('tabuada-lista-titulo');
    const elTabLista = document.getElementById('tabuada-lista-linhas');
    const elTabMatriz = document.getElementById('tabuada-matriz');
    const elTabVisor = document.getElementById('tabuada-visor-celula');

    if (elTabSeletor && elTabLista && elTabMatriz) {
        let tabA = 3;
        let tabB = 4;

        function atualizarTabuadaUI() {
            elTabSeletor.querySelectorAll('.tabuada-btn-num').forEach((btn, idx) => {
                btn.classList.toggle('ativo', idx + 1 === tabA);
            });

            if (elTabTitulo) {
                elTabTitulo.textContent = `Tabuada do ${tabA} (de ${tabA} em ${tabA})`;
            }

            elTabLista.innerHTML = '';
            for (let m = 0; m <= 10; m++) {
                const div = document.createElement('div');
                div.className = 'tabuada-item-linha' + (m === tabB ? ' destaque-foco' : '');
                const tag = m === 0 ? 'início no 0' : `+${tabA}`;
                div.innerHTML = `
                    <span>${tabA} × ${m} = <strong>${tabA * m}</strong></span>
                    <span class="tabuada-passo-tag">${tag}</span>
                `;
                elTabLista.appendChild(div);
            }

            elTabMatriz.querySelectorAll('th[data-lin]').forEach(th => {
                th.classList.toggle('cabecalho-ativo', Number(th.dataset.lin) === tabA);
            });
            elTabMatriz.querySelectorAll('th[data-col]').forEach(th => {
                th.classList.toggle('cabecalho-ativo', Number(th.dataset.col) === tabB);
            });
            elTabMatriz.querySelectorAll('.tabuada-celula-btn').forEach(cel => {
                const l = Number(cel.dataset.l);
                const c = Number(cel.dataset.c);
                const ehCruz = l === tabA && c === tabB;
                const ehFaixa = !ehCruz && (l === tabA || c === tabB);
                cel.classList.toggle('cruzamento-ativo', ehCruz);
                cel.classList.toggle('faixa-ativa', ehFaixa);
            });

            if (elTabVisor) {
                const prod = tabA * tabB;
                elTabVisor.innerHTML = `Encontro destacado: <strong>${tabA} × ${tabB} = ${prod}</strong> (somar o ${tabA} por ${tabB} vezes; e ${tabB} × ${tabA} também dá ${prod}!)`;
            }
        }

        for (let n = 1; n <= 10; n++) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'tabuada-btn-num' + (n === tabA ? ' ativo' : '');
            btn.textContent = String(n);
            btn.setAttribute('aria-label', `Ver tabuada do ${n}`);
            btn.addEventListener('click', () => {
                tabA = n;
                tocarSom('clique');
                atualizarTabuadaUI();
            });
            elTabSeletor.appendChild(btn);
        }

        let htmlMatriz = '<thead><tr><th>×</th>';
        for (let c = 1; c <= 10; c++) {
            htmlMatriz += `<th data-col="${c}">${c}</th>`;
        }
        htmlMatriz += '</tr></thead><tbody>';
        for (let l = 1; l <= 10; l++) {
            htmlMatriz += `<tr><th data-lin="${l}">${l}</th>`;
            for (let c = 1; c <= 10; c++) {
                htmlMatriz += `<td><button type="button" class="tabuada-celula-btn" data-l="${l}" data-c="${c}" aria-label="${l} vezes ${c} igual a ${l * c}">${l * c}</button></td>`;
            }
            htmlMatriz += '</tr>';
        }
        htmlMatriz += '</tbody>';
        elTabMatriz.innerHTML = htmlMatriz;

        elTabMatriz.querySelectorAll('.tabuada-celula-btn').forEach(cel => {
            cel.addEventListener('click', () => {
                tabA = Number(cel.dataset.l);
                tabB = Number(cel.dataset.c);
                tocarSom('clique');
                atualizarTabuadaUI();
            });
        });

        atualizarTabuadaUI();
    }

    const elValSinalTab = document.getElementById('valor-sinal-tab');
    const btnSinalMenos = document.getElementById('btn-sinal-tab-menos');
    const btnSinalMais = document.getElementById('btn-sinal-tab-mais');
    const btnSinalDegrau = document.getElementById('btn-sinal-degrau');
    const btnSinalTodos = document.getElementById('btn-sinal-todos');
    const elTitPos = document.getElementById('titulo-prova-pos');
    const elSubPos = document.getElementById('sub-prova-pos');
    const elListaPos = document.getElementById('lista-prova-pos');
    const elTitNeg = document.getElementById('titulo-prova-neg');
    const elSubNeg = document.getElementById('sub-prova-neg');
    const elListaNeg = document.getElementById('lista-prova-neg');

    if (elListaPos && elListaNeg) {
        let baseSinal = 3;
        let degrausNegativosVisiveis = 1;

        function formatarComSinal(v) {
            if (v > 0) return `+${v}`;
            return String(v);
        }

        function renderizarProvaSinaisTabuada() {
            const n = baseSinal;
            if (elValSinalTab) elValSinalTab.textContent = String(n);
            if (elTitPos) elTitPos.textContent = `1. Tabuada do +${n}: por que (+${n}) × (−) dá negativo?`;
            if (elSubPos) elSubPos.textContent = `Descendo na tabuada do +${n}, cada linha subtrai ${n} do resultado anterior:`;
            if (elTitNeg) elTitNeg.textContent = `2. Tabuada do −${n}: por que (−${n}) × (−) dá positivo?`;
            if (elSubNeg) elSubNeg.textContent = `Na tabuada do −${n}, repare que descer uma linha AUMENTA +${n} a cada passo:`;

            const multBase = [3, 2, 1, 0];
            const multNeg = [-1, -2, -3].slice(0, degrausNegativosVisiveis);
            const todosMult = multBase.concat(multNeg);

            elListaPos.innerHTML = '';
            todosMult.forEach((m, idx) => {
                const res = n * m;
                const div = document.createElement('div');
                let cls = 'degrau-sinal-linha';
                if (m === 0) cls += ' degrau-zero';
                if (m < 0) cls += ' degrau-descoberto-neg';
                div.className = cls;
                const mTxt = m < 0 ? `(${m})` : String(m);
                const variacao = idx === 0 ? 'partida' : `−${n}`;
                div.innerHTML = `
                    <span>(+${n}) × ${mTxt} = <strong>${formatarComSinal(res)}</strong></span>
                    <span class="degrau-variacao">${variacao}</span>
                `;
                elListaPos.appendChild(div);
            });

            const concl1 = document.createElement('p');
            concl1.className = 'sinal-prova-conclusao';
            concl1.innerHTML = `Abaixo de 0, continuar tirando ${n} leva aos negativos: <strong>(+) × (−) = (−)</strong> e, trocando a ordem, <strong>(−) × (+) = (−)</strong>!`;
            elListaPos.appendChild(concl1);

            elListaNeg.innerHTML = '';
            todosMult.forEach((m, idx) => {
                const res = (-n) * m;
                const div = document.createElement('div');
                let cls = 'degrau-sinal-linha';
                if (m === 0) cls += ' degrau-zero';
                if (m < 0) cls += ' degrau-descoberto-pos';
                div.className = cls;
                const mTxt = m < 0 ? `(${m})` : String(m);
                const variacao = idx === 0 ? 'pela coluna 1' : `+${n}`;
                div.innerHTML = `
                    <span>(−${n}) × ${mTxt} = <strong>${formatarComSinal(res)}</strong></span>
                    <span class="degrau-variacao">${variacao}</span>
                `;
                elListaNeg.appendChild(div);
            });

            const concl2 = document.createElement('p');
            concl2.className = 'sinal-prova-conclusao';
            concl2.innerHTML = `Abaixo de 0, continuar somando +${n} faz nascer números positivos: é por isso que <strong>(−) × (−) = (+)</strong>!`;
            elListaNeg.appendChild(concl2);

            if (btnSinalDegrau) {
                btnSinalDegrau.textContent = degrausNegativosVisiveis >= 3
                    ? 'Voltar para 1º degrau'
                    : `Revelar próximo degrau (${degrausNegativosVisiveis}/3)`;
            }
        }

        if (btnSinalMenos) {
            btnSinalMenos.addEventListener('click', () => {
                if (baseSinal <= 1) { tocarSom('erro'); return; }
                baseSinal--;
                tocarSom('clique');
                renderizarProvaSinaisTabuada();
            });
        }

        if (btnSinalMais) {
            btnSinalMais.addEventListener('click', () => {
                if (baseSinal >= 9) { tocarSom('erro'); return; }
                baseSinal++;
                tocarSom('clique');
                renderizarProvaSinaisTabuada();
            });
        }

        if (btnSinalDegrau) {
            btnSinalDegrau.addEventListener('click', () => {
                if (degrausNegativosVisiveis >= 3) {
                    degrausNegativosVisiveis = 1;
                    tocarSom('clique');
                } else {
                    degrausNegativosVisiveis++;
                    tocarSom(degrausNegativosVisiveis === 3 ? 'acerto' : 'moeda');
                }
                renderizarProvaSinaisTabuada();
            });
        }

        if (btnSinalTodos) {
            btnSinalTodos.addEventListener('click', () => {
                degrausNegativosVisiveis = 3;
                tocarSom('acerto');
                renderizarProvaSinaisTabuada();
            });
        }

        renderizarProvaSinaisTabuada();
    }

    const QUESTOES_MODULO3 = [
        {
            id: 1,
            categoria: 'Montando Grupos',
            modo: 'montar',
            gruposCorretos: 3,
            porGrupoCorreto: 5,
            rotuloGrupos: 'Fileiras',
            rotuloPorGrupo: 'Cadeiras em cada fileira',
            dicaMontar: 'Escolha o número de fileiras e quantas cadeiras ficam em cada uma.',
            enunciado: 'Uma sala tem <strong>3 fileiras</strong> com <strong>5 cadeiras</strong> em cada uma. Monte a sala usando os botões e clique em Responder com os Grupos.',
            explicacaoAcerto: 'Perfeito! 3 fileiras de 5 cadeiras: 5 + 5 + 5 = 15, ou seja, 3 × 5 = 15 cadeiras.',
            dicaErro: 'Coloque 3 no número de fileiras e 5 no número de cadeiras em cada fileira. O total será 5 + 5 + 5 = 15.'
        },
        {
            id: 2,
            categoria: 'Montando Grupos',
            modo: 'montar',
            gruposCorretos: 4,
            porGrupoCorreto: 6,
            rotuloGrupos: 'Pacotes',
            rotuloPorGrupo: 'Figurinhas em cada pacote',
            dicaMontar: 'Monte os pacotes e coloque a mesma quantidade de figurinhas em cada um.',
            enunciado: 'Ana comprou <strong>4 pacotes</strong> com <strong>6 figurinhas</strong> em cada. Monte os pacotes e descubra o total.',
            explicacaoAcerto: 'Muito bem! 6 + 6 + 6 + 6 = 24. Com a multiplicação: 4 × 6 = 24 figurinhas.',
            dicaErro: 'São 4 pacotes (grupos) e 6 figurinhas em cada pacote. Ajuste os dois números para 4 e 6.'
        },
        {
            id: 3,
            categoria: 'Desenho e Conta',
            modo: 'multipla',
            cena: { grupos: 3, porGrupo: 4, legenda: 'Observe os grupos de estrelas:' },
            enunciado: 'Qual escrita representa <strong>a figura abaixo</strong>?',
            opcoes: [
                '3 + 4 = 7',
                '4 + 4 + 4 + 4 = 16, ou seja, 4 × 4',
                '4 + 4 + 4 = 12, ou seja, 3 × 4 = 12',
                '3 + 3 + 3 = 9, ou seja, 3 × 3'
            ],
            respostaCorreta: '4 + 4 + 4 = 12, ou seja, 3 × 4 = 12',
            explicacaoAcerto: 'Isso! São 3 grupos com 4 estrelas: somamos 4 três vezes, o que é o mesmo que 3 × 4 = 12.',
            dicaErro: 'Conte quantos grupos existem (3) e quantas estrelas há em cada um (4). Somar 4 três vezes é 4 + 4 + 4 = 12.'
        },
        {
            id: 4,
            categoria: 'Soma Repetida',
            modo: 'teclado',
            respostaCorreta: 28,
            enunciado: 'A soma <strong>7 + 7 + 7 + 7</strong> pode ser escrita como <strong>4 × 7</strong>. Qual é o resultado?',
            explicacaoAcerto: 'Correto! Somar o 7 quatro vezes é 4 × 7 = 28.',
            dicaErro: 'Some com calma: 7 + 7 = 14, 14 + 7 = 21 e 21 + 7 = 28.'
        },
        {
            id: 5,
            categoria: 'Multiplicação no Dia a Dia',
            modo: 'teclado',
            respostaCorreta: 48,
            enunciado: 'Uma escola recebeu <strong>6 caixas</strong> com <strong>8 lápis</strong> em cada uma. Quantos lápis chegaram ao todo (<strong>6 × 8</strong>)?',
            explicacaoAcerto: 'Muito bem! 6 × 8 = 48 lápis.',
            dicaErro: 'Pense em 6 grupos de 8: 8 + 8 + 8 + 8 + 8 + 8 = 48.'
        },
        {
            id: 6,
            categoria: 'Nomes da Multiplicação',
            modo: 'multipla',
            enunciado: 'Na conta <strong>5 × 9 = 45</strong>, como se chamam os números <strong>5 e 9</strong> e o resultado <strong>45</strong>?',
            opcoes: [
                '5 e 9 são os fatores, e 45 é o produto',
                '5 e 9 são as parcelas, e 45 é a soma',
                '5 é o dividendo, 9 é o divisor e 45 é o quociente',
                '5 e 9 são os produtos, e 45 é o fator'
            ],
            respostaCorreta: '5 e 9 são os fatores, e 45 é o produto',
            explicacaoAcerto: 'Exato! Os números que multiplicamos são os fatores, e o resultado da multiplicação é o produto.',
            dicaErro: 'Na multiplicação, os números que multiplicamos se chamam fatores. O resultado se chama produto.'
        },
        {
            id: 7,
            categoria: 'Trocando a Ordem',
            modo: 'multipla',
            enunciado: 'O que muda se tivermos <strong>2 grupos de 5</strong> em vez de <strong>5 grupos de 2</strong>?',
            opcoes: [
                'O total muda, porque os grupos são diferentes',
                'O total continua 10; muda só a arrumação dos grupos',
                'O primeiro dá 7 e o segundo dá 10',
                'Não é possível comparar os dois'
            ],
            respostaCorreta: 'O total continua 10; muda só a arrumação dos grupos',
            explicacaoAcerto: 'Isso mesmo! 2 × 5 = 10 e 5 × 2 = 10. Trocar a ordem dos fatores não muda o produto.',
            dicaErro: 'Faça as duas somas: 5 + 5 = 10 e 2 + 2 + 2 + 2 + 2 = 10. O total é igual; só a forma de organizar muda.'
        },
        {
            id: 8,
            categoria: 'Multiplicação no Dia a Dia',
            modo: 'teclado',
            respostaCorreta: 63,
            enunciado: 'Um pomar tem <strong>9 fileiras</strong> com <strong>7 árvores</strong> em cada uma. Quantas árvores há no pomar?',
            explicacaoAcerto: 'Correto! 9 × 7 = 63 árvores.',
            dicaErro: 'Calcule 9 grupos de 7. Uma dica: 10 × 7 = 70, e tirando um grupo de 7 fica 70 - 7 = 63.'
        },
        {
            id: 9,
            categoria: 'Repartir Igualmente',
            modo: 'montar',
            gruposCorretos: 4,
            porGrupoCorreto: 3,
            rotuloGrupos: 'Amigos',
            rotuloPorGrupo: 'Fatias para cada amigo',
            dicaMontar: 'Primeiro coloque quantos amigos são. Depois descubra quantas fatias cada um recebe para dar 12 no total.',
            enunciado: 'Uma pizza com <strong>12 fatias</strong> será repartida <strong>igualmente</strong> entre <strong>4 amigos</strong>. Monte a divisão: quantas fatias cada um recebe?',
            explicacaoAcerto: 'Muito bem! 12 ÷ 4 = 3. Cada amigo recebe 3 fatias, porque 4 × 3 = 12.',
            dicaErro: 'Coloque 4 amigos. Depois aumente as fatias de cada um até o total montado chegar a 12, sem passar.'
        },
        {
            id: 10,
            categoria: 'Formar Grupos',
            modo: 'montar',
            gruposCorretos: 3,
            porGrupoCorreto: 6,
            rotuloGrupos: 'Pacotes',
            rotuloPorGrupo: 'Figurinhas em cada pacote',
            dicaMontar: 'Cada pacote deve ter 6 figurinhas. Quantos pacotes completos cabem em 18?',
            enunciado: 'Temos <strong>18 figurinhas</strong> e queremos formar pacotes com <strong>6 figurinhas</strong> cada. Monte os pacotes: quantos conseguimos formar?',
            explicacaoAcerto: 'Perfeito! 18 ÷ 6 = 3 pacotes, porque 3 × 6 = 18.',
            dicaErro: 'Coloque 6 figurinhas em cada pacote e vá aumentando o número de pacotes até o total chegar a 18.'
        },
        {
            id: 11,
            categoria: 'Que pergunta a divisão responde?',
            modo: 'multipla',
            enunciado: 'Repartir <strong>20 balas</strong> igualmente entre <strong>5 crianças</strong> responde a qual pergunta?',
            opcoes: [
                'Quantas crianças existem ao todo',
                'Quantas balas existem ao todo',
                'Quantos grupos de 20 cabem em 5',
                'Quantas balas cada criança recebe'
            ],
            respostaCorreta: 'Quantas balas cada criança recebe',
            explicacaoAcerto: 'Isso! Ao repartir igualmente, descobrimos quanto fica para cada um: 20 ÷ 5 = 4 balas.',
            dicaErro: 'Já sabemos o total (20) e quantas crianças são (5). Repartir igualmente responde quanto cada uma recebe.'
        },
        {
            id: 12,
            categoria: 'Que pergunta a divisão responde?',
            modo: 'multipla',
            enunciado: 'Uma turma tem <strong>24 alunos</strong> e cada equipe terá <strong>6 alunos</strong>. A conta <strong>24 ÷ 6</strong> responde a qual pergunta?',
            opcoes: [
                'Quantos alunos ficam em cada equipe',
                'Quantas equipes podem ser formadas',
                'Quantos alunos existem na escola',
                'Quantos alunos faltam para completar a turma'
            ],
            respostaCorreta: 'Quantas equipes podem ser formadas',
            explicacaoAcerto: 'Exato! Aqui já sabemos o tamanho de cada grupo (6). A divisão diz quantos grupos cabem: 24 ÷ 6 = 4 equipes.',
            dicaErro: 'O tamanho de cada equipe já foi dado (6 alunos). A divisão está formando grupos e contando quantos cabem em 24.'
        },
        {
            id: 13,
            categoria: 'Divisão no Teclado',
            modo: 'teclado',
            respostaCorreta: 7,
            enunciado: 'Repartindo <strong>35 moedas</strong> igualmente entre <strong>5 pessoas</strong>, quantas moedas cada uma recebe (<strong>35 ÷ 5</strong>)?',
            explicacaoAcerto: 'Correto! 35 ÷ 5 = 7, porque 5 × 7 = 35.',
            dicaErro: 'Pense na multiplicação: qual número vezes 5 dá 35? Conte de 5 em 5: 5, 10, 15, 20, 25, 30, 35. Foram 7 vezes.'
        },
        {
            id: 14,
            categoria: 'Divisão no Teclado',
            modo: 'teclado',
            respostaCorreta: 6,
            enunciado: 'Quantos grupos de <strong>8 estrelas</strong> cabem em <strong>48 estrelas</strong> (<strong>48 ÷ 8</strong>)?',
            explicacaoAcerto: 'Muito bem! 48 ÷ 8 = 6 grupos, porque 6 × 8 = 48.',
            dicaErro: 'Conte de 8 em 8 até chegar a 48: 8, 16, 24, 32, 40, 48. São 6 grupos.'
        },
        {
            id: 15,
            categoria: 'Nomes da Divisão',
            modo: 'multipla',
            cena: { grupos: 3, porGrupo: 5, soltos: 2, legenda: '17 estrelas em grupos de 5:' },
            enunciado: 'Na divisão <strong>17 ÷ 5 = 3</strong>, com <strong>resto 2</strong>, qual é o nome de cada número?',
            opcoes: [
                '17 é o quociente, 5 é o resto, 3 é o divisor e 2 é o dividendo',
                '17 é o produto, 5 e 3 são os fatores e 2 é a soma',
                '17 é o dividendo, 5 é o divisor, 3 é o quociente e 2 é o resto',
                '17 é o divisor, 5 é o dividendo, 3 é o resto e 2 é o quociente'
            ],
            respostaCorreta: '17 é o dividendo, 5 é o divisor, 3 é o quociente e 2 é o resto',
            explicacaoAcerto: 'Perfeito! Dividimos 17 (dividendo) em grupos de 5 (divisor): cabem 3 grupos (quociente) e sobram 2 (resto).',
            dicaErro: 'O total que vamos dividir é o dividendo (17). O tamanho do grupo é o divisor (5). O resultado é o quociente (3). O que sobra é o resto (2).'
        },
        {
            id: 16,
            categoria: 'O que Sobra',
            modo: 'teclado',
            respostaCorreta: 2,
            cena: { grupos: 3, porGrupo: 4, soltos: 2, legenda: '14 figurinhas em pacotes de 4:' },
            enunciado: 'Com <strong>14 figurinhas</strong> formamos pacotes de <strong>4</strong>. Quantas figurinhas <strong>sobram</strong> sem completar outro pacote?',
            explicacaoAcerto: 'Correto! Cabem 3 pacotes (3 × 4 = 12) e sobram 14 - 12 = 2 figurinhas. Esse é o resto.',
            dicaErro: 'Quantos pacotes completos de 4 cabem em 14? São 3, que usam 12 figurinhas. Quanto falta de 12 para 14?'
        },
        {
            id: 17,
            categoria: 'O que Sobra',
            modo: 'multipla',
            enunciado: 'Quando sobra <strong>resto</strong> em uma divisão, o que ele significa?',
            opcoes: [
                'Que a conta está errada e precisa ser refeita',
                'Que cada grupo deve receber um item a mais',
                'Que o divisor é maior que o dividendo',
                'São os itens que não dá para repartir igualmente ou que não completam outro grupo'
            ],
            respostaCorreta: 'São os itens que não dá para repartir igualmente ou que não completam outro grupo',
            explicacaoAcerto: 'Isso! O resto são os itens que ficam de fora, como as moedas que continuaram no cofrinho.',
            dicaErro: 'Lembre do cofrinho: quando não dava para fazer mais uma rodada igual para todos, as moedas ficavam lá. Isso é o resto.'
        },
        {
            id: 18,
            categoria: 'Operações Inversas',
            modo: 'teclado',
            respostaCorreta: 8,
            enunciado: 'Sabendo que <strong>8 × 7 = 56</strong>, quanto é <strong>56 ÷ 7</strong>?',
            explicacaoAcerto: 'Exato! A divisão desfaz a multiplicação: se 8 grupos de 7 dão 56, então 56 ÷ 7 = 8.',
            dicaErro: 'A divisão é a operação inversa da multiplicação. Se 8 × 7 = 56, repartir 56 em grupos de 7 volta para 8.'
        },
        {
            id: 19,
            categoria: 'Regra dos Sinais',
            modo: 'multipla',
            enunciado: 'Qual é o resultado de <strong>(-6) × (-2)</strong>?',
            opcoes: [
                '+12, pois sinais iguais dão resultado positivo',
                '-12, pois os dois números são negativos',
                '-8, pois somamos os números',
                '+4, pois subtraímos os números'
            ],
            respostaCorreta: '+12, pois sinais iguais dão resultado positivo',
            explicacaoAcerto: 'Correto! 6 × 2 = 12, e como os dois sinais são iguais (negativos), o produto é positivo: +12.',
            dicaErro: 'Primeiro multiplique sem os sinais: 6 × 2 = 12. Depois olhe os sinais: menos com menos são iguais, então o resultado é positivo.'
        },
        {
            id: 20,
            categoria: 'Desafio Final',
            modo: 'teclado',
            respostaCorreta: -30,
            enunciado: 'Desafio final! Calcule <strong>2 × (-5) × 3</strong>, resolvendo de dois em dois números. Use o botão de menos do teclado se precisar.',
            explicacaoAcerto: 'Parabéns! 2 × (-5) = -10 e (-10) × 3 = -30. Você concluiu as 20 questões do Módulo 3!',
            dicaErro: 'Reduza a dois números: 2 × (-5) = -10 (sinais diferentes dão negativo). Depois (-10) × 3 = -30.'
        }
    ];

    const CHAVE_STORAGE_QUESTOES = 'modulo3_questoes_concluidas';
    let indiceQuestaoAtual = 0;
    const questoesConcluidas = new Set();

    function salvarQuestoesNoLocalStorage() {
        const lista = Array.from(questoesConcluidas);
        localStorage.setItem(CHAVE_STORAGE_QUESTOES, JSON.stringify(lista));
        if (window.RaizFirebase && typeof window.RaizFirebase.salvarQuestoesModulo === 'function') {
            window.RaizFirebase.salvarQuestoesModulo('modulo3', lista, QUESTOES_MODULO3.length);
        }
    }

    function carregarQuestoesDoLocalStorage() {
        questoesConcluidas.clear();
        try {
            const salvo = JSON.parse(localStorage.getItem(CHAVE_STORAGE_QUESTOES));
            if (Array.isArray(salvo)) {
                salvo.forEach(id => {
                    const numId = Number(id);
                    if (!isNaN(numId) && QUESTOES_MODULO3.some(q => q.id === numId)) {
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
    const elGruposArea = document.getElementById('exercicio-grupos-area');
    const elGruposDica = document.getElementById('exercicio-grupos-dica');
    const elGruposTotal = document.getElementById('grupos-ex-total');
    const btnResetarGruposEx = document.getElementById('btn-resetar-grupos-ex');
    const btnResponderGrupos = document.getElementById('btn-responder-grupos');
    const elInputBox = document.getElementById('exercicio-input-box');
    const elInputResposta = document.getElementById('exercicio-input-resposta');
    const btnVerificarInput = document.getElementById('btn-verificar-input');
    const elOpcoes = document.getElementById('exercicio-opcoes');
    const elFeedbackInline = document.getElementById('exercicio-feedback-inline');
    const elResumoFinal = document.getElementById('exercicio-resumo-final');
    const btnQuestaoAnterior = document.getElementById('btn-questao-anterior');
    const btnProximaQuestao = document.getElementById('btn-proxima-questao');

    const montadorExercicio = criarMontadorGrupos(document.getElementById('montador-exercicio'), {
        maxGrupos: 10,
        maxPorGrupo: 10,
        aoMudar: (grupos, porGrupo) => {
            if (elGruposTotal) elGruposTotal.textContent = String(grupos * porGrupo);
        }
    });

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

    if (btnResetarGruposEx && montadorExercicio) {
        btnResetarGruposEx.addEventListener('click', () => {
            montadorExercicio.definir(0, 0);
            tocarSom('clique');
            mostrarAvisoLateral('Montagem Reiniciada', 'Os grupos voltaram para zero. Monte de novo!');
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
        QUESTOES_MODULO3.forEach((q, idx) => {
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
            elPlacar.textContent = `Acertos: ${questoesConcluidas.size} / ${QUESTOES_MODULO3.length}`;
        }
        if (typeof window.atualizarBarraProgressoModulo === 'function') {
            const painelEx = document.getElementById('painel-exercicios');
            if (painelEx && painelEx.classList.contains('ativo')) {
                const perc = questoesConcluidas.size > 0
                    ? (questoesConcluidas.size / QUESTOES_MODULO3.length) * 100
                    : ((indiceQuestaoAtual + 1) / QUESTOES_MODULO3.length) * 100;
                window.atualizarBarraProgressoModulo(perc);
            }
        }
        construirTrilhaPilulas();

        if (elResumoFinal) {
            if (questoesConcluidas.size === QUESTOES_MODULO3.length) {
                elResumoFinal.style.display = 'flex';
                elResumoFinal.innerHTML = `
                    <h3>Parabéns! Você concluiu todas as 20 questões do Módulo 3!</h3>
                    <p>Você entendeu por que a multiplicação economiza contagens, como a divisão reparte e forma grupos, o que é o resto e até a regra dos sinais!</p>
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

    function renderizarCenaQuestao(q) {
        if (!elQuadroVisual) return;
        if (!q.cena) {
            elQuadroVisual.style.display = 'none';
            elQuadroVisual.innerHTML = '';
            return;
        }
        elQuadroVisual.style.display = 'flex';
        elQuadroVisual.innerHTML = `
            <span class="quadro-visual-legenda">${q.cena.legenda || 'Observe a figura:'}</span>
            <div class="grupos-palco cena-exercicio"></div>
        `;
        renderizarGrupos(
            elQuadroVisual.querySelector('.cena-exercicio'),
            q.cena.grupos || 0,
            q.cena.porGrupo || 0,
            q.cena.soltos || 0
        );
    }

    function renderizarQuestaoAtual() {
        const q = QUESTOES_MODULO3[indiceQuestaoAtual];
        if (!q) return;

        if (elProgressoTexto) elProgressoTexto.textContent = `Questão ${indiceQuestaoAtual + 1} de ${QUESTOES_MODULO3.length}`;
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

        renderizarCenaQuestao(q);

        if (q.modo === 'montar') {
            if (elGruposArea) elGruposArea.style.display = 'flex';
            if (elInputBox) elInputBox.style.display = 'none';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elGruposDica) elGruposDica.textContent = q.dicaMontar || 'Use os botões para montar os grupos!';
            if (montadorExercicio) {
                montadorExercicio.definirRotulos(q.rotuloGrupos, q.rotuloPorGrupo);
                montadorExercicio.definir(0, 0);
            }
        } else if (q.modo === 'teclado') {
            if (elGruposArea) elGruposArea.style.display = 'none';
            if (elInputBox) elInputBox.style.display = 'flex';
            if (elOpcoes) elOpcoes.style.display = 'none';
            if (elInputResposta) {
                elInputResposta.value = questoesConcluidas.has(q.id) ? String(q.respostaCorreta) : '';
            }
        } else {
            if (elGruposArea) elGruposArea.style.display = 'none';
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
            btnProximaQuestao.disabled = indiceQuestaoAtual === QUESTOES_MODULO3.length - 1;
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
            `Acertos: ${questoesConcluidas.size} de ${QUESTOES_MODULO3.length}. Continue assim!`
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
            extraHTML: `<strong>Assunto da Questão:</strong> ${questao.categoria}<br>Progresso atual: <strong>${questoesConcluidas.size} de ${QUESTOES_MODULO3.length}</strong> questões concluídas.`,
            textoBotao: 'Tentar Novamente'
        });
    }

    if (btnResponderGrupos) {
        btnResponderGrupos.addEventListener('click', () => {
            const q = QUESTOES_MODULO3[indiceQuestaoAtual];
            if (!q || q.modo !== 'montar' || !montadorExercicio) return;

            const { grupos, porGrupo } = montadorExercicio.obter();
            const rotuloG = (q.rotuloGrupos || 'Grupos').toLowerCase();
            const rotuloP = (q.rotuloPorGrupo || 'em cada grupo').toLowerCase();
            const respostaTexto = `${grupos} ${rotuloG} e ${porGrupo} ${rotuloP}`;

            if (grupos === 0 || porGrupo === 0) {
                mostrarAvisoLateral('Monte os grupos!', 'Use os botões de mais para montar os grupos antes de responder.');
                return;
            }

            if (grupos === q.gruposCorretos && porGrupo === q.porGrupoCorreto) {
                registrarAcerto(q);
                return;
            }

            const totalCorreto = q.gruposCorretos * q.porGrupoCorreto;
            let observacao = '';
            if (grupos === q.porGrupoCorreto && porGrupo === q.gruposCorretos) {
                observacao = `O total (${totalCorreto}) está certo, mas a arrumação ficou trocada. Confira o que são os grupos e o que vai dentro de cada um.`;
            } else if (grupos * porGrupo === totalCorreto) {
                observacao = `O total (${totalCorreto}) está certo, mas os grupos não estão do jeito que a questão pede.`;
            } else {
                observacao = `Você montou um total de ${grupos * porGrupo}.`;
            }
            exibirFeedbackErro(q, respostaTexto, observacao);
        });
    }

    if (btnVerificarInput) {
        btnVerificarInput.addEventListener('click', () => {
            const q = QUESTOES_MODULO3[indiceQuestaoAtual];
            if (!q || q.modo !== 'teclado') return;

            const textoDigitado = elInputResposta ? elInputResposta.value.trim().replace(/\s+/g, '') : '';
            if (textoDigitado === '' || textoDigitado === '-') {
                mostrarAvisoLateral('Digite sua resposta!', 'Informe um número antes de responder.');
                return;
            }

            const valorUsuario = Number(textoDigitado.replace(/^\+/, ''));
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
            if (indiceQuestaoAtual < QUESTOES_MODULO3.length - 1) {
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
