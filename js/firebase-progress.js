import { initializeApp } from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';
import {
    getAuth,
    GoogleAuthProvider,
    signInWithPopup,
    signInWithRedirect,
    getRedirectResult,
    signOut,
    onAuthStateChanged
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-auth.js';
import {
    getFirestore,
    doc,
    getDoc,
    setDoc,
    collection,
    getDocs,
    query,
    where,
    orderBy,
    limit,
    serverTimestamp
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

const firebaseConfig = {
    apiKey: "AIzaSyC8ewXe29c-N-gSaGNy1is-C7TjPGAxdG0",
    authDomain: "araizdoestudo.firebaseapp.com",
    projectId: "araizdoestudo",
    storageBucket: "araizdoestudo.firebasestorage.app",
    messagingSenderId: "95046172569",
    appId: "1:95046172569:web:131a46a0c2c9c42e149d08",
    measurementId: "G-D9SY1DLZHB"
};

const TOTAL_MODULOS_ARVORE = 10;
const TOTAL_QUESTOES_POR_MODULO = 20;
const TOTAL_QUESTOES_ARVORE = TOTAL_MODULOS_ARVORE * TOTAL_QUESTOES_POR_MODULO;
const CHAVE_ULTIMO_UID = 'raiz_firebase_last_uid';
const CHAVE_CHECKPOINT_NORMAL = 'velocidade_nivel_max_normal';

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

let usuarioAtual = null;
let authInicializado = false;
let sincronizandoNuvem = false;
let toastTimer = null;

function normalizarModuloId(moduloNumeroOuId) {
    if (typeof moduloNumeroOuId === 'number') {
        return `modulo${moduloNumeroOuId}`;
    }
    const texto = String(moduloNumeroOuId || '').trim().toLowerCase();
    const match = texto.match(/modulo(\d+)/);
    if (match) return `modulo${match[1]}`;
    const num = parseInt(texto, 10);
    if (!isNaN(num)) return `modulo${num}`;
    return null;
}

function sanitizarListaQuestoes(lista, totalQuestoes = TOTAL_QUESTOES_POR_MODULO) {
    if (!Array.isArray(lista)) return [];
    const conjunto = new Set();
    lista.forEach((item) => {
        const num = Number(item);
        if (Number.isInteger(num) && num >= 1 && num <= totalQuestoes) {
            conjunto.add(num);
        }
    });
    return Array.from(conjunto).sort((a, b) => a - b);
}

function criarProgressoVazio() {
    const modulos = {};
    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        modulos[`modulo${m}`] = {
            questoesConcluidas: [],
            totalQuestoes: TOTAL_QUESTOES_POR_MODULO,
            concluido: false,
            paginaTeoria: 0
        };
    }
    return {
        modulos,
        velocidade: {
            saveNormal: 0,
            saveDificil: 0,
            nivelMaxNormal: 1
        }
    };
}

function lerProgressoLocal() {
    const dados = criarProgressoVazio();

    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        const modId = `modulo${m}`;
        let questoes = [];
        try {
            const salvoQ = JSON.parse(localStorage.getItem(`${modId}_questoes_concluidas`));
            questoes = sanitizarListaQuestoes(salvoQ, TOTAL_QUESTOES_POR_MODULO);
        } catch (_) {
            questoes = [];
        }

        let paginaTeoria = 0;
        try {
            const salvoP = JSON.parse(localStorage.getItem(`progresso_${modId}.html`));
            if (salvoP !== null && !isNaN(Number(salvoP)) && Number(salvoP) >= 0) {
                paginaTeoria = Math.floor(Number(salvoP));
            }
        } catch (_) {
            paginaTeoria = 0;
        }

        dados.modulos[modId] = {
            questoesConcluidas: questoes,
            totalQuestoes: TOTAL_QUESTOES_POR_MODULO,
            concluido: questoes.length >= TOTAL_QUESTOES_POR_MODULO,
            paginaTeoria
        };
    }

    const saveNormal = Math.max(0, Number(localStorage.getItem('saveNormal')) || 0);
    const saveDificil = Math.max(0, Number(localStorage.getItem('saveDificil')) || 0);
    const checkpointSalvo = Math.max(1, Number(localStorage.getItem(CHAVE_CHECKPOINT_NORMAL)) || 1);
    const nivelMaxNormal = Math.max(1, checkpointSalvo, saveNormal || 1);

    dados.velocidade = {
        saveNormal,
        saveDificil,
        nivelMaxNormal
    };

    return dados;
}

function normalizarDadosRemotos(raw) {
    const base = criarProgressoVazio();
    if (!raw || typeof raw !== 'object') return base;

    const modulosRaw = raw.modulos && typeof raw.modulos === 'object' ? raw.modulos : {};
    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        const modId = `modulo${m}`;
        const item = modulosRaw[modId] || {};
        const totalQ = Number(item.totalQuestoes) > 0 ? Number(item.totalQuestoes) : TOTAL_QUESTOES_POR_MODULO;
        const questoes = sanitizarListaQuestoes(item.questoesConcluidas, totalQ);
        const paginaTeoria = Math.max(0, Math.floor(Number(item.paginaTeoria) || 0));

        base.modulos[modId] = {
            questoesConcluidas: questoes,
            totalQuestoes: totalQ,
            concluido: questoes.length >= totalQ,
            paginaTeoria
        };
    }

    const velRaw = raw.velocidade && typeof raw.velocidade === 'object' ? raw.velocidade : {};
    const saveNormal = Math.max(0, Math.floor(Number(velRaw.saveNormal) || 0));
    const saveDificil = Math.max(0, Math.floor(Number(velRaw.saveDificil) || 0));
    const nivelMaxNormal = Math.max(1, Math.floor(Number(velRaw.nivelMaxNormal) || 1), saveNormal || 1);

    base.velocidade = {
        saveNormal,
        saveDificil,
        nivelMaxNormal
    };

    return base;
}

function mesclarProgresso(local, remoto) {
    const resultado = criarProgressoVazio();

    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        const modId = `modulo${m}`;
        const locM = local.modulos[modId] || { questoesConcluidas: [], totalQuestoes: TOTAL_QUESTOES_POR_MODULO, paginaTeoria: 0 };
        const remM = remoto.modulos[modId] || { questoesConcluidas: [], totalQuestoes: TOTAL_QUESTOES_POR_MODULO, paginaTeoria: 0 };
        const totalQ = TOTAL_QUESTOES_POR_MODULO;
        const uniao = sanitizarListaQuestoes(
            [...locM.questoesConcluidas, ...remM.questoesConcluidas],
            totalQ
        );
        const paginaTeoria = Math.max(locM.paginaTeoria || 0, remM.paginaTeoria || 0);

        resultado.modulos[modId] = {
            questoesConcluidas: uniao,
            totalQuestoes: totalQ,
            concluido: uniao.length >= totalQ,
            paginaTeoria
        };
    }

    const saveNormal = Math.max(local.velocidade.saveNormal || 0, remoto.velocidade.saveNormal || 0);
    const saveDificil = Math.max(local.velocidade.saveDificil || 0, remoto.velocidade.saveDificil || 0);
    const nivelMaxNormal = Math.max(
        1,
        local.velocidade.nivelMaxNormal || 1,
        remoto.velocidade.nivelMaxNormal || 1,
        saveNormal || 1
    );

    resultado.velocidade = {
        saveNormal,
        saveDificil,
        nivelMaxNormal
    };

    return resultado;
}

function aplicarProgressoNoLocalStorage(dados) {
    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        const modId = `modulo${m}`;
        const mod = dados.modulos[modId] || { questoesConcluidas: [], paginaTeoria: 0 };
        localStorage.setItem(`${modId}_questoes_concluidas`, JSON.stringify(mod.questoesConcluidas || []));
        localStorage.setItem(`progresso_${modId}.html`, JSON.stringify(mod.paginaTeoria || 0));
    }

    const vel = dados.velocidade || { saveNormal: 0, saveDificil: 0, nivelMaxNormal: 1 };
    if (vel.saveNormal > 0) {
        localStorage.setItem('saveNormal', String(vel.saveNormal));
    } else {
        localStorage.removeItem('saveNormal');
    }

    if (vel.saveDificil > 0) {
        localStorage.setItem('saveDificil', String(vel.saveDificil));
    } else {
        localStorage.removeItem('saveDificil');
    }

    if (vel.nivelMaxNormal > 1) {
        localStorage.setItem(CHAVE_CHECKPOINT_NORMAL, String(vel.nivelMaxNormal));
    } else {
        localStorage.removeItem(CHAVE_CHECKPOINT_NORMAL);
    }
}

function limparProgressoLocal() {
    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        const modId = `modulo${m}`;
        localStorage.removeItem(`${modId}_questoes_concluidas`);
        localStorage.removeItem(`progresso_${modId}.html`);
    }
    localStorage.removeItem('saveNormal');
    localStorage.removeItem('saveDificil');
    localStorage.removeItem(CHAVE_CHECKPOINT_NORMAL);
    localStorage.removeItem(CHAVE_ULTIMO_UID);
}

function calcularResumoArvore(dadosOpcional) {
    const dados = dadosOpcional || lerProgressoLocal();
    const modulos = {};
    let modulosConcluidos = 0;
    let questoesConcluidasTotal = 0;

    for (let m = 1; m <= TOTAL_MODULOS_ARVORE; m++) {
        const modId = `modulo${m}`;
        const item = dados.modulos[modId] || {
            questoesConcluidas: [],
            totalQuestoes: TOTAL_QUESTOES_POR_MODULO,
            concluido: false,
            paginaTeoria: 0
        };
        const total = item.totalQuestoes || TOTAL_QUESTOES_POR_MODULO;
        const concluidas = (item.questoesConcluidas || []).length;
        const concluido = concluidas >= total;
        const percentualModulo = Math.round((concluidas / total) * 100);

        if (concluido) modulosConcluidos += 1;
        questoesConcluidasTotal += concluidas;

        modulos[modId] = {
            numero: m,
            questoesConcluidas: item.questoesConcluidas || [],
            concluidas,
            total,
            percentual: percentualModulo,
            concluido,
            paginaTeoria: item.paginaTeoria || 0
        };
    }

    const percentualBruto = (questoesConcluidasTotal / TOTAL_QUESTOES_ARVORE) * 100;
    const percentualArvore = Math.round(percentualBruto * 10) / 10;

    return {
        modulos,
        modulosConcluidos,
        totalModulos: TOTAL_MODULOS_ARVORE,
        questoesConcluidasTotal,
        totalQuestoes: TOTAL_QUESTOES_ARVORE,
        percentualArvore,
        percentualFormatado: Number.isInteger(percentualArvore)
            ? `${percentualArvore}%`
            : `${percentualArvore.toFixed(1).replace('.', ',')}%`
    };
}

function notificarAtualizacaoProgresso(origem = 'local') {
    window.dispatchEvent(new CustomEvent('raiz-progresso-atualizado', {
        detail: {
            origem,
            usuario: usuarioAtual,
            resumo: calcularResumoArvore()
        }
    }));
}

function mostrarToastFirebase(mensagem, tipo = 'info') {
    let toast = document.getElementById('toast-firebase-auth');
    if (!toast) {
        toast = document.createElement('div');
        toast.id = 'toast-firebase-auth';
        toast.className = 'toast-firebase-auth';
        toast.setAttribute('role', 'status');
        toast.setAttribute('aria-live', 'polite');
        document.body.appendChild(toast);
    }
    toast.textContent = mensagem;
    toast.classList.remove('toast-erro', 'toast-sucesso', 'mostrar');
    if (tipo === 'erro') toast.classList.add('toast-erro');
    if (tipo === 'sucesso') toast.classList.add('toast-sucesso');

    void toast.offsetWidth;
    toast.classList.add('mostrar');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
        toast.classList.remove('mostrar');
    }, 4200);
}

async function sincronizarRankingUsuario(user, velocidade) {
    if (!user || !velocidade) return;
    const scoreNormal = Math.max(0, Math.floor(Number(velocidade.saveNormal) || 0));
    const scoreDificil = Math.max(0, Math.floor(Number(velocidade.saveDificil) || 0));
    if (scoreNormal <= 1 && scoreDificil <= 1) return;

    try {
        const refRanking = doc(db, 'rankings', user.uid);
        await setDoc(refRanking, {
            uid: user.uid,
            nome: user.displayName || 'Estudante',
            foto: user.photoURL || '',
            scoreNormal,
            scoreDificil,
            atualizadoEm: serverTimestamp()
        }, { merge: true });
    } catch (erro) {
        console.warn('[Firebase] Não foi possível atualizar ranking público:', erro);
    }
}

async function buscarRankingVelocidade(modo = 'normal', limite = 20) {
    const campo = modo === 'dificil' ? 'scoreDificil' : 'scoreNormal';
    const maxItens = Math.max(1, Math.min(20, Math.floor(Number(limite) || 20)));
    const q = query(
        collection(db, 'rankings'),
        where(campo, '>', 1),
        orderBy(campo, 'desc'),
        limit(maxItens)
    );
    const snapshot = await getDocs(q);
    const lista = [];
    snapshot.forEach((docSnap) => {
        const data = docSnap.data() || {};
        const nivel = Math.floor(Number(data[campo]) || 0);
        if (nivel > 1) {
            lista.push({
                uid: data.uid || docSnap.id,
                nome: data.nome || 'Estudante',
                foto: data.foto || '',
                nivel
            });
        }
    });
    return lista;
}

async function listarTodosUsuariosProfessor() {
    if (!usuarioAtual) {
        const erro = new Error('Usuário não autenticado.');
        erro.code = 'unauthenticated';
        throw erro;
    }

    const snapshot = await getDocs(collection(db, 'users'));
    const alunos = [];
    snapshot.forEach((docSnap) => {
        const raw = docSnap.data() || {};
        const dadosNormalizados = normalizarDadosRemotos(raw);
        const resumo = calcularResumoArvore(dadosNormalizados);
        const perfil = raw.perfil && typeof raw.perfil === 'object' ? raw.perfil : {};
        let atualizadoEmMs = 0;
        if (raw.atualizadoEm && typeof raw.atualizadoEm.toMillis === 'function') {
            atualizadoEmMs = raw.atualizadoEm.toMillis();
        } else if (raw.atualizadoEm && typeof raw.atualizadoEm.seconds === 'number') {
            atualizadoEmMs = raw.atualizadoEm.seconds * 1000;
        }

        alunos.push({
            uid: docSnap.id,
            nome: perfil.nome || 'Estudante sem nome',
            email: perfil.email || '',
            foto: perfil.foto || '',
            modulos: dadosNormalizados.modulos,
            velocidade: dadosNormalizados.velocidade,
            resumoArvore: resumo,
            atualizadoEmMs
        });
    });

    return alunos;
}

async function gravarDocumentoCompleto(user, dados) {
    if (!user) return;
    const resumo = calcularResumoArvore(dados);
    const ref = doc(db, 'users', user.uid);
    await setDoc(ref, {
        perfil: {
            nome: user.displayName || '',
            email: user.email || '',
            foto: user.photoURL || ''
        },
        modulos: dados.modulos,
        velocidade: dados.velocidade,
        resumoArvore: {
            modulosConcluidos: resumo.modulosConcluidos,
            totalModulos: resumo.totalModulos,
            questoesConcluidasTotal: resumo.questoesConcluidasTotal,
            totalQuestoes: resumo.totalQuestoes,
            percentualArvore: resumo.percentualArvore
        },
        atualizadoEm: serverTimestamp()
    }, { merge: true });

    await sincronizarRankingUsuario(user, dados.velocidade);
}

async function sincronizarAoAutenticar(user) {
    if (!user || sincronizandoNuvem) return;
    sincronizandoNuvem = true;
    atualizarUIAuth();

    try {
        const ref = doc(db, 'users', user.uid);
        const snap = await getDoc(ref);
        const ultimoUid = localStorage.getItem(CHAVE_ULTIMO_UID);
        const local = lerProgressoLocal();
        const mesmoOuConvidado = !ultimoUid || ultimoUid === user.uid;

        let consolidado;
        if (snap.exists()) {
            const remoto = normalizarDadosRemotos(snap.data());
            consolidado = mesmoOuConvidado ? mesclarProgresso(local, remoto) : remoto;
        } else {
            consolidado = mesmoOuConvidado ? local : criarProgressoVazio();
        }

        aplicarProgressoNoLocalStorage(consolidado);
        localStorage.setItem(CHAVE_ULTIMO_UID, user.uid);

        await gravarDocumentoCompleto(user, consolidado);
        notificarAtualizacaoProgresso('nuvem');
    } catch (erro) {
        console.error('[Firebase] Erro ao sincronizar progresso com Cloud Firestore:', erro);
        if (erro && erro.code === 'permission-denied') {
            mostrarToastFirebase('Sem permissão no Firestore. Verifique as regras de segurança do projeto.', 'erro');
        } else {
            mostrarToastFirebase('Não foi possível sincronizar agora. Seu progresso local foi mantido.', 'erro');
        }
    } finally {
        sincronizandoNuvem = false;
        atualizarUIAuth();
    }
}

async function salvarQuestoesModulo(moduloNumeroOuId, listaQuestoes, totalQuestoes = TOTAL_QUESTOES_POR_MODULO) {
    const modId = normalizarModuloId(moduloNumeroOuId);
    if (!modId) return;

    const questoes = sanitizarListaQuestoes(listaQuestoes, totalQuestoes);
    const concluido = questoes.length >= totalQuestoes;

    localStorage.setItem(`${modId}_questoes_concluidas`, JSON.stringify(questoes));
    notificarAtualizacaoProgresso('local');

    if (!usuarioAtual) return;

    try {
        const resumo = calcularResumoArvore();
        const ref = doc(db, 'users', usuarioAtual.uid);
        await setDoc(ref, {
            modulos: {
                [modId]: {
                    questoesConcluidas: questoes,
                    totalQuestoes,
                    concluido
                }
            },
            resumoArvore: {
                modulosConcluidos: resumo.modulosConcluidos,
                totalModulos: resumo.totalModulos,
                questoesConcluidasTotal: resumo.questoesConcluidasTotal,
                totalQuestoes: resumo.totalQuestoes,
                percentualArvore: resumo.percentualArvore
            },
            atualizadoEm: serverTimestamp()
        }, { merge: true });
    } catch (erro) {
        console.error(`[Firebase] Erro ao salvar questões de ${modId}:`, erro);
    }
}

async function salvarPaginaTeoriaModulo(moduloNumeroOuId, paginaAtual) {
    const modId = normalizarModuloId(moduloNumeroOuId);
    if (!modId) return;

    const pagina = Math.max(0, Math.floor(Number(paginaAtual) || 0));
    if (!usuarioAtual) return;

    try {
        const ref = doc(db, 'users', usuarioAtual.uid);
        await setDoc(ref, {
            modulos: {
                [modId]: {
                    paginaTeoria: pagina
                }
            },
            atualizadoEm: serverTimestamp()
        }, { merge: true });
    } catch (erro) {
        console.error(`[Firebase] Erro ao salvar página de teoria de ${modId}:`, erro);
    }
}

async function salvarVelocidade(parcial = {}) {
    const local = lerProgressoLocal().velocidade;
    const saveNormal = Math.max(local.saveNormal, Math.floor(Number(parcial.saveNormal) || 0));
    const saveDificil = Math.max(local.saveDificil, Math.floor(Number(parcial.saveDificil) || 0));
    const nivelMaxNormal = Math.max(
        1,
        local.nivelMaxNormal,
        Math.floor(Number(parcial.nivelMaxNormal) || 1),
        saveNormal || 1
    );

    if (saveNormal > 0) localStorage.setItem('saveNormal', String(saveNormal));
    if (saveDificil > 0) localStorage.setItem('saveDificil', String(saveDificil));
    if (nivelMaxNormal > 1) localStorage.setItem(CHAVE_CHECKPOINT_NORMAL, String(nivelMaxNormal));

    if (!usuarioAtual) return;

    try {
        const ref = doc(db, 'users', usuarioAtual.uid);
        await setDoc(ref, {
            velocidade: {
                saveNormal,
                saveDificil,
                nivelMaxNormal
            },
            atualizadoEm: serverTimestamp()
        }, { merge: true });

        await sincronizarRankingUsuario(usuarioAtual, {
            saveNormal,
            saveDificil
        });
    } catch (erro) {
        console.error('[Firebase] Erro ao salvar recordes de velocidade:', erro);
    }
}

async function entrarComGoogle() {
    try {
        await signInWithPopup(auth, googleProvider);
        mostrarToastFirebase('Conectado com Google! Progresso sincronizado.', 'sucesso');
    } catch (erro) {
        if (!erro) return;
        if (erro.code === 'auth/popup-blocked' || erro.code === 'auth/operation-not-supported-in-this-environment') {
            try {
                await signInWithRedirect(auth, googleProvider);
                return;
            } catch (erroRedir) {
                console.error('[Firebase] Erro no redirecionamento Google:', erroRedir);
            }
        }
        if (erro.code === 'auth/popup-closed-by-user' || erro.code === 'auth/cancelled-popup-request') {
            return;
        }
        if (erro.code === 'auth/unauthorized-domain') {
            mostrarToastFirebase('Domínio não autorizado no Firebase Auth. Adicione este domínio no Console do Firebase.', 'erro');
            return;
        }
        console.error('[Firebase] Erro ao fazer login com Google:', erro);
        mostrarToastFirebase('Erro ao entrar com Google. Tente novamente.', 'erro');
    }
}

async function sairDaConta() {
    try {
        await signOut(auth);
        limparProgressoLocal();
        notificarAtualizacaoProgresso('logout');
        mostrarToastFirebase('Você saiu da conta. Seu progresso continua salvo na nuvem.', 'info');
    } catch (erro) {
        console.error('[Firebase] Erro ao sair da conta:', erro);
        mostrarToastFirebase('Erro ao sair da conta.', 'erro');
    }
}

function obterContainerHeader() {
    const headerElement = document.querySelector('header');
    if (!headerElement) return null;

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
    return headerDiv;
}

function garantirContainerAuth() {
    const headerDiv = obterContainerHeader();
    if (!headerDiv) return null;

    let authContainer = document.getElementById('firebase-auth-container');
    if (!authContainer) {
        authContainer = document.createElement('div');
        authContainer.id = 'firebase-auth-container';
        authContainer.className = 'firebase-auth-container';
        headerDiv.appendChild(authContainer);
    } else if (authContainer.parentElement !== headerDiv) {
        headerDiv.appendChild(authContainer);
    }
    return authContainer;
}

function escaparHTML(texto) {
    return String(texto || '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function atualizarUIAuth() {
    const container = garantirContainerAuth();
    if (!container) return;

    if (!authInicializado) {
        container.innerHTML = `<span class="auth-status-carregando" aria-live="polite">Conectando...</span>`;
        return;
    }

    if (usuarioAtual) {
        const nomeCompleto = usuarioAtual.displayName || usuarioAtual.email || 'Estudante';
        const primeiroNome = nomeCompleto.split(' ')[0];
        const inicial = (primeiroNome[0] || 'E').toUpperCase();
        const fotoUrl = usuarioAtual.photoURL || '';
        const statusTitulo = sincronizandoNuvem
            ? 'Sincronizando progresso com a nuvem...'
            : 'Progresso salvo na nuvem';

        const avatarHTML = fotoUrl
            ? `<img src="${escaparHTML(fotoUrl)}" alt="Foto de ${escaparHTML(primeiroNome)}" class="auth-avatar" width="28" height="28" referrerpolicy="no-referrer">`
            : `<span class="auth-avatar auth-avatar-inicial" aria-hidden="true">${escaparHTML(inicial)}</span>`;

        container.innerHTML = `
            <div class="usuario-auth-pill" title="${escaparHTML(statusTitulo)}">
                ${avatarHTML}
                <span class="auth-nome-usuario">${escaparHTML(primeiroNome)}</span>
                <span class="auth-sync-indicador ${sincronizandoNuvem ? 'sincronizando' : 'salvo'}" aria-hidden="true"></span>
                <button type="button" id="btn-logout-google" class="btn-auth-sair" aria-label="Sair da conta Google">Sair</button>
            </div>
        `;

        const imgAvatar = container.querySelector('img.auth-avatar');
        if (imgAvatar) {
            imgAvatar.addEventListener('error', () => {
                const spanFallback = document.createElement('span');
                spanFallback.className = 'auth-avatar auth-avatar-inicial';
                spanFallback.setAttribute('aria-hidden', 'true');
                spanFallback.textContent = inicial;
                imgAvatar.replaceWith(spanFallback);
            });
        }

        const btnSair = container.querySelector('#btn-logout-google');
        if (btnSair) {
            btnSair.addEventListener('click', () => {
                sairDaConta();
            });
        }
    } else {
        container.innerHTML = `
            <button type="button" id="btn-login-google" class="btn-auth-google" aria-label="Entrar com conta Google para salvar progresso">
                <svg class="icone-google-svg" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
                    <path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.29A7.22 7.22 0 0 1 4.9 12c0-.79.14-1.56.38-2.29v-3.1H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1z"/>
                    <path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1c.95-2.84 3.6-4.95 6.72-4.95z"/>
                </svg>
                <span>Entrar com Google</span>
            </button>
        `;

        const btnLogin = container.querySelector('#btn-login-google');
        if (btnLogin) {
            btnLogin.addEventListener('click', () => {
                entrarComGoogle();
            });
        }
    }
}

window.RaizFirebase = {
    TOTAL_MODULOS_ARVORE,
    TOTAL_QUESTOES_POR_MODULO,
    TOTAL_QUESTOES_ARVORE,
    entrarComGoogle,
    sairDaConta,
    salvarQuestoesModulo,
    salvarPaginaTeoriaModulo,
    salvarVelocidade,
    buscarRankingVelocidade,
    listarTodosUsuariosProfessor,
    obterResumoArvore: () => calcularResumoArvore(),
    obterUsuarioAtual: () => usuarioAtual,
    estaAutenticado: () => Boolean(usuarioAtual),
    atualizarUIAuth
};

window.dispatchEvent(new CustomEvent('raiz-firebase-pronto'));

function iniciarFirebaseUI() {
    atualizarUIAuth();

    getRedirectResult(auth).catch((erro) => {
        if (erro) {
            console.error('[Firebase] Erro ao recuperar login por redirecionamento:', erro);
        }
    });

    onAuthStateChanged(auth, async (user) => {
        usuarioAtual = user || null;
        authInicializado = true;
        atualizarUIAuth();

        if (user) {
            await sincronizarAoAutenticar(user);
        } else {
            notificarAtualizacaoProgresso('auth-deslogado');
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciarFirebaseUI);
} else {
    iniciarFirebaseUI();
}
