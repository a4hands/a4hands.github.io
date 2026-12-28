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

// O tema salvo já foi aplicado no início da página, antes do primeiro desenho.
if (document.documentElement.dataset.tema === "noite") aplicarTema(true);
botaoTema.hidden = false;
let trocaDeTema;
botaoTema.addEventListener("click", () => {
  document.documentElement.classList.add("trocando-tema");
  clearTimeout(trocaDeTema);
  trocaDeTema = setTimeout(() => document.documentElement.classList.remove("trocando-tema"), 1100);
  aplicarTema(document.documentElement.dataset.tema !== "noite");
  revelar(botaoTema.querySelector("svg"), 0, 3);
  try {
    localStorage.setItem("tema", document.documentElement.dataset.tema);
  } catch {
    // A escolha vale apenas para a página aberta.
  }
});

// O sol e a lua da ilustração também trocam o tema. É um atalho do botão do cabeçalho.
document.querySelector(".panorama").addEventListener("click", evento => {
  if (evento.target.matches(".astro")) botaoTema.click();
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

// A lista é copiada para o movimento não ter fim visível. A cópia fica fora da
// leitura de tela, e o botão pausa a faixa para quem prefere ler com calma.
function prepararFaixa() {
  const faixa = document.querySelector(".faixa");
  const trilho = faixa.querySelector(".trilho");
  const pausar = faixa.querySelector("#pausar-faixa");
  const copia = trilho.firstElementChild.cloneNode(true);
  copia.setAttribute("aria-hidden", "true");
  function ajustar() {
    const parada = reduzirMovimento.matches;
    trilho.classList.toggle("correndo", !parada);
    pausar.hidden = parada;
    if (parada) copia.remove(); else trilho.append(copia);
  }
  pausar.addEventListener("click", () => {
    const pausada = faixa.classList.toggle("pausada");
    definirIcone(pausar, pausada ? "seguir" : "pausar", pausada ? "Retomar movimento" : "Pausar movimento");
  });
  reduzirMovimento.addEventListener("change", ajustar);
  ajustar();
}
prepararFaixa();

// Cada etapa aberta leva a van até o ponto correspondente.
function prepararEstrada() {
  const estrada = document.querySelector(".estrada");
  const pontos = estrada.querySelectorAll(".paradas i");
  document.querySelectorAll(".etapas details").forEach((etapa, posicao) => {
    etapa.addEventListener("toggle", () => {
      if (!etapa.open) return;
      estrada.style.setProperty("--parada", posicao + 1);
      pontos.forEach((ponto, i) => ponto.classList.toggle("feita", i <= posicao));
    });
  });
}
prepararEstrada();

// Entradas durante a rolagem. Cada elemento aparece uma vez e permanece.
function prepararEntradas() {
  if (reduzirMovimento.matches || !window.IntersectionObserver) return;
  const grupos = [
    ".secao h2, .titulo-local p, .processo > div > p, .centro > *",
    ".vitrine article", ".perfil > figure", ".perfil > div > *", ".trajetoria li", "details"
  ];
  const alvos = [...document.querySelectorAll(".estrada, .convite, .letreiro")];
  for (const seletor of grupos) {
    for (const elemento of document.querySelectorAll(seletor)) {
      const irmaos = [...elemento.parentElement.children].filter(item => item.matches(seletor));
      elemento.style.setProperty("--espera", Math.min(irmaos.indexOf(elemento), 5) * 70 + "ms");
      elemento.classList.add("surge");
      alvos.push(elemento);
    }
  }
  document.querySelectorAll(".blocos").forEach(grupo => {
    [...grupo.children].forEach((peca, i) => peca.style.setProperty("--espera", i * 80 + "ms"));
  });
  document.querySelectorAll(".letreiro b").forEach((letra, i) => letra.style.setProperty("--espera", i * 40 + "ms"));

  const aoEntrar = (entradas, observador) => {
    for (const {target, isIntersecting} of entradas) {
      if (!isIntersecting) continue;
      target.classList.add("visto");
      observador.unobserve(target);
    }
  };
  // A margem de cima inclui o que ficou para trás em um salto por link.
  const observador = new IntersectionObserver(aoEntrar, { rootMargin: "99999px 0px -4% 0px", threshold: .1 });
  // O letreiro encosta no fim da página, onde a margem acima nunca seria vencida.
  const observadorFinal = new IntersectionObserver(aoEntrar, { threshold: .2 });
  document.documentElement.classList.add("animado");
  alvos.forEach(alvo => (alvo.matches(".letreiro") ? observadorFinal : observador).observe(alvo));
}
prepararEntradas();

// Na vitrine, cada produto percorre uma tarefa curta, como se alguém o usasse.
// A demonstração roda uma vez quando aparece e de novo ao passar o mouse.
function animarPassos(elemento, total, passos) {
  return elemento.animate(passos.map(([tempo, estado]) => ({
    ...estado, offset: tempo / total, easing: ritmo
  })), { duration: total, fill: "both" });
}
const lado = (x, y = 0) => ({ transform: "translate(" + x + "%, " + y + "%)" });
function tocar(x, y, inicio) {
  const em = escala => "translate(" + x + "%, " + y + "%) scale(" + escala + ")";
  return [
    [inicio, { opacity: 0, transform: em(1.5) }],
    [inicio + 260, { opacity: 1, transform: em(1) }],
    [inicio + 400, { opacity: 1, transform: em(.72) }],
    [inicio + 560, { opacity: 0, transform: em(1.1) }]
  ];
}
const roteiros = {
  viaja(quadro) {
    const [busca, viagem, reserva] = quadro.querySelectorAll(".celular img");
    const t = 4900;
    return [
      animarPassos(busca, t, [[0, lado(0)], [1150, lado(0)], [1600, lado(-28)], [3700, lado(-28)], [3701, lado(0)], [t, lado(0)]]),
      animarPassos(viagem, t, [
        [0, lado(101)], [1150, lado(101)], [1600, lado(0)], [1900, lado(0)], [2350, lado(0, -18)],
        [3050, lado(0, -18)], [3500, lado(-28, -18)], [3700, lado(-28, -18)], [3701, lado(101)], [t, lado(101)]
      ]),
      animarPassos(reserva, t, [
        [0, { ...lado(101), opacity: 1 }], [3050, { ...lado(101), opacity: 1 }], [3500, { ...lado(0), opacity: 1 }],
        [4450, { ...lado(0), opacity: 1 }], [t, { ...lado(0), opacity: 0 }]
      ]),
      animarPassos(quadro.querySelector(".toque"), t, [
        [0, { opacity: 0, transform: "translate(50%, 66%)" }], ...tocar(50, 66, 650),
        ...tocar(50, 69.5, 2500), [t, { opacity: 0, transform: "translate(50%, 69.5%)" }]
      ])
    ];
  },
  vans(quadro) {
    const acompanhar = quadro.querySelector(".anterior + img");
    const t = 4700;
    return [
      animarPassos(acompanhar, t, [[0, lado(0)], [320, lado(101)], [1350, lado(101)], [1800, lado(0)], [t, lado(0)]]),
      animarPassos(quadro.querySelector(".toque"), t, [
        [0, { opacity: 0, transform: "translate(50%, 61%)" }], ...tocar(50, 61, 850),
        [t, { opacity: 0, transform: "translate(50%, 61%)" }]
      ]),
      quadro.querySelector(".marcador").animate([
        { ...lado(-108, 180), offset: 0 }, { ...lado(-108, 180), offset: .4 },
        { ...lado(-72, 102), offset: .62 }, { ...lado(-44, 55), offset: .78 }, { ...lado(0), offset: 1 }
      ], { duration: t, fill: "both" })
    ];
  }
};
const emCena = new Map();
function encerrarRoteiro(quadro) {
  emCena.get(quadro)?.forEach(animacao => animacao.cancel());
  emCena.delete(quadro);
}
async function encenar(quadro, nome) {
  if (emCena.has(quadro) || reduzirMovimento.matches || document.querySelector("dialog[open]")) return;
  emCena.set(quadro, []);
  const telas = [...quadro.querySelectorAll(".celular img")];
  telas.forEach(tela => { tela.loading = "eager"; });
  try {
    await Promise.all(telas.map(tela => tela.decode()));
  } catch {
    emCena.delete(quadro);
    return;
  }
  if (!emCena.has(quadro)) return;
  const animacoes = roteiros[nome](quadro);
  emCena.set(quadro, animacoes);
  await Promise.all(animacoes.map(animacao => animacao.finished))
    .then(() => encerrarRoteiro(quadro), () => {});
}
// Quando os dois produtos aparecem juntos, um espera o outro terminar.
let vezNaVitrine = Promise.resolve();
for (const projeto of document.querySelectorAll("[data-produto]")) {
  const quadro = projeto.querySelector(".quadro");
  const iniciar = () => encenar(quadro, projeto.dataset.produto);
  if (window.IntersectionObserver) {
    const vigia = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting) return;
      vigia.disconnect();
      vezNaVitrine = vezNaVitrine
        .then(() => new Promise(liberar => setTimeout(liberar, 700)))
        .then(iniciar);
    }, { threshold: .6 });
    vigia.observe(quadro);
  }
  projeto.addEventListener("pointerenter", evento => {
    if (evento.pointerType === "mouse") iniciar();
  });
}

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
    const abrir = () => {
      mostrarTela(0);
      ampliarTela(window.matchMedia("(max-width: 760px)").matches);
      demo.showModal();
      demo.scrollTop = 0;
    };
    encerrarRoteiro(projeto.querySelector(".quadro"));
    if (!document.startViewTransition || reduzirMovimento.matches) {
      abrir();
      return;
    }
    // O celular da vitrine cresce até virar a tela da demonstração.
    const celular = projeto.querySelector(".celular:not(.mapa)");
    const raiz = document.documentElement;
    celular.style.viewTransitionName = "tela";
    raiz.classList.add("saindo-da-vitrine");
    const passagem = document.startViewTransition(async () => {
      celular.style.viewTransitionName = "";
      abrir();
      imagem.style.viewTransitionName = "tela";
      await imagem.decode().catch(() => {});
    });
    passagem.finished.finally(() => {
      imagem.style.viewTransitionName = "";
      raiz.classList.remove("saindo-da-vitrine");
    });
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
