let tempo = 30;
let timerInterval = null;
let categoriaAtual = "";
let jogoIniciado = false;
let aguardandoProxima = false;


const categorias = ["filmes", "musicas", "bandas"];

const banco = {
    filmes: [
        { emojis: "🕷️🧑‍🦱🗽", resposta: "homem aranha" },
        { emojis: "🦁👑", resposta: "rei leão" },
        { emojis: "🚢❄️💔", resposta: "titanic" },
        { emojis: "🧙‍♂️💍🌋", resposta: "senhor dos aneis" },
        { emojis: "👽📞🏠", resposta: "et" },
        { emojis: "🦖🌴🚁", resposta: "jurassic park" },
        { emojis: "🐵🌍🦍", resposta: "planeta dos macacos" },
        { emojis: "🦸‍♂️🛡️", resposta: "capitão américa" },
        { emojis: "⚡🤓🪄", resposta: "harry potter" },
        { emojis: "🦹‍♂️🦇", resposta: "batman" },
        { emojis: "👸❄️⛄", resposta: "frozen" },
        { emojis: "🕵️‍♂️🔍🧩", resposta: "sherlock holmes" },
        { emojis: "👨‍🚀🌌", resposta: "interestelar" },
        { emojis: "🏹🧝‍♀️", resposta: "jogos vorazes" },
        { emojis: "🐉🛡️👦", resposta: "como treinar seu dragão" }
    ],

    musicas: [
        { emojis: "👶", resposta: "baby" },
        { emojis: "🏍️💯", resposta: "pop 100" },
        { emojis: "⭐👦", resposta: "starboy" },
    ],

    bandas: [
        { emojis: "👑🎤", resposta: "queen" },
        { emojis: "🎸🎶👨‍🎤", resposta: "kiss" },
        { emojis: "🎧🤖", resposta: "daft punk" },
        { emojis: "🔫🌹🎤", resposta: "guns n' roses" },
    ]
};


const emojiPergunta = document.getElementById("emojiPergunta");
const respostaInput = document.getElementById("resposta");
const feedback = document.getElementById("feedback");
const botaoProximo = document.querySelector(".next");
const scoreEl = document.getElementById("score");
const timerEl = document.getElementById("timer");
const startBtn = document.getElementById("startBtn");
const somAcerto = new Audio('acerto.mp3');
const somErro = new Audio('erro.mp3');
const somFimTempo = new Audio('tempoEsgotado.mp3');
const responderBtn = document.getElementById("responderBtn");
const cancelarBtn = document.getElementById("cancelarBtn");
const categoriaSelect = document.getElementById("categoria");
const jogarNovamenteBtn = document.getElementById("jogarNovamenteBtn");

const themeToggle = document.getElementById("themeToggle");

themeToggle.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")) {
        themeToggle.textContent = "☀️";
    } else {
        themeToggle.textContent = "🌙";
    }
});


let estado = {};
categorias.forEach(cat => estado[cat] = { score: 0, indice: 0 });

emojiPergunta.textContent = "🧐";
emojiPergunta.className = "retro-emoji";


function criarParticulas(qtd = 600){
    for(let i=0;i<qtd;i++){
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.width = p.style.height = (Math.random()*2+1)+'px';
        p.style.top = Math.random()*100 + 'vh';
        p.style.left = Math.random()*100 + 'vw';
        document.body.appendChild(p);
    }
}
criarParticulas();

function normalizarTexto(t) {
    return t
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9\s]/g, "")
        .replace(/\s+/g, " ")
        .trim();
}

function resetarTelaInicial() {
    clearInterval(timerInterval);
    timerInterval = null;
    jogoIniciado = false;
    aguardandoProxima = false;
    categoriaAtual = "";

    emojiPergunta.textContent = "🧐";
    emojiPergunta.className = "retro-emoji";

    feedback.textContent = "";
    feedback.className = "";

    timerEl.textContent = "--";
    scoreEl.textContent = "0";

    respostaInput.value = "";
    respostaInput.disabled = true;
    respostaInput.style.display = "none";
    responderBtn.disabled = true;
    responderBtn.style.display = "none";

    cancelarBtn.style.display = "none";
    botaoProximo.style.display = "none";
    jogarNovamenteBtn.style.display = "none";

    categoriaSelect.disabled = false;
    categoriaSelect.value = "filmes";

    startBtn.style.display = "block";
}


function iniciarJogo() {
    categoriaAtual = categoriaSelect.value;
    jogoIniciado = true;

    startBtn.style.display = "none";
    categoriaSelect.disabled = true;

    respostaInput.style.display = "block";
    respostaInput.disabled = false;
    responderBtn.style.display = "inline-block";
    cancelarBtn.style.display = "inline-block";

    scoreEl.textContent = estado[categoriaAtual].score;
    respostaInput.focus();

    carregarPergunta();
}

function iniciarTimer() {
    clearInterval(timerInterval);
    tempo = 30;
    timerEl.textContent = tempo;

    timerInterval = setInterval(() => {
        tempo--;
        timerEl.textContent = tempo;

        if (tempo <= 0) {
            clearInterval(timerInterval);
            feedback.textContent = "⏱️ Tempo esgotado!";
            feedback.className = "erro";
            aguardandoProxima = true;
            botaoProximo.style.display = "block";
        }
    }, 1000);
}

function carregarPergunta() {
    const atual = estado[categoriaAtual];

    emojiPergunta.textContent = banco[categoriaAtual][atual.indice].emojis;
    emojiPergunta.className = "retro-emoji";

    respostaInput.value = "";
    responderBtn.disabled = true;

    feedback.textContent = "";
    botaoProximo.style.display = "none";
    aguardandoProxima = false;

    iniciarTimer();
}


function verificarResposta() {
    if (!jogoIniciado || aguardandoProxima) return;

    const atual = estado[categoriaAtual];
    const user = normalizarTexto(respostaInput.value);
    const correta = normalizarTexto(banco[categoriaAtual][atual.indice].resposta);

    if (user === correta) {
        atual.score += 10;
        scoreEl.textContent = atual.score;
        feedback.textContent = "✅ Correto!";
        feedback.className = "acerto";
        somAcerto.play();
    } else {
        feedback.textContent = "❌ Errado!";
        feedback.className = "erro";
        somErro.play();
    }

    clearInterval(timerInterval);
    aguardandoProxima = true;
    botaoProximo.style.display = "block";
}

respostaInput.addEventListener("focus", () => {
    respostaInput.value = "";
});


function proximaPergunta() {
    if (!aguardandoProxima) return;

    const atual = estado[categoriaAtual];
    atual.indice++;

    if (atual.indice >= banco[categoriaAtual].length) {
        finalizarCategoria();
        return;
    }

    carregarPergunta();
}


function finalizarCategoria() {
    clearInterval(timerInterval);
    timerInterval = null;

    jogoIniciado = false;
    aguardandoProxima = false;

    emojiPergunta.textContent = "🏁";
    emojiPergunta.className = "retro-emoji";

    feedback.textContent =
        `Categoria concluída! Pontuação: ${estado[categoriaAtual].score}`;
    feedback.className = "acerto";

    respostaInput.style.display = "none";
    responderBtn.style.display = "none";
    cancelarBtn.style.display = "none";
    botaoProximo.style.display = "none";

    jogarNovamenteBtn.style.display = "block";
}

jogarNovamenteBtn.onclick = () => {
    resetarTelaInicial();
};



startBtn.onclick = iniciarJogo;

responderBtn.addEventListener("click", e => {
    e.preventDefault();
    verificarResposta();
});

respostaInput.addEventListener("input", () => {
    if (!jogoIniciado) return;
    responderBtn.disabled = respostaInput.value.trim() === "";
});


botaoProximo.onclick = proximaPergunta;
cancelarBtn.onclick = resetarTelaInicial;

document.addEventListener("keydown", e => {
    if (e.key === "Enter") {
        if (!jogoIniciado) return;
        if (aguardandoProxima) proximaPergunta();
        else verificarResposta();
    }

    if (e.key === "Escape") {
        resetarTelaInicial();
    }
});

resetarTelaInicial();
