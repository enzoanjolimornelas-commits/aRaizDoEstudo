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
            const filhosDiv = Array.from(headerElement.children).filter(
                el => el.tagName === 'DIV' && !el.classList.contains('pesquisa-wrapper')
            );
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

    function normalizarTextoBusca(texto) {
        return String(texto || '')
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .toLowerCase()
            .trim();
    }

    if (campoPesquisa) {
        const estaEmSubpastaModulos = /\/modulos\//i.test(window.location.pathname);
        const prefixoRaiz = estaEmSubpastaModulos ? '../' : '';

        const CATALOGO_BUSCA = [
            {
                id: 'modulo1',
                numero: 1,
                icone: '1 2 3',
                titulo: 'Módulo 1: Sistema Decimal',
                resumo: 'Algarismos, base 10, ordens, classes e Pascalina',
                palavras: 'modulo 1 m1 base fundamentos sistema decimal classes ordens pascalina algarismos 1 2 3 unidade dezena centena milhar dez contar',
                teoriaUrl: `${prefixoRaiz}modulos/modulo1.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo1.html?etapa=exercicios`,
                seletorNo: '.no-raiz-1'
            },
            {
                id: 'modulo2',
                numero: 2,
                icone: '+ −',
                titulo: 'Módulo 2: Soma e Subtração',
                resumo: 'Adição, subtração, reta numérica, positivos e negativos',
                palavras: 'modulo 2 m2 adicao soma somar subtracao subtrair menos mais reta numerica numeros inteiros positivos negativos regra de sinais saldo',
                teoriaUrl: `${prefixoRaiz}modulos/modulo2.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo2.html?etapa=exercicios`,
                seletorNo: '.no-raiz-2'
            },
            {
                id: 'modulo3',
                numero: 3,
                icone: '× ÷',
                titulo: 'Módulo 3: Multiplicação e Divisão',
                resumo: 'Tabuada, produto, divisão exata, quociente e resto',
                palavras: 'modulo 3 m3 multiplicacao multiplicar vezes divisao dividir tabuada produto quociente resto divisor dividendo fator',
                teoriaUrl: `${prefixoRaiz}modulos/modulo3.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo3.html?etapa=exercicios`,
                seletorNo: '.no-raiz-3'
            },
            {
                id: 'modulo4',
                numero: 4,
                icone: '{[()]}',
                titulo: 'Módulo 4: Expressões Numéricas',
                resumo: 'Ordem das operações, parênteses, colchetes e chaves',
                palavras: 'modulo 4 m4 expressoes numericas ordem das operacoes parenteses colchetes chaves pemdas prioridade',
                teoriaUrl: `${prefixoRaiz}modulos/modulo4.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo4.html?etapa=exercicios`,
                seletorNo: '.no-raiz-4'
            },
            {
                id: 'modulo5',
                numero: 5,
                icone: '½ 0,5',
                titulo: 'Módulo 5: Frações e Decimais',
                resumo: 'Frações equivalentes, numerador, denominador e vírgula',
                palavras: 'modulo 5 m5 fracoes fracao numeros decimais decimal partes virgula equivalentes numerador denominador simplificacao metade',
                teoriaUrl: `${prefixoRaiz}modulos/modulo5.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo5.html?etapa=exercicios`,
                seletorNo: '.no-raiz-5'
            },
            {
                id: 'modulo6',
                numero: 6,
                icone: 'x² √',
                titulo: 'Módulo 6: Potências e Raízes',
                resumo: 'Potenciação, expoente, raiz quadrada e raiz cúbica',
                palavras: 'modulo 6 m6 potenciacao potencia radiciacao raiz quadrada raiz cubica expoente base quadrado cubo propriedades',
                teoriaUrl: `${prefixoRaiz}modulos/modulo6.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo6.html?etapa=exercicios`,
                seletorNo: '.no-raiz-6'
            },
            {
                id: 'modulo7',
                numero: 7,
                icone: 'MMC',
                titulo: 'Módulo 7: Múltiplos e Divisores',
                resumo: 'MMC, MDC, números primos, divisibilidade e fatoração',
                palavras: 'modulo 7 m7 multiplos divisores mmc mdc numeros primos fatoracao decomposicao divisibilidade minimo maximo comum',
                teoriaUrl: `${prefixoRaiz}modulos/modulo7.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo7.html?etapa=exercicios`,
                seletorNo: '.no-raiz-7'
            },
            {
                id: 'modulo8',
                numero: 8,
                icone: 'x = ?',
                titulo: 'Módulo 8: Álgebra e Equações',
                resumo: 'Equações do 1º grau, balança, incógnita e variáveis',
                palavras: 'modulo 8 m8 algebra equacoes equacao 1 grau primeiro grau balanca exponenciais incognita variavel isolar x letras',
                teoriaUrl: `${prefixoRaiz}modulos/modulo8.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo8.html?etapa=exercicios`,
                seletorNo: '.no-raiz-8'
            },
            {
                id: 'modulo9',
                numero: 9,
                icone: 'ax² Δ',
                titulo: 'Módulo 9: Equações do 2º Grau',
                resumo: 'Equações quadráticas, discriminante Delta e Bhaskara',
                palavras: 'modulo 9 m9 equacoes quadraticas equacao 2 grau segundo grau bhaskara baskara delta discriminante raizes coeficientes a b c parabola',
                teoriaUrl: `${prefixoRaiz}modulos/modulo9.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo9.html?etapa=exercicios`,
                seletorNo: '.no-raiz-9'
            },
            {
                id: 'modulo10',
                numero: 10,
                icone: '△ ○',
                titulo: 'Módulo 10: Geometria Plana',
                resumo: 'Formas, ângulos, perímetro, área, triângulo, círculo e Pitágoras',
                palavras: 'modulo 10 m10 geometria plana formas angulos perimetro area triangulo circulo quadrado retangulo trapezio pitagoras hipotenusa cateto pi',
                teoriaUrl: `${prefixoRaiz}modulos/modulo10.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo10.html?etapa=exercicios`,
                seletorNo: '.no-raiz-10'
            },
            {
                id: 'modulo11',
                numero: 11,
                icone: 'f(x)',
                titulo: 'Módulo 11: Funções I',
                resumo: 'Entrada e saída, máquina industrial, funções afins, quadráticas e exponenciais',
                palavras: 'modulo 11 m11 funcoes funcao funcoes i f(x) entrada e saida maquina industrial afim 1 grau reta quadratica 2 grau parabola vertice exponencial crescimento decaimento dominio imagem',
                teoriaUrl: `${prefixoRaiz}modulos/modulo11.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo11.html?etapa=exercicios`,
                seletorNo: '.no-raiz-11'
            },
            {
                id: 'modulo12',
                numero: 12,
                icone: '%',
                titulo: 'Módulo 12: Porcentagem',
                resumo: 'Partes de 100, cálculo percentual, descontos, acréscimos e taxas sucessivas',
                palavras: 'modulo 12 m12 porcentagem porcento por cento % partes de 100 malha desconto descontos acrescimo aumento juros promocao taxa percentual sucessivos',
                teoriaUrl: `${prefixoRaiz}modulos/modulo12.html`,
                exerciciosUrl: `${prefixoRaiz}modulos/modulo12.html?etapa=exercicios`,
                seletorNo: '.no-raiz-12'
            },
            {
                id: 'velocidade',
                numero: null,
                icone: '⚡',
                titulo: 'Seja Rápido! (Treino de Velocidade)',
                resumo: 'Modo Normal, Modo Difícil, poderes e Ranking Top 20',
                palavras: 'seja rapido velocidade jogo desafio calculo mental rapido treino ranking recorde normal dificil folhas vidas',
                teoriaUrl: `${prefixoRaiz}sejaRapido.html`,
                exerciciosUrl: null,
                seletorNo: null
            }
        ];

        // Envolve #pesquisar em um container relativo preservando ID e classes originais
        let wrapperPesquisa = campoPesquisa.parentElement;
        if (!wrapperPesquisa || !wrapperPesquisa.classList.contains('pesquisa-wrapper')) {
            wrapperPesquisa = document.createElement('div');
            wrapperPesquisa.className = 'pesquisa-wrapper';
            campoPesquisa.parentNode.insertBefore(wrapperPesquisa, campoPesquisa);
            wrapperPesquisa.appendChild(campoPesquisa);
        }

        const painelResultados = document.createElement('div');
        painelResultados.id = 'resultados-pesquisa';
        painelResultados.className = 'resultados-pesquisa';
        painelResultados.setAttribute('role', 'listbox');
        painelResultados.setAttribute('aria-label', 'Resultados da pesquisa');
        painelResultados.hidden = true;
        wrapperPesquisa.appendChild(painelResultados);

        let indiceSelecionadoBusca = -1;
        let resultadosAtuaisBusca = [];

        function filtrarNosNaArvore(tokens) {
            if (nosRaiz.length === 0) return;

            if (tokens.length === 0) {
                nosRaiz.forEach((no) => {
                    no.classList.remove('oculto-busca', 'destaque-busca');
                });
                return;
            }

            nosRaiz.forEach((no) => {
                const classeNum = Array.from(no.classList).find((c) => /^no-raiz-\d+$/.test(c));
                const itemCatalogo = classeNum
                    ? CATALOGO_BUSCA.find((it) => it.seletorNo === `.${classeNum}`)
                    : null;
                const textoCombinado = normalizarTextoBusca(
                    `${no.dataset.nome || ''} ${itemCatalogo ? `${itemCatalogo.titulo} ${itemCatalogo.resumo} ${itemCatalogo.palavras}` : ''}`
                );
                const corresponde = tokens.every((tk) => textoCombinado.includes(tk));
                no.classList.toggle('oculto-busca', !corresponde);
                no.classList.toggle('destaque-busca', corresponde);
            });
        }

        function focarModuloNaArvore(seletorNo) {
            const noAlvo = document.querySelector(seletorNo);
            if (!noAlvo) return;
            painelResultados.hidden = true;
            nosRaiz.forEach((n) => n.classList.remove('popover-aberto', 'pulso-localizado'));
            noAlvo.classList.remove('oculto-busca');
            noAlvo.scrollIntoView({ behavior: 'smooth', block: 'center' });
            noAlvo.classList.add('popover-aberto', 'pulso-localizado');
            setTimeout(() => {
                noAlvo.classList.remove('pulso-localizado');
            }, 2200);
        }

        function atualizarSelecaoTecladoBusca() {
            const itensEl = painelResultados.querySelectorAll('.resultado-pesquisa-item');
            itensEl.forEach((el, idx) => {
                const ativo = idx === indiceSelecionadoBusca;
                el.classList.toggle('selecionado', ativo);
                el.setAttribute('aria-selected', String(ativo));
                if (ativo && typeof el.scrollIntoView === 'function') {
                    el.scrollIntoView({ block: 'nearest' });
                }
            });
        }

        function executarPesquisa(abrirDropdown = true) {
            const textoBruto = campoPesquisa.value.trim();
            const normalizado = normalizarTextoBusca(textoBruto);
            const tokens = normalizado ? normalizado.split(/\s+/).filter(Boolean) : [];

            filtrarNosNaArvore(tokens);

            if (tokens.length === 0) {
                resultadosAtuaisBusca = [];
                indiceSelecionadoBusca = -1;
                painelResultados.hidden = true;
                painelResultados.innerHTML = '';
                return;
            }

            resultadosAtuaisBusca = CATALOGO_BUSCA.filter((item) => {
                const base = normalizarTextoBusca(`${item.titulo} ${item.resumo} ${item.palavras}`);
                return tokens.every((tk) => base.includes(tk));
            });

            indiceSelecionadoBusca = resultadosAtuaisBusca.length > 0 ? 0 : -1;
            painelResultados.innerHTML = '';

            const topoPainel = document.createElement('div');
            topoPainel.className = 'resultados-pesquisa-topo';

            const contagemEl = document.createElement('span');
            contagemEl.textContent = resultadosAtuaisBusca.length === 1
                ? '1 resultado encontrado'
                : `${resultadosAtuaisBusca.length} resultados encontrados`;

            const btnLimpar = document.createElement('button');
            btnLimpar.type = 'button';
            btnLimpar.className = 'btn-limpar-pesquisa';
            btnLimpar.textContent = 'Limpar';
            btnLimpar.addEventListener('click', () => {
                campoPesquisa.value = '';
                executarPesquisa(false);
                campoPesquisa.focus();
            });

            topoPainel.appendChild(contagemEl);
            topoPainel.appendChild(btnLimpar);
            painelResultados.appendChild(topoPainel);

            if (resultadosAtuaisBusca.length === 0) {
                const vazio = document.createElement('div');
                vazio.className = 'resultados-pesquisa-vazio';

                const msg = document.createElement('p');
                msg.textContent = `Nenhum assunto encontrado para "${textoBruto}".`;
                vazio.appendChild(msg);

                const sugestoesBox = document.createElement('div');
                sugestoesBox.className = 'pesquisa-sugestoes';
                ['Porcentagem', 'Funções', 'Bhaskara', 'Geometria', 'Seja Rápido'].forEach((sug) => {
                    const chip = document.createElement('button');
                    chip.type = 'button';
                    chip.className = 'pesquisa-sugestao-chip';
                    chip.textContent = sug;
                    chip.addEventListener('click', () => {
                        campoPesquisa.value = sug;
                        executarPesquisa(true);
                        campoPesquisa.focus();
                    });
                    sugestoesBox.appendChild(chip);
                });
                vazio.appendChild(sugestoesBox);
                painelResultados.appendChild(vazio);
            } else {
                const resumoProgresso = obterResumoProgressoArvore();
                const listaEl = document.createElement('div');
                listaEl.className = 'resultados-pesquisa-lista';

                resultadosAtuaisBusca.forEach((item, idx) => {
                    const linha = document.createElement('div');
                    linha.className = 'resultado-pesquisa-item';
                    linha.setAttribute('role', 'option');
                    linha.setAttribute('aria-selected', String(idx === indiceSelecionadoBusca));
                    if (idx === indiceSelecionadoBusca) linha.classList.add('selecionado');

                    const linkPrincipal = document.createElement('a');
                    linkPrincipal.className = 'resultado-pesquisa-link';
                    linkPrincipal.href = item.teoriaUrl;

                    const badgeIcone = document.createElement('span');
                    badgeIcone.className = 'resultado-pesquisa-icone';
                    badgeIcone.textContent = item.icone;

                    const info = document.createElement('span');
                    info.className = 'resultado-pesquisa-info';

                    const tituloRow = document.createElement('strong');
                    tituloRow.textContent = item.titulo;

                    const modProg = item.numero ? resumoProgresso.modulos[`modulo${item.numero}`] : null;
                    if (modProg) {
                        const tagProg = document.createElement('span');
                        tagProg.className = 'resultado-pesquisa-progresso' + (modProg.concluido ? ' concluido' : '');
                        tagProg.textContent = modProg.concluido ? '✓ 20/20' : `${modProg.concluidas}/20`;
                        tituloRow.appendChild(tagProg);
                    }

                    const desc = document.createElement('small');
                    desc.textContent = item.resumo;

                    info.appendChild(tituloRow);
                    info.appendChild(desc);
                    linkPrincipal.appendChild(badgeIcone);
                    linkPrincipal.appendChild(info);

                    const acoes = document.createElement('div');
                    acoes.className = 'resultado-pesquisa-acoes';

                    if (item.exerciciosUrl) {
                        const linkTeoria = document.createElement('a');
                        linkTeoria.href = item.teoriaUrl;
                        linkTeoria.className = 'resultado-acao-btn';
                        linkTeoria.textContent = 'Teoria';

                        const linkEx = document.createElement('a');
                        linkEx.href = item.exerciciosUrl;
                        linkEx.className = 'resultado-acao-btn resultado-acao-ex';
                        linkEx.textContent = 'Exercícios';

                        acoes.appendChild(linkTeoria);
                        acoes.appendChild(linkEx);

                        if (nosRaiz.length > 0 && item.seletorNo) {
                            const btnArvore = document.createElement('button');
                            btnArvore.type = 'button';
                            btnArvore.className = 'resultado-acao-btn resultado-acao-arvore';
                            btnArvore.textContent = 'Na árvore';
                            btnArvore.addEventListener('click', (ev) => {
                                ev.preventDefault();
                                ev.stopPropagation();
                                focarModuloNaArvore(item.seletorNo);
                            });
                            acoes.appendChild(btnArvore);
                        }
                    } else {
                        const linkJogar = document.createElement('a');
                        linkJogar.href = item.teoriaUrl;
                        linkJogar.className = 'resultado-acao-btn resultado-acao-ex';
                        linkJogar.textContent = 'Jogar agora';
                        acoes.appendChild(linkJogar);
                    }

                    linha.addEventListener('mouseenter', () => {
                        indiceSelecionadoBusca = idx;
                        atualizarSelecaoTecladoBusca();
                    });

                    linha.appendChild(linkPrincipal);
                    linha.appendChild(acoes);
                    listaEl.appendChild(linha);
                });

                painelResultados.appendChild(listaEl);
            }

            painelResultados.hidden = !abrirDropdown;
        }

        campoPesquisa.addEventListener('input', () => executarPesquisa(true));
        campoPesquisa.addEventListener('search', () => executarPesquisa(true));
        campoPesquisa.addEventListener('focus', () => {
            if (campoPesquisa.value.trim().length > 0) {
                executarPesquisa(true);
            }
        });

        campoPesquisa.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                painelResultados.hidden = true;
                campoPesquisa.blur();
                return;
            }
            if (painelResultados.hidden || resultadosAtuaisBusca.length === 0) return;

            if (e.key === 'ArrowDown') {
                e.preventDefault();
                indiceSelecionadoBusca = (indiceSelecionadoBusca + 1) % resultadosAtuaisBusca.length;
                atualizarSelecaoTecladoBusca();
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                indiceSelecionadoBusca = (indiceSelecionadoBusca - 1 + resultadosAtuaisBusca.length) % resultadosAtuaisBusca.length;
                atualizarSelecaoTecladoBusca();
            } else if (e.key === 'Enter') {
                e.preventDefault();
                const escolhido = resultadosAtuaisBusca[indiceSelecionadoBusca] || resultadosAtuaisBusca[0];
                if (escolhido && escolhido.teoriaUrl) {
                    window.location.href = escolhido.teoriaUrl;
                }
            }
        });

        document.addEventListener('click', (e) => {
            if (!e.target.closest('.pesquisa-wrapper')) {
                painelResultados.hidden = true;
            }
        });
    }

    const TOTAL_MODULOS_ARVORE = 12;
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
                    <span class="progresso-arvore-detalhes" id="arvore-progresso-detalhes">0 de 12 módulos concluídos • 0 de 240 questões</span>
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
                        seloCheck.setAttribute('title', 'Módulo Concluído');
                        seloCheck.innerHTML = '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg><span class="sr-only">Módulo Concluído</span>';
                        wrapper.appendChild(seloCheck);
                    }
                } else if (seloCheck) {
                    seloCheck.remove();
                }
            }

            const badgeNoAntigo = no.querySelector('.badge-modulo-concluido');
            if (badgeNoAntigo) {
                badgeNoAntigo.remove();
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
                    statusEl.innerHTML = `${dadosMod.concluidas} / ${dadosMod.total} questões (100%)<span class="sr-only"> — Módulo Concluído</span>`;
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
