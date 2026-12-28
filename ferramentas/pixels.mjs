// Desenha os objetos em pixels do fechamento, as aves da abertura
// e os cartões da faixa "Por onde passamos".
// Rodar na raiz do projeto: node ferramentas/pixels.mjs
import {writeFileSync} from 'node:fs';
import {deflateSync, crc32} from 'node:zlib';

const cores = {
  verde: '238187', folha: '54a18b', mata: '22637b', flor: 'ff642d', miolo: 'ffe297',
  claro: 'fffaf1', cinza: 'b8c5d5', aco: '8ca3c4', tela: '28395d', linha: '7cc4e5',
  coral: 'f45620', tijolo: 'b84b34', cafe: '6f3946', vapor: '8ca3c4', ave: '355284', aveNoite: '6e85af', escuro: '18294a'
};

function desenhar(nome, w, h, pintar, paleta = cores) {
  const nomes = Object.keys(paleta);
  const pontos = new Uint8Array(w * h);
  pintar((x, y, l, a, cor) => {
    for (let j = y; j < y + a; j++) for (let i = x; i < x + l; i++) {
      if (i >= 0 && j >= 0 && i < w && j < h) pontos[j * w + i] = cor ? nomes.indexOf(cor) + 1 : 0;
    }
  });
  const linhas = Buffer.alloc((w + 1) * h);
  for (let y = 0; y < h; y++) linhas.set(pontos.subarray(y * w, (y + 1) * w), y * (w + 1) + 1);
  const n = v => { const b = Buffer.alloc(4); b.writeUInt32BE(v); return b; };
  const bloco = (tipo, dados) => {
    const corpo = Buffer.concat([Buffer.from(tipo), dados]);
    return Buffer.concat([n(dados.length), corpo, n(crc32(corpo))]);
  };
  writeFileSync('assets/' + nome + '.png', Buffer.concat([
    Buffer.from('89504e470d0a1a0a', 'hex'),
    bloco('IHDR', Buffer.concat([n(w), n(h), Buffer.from([8, 3, 0, 0, 0])])),
    bloco('PLTE', Buffer.from('000000' + Object.values(paleta).join(''), 'hex')),
    bloco('tRNS', Buffer.from([0])),
    bloco('IDAT', deflateSync(linhas, {level: 9})),
    bloco('IEND', Buffer.alloc(0))
  ]));
}

desenhar('mandacaru', 20, 26, c => {
  c(8, 3, 5, 23, 'verde'); c(9, 2, 3, 1, 'verde');
  c(1, 9, 4, 8, 'verde'); c(2, 8, 2, 1, 'verde'); c(2, 16, 7, 3, 'verde');
  c(15, 6, 4, 8, 'verde'); c(16, 5, 2, 1, 'verde'); c(12, 13, 6, 3, 'verde');
  c(9, 3, 1, 23, 'folha'); c(2, 9, 1, 8, 'folha'); c(16, 6, 1, 8, 'folha');
  c(12, 4, 1, 22, 'mata'); c(4, 9, 1, 7, 'mata'); c(18, 6, 1, 8, 'mata'); c(3, 18, 6, 1, 'mata'); c(13, 15, 4, 1, 'mata');
  c(8, 1, 5, 2, 'flor'); c(9, 0, 3, 1, 'flor'); c(10, 1, 1, 1, 'miolo');
  c(1, 7, 3, 2, 'flor'); c(2, 7, 1, 1, 'miolo');
});
desenhar('notebook', 24, 17, c => {
  c(3, 0, 18, 13, 'cinza'); c(4, 1, 16, 11, 'tela');
  c(6, 3, 5, 1, 'linha'); c(6, 5, 9, 1, 'claro'); c(8, 7, 7, 1, 'flor'); c(8, 9, 4, 1, 'claro');
  c(1, 13, 22, 2, 'claro'); c(0, 15, 24, 2, 'aco'); c(9, 13, 6, 1, 'aco');
});
desenhar('cafe', 16, 17, c => {
  c(4, 0, 1, 2, 'vapor'); c(5, 2, 1, 2, 'vapor'); c(8, 1, 1, 2, 'vapor'); c(7, 3, 1, 2, 'vapor');
  c(1, 6, 11, 10, 'coral'); c(2, 16, 9, 1, 'tijolo'); c(10, 7, 2, 9, 'tijolo'); c(2, 6, 9, 1, 'cafe');
  c(12, 8, 3, 1, 'coral'); c(14, 9, 1, 3, 'coral'); c(12, 12, 3, 1, 'coral');
  c(3, 9, 1, 5, 'miolo');
});
// Três quadros: os pontos aparecem como em uma conversa sendo digitada.
desenhar('balao', 66, 18, c => {
  for (let q = 0; q < 3; q++) {
    const x = q * 22;
    c(x + 2, 0, 18, 14, 'flor'); c(x + 1, 1, 20, 12, 'flor'); c(x + 4, 14, 5, 2, 'flor'); c(x + 4, 16, 2, 2, 'flor');
    for (let p = 0; p <= q; p++) c(x + 4 + p * 5, 5, 4, 4, 'claro');
  }
});
for (const [nome, cor] of [['ave-dia', 'ave'], ['ave-noite', 'aveNoite']]) desenhar(nome, 22, 6, c => {
  c(0, 0, 2, 1, cor); c(2, 1, 2, 1, cor); c(4, 2, 3, 1, cor); c(7, 1, 2, 1, cor); c(9, 0, 2, 1, cor);
  c(15, 2, 3, 1, cor); c(13, 3, 2, 1, cor); c(12, 4, 1, 1, cor); c(18, 3, 2, 1, cor); c(20, 4, 1, 1, cor);
});

// Um cartão-postal para cada lugar da faixa, na ordem da lista.
// Cada linha da folha é um lugar, com dois quadros. Cada cor tem a versão do dia e a da noite.
const tons = {
  pessego: ['fbd3a8', '2b3558'], azulado: ['c9dcee', '1f3357'], ambar: ['ffc878', '3a3a5c'], rosado: ['f9bfa4', '3b3357'],
  nuvem: ['e4eef6', '2b426b'], areia: ['f3b98a', '222c4c'], chao: ['9fbcd8', '172744'], piso: ['f0a873', '1c2542'],
  marinho: ['18294a', '0c1730'], ferro: ['18294a', '9db2d0'], tela: ['28395d', '1a2947'], azul: ['4486c2', '3a70a8'], anil: ['2f5f9b', '274d80'], ceu: ['7cc4e5', '6fb0d6'],
  claro: ['fffaf1', 'e9e4e0'], cinza: ['b8c5d5', '8ca3c4'], aco: ['8ca3c4', '64799c'],
  laranja: ['ff8940', 'f07a38'], flor: ['ff642d', 'f45b2a'], tijolo: ['b84b34', '9a4034'], miolo: ['ffe297', 'ffe297'],
  verde: ['238187', '1e6a74'], folha: ['54a18b', '3d7f78'], mata: ['22637b', '1b4a63'],
  astro: ['ff642d', 'ffe9ad'], raio: ['ff8940', '1f3357'], vidro: ['7cc4e5', 'ffd97a']
};
const L = 72, A = 44;
function disco(c, x, y, raio, cor) {
  for (let d = -raio; d <= raio; d++) {
    const meia = Math.floor(Math.sqrt((raio + .5) ** 2 - d * d));
    c(x - meia, y + d, 2 * meia + 1, 1, cor);
  }
}
function risco(c, x, y, X, Y, cor, e = 1) {
  const n = Math.max(Math.abs(X - x), Math.abs(Y - y));
  for (let i = 0; i <= n; i++) c(Math.round(x + (X - x) * i / n), Math.round(y + (Y - y) * i / n), e, e, cor);
}
const visto = (c, x, y, cor) => { risco(c, x, y + 3, x + 2, y + 5, cor, 2); risco(c, x + 2, y + 5, x + 7, y, cor, 2); };
const cartoes = [
  // Banco BV: proteção de dados e prevenção a crimes financeiros
  (c, q) => {
    c(0, 0, L, A, 'azulado'); c(0, 35, L, 9, 'chao');
    c(7, 10, 42, 27, 'anil'); c(8, 9, 40, 29, 'anil'); c(8, 10, 40, 26, 'azul');
    c(8, 15, 40, 5, 'marinho'); c(12, 24, 7, 6, 'miolo'); c(12, 26, 7, 1, 'laranja'); c(15, 24, 1, 6, 'laranja');
    c(23, 28, 4, 2, 'claro'); c(29, 28, 4, 2, 'claro');
    const escudo = (x, y, l, cor) => {
      c(x + 2, y, l - 4, 2, cor); c(x, y + 2, l, 13, cor);
      for (let i = 0; i < l / 2 - 1; i++) c(x + 1 + i, y + 15 + i, l - 2 - 2 * i, 1, cor);
    };
    escudo(38, 11, 26, 'claro'); escudo(40, 13, 22, 'flor'); c(51, 15, 9, 13, 'laranja'); c(51, 28, 7, 2, 'laranja'); c(51, 30, 5, 2, 'laranja');
    c(47, 19, 8, 1, 'claro'); c(46, 20, 2, 4, 'claro'); c(54, 20, 2, 4, 'claro'); c(44, 23, 14, 8, 'claro');
    c(50, 25, 2, 4, q ? 'flor' : 'marinho');
    c(66, 8, 1, 3, q ? 'claro' : 'azulado'); c(65, 9, 3, 1, q ? 'claro' : 'azulado');
  },
  // CNPq: a cadeira de rodas autônoma com reconhecimento facial
  (c, q) => {
    c(0, 0, L, A, 'pessego'); c(0, 37, L, 7, 'piso');
    c(17, 8, 7, 2, 'ferro'); c(22, 8, 3, 19, 'ferro'); c(24, 12, 4, 13, 'azul');
    c(23, 24, 21, 4, 'azul'); c(23, 27, 21, 1, 'anil'); c(26, 18, 16, 2, 'ferro'); c(40, 18, 2, 7, 'ferro');
    risco(c, 43, 27, 47, 35, 'ferro', 2); c(46, 35, 7, 2, 'ferro');
    disco(c, 29, 30, 9, 'ferro'); disco(c, 29, 30, 7, 'pessego'); c(20, 37, 19, 3, 'piso');
    disco(c, 29, 30, 9, 'ferro'); disco(c, 29, 30, 7, 'cinza');
    c(q ? 23 : 29, q ? 30 : 24, q ? 13 : 1, q ? 1 : 13, 'ferro'); disco(c, 29, 30, 2, 'flor');
    disco(c, 43, 36, 3, 'ferro'); c(43, 36, 1, 1, 'cinza');
    c(40, 13, 4, 5, 'verde'); c(43, 14, 2, 2, 'miolo');
    const m = q ? 0 : 1, x = 50 + m, y = 6 + m, t = 18 - 2 * m;
    for (const [a, b] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      c(x + a * (t - 5), y + b * (t - 1), 5, 1, 'flor'); c(x + a * (t - 1), y + b * (t - 5), 1, 5, 'flor');
    }
    disco(c, 58, 14, 5, 'claro'); c(56, 12, 1, 2, 'marinho'); c(60, 12, 1, 2, 'marinho'); c(56, 16, 5, 1, 'marinho'); c(55, 15, 1, 1, 'marinho'); c(61, 15, 1, 1, 'marinho');
  },
  // Lojas Renner: loja virtual
  (c, q) => {
    c(0, 0, L, A, 'rosado'); c(0, 37, L, 7, 'areia');
    c(7, 6, 44, 32, 'marinho'); c(8, 7, 42, 30, 'claro'); c(8, 7, 42, 5, 'verde');
    c(10, 9, 2, 1, 'claro'); c(13, 9, 2, 1, 'claro'); c(18, 8, 26, 3, 'claro');
    const roupa = (x, cor) => { c(x, 16, 11, 14, 'azulado'); c(x + 3, 18, 5, 9, cor); c(x + 1, 18, 9, 3, cor); c(x + 5, 18, 1, 1, 'azulado'); c(x, 32, 8, 1, 'aco'); };
    roupa(11, 'azul'); roupa(24, 'laranja'); roupa(37, q ? 'azulado' : 'verde');
    c(46, 20 + q, 18, 2, 'flor'); c(45, 22, 20, 17, 'flor'); c(59, 22, 6, 17, 'tijolo'); c(45, 22, 20, 1, 'laranja');
    c(50, 16, 1, 9, 'marinho'); c(51, 15, 7, 1, 'marinho'); c(58, 16, 1, 9, 'marinho');
    if (q) visto(c, 48, 27, 'claro');
  },
  // Irradiar: energia solar e monitoramento de usinas
  (c, q) => {
    c(0, 0, L, A, 'azulado'); c(4, 9, 14, 2, 'nuvem'); c(8, 7, 7, 2, 'nuvem'); c(26, 5, 10, 2, 'nuvem');
    disco(c, 55, 9, 5, 'astro');
    for (const [a, b] of q ? [[0, -8], [0, 8], [-9, 0], [9, 0]] : [[-6, -6], [7, -6], [-6, 7], [7, 7]]) c(54 + a, 8 + b, 2, 2, 'raio');
    for (let x = 0; x < L; x++) { const y = Math.round(29 - 4 * Math.sin(x / 15)); c(x, y, 1, A - y, 'folha'); }
    c(0, 37, L, 7, 'verde'); c(0, 41, L, 3, 'mata');
    for (const x of [6, 36]) {
      c(x + 13, 33, 2, 7, 'marinho'); c(x + 9, 39, 10, 1, 'marinho');
      for (let i = 0; i < 14; i++) { const e = x + 6 - Math.floor(i / 2.4); c(e, 20 + i, 24, 1, i % 5 === 4 ? 'cinza' : i < 5 ? 'azul' : 'anil'); for (const d of [0, 8, 16, 23]) c(e + d, 20 + i, 1, 1, 'cinza'); }
      c(x + 6, 19, 24, 1, 'claro'); c(x + 1, 34, 24, 1, 'cinza');
    }
    if (q) { c(17, 21, 3, 2, 'claro'); c(47, 21, 3, 2, 'claro'); }
  },
  // PUCRS: agendamento das bancas de TCC
  (c, q) => {
    c(0, 0, L, A, 'ambar'); c(0, 37, L, 7, 'piso');
    c(13, 7, 37, 32, 'marinho'); c(14, 8, 35, 30, 'claro'); c(14, 8, 35, 7, 'flor'); c(20, 5, 2, 6, 'marinho'); c(41, 5, 2, 6, 'marinho');
    c(26, 11, 11, 1, 'claro');
    for (let l = 0; l < 3; l++) for (let k = 0; k < 5; k++) c(17 + k * 6, 18 + l * 6, 5, 4, (l * 5 + k) % 4 === 1 ? 'cinza' : 'azulado');
    c(29, 24, 5, 4, 'verde'); if (q) c(35, 24, 5, 4, 'verde');
    disco(c, 54, 29, 10, 'marinho'); disco(c, 54, 29, 8, 'claro');
    c(54, 23, 1, 7, 'marinho'); q ? c(54, 29, 5, 1, 'flor') : risco(c, 54, 29, 57, 32, 'flor'); c(54, 29, 1, 1, 'flor');
  },
  // IFBA: a formação dos dois
  (c, q) => {
    c(0, 0, L, A, 'azulado'); c(0, 37, L, 7, 'chao');
    c(14, 32, 42, 7, 'flor'); c(14, 32, 4, 7, 'tijolo'); c(20, 34, 36, 3, 'claro');
    c(18, 26, 38, 6, 'verde'); c(18, 26, 4, 6, 'mata'); c(24, 28, 32, 2, 'claro');
    c(25, 14, 22, 12, 'marinho'); c(25, 23, 22, 3, 'anil');
    for (let i = 0; i < 9; i++) { const m = i < 5 ? 5 + i * 5 : 25 - (i - 4) * 5; c(36 - m, 7 + i, 2 * m, 1, 'anil'); }
    for (let i = 0; i < 4; i++) c(36 - (i * 5 + 3), 7 + i, 2 * (i * 5 + 3), 1, 'azul');
    c(35, 10, 3, 1, 'miolo'); risco(c, 37, 10, 57, 13, 'miolo'); c(q ? 58 : 57, 13, 1, 9, 'miolo'); c(q ? 58 : 56, 21, 3, 5, 'laranja');
  },
  // Prefeitura: exames digitais nas unidades básicas de saúde
  (c, q) => {
    c(0, 0, L, A, 'pessego'); disco(c, 60, 10, 5, 'astro'); c(4, 8, 12, 2, 'claro'); c(8, 6, 6, 2, 'claro');
    for (let x = 0; x < L; x++) { const y = Math.round(26 - 4 * Math.sin(x / 11 + 1)); c(x, y, 1, A - y, 'chao'); }
    c(0, 37, L, 7, 'verde'); c(0, 41, L, 3, 'mata');
    c(15, 18, 42, 21, 'claro'); c(15, 35, 42, 4, 'azul'); c(12, 14, 48, 4, 'flor'); c(12, 17, 48, 1, 'tijolo');
    c(27, 6, 18, 13, 'claro'); c(26, 5, 20, 2, 'tijolo'); c(34, 9, 4, 10, 'verde'); c(31, 12, 10, 4, 'verde');
    c(31, 25, 10, 14, 'marinho'); c(32, 26, 4, 13, 'vidro'); c(37, 26, 3, 13, 'vidro');
    for (const x of [19, 46]) { c(x, 23, 8, 8, 'marinho'); c(x + 1, 24, 6, 6, 'vidro'); c(x + 4, 24, 1, 6, 'marinho'); }
    c(5, 27, 2, 12, 'tijolo'); disco(c, 6 , 23 , 5, 'folha'); c(3, 21, 3, 2, 'verde'); c(7, 25, 2, 1, 'verde');
    c(65, 16, 1, 23, 'marinho'); c(66, 16, 6, 2, 'azul'); c(66, 18 , q ? 5 : 6, 2, 'claro'); c(66, 20, q ? 6 : 5, 1, 'flor');
  },
  // BTech Jr: arquitetura de sistemas
  (c, q) => {
    c(0, 0, L, A, 'rosado'); c(0, 37, L, 7, 'areia');
    c(9, 4, 54, 31, 'marinho'); c(11, 6, 50, 27, 'tela'); c(32, 35, 8, 3, 'aco'); c(25, 38, 22, 2, 'cinza');
    const no = (x, y, cor, ligado) => { c(x, y, 11, 7, ligado ? 'claro' : cor); c(x + 1, y + 1, 9, 5, cor); c(x + 3, y + 3, 5, 1, 'claro'); };
    c(25, 19, 7, 1, 'cinza'); c(41, 11, 5, 1, 'cinza'); c(41, 27, 5, 1, 'cinza'); c(41, 11, 1, 17, 'cinza');
    no(15, 16, 'azul', !q); no(30, 16, 'flor', q); no(46, 8, 'verde', !q); no(46, 24, 'laranja', q);
    c(q ? 41 : 28, q ? 14 : 18, q ? 1 : 3, 3, 'miolo');
  }
];
for (const [i, hora] of ['dia', 'noite'].entries()) {
  const paleta = Object.fromEntries(Object.entries(tons).map(([nome, par]) => [nome, par[i]]));
  desenhar('lugares-' + hora, 2 * L, cartoes.length * A, c => {
    cartoes.forEach((cartao, n) => [0, 1].forEach(q => cartao((x, y, l, a, cor) => {
      const X = Math.max(0, x), Y = Math.max(0, y);
      c(X + q * L, Y + n * A, Math.min(L, x + l) - X, Math.min(A, y + a) - Y, cor);
    }, q)));
  }, paleta);
}
