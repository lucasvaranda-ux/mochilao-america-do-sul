// Aprendiz: gera aprendiz/mapa/mundo.json (terra e grandes rios, sem fronteiras) a partir do Natural Earth.
// Roda uma vez (o resultado vai para o repositório). Não depende de pacote dentro do repositório:
//   npm install --no-save --prefix /algum/lugar/fora world-atlas@2.0.2
//   curl -o rios.geojson https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_rivers_lake_centerlines.geojson
//   node scripts/aprendiz-mapa.mjs --terra /algum/lugar/fora/node_modules/world-atlas/land-110m.json --rios rios.geojson
// Terra: Natural Earth 1:110m (domínio público), pelo pacote world-atlas 2.0.2. Rios: Natural Earth 1:50m, só os grandes.
// Projeção Equal Earth (a mesma fórmula está em aprendiz/base.js, em U.projeta; o teste confere as duas).
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

// ---------- projeção ----------
const A1 = 1.340264, A2 = -0.081106, A3 = 0.000893, A4 = 0.003796, M = Math.sqrt(3) / 2;
export function equalEarth(lon, lat) {
  const lam = lon * Math.PI / 180, phi = lat * Math.PI / 180;
  const l = Math.asin(M * Math.sin(phi)), l2 = l * l, l6 = l2 * l2 * l2;
  return [lam * Math.cos(l) / (M * (A1 + 3 * A2 * l2 + l6 * (7 * A3 + 9 * A4 * l2))), l * (A1 + A2 * l2 + l6 * (A3 + A4 * l2))];
}
export const LARGURA = 1000;
const XMAX = equalEarth(180, 0)[0], YMAX = equalEarth(0, 90)[1];
export const PROJ = { nome: 'equal-earth', largura: LARGURA, altura: +(2 * YMAX * (LARGURA / 2 / XMAX)).toFixed(2), k: LARGURA / 2 / XMAX, cx: LARGURA / 2, cy: YMAX * (LARGURA / 2 / XMAX) };
/** [lat, lon] -> [x, y] no viewBox do mundo.json */
export function projeta(lat, lon) {
  const [x, y] = equalEarth(lon, lat);
  return [PROJ.cx + PROJ.k * x, PROJ.cy - PROJ.k * y];
}

// ---------- TopoJSON (só o que o land-110m usa) ----------
function arcos(topo) {
  const t = topo.transform;
  return topo.arcs.map(arc => {
    let x = 0, y = 0;
    return arc.map(p => { if (t) { x += p[0]; y += p[1]; return [x * t.scale[0] + t.translate[0], y * t.scale[1] + t.translate[1]]; } return p.slice(0, 2); });
  });
}
function anel(ids, A) {
  const pts = [];
  ids.forEach((i, n) => {
    const a = i < 0 ? A[~i].slice().reverse() : A[i];
    a.forEach((p, k) => { if (n > 0 && k === 0) return; pts.push(p); });
  });
  return pts;
}
function poligonos(geo, A) {
  if (geo.type === 'GeometryCollection') return geo.geometries.flatMap(g => poligonos(g, A));
  if (geo.type === 'Polygon') return [geo.arcs.map(r => anel(r, A))];
  if (geo.type === 'MultiPolygon') return geo.arcs.map(p => p.map(r => anel(r, A)));
  return [];
}

// ---------- simplificação (Douglas-Peucker, no plano projetado) ----------
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  const marca = new Uint8Array(pts.length); marca[0] = marca[pts.length - 1] = 1;
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [a, b] = pilha.pop(); let max = 0, idx = -1;
    const [ax, ay] = pts[a], [bx, by] = pts[b]; const dx = bx - ax, dy = by - ay; const L = Math.hypot(dx, dy);
    for (let i = a + 1; i < b; i++) {
      // anel fechado (a e b no mesmo ponto): vale a distância até o ponto
      const d = L < 1e-9 ? Math.hypot(pts[i][0] - ax, pts[i][1] - ay) : Math.abs(dy * pts[i][0] - dx * pts[i][1] + bx * ay - by * ax) / L;
      if (d > max) { max = d; idx = i; }
    }
    if (max > tol && idx > 0) { marca[idx] = 1; pilha.push([a, idx], [idx, b]); }
  }
  return pts.filter((_, i) => marca[i]);
}
// corta um anel (lon, lat) nas linhas de 180 graus (Sutherland-Hodgman) e põe pontos ao longo do corte,
// para a borda seguir a curva do meridiano depois de projetada
function cortaLado(anel, lado) {
  const dentro = p => lado > 0 ? p[0] <= 180 : p[0] >= -180, x = lado > 0 ? 180 : -180;
  const fora = [];
  for (let i = 0; i < anel.length; i++) {
    const a = anel[i], b = anel[(i + 1) % anel.length];
    const ia = dentro(a), ib = dentro(b);
    const corte = () => { const t = (x - a[0]) / (b[0] - a[0]); return [x, a[1] + t * (b[1] - a[1]), true]; };
    if (ia) fora.push(a);
    if (ia !== ib) fora.push(corte());
  }
  return fora;
}
function corta180(anel) {
  let r = cortaLado(cortaLado(anel, 1), -1);
  const denso = [];
  for (let i = 0; i < r.length; i++) {
    const a = r[i], b = r[(i + 1) % r.length]; denso.push([a[0], a[1]]);
    if (Math.abs(a[0]) === 180 && a[0] === b[0]) { const n = Math.ceil(Math.abs(b[1] - a[1]) / 2); for (let k = 1; k < n; k++) denso.push([a[0], a[1] + (b[1] - a[1]) * k / n]); }
  }
  if (denso.length) denso.push(denso[0].slice());
  return denso;
}
const n1 = v => { const s = (Math.round(v * 10) / 10).toFixed(1).replace(/\.0$/, ''); return s.replace(/^(-?)0\./, '$1.'); };
function caminho(pts, fecha) {
  // coordenadas arredondadas a 0,1 e escritas como deslocamento (l), sem erro acumulado
  const r = pts.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)]);
  const limpo = r.filter((p, i) => i === 0 || p[0] !== r[i - 1][0] || p[1] !== r[i - 1][1]);
  if (limpo.length < 2) return '';
  let d = 'M' + n1(limpo[0][0] / 10) + ' ' + n1(limpo[0][1] / 10) + 'l';
  const partes = [];
  for (let i = 1; i < limpo.length; i++) {
    const dx = (limpo[i][0] - limpo[i - 1][0]) / 10, dy = (limpo[i][1] - limpo[i - 1][1]) / 10;
    const sx = n1(dx), sy = n1(dy);
    partes.push(sx + (sy.startsWith('-') ? '' : ' ') + sy);
  }
  d += partes.join(' ').replace(/ -/g, '-');
  return d + (fecha ? 'z' : '');
}

// rios: nome no Natural Earth -> id e nome em português
const RIOS = {
  nilo: ['Nilo', ['Nile', 'Albert Nile', 'Victoria Nile', 'Bahr el Jebel', 'El Bahr el Abyad', 'El Bahr el Azraq', 'Abay']],
  eufrates: ['Eufrates', ['Euphrates', 'Al Furat', 'Firat']],
  tigre: ['Tigre', ['Tigris']],
  indo: ['Indo', ['Indus']],
  ganges: ['Ganges', ['Ganges']],
  amarelo: ['Rio Amarelo', ['Huang']],
  yangtze: ['Yangtzé', ['Chang Jiang', 'Yangtze', 'Jinsha', 'Tongtian']],
  mekong: ['Mekong', ['Mekong', 'Lancang']],
  amazonas: ['Amazonas', ['Amazonas']],
  sao_francisco: ['São Francisco', ['São  Francisco', 'São Francisco']],
  parana: ['Paraná', ['Paraná']],
  orinoco: ['Orinoco', ['Orinoco']],
  mississippi: ['Mississippi', ['Mississippi']],
  niger: ['Níger', ['Niger']],
  congo: ['Congo', ['Congo', 'Lualaba']],
  zambeze: ['Zambeze', ['Zambezi']],
  danubio: ['Danúbio', ['Danube', 'Donau']],
  reno: ['Reno', ['Rhein', 'Rhine', 'Rhin']],
  volga: ['Volga', ['Volga']]
};

function argumento(nome) { const i = process.argv.indexOf(nome); return i > 0 ? process.argv[i + 1] : null; }

async function principal() {
  const terraArq = argumento('--terra'), riosArq = argumento('--rios');
  if (!terraArq || !riosArq) {
    console.error('uso: node scripts/aprendiz-mapa.mjs --terra <world-atlas/land-110m.json> --rios <ne_50m_rivers_lake_centerlines.geojson> (veja o começo do arquivo)');
    process.exit(2);
  }
  const topo = JSON.parse(await readFile(terraArq, 'utf8'));
  const A = arcos(topo);
  const polis = poligonos(topo.objects.land, A);
  const TOL_TERRA = 0.35, TOL_RIO = 0.5;
  const pedacos = [];
  let pontos = 0;
  for (const p of polis) {
    for (const r of p) {
      if (r.every(([, lat]) => lat < -60)) continue; // sem a Antártida
      // anel que cruza a linha de 180 graus (Rússia, Fiji): desenrola as longitudes e desenha também a cópia
      // do outro lado; o que passa da borda some no recorte do viewBox
      const desen = []; let cruza = false;
      r.forEach(([lon, lat], i) => {
        if (i > 0) { const ant = desen[i - 1][0]; while (lon - ant > 180) { lon -= 360; cruza = true; } while (ant - lon > 180) { lon += 360; cruza = true; } }
        desen.push([lon, lat]);
      });
      let copias = [desen];
      if (cruza) {
        const min = Math.min(...desen.map(p => p[0])), max = Math.max(...desen.map(p => p[0]));
        if (min < -180 && max > 180) throw new Error('anel largo demais');
        copias.push(desen.map(([lo, la]) => [max > 180 ? lo - 360 : lo + 360, la]));
        copias = copias.map(corta180).filter(c => c.length >= 4);
      }
      for (const c of copias) {
        const xy = dp(c.map(([lon, lat]) => projeta(lat, lon)), TOL_TERRA);
        if (xy.length < 4) continue;
        const d = caminho(xy, true); if (d) { pedacos.push(d); pontos += xy.length; }
      }
    }
  }
  const geo = JSON.parse(await readFile(riosArq, 'utf8'));
  const rios = [];
  for (const [id, [nome, nomesNE]] of Object.entries(RIOS)) {
    const linhas = [];
    for (const f of geo.features) {
      if (!nomesNE.includes(f.properties.name)) continue;
      const g = f.geometry; const ls = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
      for (const l of ls) { const xy = dp(l.map(([lon, lat]) => projeta(lat, lon)), TOL_RIO); const d = caminho(xy, false); if (d) linhas.push(d); }
    }
    if (!linhas.length) { console.error('rio sem traço: ' + id); continue; }
    rios.push({ id, nome, d: linhas.join('') });
  }
  const topoY = projeta(84, 0)[1], baseY = projeta(-58, 0)[1];
  const saida = {
    v: 1,
    fonte: { terra: 'Natural Earth 1:110m (domínio público), pelo pacote world-atlas 2.0.2', rios: 'Natural Earth 1:50m, rios e eixos de lagos (domínio público)', url: 'https://www.naturalearthdata.com/' },
    sobre: 'Só terra e grandes rios, sem fronteiras de países e sem a Antártida. Serve para situar, não para medir.',
    proj: { nome: PROJ.nome, largura: PROJ.largura, altura: PROJ.altura, k: +PROJ.k.toFixed(6), cx: PROJ.cx, cy: +PROJ.cy.toFixed(6) },
    viewBox: '0 0 ' + PROJ.largura + ' ' + PROJ.altura,
    recorte: { sobre: 'faixa útil, da latitude 84 à -58', y0: +topoY.toFixed(1), y1: +baseY.toFixed(1) },
    terra: pedacos.join(''),
    rios
  };
  await mkdir(new URL('../aprendiz/mapa/', import.meta.url), { recursive: true });
  const txt = JSON.stringify(saida) + '\n';
  await writeFile(new URL('../aprendiz/mapa/mundo.json', import.meta.url), txt);
  console.log('mundo.json: ' + (txt.length / 1024).toFixed(1) + ' KB, ' + pedacos.length + ' pedaços de terra (' + pontos + ' pontos), ' + rios.length + ' rios');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await principal();
