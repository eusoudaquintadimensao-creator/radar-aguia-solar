// Testes estáticos da seção Pulso (CSP, rotas, higiene). Não inventa dados ao vivo.
import { readFile } from 'node:fs/promises';

const html = await readFile('index.html', 'utf8');
const app = await readFile('js/app.js', 'utf8');
const pulso = await readFile('js/pulso.js', 'utf8');
const sw = await readFile('sw.js', 'utf8');
const csp = (html.match(/Content-Security-Policy" content="([^"]+)"/) || [])[1] || '';
let ok = true, n = 0;
const t = (nome, cond, info) => {
  n++;
  if (cond) console.log('OK  ', nome);
  else { ok = false; console.log('FALHA', nome, info ?? ''); }
};

t('CSP default-src none', /default-src 'none'/.test(csp));
t('CSP script-src só self, sem unsafe', /script-src 'self'(;|$)/.test(csp) && !/script-src[^;]*unsafe-(inline|eval)/.test(csp));
t('CSP connect-src inclui Solara Pulso', /connect-src[^;]*https:\/\/solara-pulso\.conhecimento-solar\.workers\.dev/.test(csp), csp);
t('CSP connect-src não é *', !/connect-src[^;]*\*/.test(csp));
t('seção data-pagina=pulso', /data-pagina="pulso"/.test(html));
t('card no Início', /id="ini-pulso"/.test(html) && /id="ini-pulso-card"/.test(html));
t('item no menu Mais', /id="menu-mais"[\s\S]*href="#pulso"/.test(html));
t('link no menu topo', /nav-topo[\s\S]*href="#pulso"/.test(html));
t('botão Abrir o Pulso completo', /Abrir o Pulso completo/.test(html) && /https:\/\/solara-pulso\.conhecimento-solar\.workers\.dev/.test(html));
t('PAGINAS inclui pulso', /PAGINAS = \[[^\]]*['"]pulso['"]/.test(app));
t('SW ras-v2 e js/pulso.js', /VERSAO = 'ras-v2'/.test(sw) && /js\/pulso\.js/.test(sw));
t('API do recorte é /api/resumo', /\/api\/resumo/.test(pulso) && !/innerHTML/.test(pulso));
t('repos só github.com com filtro', /hostname !== 'github.com'/.test(pulso));
t('bloqueados não viram link', /nivel === 'bloqueado'/.test(pulso));
t('textos passam por limpo()', /limpo\(r\.nome\)/.test(pulso) && /limpo\(n\.titulo\)/.test(pulso));

console.log(ok ? `test-pulso: ${n} ok` : `test-pulso: falhou`);
process.exit(ok ? 0 : 1);
