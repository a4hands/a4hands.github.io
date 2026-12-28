// Desenha a serra, a cidade e a dupla em camadas, para o dia e para a noite.
// Rodar na raiz do projeto: node ferramentas/cenario.mjs
import {writeFileSync} from 'node:fs';
import {deflateSync, crc32} from 'node:zlib';

// Paleta indexada. A silhueta é comum às duas horas do dia.
const paints = {
  sky:   ['fffaf1','101d34'], ivory: ['fffef8','e8f5ff'], sun:['ff873f','ffe8a5'],
  disc:['ffad4b','fff3bd'], heat:['ffc870','dde5fc'], ray:['ffe3ad','485077'],
  light:['fff2d9','1b2f50'], cloud:['ffebcb','2b3f64'], vapour:['ffdab0','354b72'],
  peach:['ffc597','485b81'], rose:['f6aaa0','4a517b'], mauve:['df9a95','37496b'],
  far: ['bbc7db','344977'], farSh:['a4b4d5','2b4065'], peak:['8ba6d4','28395d'],
  high: ['708cc5','1e3256'], mid:['5979b1','192952'], deep:['41629c','1b3154'],
  hill: ['355284','142241'], base:['2c497a','11203c'], ink: ['18294a','0a1024'],
  bark:['101e36','060d1c'], twig:['283957','182643'], water:['83b7da','274c77'],
  green:['22637b','143252'], teal:['238187','1b4063'], leaf:['54a18b','225075'],
  grass:['97bd7d','397197'], lime:['c5cd78','73a1b1'], lemon:['ffe297','ffd66b'],
  wind:['dee8f2','5c7094'], wall:['fce4c7','6b6a87'], grey:['b8c5d5','43547c'],
  city:['8ca3c4','344a73'], shadow:['6e85af','263960'], snow:['fffbeb','95a1ba'],
  sienna:['d87952','553e60'], red:['b84b34','723346'], tile:['f38b54','c05b42'],
  coat:['f45620','d64525'], coral:['ff8c33','ef7642'], ochre:['ffe482','ffb861'],
  plum:['6f3946','462942'], blue:['2866ac','193e75'], denim:['4486bf','26548e'],
  jeans:['314d78','1c3158'], lit:['7cc4e5','74acda'], paper:['ffeacc','feedd1'],
  skin:['be6342','853f36'], face:['fbad69','d47b50'], gold:['ee9b37','da8842'],
  black:['0e192f','070f1e'], lap:['d2e2e4','cceaff'], rock:['485978','273755'],
  orange:['ff642d','ff8546'], glass:['173964','0d1930'], bright:['ffeeba','ffe285']
};
const palette = Object.keys(paints);
let s, w, h, pixels, night;
function reset(width,height,dark=false) {
  s=36481; w=width; h=height; night=dark;
  pixels = new Uint8Array(w*h);
}
function rand(){s=(Math.imul(1664525,s)+1013904223)>>>0; return s/4294967296}
function int(a,b){return a+Math.floor(rand()*(b-a+1))}
function pick(list){return list[int(0,list.length-1)]}
function dot(x,y,c){
  x=Math.round(x); y=Math.round(y);
  if(x>=0&&x<w&&y>=0&&y<h)pixels[y*w+x]=palette.indexOf(c)+1;
}
function box(x,y,width,height,c){
  for(let j=0;j<height;j++)for(let i=0;i<width;i++)dot(x+i,y+j,c);
}
function line(x,y,X,Y,c){
  const n=Math.max(1,Math.ceil(Math.max(Math.abs(X-x),Math.abs(Y-y))));
  for(let i=0;i<=n;i++) dot(x+(X-x)*i/n,y+(Y-y)*i/n,c);
}
function stroke(points,c){
  for(let i=2;i<points.length;i+=2)line(points[i-2],points[i-1],points[i],points[i+1],c)
}
function polygon(points,c){
  const ys=points.filter((v,i)=>i%2);
  for(let y=Math.min(...ys);y<=Math.max(...ys);y++){
    const cross=[];
    for(let i=0,j=points.length-2;i<points.length;j=i,i+=2){
      const x1=points[i], y1=points[i+1], x2=points[j], y2=points[j+1];
      if((y1>y)!=(y2>y))cross.push(x1+(x2-x1)*(y-y1)/(y2-y1));
    }
    cross.sort((a,b)=>a-b);
    for(let i=0;i<cross.length;i+=2)line(Math.round(cross[i]),y,Math.round(cross[i+1]),y,c)
  }
}
function oval(x,y,rx,ry,c){
  for(let j=-ry;j<=ry;j++){
    const l=Math.round(rx*Math.sqrt(1-j*j/(ry*ry)));
    line(x-l,y+j,x+l,y+j,c);
  }
}
// Cada parte da cena vai para uma folha própria. A sequência de sorteios não muda,
// então as folhas empilhadas formam exatamente a mesma paisagem.
let folhas={};
function camada(nome){ pixels=folhas[nome]??=new Uint8Array(w*h); }
function u32(n){let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type, data) {
  const payload=Buffer.concat([Buffer.from(type),data]);
  return Buffer.concat([u32(data.length),payload,u32(crc32(payload))]);
}
function save(name,scale=1){
  const width=w*scale,height=h*scale;
  const scan=Buffer.alloc((width+1)*height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++)
    scan[y*(width+1)+1+x]=pixels[Math.floor(y/scale)*w+Math.floor(x/scale)];
  const png=Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(width),u32(height),Buffer.from([8,3,0,0,0])])),
    chunk('PLTE',Buffer.from('000000'+palette.map(c=>paints[c][Number(night)]).join(''),'hex')),
    chunk('tRNS',Buffer.from([0])),chunk('IDAT',deflateSync(scan,{level:9})),chunk('IEND',Buffer.alloc(0))])
  writeFileSync(name,png)
}
const output='assets/';
function cloud(x,y,scale) {
  const size=n=>Math.round(n*scale);
  const forms=[[-34,0,14,2],[-23,-1,11,4],[-12,-4,8,7],[-3,-8,6,4],[4,-8,10,11],[12,-6,10,7],[23,-2,12,4],[29,-1,15,2],[42,0,16,1]];
  forms.forEach(([a,b,u,v])=>oval(x+size(a),y+size(b),size(u),size(v),'cloud'));
  for (let i=0;i<12;i++)box(x+size(int(-62,56)),y+size(int(-1,5)),size(int(3,25)),1,pick(['cloud','cloud','vapour']));
  box(x-size(53),y,size(96),size(2),'vapour');
  box(x-size(18),y-1,size(32),1,'light');
}
function bird(x,y,r=1){
  let points=[-5,-2,-3,-2,-1,-1,0,1,1,-1,3,-3,5,-3].map((a,i)=>Math.round(a*r)+(i%2?y:x));
  stroke(points,night?'far':'hill');
  dot(x,y,night?'grey':'ink')
}
function heavens(){
  camada('estrelas');
  if(night) {
    let seed=s;
    for(let i=0;i<104;i++){
      let x=int(310,648),y=int(5,180);
      dot(x,y,pick(['wind','wind','ray','ray','ivory']));
      if(i%15===0){box(x-1,y,3,1,'grey');box(x,y-1,1,3,'snow');dot(x,y,'ivory')}
    }
    s=seed;
  }
  camada('nuvens');
  for(let i=0;i<34;i++)box(int(325,642),int(119,168),int(4,67),int(1,3),pick(['cloud','light','light']));
  cloud(592,92,1.35);cloud(499,130,1.7);cloud(379,133,.86);
  camada('astro');
  const r=night?29:46;
  for(let j=-r;j<=r;j++){
    const half=Math.round(Math.sqrt(r*r-j*j));
    let color=j<-r*.7?'heat':j<r*-.13?'disc':'sun';
    if(!night && j>15)color='orange';
    line(435-half,79+j,435+half,79+j,color);
  }
  if(night){
    oval(424,71,6,4,'lemon');oval(429,67,3,2,'lemon');oval(444,88,5,4,'lemon');
  }
  camada('nevoa');
  cloud(511,110,.97);cloud(390,120,.59);
  box(421,130,51,2,'ray');box(444,132,21,1,'ray');box(449,128,13,1,'ray');
  box(458,101,55,1,'cloud');box(367,108,58,1,'cloud');
  cloud(329,173,1.06);cloud(240,211,1);cloud(34,219,1.3);
}
function interpolate(points,x){
  for(let i=2;i<points.length;i+=2) {
    if(x<=points[i])return points[i-1]+(points[i+1]-points[i-1])*(x-points[i-2])/(points[i]-points[i-2]);
  }
  return points.at(-1);
}
function ridge(points,c,roughness=1) {
  const contour=[];
  let noise=0;
  for(let x=0;x<w;x++){
    noise=noise*.84+(rand()-.5)*roughness;
    const y=Math.round(interpolate(points,x)+noise);
    contour.push(y);
    line(x,y,x,h,c);
  }
  return contour;
}
function mountains(){
  camada('serra');
  ridge([0,226,50,232,103,226,139,224,179,228,209,217,253,212,304,186,322,185,343,169,366,165,396,151,405,155,424,144,448,149,476,137,489,137,519,121,534,119,551,108,573,113,586,107,620,110,640,95],'peach',1.5);
  ridge([0,236,57,235,107,230,143,233,187,231,229,222,268,208,288,210,310,199,337,194,383,173,409,166,441,164,451,156,473,154,485,144,503,147,554,121,575,120,611,107,640,119],'rose',1.25);
  let line1=ridge([0,227,34,238,80,236,107,232,141,234,164,230,192,235,238,219,252,218,268,212,308,201,328,180,348,166,361,167,385,152,398,157,423,169,444,172,466,164,487,159,499,156,517,141,547,135,559,129,574,133,622,116,640,114],'far',1.4);
  polygon([344,177,382,153,378,163,358,178,367,175,330,196],'farSh');
  polygon([393,161,420,171,442,173,459,169,425,185,371,190,398,178,380,182],'farSh');
  ridge([0,216,28,225,73,235,93,241,160,244,209,228,233,231,277,217,290,212,309,208,323,203,343,187,358,187,372,179,395,190,419,191,436,183,455,181,481,165,500,164,532,148,550,143,574,138,613,153,640,157],'peak',1.2);
  ridge([0,222,23,228,51,237,78,241,136,247,195,244,232,237,275,224,303,222,323,217,349,203,369,195,381,196,402,193,417,191,448,176,472,176,486,180,504,177,526,167,561,158,580,155,600,148,640,144],'high',1);
  for(let k=0;k<188;k++){
    const x=int(283,480),y=Math.round(266-(x-219)*.32)+int(-24,1);
    if(y>=line1[x]+18)box(x,y,int(1,6),1,pick(['farSh','far','wind','rose']));
  }
  ridge([0,233,48,239,87,253,137,250,177,245,196,248,235,240,271,221,294,224,313,228,339,224,357,214,380,201,401,203,424,210,459,204,485,194,509,183,533,168,576,164,603,153,640,131],'mid',1.5);
  // Antenas da serra
  for (let [x,y,ht] of [[382,156,15],[387,156,24],[391,157,12],[397,158,9],[354,169,12]]) {
    line(x,y,x,y-ht,'high');
    for(let j=4;j<ht;j+=4)box(x-1,y-ht+j,3,1,'high');
    dot(x,y-ht,'tile');box(x-2,y-3,4,4,'peak')
  }
}
function tower(x,y,bw,bh,near=false,roof=false) {
  const faces=near?['wall','wind','snow','grey','grey','city']:['grey','city','city','shadow','far'];
  const front=pick(faces);
  const side=Math.floor(bw*.32);
  const edge=x+bw-side;
  box(x,y-bh,bw,bh,near?'deep':'mid');
  box(x,y-bh,bw-side,bh,front);
  if(roof){
    const rcolor=near?pick(['tile','sienna','sienna']):'mauve';
    polygon([x-1,y-bh,x+3,y-bh-3,edge,y-bh-3,x+bw+1,y-bh],rcolor);
    box(x-1,y-bh,bw+2,1,'base');
    box(x,y-bh-1,bw-side,1,rcolor);
  } else {
    if(rand()>.5)box(x+1,y-bh-2,int(2,bw-3),2,near?'shadow':'city');
    box(x,y-bh,bw,1,near?'wall':'grey');
    if(rand()>.8)line(x+2,y-bh-1,x+2,y-bh-int(2,6),'mid');
  }
  for(let j=y-bh+2;j<y-1;j+=near?4:3) {
    const balcony=rand()>.65;
    if(balcony&&!roof)box(x,j,edge-x,1,near?'city':'shadow');
    for(let k=x+1;k<edge;k+=near?3:2){
      const on = rand()<.32;
      if(rand()<.9){
        const tint=pick(near?['hill','shadow','deep']:['shadow','high','mid']);
        box(k,j,near?2:1,near?2:1,night&&on?'bright':tint);
      }
    }
    if(side>=3)box(edge+1,j,1,near?2:1,balcony&&night?'lemon':'hill')
  }
}
function grove(x,y,r,dark=false) {
  const cols=dark?['ink','base','green','teal','leaf']:['hill','deep','mid','shadow','city'];
  for(let i=0;i<r*2;i++){
    const k=int(-r,r),j=-Math.round(Math.sqrt(r*r-k*k)*.6)+int(0,3);
    oval(x+k,y+j,int(2,5),int(2,4),cols[int(1,2)]);
    box(x+k-1,y+j-3,int(2,5),1,cols[int(2,4)]);
    box(x+k,y+j+2,3,3,cols[0]);
  }
  box(x-r,y+1,r*2,r,cols[0]);
}
function town(){
  camada('cidade');
  for(let i=0;i<490;i++){
    const x=int(0,561);
    const y=Math.round(interpolate([0,250,99,257,161,252,198,251,272,242,330,232,388,222,446,224,527,198,561,190],x))+int(0,14);
    tower(x,y,int(3,8),int(4,10));
  }
  for(let [x,y,bw,bh] of [[18,265,12,30],[65,275,13,25],[86,273,10,22],[134,266,8,27],[149,271,13,19],[181,266,8,22],[204,262,7,23],[217,259,13,29],[231,263,9,26],[289,251,15,38],[303,248,9,23],[311,251,9,31],[334,246,13,26],[362,242,11,24],[389,232,10,20],[399,239,13,34],[424,241,9,28],[437,230,9,26]])tower(x,y,bw,bh,true);
  for(let i=0;i<60;i++){
    let x=int(2,506);
    grove(x,Math.round(279-x*.092)+int(-8,1),int(4,12));
  }
  for(let i=0;i<180;i++){
    const x=int(0,491);
    const y=Math.round(275-x*.088)+int(0,13);
    tower(x,y,int(6,14),int(5,15),true,rand()<.74)
  }
  // Torres gêmeas, telhados de barro e ruas do centro.
  const cy=251;
  box(251,cy,27,15,'wall');
  polygon([254,cy,264,cy-10,277,cy],'tile');
  polygon([256,cy,264,cy-7,274,cy],'snow');
  for(const x of [249,270]){
    box(x,cy-10,9,25,'shadow');box(x,cy-11,6,26,'snow');
    box(x-1,cy-11,10,2,'wall');box(x-1,cy-3,10,1,'grey');
    polygon([x-1,cy-11,x+3,cy-20,x+8,cy-11],'deep');
    line(x+3,cy-18,x+3,cy-23,'base');box(x+2,cy-22,3,1,'base');
    box(x+2,cy-8,2,4,'hill');box(x+2,cy,2,5,'deep');
  }
  box(262,cy+3,5,9,'hill');box(263,cy-3,3,3,'base');
  for(let i=0;i<28;i++){
    const x=int(0,477);
    grove(x,Math.round(interpolate([0,275,154,290,231,283,321,257,479,242],x))+int(-7,3),int(5,14),true)
  }
  for(let i=0;i<76;i++){
    let x=int(0,454);
    tower(x,Math.round(303-x*.105)+int(-3,12),int(11,23),int(10,18),true,true)
  }
  for(let i=0;i<35;i++){
    let x=int(280,489);
    grove(x,Math.round(316-x*.13)+int(-3,7),int(5,15),true)
  }
}
function road(){
  const edge=[0,273,70,276,153,274,200,273,243,274,271,278,293,282,306,287,321,299,356,303];
  for(let x=0;x<345;x++){
    let y=Math.round(interpolate(edge,x));
    line(x,y,x,h,'base');box(x,y,1,1,'wall');box(x,y+1,1,3,'rock');
    box(x,y+4,1,1,'bark');box(x,y+5,1,1,'shadow');
    if(x%18<11)dot(x,y+2,'lemon');
    if(x%6===0)box(x,y-3,1,3,'hill');
    dot(x,y-3,'grey')
  }
  for(let x=0;x<343;x+=25){
    let y=Math.round(interpolate(edge,x));
    box(x,y+6,4,18,'ink');box(x,y+6,1,18,'deep');
    box(x+5,y+10,int(11,15),12,'hill')
  }
  for(let j=0;j<34;j++){
    let x=int(-5,390);
    grove(x,Math.round(interpolate([0,268,52,287,127,303,162,306,200,294,232,286,245,290,303,276,387,265],x))+int(-3,5),int(5,15),true)
  }
}
// A van é uma camada independente, compartilhada pelo mirante e pelo bilhete.
function veiculo(dark) {
  reset(36,18,dark);
  const x=0,y=0;
  polygon([x,y+2,x+3,y,x+23,y,x+27,y+3,x+31,y+9,x+35,y+10,x+35,y+15,x,y+15],'snow');
  box(x,y+2,2,10,'city');box(x+1,y+2,22,5,'glass');
  polygon([x+24,y+2,x+26,y+2,x+30,y+8,x+24,y+8],'glass');
  for(let k=0;k<3;k++)box(x+7*k+1,y+2,1,5,'wall');
  for(let k=0;k<3;k++)line(x+4+k*7,y+3,x+3+k*7,y+5,'high');
  box(x,y+9,31,2,'denim');box(x,y+11,34,1,'blue');box(x,y+14,35,1,'ink');
  for(const k of [6,27]){
    oval(x+k,y+14,3,3,'bark');box(x+k-1,y+13,3,3,'grey');dot(x+k,y+14,'rock')
  }
  box(x,y+10,1,3,'coat');box(x+32,y+11,3,1,'lemon');
  save(output+(dark?'van-noite':'van')+'.png')
}
// As janelas acesas saem da cidade em três grupos, que acendem em momentos diferentes.
function separarLuzes(){
  const cidade=folhas.cidade, aceso=palette.indexOf('bright')+1, apagado=palette.indexOf('hill')+1;
  const grupos=[1,2,3].map(n=>folhas['luzes-'+n]=new Uint8Array(w*h));
  let janela=0;
  for(let p=0;p<cidade.length;p++){
    if(cidade[p]!==aceso)continue;
    const grupo=grupos[(janela++*7)%3], fila=[p];
    cidade[p]=apagado;
    while(fila.length){
      const q=fila.pop();
      grupo[q]=aceso;
      for(const v of [q-1,q+1,q-w,q+w])if(cidade[v]===aceso){cidade[v]=apagado;fila.push(v)}
    }
  }
}
// Recorta cada folha na área visível, soma a copa do topo e grava.
function gravarCena(sufixo,largura,altura,esquerda,topo,copa){
  const origem=folhas, W=w, H=h;
  const nova=nome=>{
    const alvo=new Uint8Array(largura*altura);
    for(let y=0;y<H;y++)alvo.set(origem[nome].subarray(y*W+esquerda,(y+1)*W),(y+topo)*largura);
    return alvo;
  };
  folhas=Object.fromEntries(Object.keys(origem).map(nome=>[nome,nova(nome)]));
  w=largura;h=altura;s=36481;
  camada('mirante');crown(copa);
  for(const [nome,folha] of Object.entries(folhas)){
    if(nome==='astro'||nome==='estrelas'&&!night)continue;
    pixels=folha;
    save(output+'cena/'+nome+(nome==='estrelas'||nome.startsWith('luzes')?'':night?'-noite':'-dia')+sufixo+'.png');
  }
}
// O sol e a lua são recortes pequenos, porque se movem inteiros.
function gravarAstro(){
  const r=night?29:46, lado=2*r+1, folha=folhas.astro, W=w;
  const recorte=new Uint8Array(lado*lado);
  for(let y=0;y<lado;y++)recorte.set(folha.subarray((79-r+y)*W+435-r,(79-r+y)*W+435+r+1),y*lado);
  const guarda=[pixels,w,h];
  pixels=recorte;w=h=lado;save(output+'cena/'+(night?'lua':'sol')+'.png');
  [pixels,w,h]=guarda;
}
function landscape(dark){
  folhas={};
  reset(640,300,dark);
  heavens(); mountains(); town(); road(); vista();
  if(night)separarLuzes();
  gravarAstro();
  gravarCena('',640,432,0,132,96);
}
function foliage(x,y,rx,ry,tones,count=90) {
  // Touceiras irregulares, com luz de cima à esquerda.
  for(let j=0;j<count;j++) {
    let angle=rand()*Math.PI*2, rad=Math.sqrt(rand());
    let u=Math.cos(angle)*rad,v=Math.sin(angle)*rad;
    const a=Math.round(x+u*rx), b=Math.round(y+v*ry);
    let level=Math.floor((1.45-.72*u-.95*v)*1.35+rand()-.5);
    if(j<count*.45) level--;
    const color=tones[Math.min(tones.length-1,Math.max(0,level))];
    const nx=int(1,4),ny=int(1,2);
    box(a-nx,b,nx*2,ny,color);box(a-nx+int(0,1),b-1,nx+1,1,color);
    box(a+int(-6,6),b+int(-4,4),int(1,3),1,color);
  }
}
function blades(x,y,len,pal){
  for(let j=0;j<8;j++){
    const x1=x+int(-5,5),y1=y+int(-1,2),side=int(-len,len);
    const tip=y1-int(2,len), dir=Math.sign(side);
    polygon([x1-1,y1,x1+Math.round(side*.35)-dir,tip+3,x1+side,tip,x1+2,y1],pick(pal))
  }
}
function bush(x,y,size){
  for(let j=0;j<13;j++){
    const dx=int(-size,size),dy=-int(3,size);
    let a=x+dx, b=y+dy, k=Math.round(dx*.85), c=pick(['green','teal','base','ink']);
    polygon([x,y,x+k-2,b+3,a,b,a+3,b+3,x+3,y],c);
    line(x+k-2,b+3,a,b,pick(['leaf','teal','green']));
  }
}
function tree(){
  const d=['bark','ink','green','teal','leaf'];
  const sunlit=['ink','green','teal','leaf','grass'];
  const blossom=['plum','red','coat','coral','gold'];
  // Galhos sobre o mirante
  polygon([637,0,640,0,640,177,630,168,632,129,622,111,601,103,576,102,593,99,607,98,620,102,609,80,615,76,631,99,634,82,629,52,632,20],'bark');
  polygon([640,11,640,45,632,61,605,70,584,93,579,94,599,67,579,53,578,49,604,61,617,54,629,22],'ink');
  stroke([575,75,591,79,602,67,627,57,639,32],'bark');
  stroke([567,98,599,102,617,108,632,124,636,156],'green');
  stroke([554,72,576,68,587,54,612,44,618,29],'ink');
  stroke([605,98,622,105,614,88,620,89,629,99,630,66],'green');
  stroke([578,84,577,66,582,63,585,45],'ink');
  for(let [x,y,r,b] of [[621,12,38,22],[645,40,23,38],[584,32,28,17],[575,52,25,15],[550,57,16,9],[599,48,18,21],[634,90,13,14],[635,72,31,11],[616,80,9,9],[590,76,12,7],[569,73,22,8],[604,12,24,15],[568,24,16,8],[620,27,24,12]]){
    foliage(x,y,r,b,d,Math.round(r*b*.41)+35)
  }
  for(let [x,y,r] of [[542,49,11],[551,41,17],[571,35,12],[558,57,11],[588,36,14],[573,61,12],[593,13,24],[560,23,11],[609,3,26],[589,74,9],[616,65,11],[637,52,17],[637,88,10],[546,72,9]]){
    foliage(x,y,r,Math.round(r*.53),sunlit,64);
  }
  for(let [x,y,r] of [[542,39,10],[536,48,8],[570,29,12],[555,21,9],[575,15,6],[585,7,15],[555,55,6],[541,70,8],[576,58,10],[607,63,9],[620,3,16],[626,32,9],[565,38,4]]){
    foliage(x,y,r,Math.ceil(r*.62),blossom,28)
  }
  for(let j=0;j<18;j++){
    let x=int(527,614),y=int(46,124);
    box(x,y,int(1,2),1,pick(['coral','sienna','gold']))
  }
  // Vegetação que sobe pelo lado direito
  for(let k=0;k<23;k++){
    let x=int(550,664);
    foliage(x,Math.round(232-(x-550)*.92)+int(-32,60),int(10,24),int(7,14),d,76)
  }
  polygon([557,238,581,202,612,174,642,153,642,300,542,300],'ink')
  for(let k=0;k<12;k++){
    let x=int(549,644);
    foliage(x,Math.round(253-(x-550)*.83)+int(-24,18),int(10,26),int(6,12),d.slice(0,4),65);
  }
}
function cliff(){
  const ridgeLine=[315,301,346,280,379,272,393,245,412,242,430,228,456,225,473,221,497,221,515,219,538,221,592,207,615,203,640,198];
  polygon([...ridgeLine,640,300],'ink');
  for(let [x,y,x2,y2] of [[353,278,413,276],[426,243,489,238],[396,247,441,249],[457,226,523,229],[508,222,552,225],[552,218,585,224],[412,268,465,269],[502,259,566,268]]){
    let p=x2-x;
    polygon([x,y,x+5,y-4,x2-9,y2-5,x2,y2,x2-4,y2+8,x2-18,y2+14,x2-26,y2+31,x-10,y+35,x-7,y+18],'twig');
    polygon([x,y,x+4,y-4,x2-9,y2-5,x2,y2,x+Math.round(p*.4),y+1,x+1,y+4],'rock');
    line(x,y,x+7,y-5,'grey');line(x+8,y-5,x+int(12,27),y-5,'shadow');
    polygon([x-1,y+2,x+10,y,x-1,y+14,x-8,y+18],'rock');
    stroke([x+11,y,x+5,y+9,x-4,y+17],'ink');
    for(let j=0;j<22;j++){
      const u=int(0,p-8);
      let v=int(1,12);
      box(x+u,y+v,int(1,5),1,pick(['ink','twig','rock']))
    }
  }
  for(let x=366;x<641;x+=3) {
    let y=Math.round(interpolate(ridgeLine,x));
    if(x<431||x>547) {
      blades(x,y+2,int(4,10),['green','ink','teal','leaf','grass']);
      box(x-2,y,5,int(1,4),'green')
    }
  }
  for(let x=313;x<656;x+=11) {
    const y=Math.round(interpolate([313,295,380,271,402,280,432,305,466,280,504,275,540,253,560,239,595,216,641,203],x));
    foliage(x,y+4,int(8,17),int(4,10),['ink','green','teal','leaf'],38)
    if(rand()<.9)bush(x,y+10,int(6,20));
    if(rand()<.5)blades(x,y+1,8,['lime','lemon','grass']);
  }
}
function foreground(){
  const colors=['black','bark','ink','green'];
  const silhouette=[0,241,27,267,76,283,150,304,226,301,290,288,328,265,369,267,430,300,503,275,562,263,606,220,640,205];
  polygon([...silhouette,640,320,0,320],'bark');
  for(let x=0;x<655;x+=7){
    const y=Math.round(interpolate(silhouette,x)+int(-5,9));
    if(y>307)continue;
    foliage(x,y+5,13,int(4,10),colors,45);
    if(rand()>.35)blades(x,y,int(6,14),['ink','green','teal','green']);
    if(rand()>.59) {
      for(let i=0;i<4;i++){
        let a=x+int(-6,6),b=y-int(1,13);
        line(a+2,y+4,a,b,'green');
        box(a-1,b-1,int(1,4),2,pick(['gold','coral','coat','gold']));
        dot(a-1,b-2,'ochre')
      }
    }
  }
  for(let [x,y,r] of [[3,252,22],[24,279,27],[49,297,24],[318,286,22],[326,274,23],[345,272,19],[373,280,27],[628,235,35],[587,262,28],[570,270,17],[514,294,21]])bush(x,y,r);
}
function vista(){
  camada('mirante');
  tree();cliff();
  if(typeof duo==='function')duo();
  foreground();
}
function man(){
  // Pernas, tênis e o assento de pedra.
  polygon([456,201,470,217,462,226,439,227,432,243,426,249,415,247,419,228,424,211,428,205],'black');
  polygon([424,237,432,216,450,205,447,224,439,224,432,238],'jeans');
  polygon([419,238,425,216,432,210,429,218,422,242],'high');
  polygon([417,238,431,243,429,249,436,256,434,259,414,254,409,251],'black');
  polygon([415,242,427,245,424,250,433,256,411,251],'wind');
  stroke([411,252,434,258,434,256],'paper');
  polygon([414,245,421,248,419,251,412,250],'grey');
  // Perna próxima dobrada sob o computador.
  polygon([485,205,495,217,491,225,484,229,470,231,447,221,442,234,436,242,421,238,425,218,430,203,440,198,450,198,459,201],'black');
  polygon([470,207,460,219,448,215,444,218,434,239,424,235,430,214,439,201,455,201],'jeans');
  polygon([470,227,458,222,444,216,439,220,431,235,437,235,448,222,457,225],'glass');
  stroke([431,235,440,217,452,216,446,214,434,215,426,232],'mid');
  polygon([439,200,454,201,447,211,433,212],'hill');
  // Perfil, óculos e cabelo.
  polygon([452,144,457,137,477,138,482,149,477,163,478,174,465,179,460,170,454,166,452,160,449,159,452,154],'black');
  polygon([453,146,466,142,475,153,474,165,477,169,465,176,461,166,455,164,451,159,454,155],'skin');
  polygon([454,145,459,147,457,155,460,159,457,163,454,162,451,159,453,155],'face');
  stroke([452,153,450,153,450,156,453,156,454,153,456,153,460,152],'ink');
  line(449,153,452,152,'lemon');
  polygon([453,160,457,161,460,157,462,159,462,166,470,168,461,170,459,167,455,166],'bark');
  polygon([449,143,452,137,461,132,471,132,481,136,484,145,483,154,478,165,468,165,462,158,457,155,456,149,451,149],'bark');
  for(let k=0;k<40;k++){
    let angle=Math.PI*.78+rand()*Math.PI*1.26;
    oval(Math.round(466+14*Math.cos(angle)),Math.round(147+12*Math.sin(angle)),int(2,4),int(2,4),'bark')
  }
  for(let [x,y,n] of [[448,143,4],[450,140,4],[453,136,4],[457,134,4],[463,132,5],[469,133,2],[476,135,3]]){
    box(x,y,n,2,'plum');box(x,y,n-1,1,'sienna')
  }
  for(let k=0;k<21;k++)box(int(454,479),int(137,147),int(1,4),1,pick(['ink','twig']));
  box(461,153,4,5,'skin');box(460,153,3,2,'face');dot(462,156,'plum');
  // Jaqueta em blocos de azul e luz refletida.
  polygon([459,166,477,163,484,166,485,171,494,175,498,185,499,203,496,214,498,224,488,228,467,227,452,220,448,211,452,181,456,175,454,171],'black');
  polygon([459,173,480,167,492,176,496,189,496,206,493,215,495,222,483,225,458,220,451,212,451,184],'blue');
  polygon([482,176,493,182,496,198,492,214,495,222,478,223,459,220,461,213,477,205,466,207,482,195,486,186],'glass');
  polygon([460,175,470,181,463,196,478,187,466,202,463,210,455,212,451,200,452,185],'denim');
  polygon([458,165,476,164,483,167,486,175,480,184,461,179,456,172],'glass');
  polygon([457,168,474,167,484,172,479,180,466,178,461,175],'denim');
  stroke([457,173,458,167,474,166,480,168],'lit');
  stroke([463,171,478,173,471,176,476,177],'blue');
  stroke([474,212,487,205,482,210,489,210,480,217,491,217],'blue');
  stroke([460,218,474,222,491,222],'jeans');
  // Cotovelo e dedos
  polygon([453,178,462,180,466,188,463,205,459,215,448,217,428,214,430,206,443,203,447,187],'glass');
  polygon([453,179,459,181,461,190,457,202,461,201,455,211,438,213,430,211,432,205,444,204,448,186],'blue');
  polygon([453,179,458,182,452,193,450,198,454,196,451,203,445,206,437,206,445,203,447,189],'denim');
  stroke([446,195,449,185,453,180,456,179],'lit');
  stroke([430,207,432,205,446,203],'lit');
  box(426,207,6,5,'skin');box(422,206,8,3,'face');box(418,208,7,2,'paper');
  // Notebook aberto, visto de trás
  polygon([390,187,415,188,422,209,444,210,442,214,398,214],'bark');
  polygon([392,189,414,190,420,211,399,211],'lap');
  polygon([392,190,397,191,415,209,407,210,397,206],'wind');
  line(392,188,414,189,'paper');line(391,189,398,211,'paper');
  box(399,211,42,2,'grey');box(421,211,19,1,'wind');box(405,199,4,3,'snow');
  box(406,198,2,1,'ivory');
}
function woman(){
  // Pernas e tênis
  polygon([505,207,519,218,509,230,500,239,487,249,481,256,469,250,472,245,486,226,483,215],'bark');
  polygon([500,221,505,226,494,236,490,238,481,250,472,247,482,234],'hill');
  stroke([476,243,484,233,491,231,497,224],'high');
  polygon([472,244,485,249,481,256,474,258,452,256,452,251,462,249],'black');
  polygon([471,244,478,247,477,252,466,254,454,253,457,250,464,250],'paper');
  box(462,251,12,3,'city');line(453,254,478,256,'snow');
  polygon([510,207,522,216,519,228,504,238,484,243,479,241,480,235,491,226,492,211],'black');
  polygon([493,215,510,221,505,229,486,238,480,237,489,228],'jeans');
  stroke([486,231,493,225,494,219,504,223],'deep');
  polygon([484,233,489,240,483,244,467,245,461,243,462,239,474,238],'ink');
  polygon([479,234,486,238,483,243,465,242,465,240,473,239],'wind');
  box(463,242,21,1,'paper');
  // Rosto voltado para a esquerda, camisa alaranjada.
  polygon([504,149,509,143,526,148,531,164,524,179,511,181,509,175,505,172,504,167,501,165,503,160],'black');
  polygon([505,152,513,150,518,162,520,174,514,178,508,173,505,171,505,167,502,165,505,160],'face');
  polygon([514,152,515,165,509,174,517,180,528,161],'skin');
  line(505,160,507,160,'red');line(504,167,506,168,'red');
  polygon([506,175,517,171,537,175,545,182,550,202,551,216,557,218,556,222,548,224,539,220,532,225,511,228,499,223,496,217,493,203,492,191,496,182],'black');
  polygon([509,175,526,174,539,178,544,185,548,205,547,216,552,218,549,221,537,217,531,223,512,226,501,222,498,214,494,194,496,184],'coat');
  polygon([507,176,510,183,504,189,500,207,495,200,494,189,498,182],'coral');
  stroke([495,199,493,188,497,181,508,176],'ochre');
  polygon([504,207,514,217,528,211,524,216,533,214,529,220,517,225,502,220,500,208],'red');
  polygon([539,181,544,190,547,215,541,215,540,211,536,216,534,200],'red');
  polygon([545,216,551,218,558,218,561,220,559,222,546,222],'skin');
  line(551,218,559,219,'face');
  stroke([499,201,503,206,505,214,514,216],'coral');
  // Cabelo ondulado
  polygon([502,152,504,145,511,140,524,139,532,144,536,152,536,166,541,173,542,184,538,185,540,194,535,201,539,205,532,204,527,211,516,204,511,205,508,197,505,186,509,178,509,167,511,159,508,154,506,158,503,157],'bark');
  polygon([504,150,509,143,519,140,528,142,533,149,528,148,519,145,515,151,510,152,509,158,504,155],'plum');
  polygon([506,152,514,146,522,144,531,148,532,154,524,150,518,152,515,161,511,161],'ink');
  stroke([503,151,505,146,511,141,520,140,524,140],'tile');
  stroke([503,154,506,148,514,143,519,143],'sienna');
  stroke([514,150,510,157,512,164,511,171,516,178,513,190,519,197],'plum');
  stroke([507,154,509,164,508,171,505,177,505,185,507,191,507,197],'red');
  stroke([521,152,526,159,526,169,532,178,532,186,530,192,533,198],'twig');
  stroke([534,159,535,171,541,179,539,188,544,195,541,199],'ink');
  stroke([510,178,509,190,513,196,514,204,519,209],'ink');
}
function duo(){
  oval(500,225,51,5,'black');
  oval(457,226,31,3,'bark');
  man();woman();
  // Garrafa de café com tampa e uma xícara
  box(566,202,9,20,'black');box(567,200,7,6,'bark');
  box(566,205,7,16,'red');box(566,205,3,16,'tile');box(566,205,1,14,'lemon');
  box(567,204,7,1,'grey');box(567,201,1,2,'wind');
  box(554,217,4,6,'paper');box(555,218,3,3,'bark');
  box(557,216,9,8,'ink');box(557,216,9,7,'grey');box(558,216,5,7,'paper');
  box(557,216,9,1,'snow');box(558,216,6,1,'plum');
}
function portrait(){
  reset(600,250);
  box(0,0,w,h,'wall');
  oval(501,149,24,24,'sun');
  cloud(540,163,.48);
  ridge([0,179,471,172,491,182,535,167,555,153,600,155],'peak');
  ridge([0,189,491,185,505,190,557,172,600,170],'mid');
  woman();
  const rows=[];
  for(let y=125;y<197;y++)rows.push(pixels.slice(y*w+483,y*w+555));
  reset(72,72);
  for(let y=0;y<72;y++)pixels.set(rows[y],y*w);
  save(output+'gabriele.png',5);
}
portrait();

function mobile(dark){
  folhas={};
  reset(640,300,dark);heavens(); mountains(); town(); road(); vista();
  // O recorte estreito mostra só a curva da estrada. Prolongamos a ponte
  // até o trecho visível do caminho e cobrimos o fim com a mata do mirante.
  for(let x=268;x<392;x++){
    const y=Math.round(interpolate([268,278,312,280,356,280,391,282],x));
    box(x,y,1,20,'base');
    box(x,y,1,1,'wall');box(x,y+1,1,3,'rock');
    box(x,y+4,1,1,'bark');box(x,y+5,1,1,'shadow');
    if(x%18<11)dot(x,y+2,'lemon');
    if(x%6===0)box(x,y-3,1,3,'hill');
    dot(x,y-3,'grey');
    if(x%24<4)box(x,y+6,1,16,x%24===0?'deep':'ink');
  }
  for(let x=246;x<420;x+=8){
    const y=Math.round(interpolate([246,279,272,290,305,300,344,300,365,279,378,271,396,276,420,290],x));
    foliage(x,y,13,8,['bark','ink','green','teal','leaf'],45);
    if(x>=365)blades(x,y+2,10,['green','leaf','teal','grass']);
  }
  // No celular, a copa nasce na lateral, abaixo do texto.
  if(night)separarLuzes();
  gravarCena('-mobile',512,336,128,36,0);
}
function crown(offset){
  for(let i=0;i<4;i++){
    foliage(w-i*7,offset+20+i*5,28,12,['ink','green','teal','leaf'],91);
    foliage(w-25-i*7,offset+19+i*5,13,6,['plum','coat','coral','gold'],36);
  }
}
landscape(false);landscape(true);
mobile(false);mobile(true);
function mark(){
  reset(22,16);
  for(let y=0;y<6;y++){
    box(10-2*y,2+2*y,5,2,'coat');
    box(17-2*y,2+2*y,5,2,'coat');
  }
  save(output+'marca.png',6);
}
mark();
veiculo(false);veiculo(true);

// Faixa do bilhete. A mesma estrada chega ao litoral.
function litoral(dark) {
  reset(288,60,dark);
  box(0,0,w,h,'sky');
  if(dark) {
    for(let j=0;j<76;j++)dot(int(0,287),int(1,30),pick(['ivory','ray','grey']));
  }
  cloud(83,11,.58);cloud(240,17,.78);
  oval(180,22,15,15,dark?'disc':'sun');
  if(!dark){
    for(let j=0;j<=15;j++) {
      const a=Math.round(Math.sqrt(225-j*j));
      line(180-a,22+j,180+a,22+j,j<7?'coral':'orange')
    }
  }else{
    oval(175,17,3,2,'lemon');oval(184,25,2,3,'lemon')
  }
  box(145,20,26,1,'vapour');box(188,14,24,1,'light');
  cloud(144,29,.54);cloud(210,28,.38);
  bird(128,14,.68);bird(137,11,.42);bird(122,17,.4);
  ridge([0,14,35,24,62,22,97,29,120,34,133,32,159,36,211,36,236,29,250,28,288,21],'rose',1);
  ridge([0,19,25,26,39,24,50,26,80,24,113,32,141,36,231,36,254,30,288,27],'peak',.87);
  ridge([0,27,42,26,103,33,121,36,141,38,223,37,263,32,288,29],'mid',.7);
  for(let x=0;x<103;x+=int(4,7))tower(x,37,int(5,8),int(5,13));
  for(let x=0;x<93;x+=int(8,12))tower(x,39,int(7,12),int(7,16),true,rand()>.55);
  for(let j=0;j<16;j++)grove(int(6,111),int(35,38),int(2,5),true);
  box(0,38,w,12,'water');
  for(let i=0;i<88;i++)box(int(0,287),int(38,48),int(2,10),1,pick(['wind','lit','shadow','peak']));
  for(let i=0;i<28;i++)box(int(166,190),int(38,48),int(2,10),1,pick(['lemon','tile','wall','sun']));
  polygon([133,39,139,29,139,39],'snow');
  polygon([140,39,140,32,145,39],'tile');
  line(139,28,139,40,'ink');box(132,40,14,1,'bark');box(134,41,10,1,'sienna');
  box(0,49,w,11,'ink');box(0,49,w,1,'snow');box(0,50,w,4,'rock');
  box(0,55,w,2,'mid');box(0,57,w,1,'bark');box(0,46,w,1,'grey');
  for(let x=0;x<w;x+=13){box(x,46,1,3,'hill');box(x+3,52,7,1,'wall');box(x+5,58,3,2,'hill')}
  function coqueiro(x,y,lean) {
    const folhas=['bark','green','teal','leaf'];
    for(let j=y;j<56;j++){
      let dx=Math.round(Math.sin((j-y)*.033)*lean);
      box(x+dx,j,3,1,'bark');dot(x+dx+(lean<0?2:0),j,j%5===0?'sienna':'twig')
    }
    for(const [dx,dy] of [[-21,3],[-12,-4],[-6,12],[-16,11],[5,-4],[20,2],[15,13],[7,11]]){
      for(let n=0;n<=16;n++){
        let t=n/16, X=Math.round(x+dx*t), Y=Math.round(y+dy*t-6*Math.sin(t*Math.PI));
        let a=Math.round(Math.sin(t*Math.PI)*5);
        line(X,Y,X-2,Y+a,pick(folhas.slice(0,3)));
        if(n%3)line(X,Y,X,Y+a+1,pick(folhas.slice(0,3)));
        dot(X,Y,pick(folhas.slice(1)));
      }
    }
    oval(x,y,3,2,'ink');
  }
  coqueiro(13,18,-11);coqueiro(254,15,15);coqueiro(281,24,-4);
  for(const x of [0,6,13,238,246,259,271,283,288]){
    const y=int(51,58);
    foliage(x,y,12,6,['bark','ink','green','teal','leaf'],60);
    blades(x,y+1,12,['ink','teal','leaf','grass']);
    for(let j=0;j<6;j++)box(x+int(-6,6),y+int(-1,4),2,1,pick(['gold','coral','coat']));
  }
  save(output+(dark?'litoral-noite':'litoral')+'.png');
}
litoral(false);litoral(true);
