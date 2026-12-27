// Escudo Antigolpe & Defesa Digital — Radar Águia Solar v2.
// Tudo roda no aparelho: nenhum texto colado sai do navegador.
import { h, $, $$, limpar, num, inteiro, brl, guarda } from './util.js';

const BRASIL = 213e6, MUNDO = 8e9;
const suave = () => matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';

// ---------- ícones SVG ----------
const ICONES = {
  escudo: 'M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5l-8-3z M9 12l2 2 4-4',
  radar: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 12m-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0 M12 12l6-6',
  piramide: 'M12 3 2 20h20L12 3z M7.5 11h9 M5 15.5h14',
  dado: 'M4 4h16v16H4z M8.5 8.5h.01 M15.5 8.5h.01 M12 12h.01 M8.5 15.5h.01 M15.5 15.5h.01',
  livro: 'M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z M4 19a2 2 0 0 1 2-2h13',
  alvo: 'M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0-18 0 M12 12m-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0 M12 12h.01',
  sirene: 'M6 18V11a6 6 0 0 1 12 0v7 M4 18h16 M12 2v2 M3 6l1.5 1 M21 6l-1.5 1'
};
function icone(nome) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  for (const [k, v] of Object.entries({ viewBox: '0 0 24 24', class: 'ea-ic', 'aria-hidden': 'true', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' })) svg.setAttribute(k, v);
  const p = document.createElementNS(NS, 'path'); p.setAttribute('d', ICONES[nome] || ICONES.escudo); svg.append(p);
  return svg;
}

// ================= SCANNER ANTIGOLPE =================
const SINAIS = [
  { id: 'lucro', peso: 28, cat: 'piramide', t: 'Promessa de lucro fixo, garantido ou acima do mercado', porque: 'Nenhum investimento sério garante lucro alto. Quem promete vários % ao mês "garantidos" costuma pagar os antigos com o dinheiro dos novos, ou vai sumir.', re: /(\d+[,.]?\d*\s?%\s?(ao|por|a|\/)\s?(dia|semana|m[eê]s))|garantid|sem risco|risco zero|lucro certo|retorno certo|renda garantida|dobr(a|ar|e) (seu|o) (dinheiro|capital|investimento)|rendimento di[aá]rio|lucro di[aá]rio|ganho garantido/i },
  { id: 'indicacao', peso: 26, cat: 'piramide', t: 'Exige indicar pessoas para ganhar, subir de nível ou sacar', porque: 'Quando o ganho vem de trazer gente nova, e não de um produto ou serviço real, é pirâmide. A matemática garante que a maioria perde.', re: /indiqu|indica[cç][aã]o|indique|convide|convidar|traga (amigos|pessoas|\d)|b[oô]nus por (cada )?indica|rede de (afiliados|marketing)|marketing multin[ií]vel|suba de n[ií]vel|sua rede|cadastre (amigos|pessoas)|ganhe por cada/i },
  { id: 'jogo', peso: 24, cat: 'jogo', t: 'Jogo ou plataforma prometendo "bug", "horário pagante" ou sinais', porque: 'Jogos de azar online são programados para a casa lucrar no longo prazo. "Horário pagante", "bug do tigrinho" e "robô de sinais" não existem: são iscas.', re: /tigrinho|fortune (tiger|ox|rabbit|dragon)|hor[aá]rio pagante|bug (do|da|no)|rob[oô] de sinais|grupo vip|sinais (vip|certos|garantidos)|slots?\b|cassino|apostas? (certas|garantidas)|plataforma pagando|aviator|\bmines\b|roleta/i },
  { id: 'urgencia', peso: 14, cat: 'urgencia', t: 'Urgência extrema, pressão ou ameaça de bloqueio', porque: 'A pressa desliga o pensamento crítico. Golpistas criam medo ("sua conta será bloqueada") ou escassez ("só hoje") para você agir sem conferir.', re: /s[oó] hoje|[uú]ltimas (vagas|horas|unidades)|corra|n[aã]o perca|tempo limitado|agora ou nunca|vagas limitadas|urgente|urg[eê]ncia|imperd[ií]vel|bloquead|bloqueio|ser[aá] cancelad|suspens|expira|prazo final|em \d+ ?(minutos|horas)/i },
  { id: 'taxa', peso: 30, cat: 'taxa', t: 'Pede pagamento antecipado para liberar saque, prêmio, empréstimo ou emprego', porque: 'Cobrar uma taxa antes de liberar dinheiro é o golpe da taxa antecipada. Quem precisa pagar para receber está sendo roubado. Nunca pague para sacar.', re: /taxa (de |para |pra )?(libera|saque|cadastro|desbloqueio|transfer|antecipad)|pagar (a |uma )?taxa|pague (a |uma )?taxa|liberar (o |seu )?(saque|pr[eê]mio|valor|empr[eé]stimo)|desbloquear (o |seu )?saque|imposto (para|pra) (sacar|liberar)|dep[oó]sito (para|pra) (sacar|liberar)|antecipad[oa]/i },
  { id: 'pix', peso: 18, cat: 'pix', t: 'Pede Pix, depósito ou transferência', porque: 'Empresas sérias recebem em conta da própria empresa (CNPJ). Pix para CPF de desconhecido é muito difícil de recuperar depois.', re: /fa[cç]a (o |um )?pix|pix (para|pra)|chave pix|transfira|transfer[eê]ncia para|deposite|dep[oó]sito (na|em|de)|manda(r)? (o )?pix|pague via pix/i },
  { id: 'familiar', peso: 30, cat: 'familiar', t: 'Familiar ou conhecido pedindo dinheiro urgente de número novo', porque: 'É o golpe do WhatsApp clonado ou do falso familiar, hoje até com voz clonada por IA. Confirme por chamada de vídeo ou pela palavra-chave combinada com a família.', re: /troquei de n[uú]mero|n[uú]mero novo|mudei de n[uú]mero|sou eu,? (m[aã]e|pai|filh[oa]|v[oó])|oi,? (m[aã]e|pai|filh[oa]|v[oó])\b|me ajuda com um pix|preciso de um pix|meu celular (quebrou|caiu)|perdi meu celular|consegue me transferir/i },
  { id: 'banco', peso: 22, cat: 'banco', t: 'Falso banco, gerente ou central: pede senha, código, ou manda link/boleto', porque: 'Banco nenhum pede senha, código SMS ou token por telefone ou mensagem, nem manda link para "cancelar compra". Desligue e ligue para o número oficial do cartão.', re: /senha|c[oó]digo (de )?(verifica|sms|seguran|token)|token|seed|frase.?semente|chave privada|gerente (da sua conta|do banco)|central de (atendimento|seguran)|compra (suspeita|n[aã]o reconhecida)|cancelar (a )?compra|atualize (seus )?dados|recadastr|boleto|segunda via|clique (no link|aqui)|acesse o link/i },
  { id: 'emprego', peso: 20, cat: 'emprego', t: 'Falso emprego: "curtir vídeos", tarefas pagas ou renda extra fácil', porque: 'No golpe das tarefas, pagam valores pequenos no início e depois exigem depósitos cada vez maiores para "liberar" o saldo. Trabalho de verdade não cobra para você trabalhar.', re: /curt(ir|a) v[ií]deos|avaliar (produtos|v[ií]deos|aplicativos)|tarefas (online|remotas|pagas)|renda extra|trabalhe (em|de) casa|home office|ganhe (r\$ ?)?\d+ por dia|vaga (dispon[ií]vel|de emprego)|recrutador|miss[oõ]es|completar tarefas/i },
  { id: 'cripto', peso: 18, cat: 'piramide', t: 'Robô, trader ou plataforma de cripto que "opera por você"', porque: '"Robôs de arbitragem", mineração em nuvem e traders milagrosos são fachadas comuns de pirâmides e esquemas Ponzi.', re: /rob[oô] (de |que )?(cripto|investimento|trade)|arbitragem|trader (que )?opera|opera por voc[eê]|gestor de cripto|minera[cç][aã]o em nuvem|token exclusivo|nova moeda|airdrop|staking|copy ?trade/i },
  { id: 'premio', peso: 16, cat: 'taxa', t: 'Prêmio, sorteio ou valor que você "ganhou" sem participar', porque: 'Ninguém ganha um sorteio do qual não participou. Prêmio que exige pagamento para ser liberado é golpe.', re: /voc[eê] (foi sortead|ganhou)|parab[eé]ns,? voc[eê]|sorteio|pr[eê]mio|heran[cç]a|indeniza[cç][aã]o|valores a receber|restitui[cç]/i }
];
const CHECKS = [
  ['lucro', 'Promete lucro fixo ou garantido acima do mercado'],
  ['indicacao', 'Para ganhar ou sacar, é preciso indicar outras pessoas'],
  ['jogo', 'É jogo ou plataforma que promete "bug", "horário pagante" ou sinais VIP'],
  ['urgencia', 'Pressiona com urgência ou ameaça bloquear conta ou benefício'],
  ['taxa', 'Pede Pix antecipado para liberar saque, prêmio, empréstimo ou vaga'],
  ['familiar', 'É "familiar" ou conhecido pedindo dinheiro de um número novo'],
  ['registro', 'A empresa não aparece como autorizada na CVM ou no Banco Central'],
  ['link', 'Veio com link estranho, encurtado ou parecido com o domínio oficial']
];
const CATS = {
  piramide: ['Pirâmide financeira / falso investimento', 'O dinheiro dos novos paga os antigos. Quando entram menos pessoas, o esquema desaba e a maioria perde tudo.'],
  jogo: ['Jogo de azar / plataforma falsa', 'A plataforma é feita para você perder no longo prazo. Ganhos mostrados em prints e vídeos podem ser contas de demonstração ou edição.'],
  taxa: ['Golpe da taxa antecipada / falso prêmio', 'Pedem um pagamento para "liberar" um dinheiro que não existe. Depois da primeira taxa, pedem outra.'],
  familiar: ['Golpe do falso familiar / WhatsApp clonado', 'Criminosos se passam por alguém querido, com pressa e emoção, para você fazer um Pix sem pensar.'],
  banco: ['Falso banco / phishing', 'Imitam o banco para roubar senhas, códigos e o acesso à sua conta, ou para você pagar um boleto falso.'],
  emprego: ['Falso emprego / golpe das tarefas', 'Prometem renda fácil e depois cobram depósitos para "liberar" tarefas e saques.'],
  pix: ['Pedido de Pix suspeito', 'Transferência pedida fora dos canais oficiais é difícil de recuperar.'],
  urgencia: ['Pressão psicológica', 'A urgência é usada para impedir que você verifique a informação.'],
  link: ['Link suspeito', 'O endereço não parece ser o oficial e pode levar a uma página falsa que rouba seus dados.'],
  indefinido: ['Nenhum padrão clássico identificado', 'Isso não garante que seja seguro. Confira sempre quem está do outro lado por um canal oficial.']
};
const ENCURTADORES = /(^|\.)(bit\.ly|tinyurl\.com|cutt\.ly|is\.gd|t\.co|goo\.gl|encurtador\.com\.br|shorturl\.at|rb\.gy|ow\.ly|rebrand\.ly|abre\.ai|encurta\.net)$/i;
const MARCAS = ['caixa', 'itau', 'bradesco', 'santander', 'nubank', 'bancodobrasil', 'mercadopago', 'picpay', 'correios', 'receita', 'whatsapp', 'detran', 'serasa'];
function analisarLinks(txt) {
  const urls = txt.match(/(https?:\/\/[^\s]+|www\.[^\s]+|\b[a-z0-9-]+\.(?:com|net|org|xyz|top|site|online|click|shop|vip|bet|live|app|info|biz|icu|cc|tk|ml)(?:\.[a-z]{2})?(?:\/[^\s]*)?)/gi) || [];
  const alertas = [];
  for (const bruto of urls.slice(0, 10)) {
    const host = bruto.replace(/^https?:\/\//i, '').split(/[\/?#]/)[0].toLowerCase();
    const motivos = [];
    if (/^http:\/\//i.test(bruto)) motivos.push('usa http sem cadeado');
    if (ENCURTADORES.test(host)) motivos.push('é link encurtado, que esconde o destino real');
    if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) motivos.push('usa número de IP no lugar de domínio');
    if (host.includes('xn--')) motivos.push('usa caracteres disfarçados (punycode)');
    if (/\.(xyz|top|click|vip|bet|icu|tk|ml|shop|online|live)$/.test(host)) motivos.push('usa terminação incomum para empresas sérias');
    if ((host.match(/-/g) || []).length >= 2) motivos.push('tem muitos hífens, comum em domínios falsos');
    const marca = MARCAS.find(m => host.replace(/[^a-z]/g, '').includes(m));
    if (marca && !new RegExp('^(www\\.)?' + marca + '\\.com(\\.br)?$').test(host)) motivos.push('usa o nome "' + marca + '" fora do domínio oficial');
    if (motivos.length) alertas.push({ host, motivos });
  }
  return { urls, alertas };
}
function nivelDe(score) {
  if (score >= 75) return ['golpe', 'GOLPE CLÁSSICO', 'Não envie dinheiro, não clique e não passe códigos. Bloqueie o contato.'];
  if (score >= 45) return ['alto', 'ALTO RISCO', 'Pare agora. Não pague nada antes de confirmar por um canal oficial.'];
  if (score >= 20) return ['atencao', 'ATENÇÃO', 'Há sinais de alerta. Verifique com calma antes de qualquer decisão.'];
  return ['seguro', 'SEM SINAIS CLÁSSICOS', 'Nenhum sinal clássico encontrado. Isso NÃO garante que é seguro: confirme sempre pelos canais oficiais.'];
}
const PASSOS = {
  golpe: ['Não responda, não clique em links e não faça nenhum Pix.', 'Bloqueie e denuncie o contato no próprio aplicativo (WhatsApp, Instagram, Telegram).', 'Se já pagou, abra o app do banco e peça o MED (Mecanismo Especial de Devolução) imediatamente. Veja o Protocolo dos 30 minutos abaixo.', 'Guarde prints da conversa, do comprovante e do perfil.'],
  alto: ['Não pague nada e não passe senhas ou códigos.', 'Confirme por um canal oficial: ligue para o número do verso do cartão ou fale com a pessoa por vídeo.', 'Pesquise o nome da empresa seguido da palavra "golpe" e consulte a CVM e o Banco Central.', 'Converse com alguém de confiança antes de decidir.'],
  atencao: ['Respire e não decida com pressa.', 'Confira se a empresa é autorizada nos sites oficiais da CVM e do Banco Central.', 'Desconfie de qualquer pedido de pagamento antecipado.'],
  seguro: ['Mesmo assim, nunca compartilhe senhas, códigos SMS ou frases-semente.', 'Confirme pedidos de dinheiro diretamente com a pessoa, por chamada de vídeo.', 'Na dúvida, não pague.']
};

function medidorHUD(score, nivel) {
  const NS = 'http://www.w3.org/2000/svg';
  const wrap = h('div', { class: 'ea-gauge ' + nivel, role: 'img', 'aria-label': 'Risco ' + score + ' de 100' });
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 200 120');
  const arco = cls => { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', 'M20 105 A80 80 0 0 1 180 105'); p.setAttribute('class', cls); return p; };
  const L = Math.PI * 80;
  const valor = arco('ea-gauge-valor'); valor.setAttribute('stroke-dasharray', (L * score / 100).toFixed(1) + ' ' + L.toFixed(1));
  svg.append(arco('ea-gauge-fundo'), valor);
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * (1 - i / 10), l = document.createElementNS(NS, 'line');
    l.setAttribute('x1', (100 + 88 * Math.cos(a)).toFixed(1)); l.setAttribute('y1', (105 - 88 * Math.sin(a)).toFixed(1));
    l.setAttribute('x2', (100 + 94 * Math.cos(a)).toFixed(1)); l.setAttribute('y2', (105 - 94 * Math.sin(a)).toFixed(1));
    l.setAttribute('class', 'ea-gauge-tick'); svg.append(l);
  }
  const b = h('b', {}, '0');
  wrap.append(svg, h('div', { class: 'ea-gauge-num' }, b, h('small', {}, '/ 100')));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) b.textContent = score;
  else { const t0 = performance.now(); const passo = t => { const p = Math.min(1, (t - t0) / 900); b.textContent = Math.round(score * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); }; requestAnimationFrame(passo); }
  return wrap;
}

function montarScanner() {
  const checks = limpar($('#ea-checks'));
  for (const [id, t] of CHECKS) checks.append(h('label', {}, h('input', { type: 'checkbox', 'data-ea': id }), h('span', {}, t)));
  $('#ea-limpar').onclick = () => { $('#ea-texto').value = ''; $$('#ea-checks input').forEach(i => { i.checked = false; }); limpar($('#ea-res')); };
  $('#ea-analisar').onclick = () => {
    const txt = $('#ea-texto').value.slice(0, 5000);
    const marc = new Set($$('#ea-checks input').filter(i => i.checked).map(i => i.dataset.ea));
    if (!txt.trim() && !marc.size) { limpar($('#ea-res')).append(h('div', { class: 'ea-vazio' }, 'Cole uma mensagem, oferta ou link, ou marque os sinais que você percebeu.')); return; }
    const achados = new Map();
    for (const s of SINAIS) if (s.re.test(txt)) achados.set(s.id, s);
    for (const id of marc) {
      if (id === 'registro') { achados.set('registro', { id, peso: 22, cat: 'piramide', t: 'Empresa sem registro confirmado na CVM ou no Banco Central', porque: 'Quem oferece investimento ao público no Brasil precisa de autorização. Sem registro, não há fiscalização nem proteção.' }); continue; }
      if (id === 'link') { if (!achados.has('link')) achados.set('link', { id, peso: 16, cat: 'link', t: 'Link estranho, encurtado ou parecido com o oficial', porque: 'Links falsos levam a páginas clonadas que roubam senhas e dados do cartão.' }); continue; }
      if (!achados.has(id)) { const s = SINAIS.find(x => x.id === id); if (s) achados.set(id, s); }
    }
    const links = analisarLinks(txt);
    if (links.alertas.length && !achados.has('link')) achados.set('link', { id: 'link', peso: 16, cat: 'link', t: 'Link com domínio estranho', porque: links.alertas.map(a => a.host + ': ' + a.motivos.join('; ')).join(' · ') });
    const lista = [...achados.values()];
    let score = lista.reduce((s, x) => s + x.peso, 0);
    if (lista.length >= 3) score += 8;
    score = Math.min(100, score);
    if (!lista.length) score = txt.trim() ? 6 : 0;
    const [nv, rotulo, resumo] = nivelDe(score);
    const principal = [...lista].sort((a, b) => b.peso - a.peso)[0];
    const cat = CATS[principal ? principal.cat : 'indefinido'];
    const cats = [...new Set(lista.map(x => x.cat))].map(c => CATS[c][0]);
    const res = limpar($('#ea-res'));
    res.append(h('div', { class: 'ea-resultado ' + nv },
      h('div', { class: 'ea-res-topo' }, medidorHUD(score, nv),
        h('div', { class: 'ea-res-txt' }, h('span', { class: 'ea-selo ' + nv }, rotulo), h('p', { class: 'ea-cat' }, cat[0]), h('p', {}, resumo))),
      h('div', { class: 'ea-bloco' }, h('h4', {}, 'Por que isso é perigoso'), h('p', {}, cat[1]),
        lista.length ? h('ul', { class: 'ea-sinais' }, lista.map(x => h('li', {}, h('b', {}, x.t), h('span', {}, x.porque)))) : null,
        cats.length > 1 ? h('p', { class: 'ea-nota' }, 'Padrões encontrados: ' + cats.join(' · ')) : null,
        links.urls.length ? h('p', { class: 'ea-nota' }, links.urls.length + ' link(s) no texto' + (links.alertas.length ? ', ' + links.alertas.length + ' com alerta' : ', nenhum com alerta automático. Confira o endereço letra por letra') + '.') : null),
      h('div', { class: 'ea-bloco' }, h('h4', {}, 'O que fazer agora'), h('ol', { class: 'ea-passos' }, PASSOS[nv].map(p => h('li', {}, p)))),
      h('p', { class: 'ea-nota' }, 'Análise feita no seu aparelho: o texto não é enviado a nenhum servidor. Nenhum detector é perfeito. Consulte: ',
        h('a', { href: 'https://www.gov.br/cvm/pt-br/assuntos/regulados/consultas-por-participante' }, 'autorizados na CVM'), ' · ',
        h('a', { href: 'https://www.bcb.gov.br/estabilidadefinanceira/encontreinstituicao' }, 'Banco Central'), ' · ',
        h('a', { href: 'https://www.gov.br/cvm/pt-br/assuntos/protecao/alertas' }, 'alertas da CVM'))));
    res.scrollIntoView({ behavior: suave(), block: 'nearest' });
  };
}

// ================= SIMULADOR MATEMÁTICO =================
function fmtGrande(x) {
  if (x >= 1e12) return num(x / 1e12, 1) + ' trilhões';
  if (x >= 1e9) return num(x / 1e9, 1) + ' bilhões';
  if (x >= 1e6) return num(x / 1e6, 1) + ' milhões';
  return inteiro(x);
}
function montarPiramide() {
  const rEl = $('#ea-pir-r'), vEl = $('#ea-pir-v');
  const calc = () => {
    const r = +rEl.value, v = Math.max(0, +vEl.value || 0);
    $('#ea-pir-r-val').textContent = r;
    const linhas = []; let total = 0, nivelBR = null, nivelMU = null, n = 0, pessoas = 1;
    while (n <= 40) {
      total += pessoas;
      linhas.push({ n, pessoas, total });
      if (nivelBR == null && total > BRASIL) nivelBR = n;
      if (total > MUNDO) { nivelMU = n; break; }
      pessoas *= r; n++;
    }
    const ultimo = linhas.at(-1);
    const pctBase = ultimo.pessoas / ultimo.total * 100;
    const limite = (r - 1) / r * 100;
    limpar($('#ea-pir-resumo')).append(
      h('div', { class: 'ea-kpi' }, h('b', {}, nivelBR == null ? '—' : 'Nível ' + nivelBR), h('span', {}, 'para passar a população do Brasil (~213 milhões)')),
      h('div', { class: 'ea-kpi' }, h('b', {}, nivelMU == null ? '—' : 'Nível ' + nivelMU), h('span', {}, 'para passar a população do mundo (~8 bilhões)')),
      h('div', { class: 'ea-kpi alerta' }, h('b', {}, num(pctBase, 1) + '%'), h('span', {}, 'dos participantes ficam no último nível, sem mais ninguém para recrutar')),
      h('div', { class: 'ea-kpi alerta' }, h('b', {}, '~' + num(limite, 0) + '%'), h('span', {}, 'é a fatia da base quando a pirâmide cresce com ' + r + ' indicados por pessoa: essa parte perde')));
    const tab = limpar($('#ea-pir-tab'));
    tab.append(h('thead', {}, h('tr', {}, ['Nível', 'Pessoas no nível', 'Total acumulado', 'Dinheiro que entrou', ''].map(x => h('th', {}, x)))));
    const max = Math.log10(ultimo.pessoas + 1) || 1;
    tab.append(h('tbody', {}, linhas.map((l, k) => {
      const barra = h('i'); barra.style.width = Math.max(2, Math.log10(l.pessoas + 1) / max * 100) + '%';
      const marca = l.n === nivelMU ? ' · passa o mundo' : l.n === nivelBR ? ' · passa o Brasil' : '';
      return h('tr', { class: k === linhas.length - 1 ? 'base' : '' }, h('td', {}, l.n === 0 ? 'Topo' : String(l.n)), h('td', {}, fmtGrande(l.pessoas) + marca), h('td', {}, fmtGrande(l.total)), h('td', {}, brl(l.total * v, 0)), h('td', { class: 'ea-bar-cel' }, h('span', { class: 'ea-bar' }, barra)));
    })));
    $('#ea-pir-txt').textContent = 'Cada pessoa precisa trazer ' + r + ' novas. No nível ' + ultimo.n + ', só esse nível teria ' + fmtGrande(ultimo.pessoas) + ' pessoas, que precisariam de ' + fmtGrande(ultimo.pessoas * r) + ' novas para receber. Não existe gente suficiente: por isso a base, onde está a maioria, perde o dinheiro.';
  };
  rEl.addEventListener('input', calc); vEl.addEventListener('input', calc); calc();
}

function montarJogos() {
  const bancaEl = $('#ea-jg-banca'), apostaEl = $('#ea-jg-aposta'), rodEl = $('#ea-jg-rod'), rtpEl = $('#ea-jg-rtp');
  const rodar = () => {
    const banca = Math.max(1, +bancaEl.value || 100), aposta = Math.max(0.1, Math.min(banca, +apostaEl.value || 2));
    const rodadas = Math.min(2000, Math.max(10, Math.round(+rodEl.value || 300))), rtp = (+rtpEl.value) / 100;
    $('#ea-jg-rtp-val').textContent = num(rtp * 100, 0) + '%';
    const mult = [0.5, 2, 10, 50], pesos = [0.62, 0.30, 0.07, 0.01], pPremio = 0.30;
    const mediaPremio = pesos.reduce((s, p, i) => s + p * mult[i], 0) * pPremio;
    const escala = rtp / mediaPremio;
    const sims = 300, caminhos = []; let somaFinal = 0, zerados = 0;
    for (let s = 0; s < sims; s++) {
      let saldo = banca; const caminho = [saldo];
      for (let k = 1; k <= rodadas; k++) {
        if (saldo >= aposta) {
          saldo -= aposta;
          if (Math.random() < pPremio) { let x = Math.random(), idx = 0; for (let i = 0; i < pesos.length; i++) { idx = i; x -= pesos[i]; if (x <= 0) break; } saldo += aposta * mult[idx] * escala; }
        }
        if (s < 12) caminho.push(saldo);
      }
      if (s < 12) caminhos.push(caminho);
      somaFinal += saldo; if (saldo < aposta) zerados++;
    }
    const media = somaFinal / sims;
    const esperado = Math.max(0, banca - rodadas * aposta * (1 - rtp));
    limpar($('#ea-jg-resumo')).append(
      h('div', { class: 'ea-kpi' }, h('b', {}, brl(banca, 0)), h('span', {}, 'banca inicial (fictícia)')),
      h('div', { class: 'ea-kpi alerta' }, h('b', {}, brl(media, 0)), h('span', {}, 'saldo médio depois de ' + inteiro(rodadas) + ' rodadas (300 simulações)')),
      h('div', { class: 'ea-kpi alerta' }, h('b', {}, num(zerados / sims * 100, 0) + '%'), h('span', {}, 'das simulações terminaram sem saldo para continuar')),
      h('div', { class: 'ea-kpi' }, h('b', {}, num((1 - rtp) * 100, 0) + '%'), h('span', {}, 'vantagem da casa em cada aposta (100% − RTP)')));
    desenharLinhas($('#ea-jg-graf'), caminhos, banca, rodadas);
    $('#ea-jg-txt').textContent = 'Com RTP de ' + num(rtp * 100, 0) + '%, a cada R$ 100 apostados a plataforma devolve, em média, R$ ' + num(rtp * 100, 0) + '. Depois de ' + inteiro(rodadas) + ' apostas de ' + brl(aposta) + ', o saldo esperado fica perto de ' + brl(esperado, 0) + '. Alguns caminhos sobem no começo (é isso que os vídeos mostram), mas a tendência de longo prazo é descer.';
  };
  for (const el of [bancaEl, apostaEl, rodEl, rtpEl]) el.addEventListener('input', rodar);
  $('#ea-jg-rodar').onclick = rodar;
  rodar();
}
function desenharLinhas(el, caminhos, banca, rodadas) {
  const NS = 'http://www.w3.org/2000/svg', W = 600, H = 240, m = 10;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('class', 'ea-linhas'); svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', 'Simulação de saldo em jogo de azar');
  const max = Math.max(banca * 1.5, ...caminhos.flat()) || 1;
  const X = k => m + k / rodadas * (W - 2 * m), Y = v => H - m - v / max * (H - 2 * m);
  const base = document.createElementNS(NS, 'line');
  base.setAttribute('x1', m); base.setAttribute('x2', W - m); base.setAttribute('y1', Y(banca).toFixed(1)); base.setAttribute('y2', Y(banca).toFixed(1)); base.setAttribute('class', 'ea-linha-base'); svg.append(base);
  caminhos.forEach((c, i) => { const p = document.createElementNS(NS, 'polyline'); p.setAttribute('points', c.map((v, k) => X(k).toFixed(1) + ',' + Y(v).toFixed(1)).join(' ')); p.setAttribute('class', 'ea-linha' + (i === 0 ? ' destaque' : '')); svg.append(p); });
  limpar(el).append(svg);
}

// ================= QUIZ =================
const QUIZ = [
  { c: 'Uma mensagem diz: "Invista R$ 500 e receba 3% ao dia, garantido por contrato. Vagas só até hoje!"', o: ['Aproveito logo, antes que as vagas acabem', 'Desconfio: lucro garantido alto + urgência são sinais clássicos de golpe', 'Invisto pouco, só para testar'], ok: 1, g: 'Ganância + urgência', e: 'Retorno garantido muito acima do mercado não existe. A pressa serve para você não pesquisar. Testar com pouco também é arriscado: muitos golpes pagam o primeiro "lucro" para ganhar confiança.' },
  { c: 'Um grupo promete: "Ganhe R$ 200 por cada amigo que entrar. Monte sua rede e suba de nível."', o: ['Entro e chamo meus amigos', 'É pirâmide: o ganho vem de trazer pessoas, não de um produto real', 'Entro, se for uma empresa conhecida'], ok: 1, g: 'Pertencimento + ganância', e: 'Quando o dinheiro depende de indicar gente nova, é pirâmide. A matemática faz a maioria, que está na base, perder.' },
  { c: 'Um influenciador mostra prints de ganhos no "jogo do tigrinho" e vende um grupo VIP com "horários pagantes".', o: ['Compro o grupo VIP', 'Ignoro: jogos são programados para a casa ganhar, e prints podem ser falsos ou de contas demo', 'Assisto mais vídeos para aprender a estratégia'], ok: 1, g: 'Prova social + ganância', e: 'Não existe horário pagante. Influenciadores podem receber para divulgar ou usar contas de demonstração. O grupo VIP ganha com a sua mensalidade, não com o jogo.' },
  { c: '"Oi mãe, troquei de número. Preciso pagar um boleto hoje, pode fazer um Pix? Te explico depois."', o: ['Faço o Pix, é meu filho', 'Ligo para o número antigo dele ou faço chamada de vídeo antes de qualquer coisa', 'Pergunto o valor e faço o Pix'], ok: 1, g: 'Amor + urgência', e: 'Golpe do falso familiar. Confirme sempre por outro canal: ligação ou vídeo para o número conhecido, ou a palavra-chave combinada na família.' },
  { c: 'Ligam dizendo ser da central de segurança do banco: "Detectamos uma compra suspeita. Passe o código que chegou por SMS para cancelar."', o: ['Passo o código para cancelar a compra', 'Desligo e ligo eu mesmo para o número oficial no verso do cartão', 'Peço o nome do atendente e passo o código'], ok: 1, g: 'Medo + autoridade', e: 'Banco nenhum pede código, senha ou token. O código SMS autoriza operações. Desligue e use o canal oficial.' },
  { c: 'Você ganhou num jogo online, mas para sacar pedem uma "taxa de liberação de R$ 300".', o: ['Pago a taxa para receber o prêmio', 'Não pago: cobrar para liberar saque é golpe, e depois virão novas taxas', 'Pago metade para negociar'], ok: 1, g: 'Esperança de recuperar', e: 'É o golpe da taxa antecipada. O saldo mostrado na tela pode ser falso. Nunca pague para receber.' },
  { c: 'Vaga de "renda extra": curtir vídeos por R$ 50 cada. Depois de você pagar R$ 80, pedem R$ 600 para liberar tarefas melhores.', o: ['Pago, já investi R$ 80', 'Paro agora: trabalho de verdade não cobra para trabalhar', 'Pago e tento sacar depois'], ok: 1, g: 'Custo afundado', e: 'Golpe das tarefas. Ter pago antes não é motivo para pagar mais: pare e registre a ocorrência.' },
  { c: 'Você caiu num golpe do Pix. Alguém comenta: "Sou hacker e recupero seu dinheiro, só pague R$ 400 adiantado."', o: ['Pago, quero meu dinheiro de volta', 'Não pago: é o segundo golpe, o dos falsos recuperadores', 'Peço garantia e pago'], ok: 1, g: 'Desespero', e: 'Falsos recuperadores procuram vítimas em comentários e redes sociais. A recuperação oficial é pelo MED do banco e pelas autoridades, sem taxa antecipada.' }
];
function nivelBlindagem(acertos, total) {
  const p = acertos / total;
  if (p === 1) return ['Águia Blindada', '🛡🛡🛡'];
  if (p >= 0.75) return ['Blindagem Forte', '🛡🛡'];
  if (p >= 0.5) return ['Blindagem em Treino', '🛡'];
  return ['Atenção: revise a biblioteca', '⚠'];
}
function montarQuiz() {
  const area = $('#ea-quiz'); let i = 0, acertos = 0, respondida = false;
  const mostrarMelhor = () => {
    const m = guarda.ler('escudo.quiz', null);
    const nome = m ? nivelBlindagem(m.acertos, QUIZ.length)[0] : '';
    $('#ea-quiz-melhor').textContent = m ? 'Melhor resultado: ' + m.acertos + '/' + QUIZ.length + ' · ' + nome : 'Ainda não treinado';
    $('#ea-blindagem').textContent = m ? nivelBlindagem(m.acertos, QUIZ.length)[1] + ' Nível de Blindagem: ' + nome : 'Nível de Blindagem: ainda não treinado';
  };
  const render = () => {
    limpar(area); respondida = false;
    if (i >= QUIZ.length) {
      const [nome, ic] = nivelBlindagem(acertos, QUIZ.length);
      const ant = guarda.ler('escudo.quiz', null);
      if (!ant || acertos >= ant.acertos) guarda.gravar('escudo.quiz', { acertos, em: new Date().toISOString() });
      mostrarMelhor();
      area.append(h('div', { class: 'ea-quiz-fim' }, h('div', { class: 'ea-badge-grande' }, ic), h('h4', {}, nome), h('p', {}, 'Você acertou ' + acertos + ' de ' + QUIZ.length + ' situações.'),
        h('p', { class: 'ea-nota' }, acertos === QUIZ.length ? 'Excelente! Você reconhece os gatilhos dos golpes mais comuns.' : 'Releia as explicações e a Biblioteca de Defesa e treine de novo. Reconhecer o golpe antes é a melhor proteção.'),
        h('button', { type: 'button', class: 'btn ouro-btn', onclick: () => { i = 0; acertos = 0; render(); } }, 'Treinar de novo')));
      return;
    }
    const q = QUIZ[i];
    const prog = h('div', { class: 'ea-prog' }, h('i')); prog.firstChild.style.width = (i / QUIZ.length * 100) + '%';
    const ops = h('div', { class: 'ea-ops' });
    const fb = h('div', { class: 'ea-fb', 'aria-live': 'polite' });
    q.o.forEach((o, k) => ops.append(h('button', { type: 'button', class: 'ea-op', onclick: ev => {
      if (respondida) return; respondida = true;
      const certo = k === q.ok; if (certo) acertos++;
      [...ops.children].forEach((b, j) => { b.disabled = true; if (j === q.ok) b.classList.add('certa'); });
      if (!certo) ev.currentTarget.classList.add('errada');
      fb.className = 'ea-fb ' + (certo ? 'ok' : 'nok');
      limpar(fb).append(h('b', {}, certo ? '✔ Boa decisão!' : '✖ Cuidado: essa escolha cairia no golpe.'), h('p', {}, h('span', { class: 'ea-gatilho' }, 'Gatilho usado: ' + q.g), ' — ' + q.e),
        h('button', { type: 'button', class: 'btn ouro-btn', onclick: () => { i++; render(); } }, i + 1 < QUIZ.length ? 'Próxima situação →' : 'Ver meu nível →'));
    } }, o)));
    area.append(h('p', { class: 'ea-quiz-n' }, 'Situação ' + (i + 1) + ' de ' + QUIZ.length + ' · Acertos: ' + acertos), prog, h('p', { class: 'ea-quiz-caso' }, q.c), ops, fb);
  };
  mostrarMelhor(); render();
}

// ================= PROTOCOLO =================
function montarProtocolo() {
  const itens = $$('#ea-protocolo input[type=checkbox]');
  const salvos = guarda.ler('escudo.protocolo', []);
  const atualizar = () => { $('#ea-prot-prog').textContent = itens.filter(x => x.checked).length + ' de ' + itens.length + ' passos concluídos'; };
  itens.forEach((c, k) => { c.checked = !!salvos[k]; c.addEventListener('change', () => { guarda.gravar('escudo.protocolo', itens.map(x => x.checked)); atualizar(); }); });
  atualizar();
  $('#ea-prot-reset').onclick = () => { itens.forEach(c => { c.checked = false; }); guarda.apagar('escudo.protocolo'); atualizar(); };
}

function montarNav() {
  const botoes = $$('#escudo [data-ea-ir]');
  botoes.forEach(b => b.addEventListener('click', () => {
    const alvo = document.getElementById(b.dataset.eaIr); if (!alvo) return;
    botoes.forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    alvo.scrollIntoView({ behavior: suave(), block: 'start' });
  }));
  $$('[data-ea-modo]').forEach(b => b.addEventListener('click', () => {
    $$('[data-ea-modo]').forEach(x => x.setAttribute('aria-selected', String(x === b)));
    $('#ea-modo-piramide').hidden = b.dataset.eaModo !== 'piramide';
    $('#ea-modo-jogos').hidden = b.dataset.eaModo !== 'jogos';
  }));
  $$('#escudo [data-ea-icone]').forEach(el => el.prepend(icone(el.dataset.eaIcone)));
  $$('.ea-ini-icone').forEach(el => el.append(icone('escudo')));
}

let iniciado = false;
export function iniciarEscudo() {
  if (iniciado || !$('#escudo')) return; iniciado = true;
  try { montarNav(); montarScanner(); montarPiramide(); montarJogos(); montarQuiz(); montarProtocolo(); }
  catch (e) { console.error('Escudo Antigolpe', e); }
}
