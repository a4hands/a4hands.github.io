// Desenha os objetos em pixels do fechamento e as aves da abertura.
// Rodar na raiz do projeto: node ferramentas/pixels.mjs
import {writeFileSync} from 'node:fs';
import {deflateSync, crc32} from 'node:zlib';

const cores = {
  verde: '238187', folha: '54a18b', mata: '22637b', flor: 'ff642d', miolo: 'ffe297',
  claro: 'fffaf1', cinza: 'b8c5d5', aco: '8ca3c4', tela: '28395d', linha: '7cc4e5',
  coral: 'f45620', tijolo: 'b84b34', cafe: '6f3946', vapor: '8ca3c4', ave: '355284', aveNoite: '6e85af', escuro: '18294a'
};
const nomes = Object.keys(cores);

function desenhar(nome, w, h, pintar) {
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
    bloco('PLTE', Buffer.from('000000' + Object.values(cores).join(''), 'hex')),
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
