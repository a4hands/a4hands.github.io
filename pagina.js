"use strict";

// Os textos das visitas guiadas seguem a ordem das tarefas em cada produto.
const produtos = {
  viaja: {
    nome: "Viaja Fácil",
    contexto: "Interface em desenvolvimento · Dados de exemplo",
    telas: [
      {
        arquivo: "busca.jpg",
        titulo: "Buscar uma excursão",
        descricao: "O passageiro informa onde embarca e para onde quer ir. Se ainda não souber o dia da viagem, pode deixar a data em branco.",
        alt: "Tela de busca com embarque na Praça e destino em Ilhéus."
      },
      {
        arquivo: "viagem.jpg",
        titulo: "Conferir a viagem",
        descricao: "Antes de reservar, a pessoa confere o preço por passageiro, o ponto de encontro e os horários de ida e volta.",
        alt: "Resumo de uma excursão de três dias a Ilhéus, com saída às cinco da manhã e retorno da Praia do Sul."
      },
      {
        arquivo: "reserva.jpg",
        titulo: "Reservar para o grupo",
        descricao: "Uma pessoa pode fazer a reserva do grupo inteiro. Para cada passageiro, escolhe o trecho e a forma de pagamento.",
        alt: "Primeira ficha de passageiro, com campos de identificação, trecho e pagamento."
      }
    ]
  },
  vans: {
    nome: "Vans de Lucaia",
    contexto: "Telas do protótipo · Dados simulados",
    telas: [
      {
        arquivo: "horarios.jpg",
        titulo: "Escolher o ponto",
        descricao: "O passageiro seleciona o sentido da viagem, o ponto e o dia. A lista mostra qual van deve passar primeiro.",
        alt: "Horários das vans que passam pela Praça de Lucaia em direção a Vitória da Conquista."
      },
      {
        arquivo: "acompanhar.jpg",
        titulo: "Saber quanto falta",
        descricao: "A previsão de chegada aparece junto do horário programado. A tela também informa quando a localização e a disponibilidade de vagas foram atualizadas.",
        alt: "Previsão de chegada em oito minutos e indicação de vagas disponíveis."
      },
      {
        arquivo: "mapa.jpg",
        titulo: "Ver a van no caminho",
        descricao: "No mapa, o passageiro acompanha a posição da van em relação ao ponto de embarque e consulta a previsão para outro local da rota.",
        alt: "Mapa do trajeto com a van entre a Praça de Lucaia e o ponto do Trevo."
      },
      {
        arquivo: "alerta.jpg",
        titulo: "Receber um aviso",
        descricao: "O passageiro escolhe com quanta antecedência quer ser avisado. Pode configurar o alerta só para essa viagem ou repetir nos dias em que costuma viajar.",
        alt: "Alerta de cinco minutos antes da chegada, com som e vibração."
      }
    ]
  }
};

const cabecalho = document.querySelector(".cabecalho");
const navegacao = document.querySelector("#navegacao");
const menu = document.querySelector("#alternar-menu");
const botaoTema = document.querySelector("#tema");
const modoCompacto = window.matchMedia("(max-width: 1039px)");
const reduzirMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");
const ritmo = getComputedStyle(document.documentElement).getPropertyValue("--ritmo").trim();

// Os controles continuam funcionando se o navegador ou a pessoa desativar o movimento.
function revelar(elemento, x = 0, y = 6, atraso = 0) {
  if (reduzirMovimento.matches || !elemento.animate) return;
  elemento.getAnimations().forEach(animacao => animacao.cancel());
  elemento.animate([
    { opacity: 0, transform: "translate(" + x + "px," + y + "px)" },
    { opacity: 1, transform: "none" }
  ], { duration: 340, delay: atraso, fill: "backwards", easing: ritmo });
}

function definirIcone(botao, nome, rotulo) {
  botao.querySelector("use").setAttribute("href", "#" + nome);
  botao.setAttribute("aria-label", rotulo);
  botao.title = rotulo;
}

function aplicarTema(noturno) {
  const tema = noturno ? "noite" : "dia";
  document.documentElement.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]').content = noturno ? "#101d34" : "#fffaf1";
  if (noturno) {
    definirIcone(botaoTema, "sol", "Ativar modo diurno");
  } else {
    definirIcone(botaoTema, "lua", "Ativar modo noturno");
  }
}

try {
  if (localStorage.getItem("tema") === "noite") aplicarTema(true);
} catch {
  // O site também pode ser aberto diretamente em disco, com armazenamento bloqueado.
}
botaoTema.hidden = false;
botaoTema.addEventListener("click", () => {
  aplicarTema(document.documentElement.dataset.tema !== "noite");
  revelar(botaoTema.querySelector("svg"), 0, 3);
  try {
    localStorage.setItem("tema", document.documentElement.dataset.tema);
  } catch {
    // A escolha vale apenas para a página aberta.
  }
});

function abrirMenu(aberto) {
  menu.setAttribute("aria-expanded", String(aberto));
  navegacao.classList.toggle("aberto", aberto);
  definirIcone(menu, aberto ? "fechar" : "menu", aberto ? "Fechar menu" : "Abrir menu");
}

cabecalho.classList.add("interativo");
menu.hidden = false;
menu.addEventListener("click", () => {
  const abrindo = menu.getAttribute("aria-expanded") !== "true";
  abrirMenu(abrindo);
  if (abrindo) navegacao.querySelector("a").focus({preventScroll: true});
});
cabecalho.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) abrirMenu(false);
});
document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape" && navegacao.classList.contains("aberto")) {
    abrirMenu(false);
    menu.focus();
  }
});
for (const nome of ["pointerdown", "focusin"]) {
  document.addEventListener(nome, (evento) => {
    if (navegacao.classList.contains("aberto") && !cabecalho.contains(evento.target)) abrirMenu(false);
  });
}
modoCompacto.addEventListener("change", () => abrirMenu(false));

// A simulação da vaga continua a seção sobre o método de trabalho.
const atalhos = [...navegacao.querySelectorAll("a")].map(link => ({
  link, destino: document.querySelector(link.hash)
}));
let atual;
let quadro = 0;
function indicarSecao() {
  quadro = 0;
  const linha = Math.max(cabecalho.offsetHeight + 8, window.innerHeight * .32);
  const noFim = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const proximo = noFim ? atalhos.at(-1) :
    atalhos.filter(item => item.destino.getBoundingClientRect().top <= linha).at(-1);
  if (atual === proximo) return;
  atual?.link.removeAttribute("aria-current");
  proximo?.link.setAttribute("aria-current", "location");
  atual = proximo;
}
function agendarIndicacao() {
  if (!quadro) quadro = requestAnimationFrame(indicarSecao);
}
window.addEventListener("scroll", agendarIndicacao, { passive: true });
window.addEventListener("resize", agendarIndicacao);
window.addEventListener("load", agendarIndicacao);

// As ilustrações de rotina são locais. Nenhum clique gera um pedido real.
function prepararExemplos() {
  const opcoes = document.querySelector(".escolhas");
  const botoes = opcoes.querySelectorAll("button");
  function escolher(botao, animar) {
    botoes.forEach(item => {
      const selecionado = item === botao;
      item.setAttribute("aria-pressed", String(selecionado));
      item.getAttribute("aria-controls").split(" ").forEach(id => {
        const alvo = document.getElementById(id);
        alvo.toggleAttribute("inert", !selecionado);
        if (selecionado && animar) revelar(alvo);
      });
    });
  }
  for (const botao of botoes) {
    botao.addEventListener("click", () => {
      if (botao.getAttribute("aria-pressed") !== "true") escolher(botao, true);
    });
  }
  escolher(botoes[0], false);
  opcoes.hidden = false;
  document.querySelector(".amostras").hidden = false;

  const etapas = document.querySelectorAll(".andamento li");
  const pronto = document.querySelector("#pronto");
  const pedido = document.querySelector("#situacao-pedido");
  pronto.addEventListener("click", () => {
    const terminou = etapas[1].hasAttribute("aria-current");
    etapas[terminou ? 1 : 2].removeAttribute("aria-current");
    etapas[terminou ? 2 : 1].setAttribute("aria-current", "step");
    pronto.querySelector("span").textContent = terminou ? "Refazer exemplo" : "Marcar como pronto";
    pronto.querySelector("use").setAttribute("href", terminou ? "#voltar" : "#certo");
    pedido.textContent = terminou ? "Já pode retirar o bolo" : "O pedido está em preparo";
    revelar(pedido);
  });

  const horarios = document.querySelectorAll(".horarios button");
  const agendamento = document.querySelector("#situacao-agenda");
  const desmarcar = document.querySelector("#desmarcar");
  function marcar(horario) {
    horarios.forEach(item => item.setAttribute("aria-pressed", String(item === horario)));
    agendamento.textContent = horario ? "Revisão marcada para amanhã às " + horario.textContent :
      "Escolha um horário para agendar";
    revelar(agendamento);
    desmarcar.hidden = !horario;
  }
  for (const horario of horarios) {
    horario.addEventListener("click", () => marcar(horario));
  }
  desmarcar.addEventListener("click", () => {
    document.querySelector('.horarios [aria-pressed="true"]').focus({preventScroll: true});
    marcar(null);
  });

  const unidades = document.querySelectorAll(".unidades span");
  const estoque = document.querySelector("#situacao-estoque");
  const vender = document.querySelector("#vender");
  const repor = document.querySelector("#repor");
  let saldo = unidades.length;
  function definirSaldo(valor) {
    saldo = valor;
    unidades.forEach((item, indice) => item.classList.toggle("vendida", indice >= saldo));
    estoque.textContent = saldo ? saldo + " em estoque" : "Esgotado";
    revelar(estoque);
    vender.setAttribute("aria-disabled", String(!saldo));
    repor.hidden = saldo === unidades.length;
  }
  vender.addEventListener("click", () => {
    if (saldo > 0) definirSaldo(saldo - 1);
  });
  repor.addEventListener("click", () => {
    definirSaldo(unidades.length);
    vender.focus({preventScroll: true});
  });
}
prepararExemplos();

// Modelo didático da última vaga. O saldo da excursão é comum aos dois pedidos.
// Inverter a ordem permite comparar o resultado sem usar dados de passageiros.
function prepararBilhete() {
  const bilhete = document.querySelector(".bilhete");
  const reservar = document.querySelector("#reservar");
  const vagas = document.querySelector("#vagas");
  const resultado = document.querySelector("#resultado");
  const fila = [...bilhete.querySelectorAll(".passageiros div")].map(linha => ({
    nome: linha.querySelector("dt").textContent, estado: linha.querySelector("dd")
  }));
  reservar.hidden = false;
  reservar.addEventListener("click", () => {
    let disponiveis = 1;
    for (const [posicao, pessoa] of fila.entries()) {
      const confirmou = disponiveis > 0;
      if (confirmou) disponiveis--;
      pessoa.estado.textContent = confirmou ? "Reserva confirmada" : "Sem vaga";
      pessoa.estado.classList.toggle("confirmada", confirmou);
      revelar(pessoa.estado, 0, 6, posicao * 180);
    }
    vagas.textContent = disponiveis ? "1 vaga livre" : "Lotado";
    resultado.textContent = fila[0].nome + " pediu primeiro. " + fila[1].nome + " recebeu o aviso antes de pagar.";
    reservar.querySelector("span").textContent = "Inverter a ordem";
    reservar.querySelector("use").setAttribute("href", "#voltar");
    revelar(vagas);
    revelar(resultado, 0, 4, 240);
    if (bilhete.classList.contains("concluido") && !reduzirMovimento.matches) {
      const van = bilhete.querySelector(".van");
      van.getAnimations?.().forEach(animacao => {
        animacao.currentTime = 0;
        animacao.play();
      });
    }
    bilhete.classList.add("concluido");
    fila.reverse();
  });
}
prepararBilhete();

const demo = document.querySelector("#demonstracao");
const imagem = demo.querySelector("#tela");
const visor = demo.querySelector(".visor");
const rolagem = demo.querySelector(".rolagem");
const anterior = demo.querySelector("#anterior");
const seguinte = demo.querySelector("#seguinte");
const zoom = demo.querySelector("#ampliar-tela");
let produto;
let indice;

function ampliarTela(ampliada) {
  visor.classList.toggle("ampliada", ampliada);
  definirIcone(zoom, ampliada ? "reduzir" : "ampliar", ampliada ? "Ajustar à janela" : "Ampliar tela");
  rolagem.scrollTop = 0;
  rolagem.tabIndex = ampliada ? 0 : -1;
}

function mostrarTela(posicao) {
  const total = produto.telas.length;
  const sentido = posicao < indice ? -1 : 1;
  indice = (posicao + total) % total;
  const tela = produto.telas[indice];
  rolagem.scrollTop = 0;
  imagem.src = "assets/" + tela.arquivo;
  imagem.alt = tela.alt;
  demo.querySelector("#contador").textContent = "Tela " + (indice + 1) + " de " + total;
  demo.querySelector("#acao-demo").textContent = tela.titulo;
  demo.querySelector("#descricao-demo").textContent = tela.descricao;
  seguinte.querySelector("span").textContent = indice === total - 1 ? "Recomeçar" : "Próxima tela";
  anterior.setAttribute("aria-label", indice === 0 ? "Última tela" : "Tela anterior");
  if (demo.open) {
    revelar(imagem, 12 * sentido, 0);
    revelar(demo.querySelector('[aria-live]'), 0, 4);
  }
}

for (const projeto of document.querySelectorAll("[data-produto]")) {
  if (!demo.showModal) break;
  projeto.setAttribute("aria-haspopup", "dialog");
  projeto.addEventListener("click", (evento) => {
    if (evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
    evento.preventDefault();
    produto = produtos[projeto.dataset.produto];
    demo.querySelector("#titulo-demo").textContent = produto.nome;
    demo.querySelector("#contexto-demo").textContent = produto.contexto;
    mostrarTela(0);
    ampliarTela(window.matchMedia("(max-width: 760px)").matches);
    demo.showModal();
    demo.scrollTop = 0;
  });
}

demo.querySelector("#fechar-demo").addEventListener("click", () => demo.close());
demo.addEventListener("click", (evento) => {
  if (evento.target === demo) demo.close();
});
zoom.addEventListener("click", () => ampliarTela(!visor.classList.contains("ampliada")));
anterior.addEventListener("click", () => mostrarTela(indice - 1));
seguinte.addEventListener("click", () => mostrarTela(indice + 1));
demo.addEventListener("keydown", (evento) => {
  if (evento.altKey || evento.metaKey || evento.ctrlKey) return;
  if (evento.key === "ArrowLeft") mostrarTela(indice - 1);
  if (evento.key === "ArrowRight") mostrarTela(indice + 1);
});

// Deslizar na imagem também troca de tela. O movimento vertical continua livre
// para ler uma captura ampliada, assim como o zoom nativo com dois dedos.
let toqueInicial;
visor.addEventListener("touchstart", evento => {
  toqueInicial = evento.touches.length === 1 ? evento.touches[0] : null;
}, {passive: true});
visor.addEventListener("touchcancel", () => { toqueInicial = null; });
visor.addEventListener("touchend", evento => {
  if (!toqueInicial || evento.touches.length) return;
  const final = evento.changedTouches[0];
  const dx = final.clientX - toqueInicial.clientX;
  const dy = final.clientY - toqueInicial.clientY;
  toqueInicial = null;
  if (Math.abs(dx) > 52 && Math.abs(dx) > Math.abs(dy) * 2) {
    mostrarTela(indice + (dx < 0 ? 1 : -1));
  }
}, {passive: true});
