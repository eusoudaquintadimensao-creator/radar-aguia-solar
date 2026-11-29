// Recorte ao vivo do Solara Pulso — só leitura, textos como texto puro, links filtrados.
import { h, $, limpar, limpo, inteiro, compacto, relativo, sparkline, buscar } from './util.js';

export const PULSO_API = 'https://solara-pulso.conhecimento-solar.workers.dev/api/resumo';

function relativoTs(t) {
  if (t == null || t === '') return '';
  const iso = typeof t === 'number' && isFinite(t) ? new Date(t).toISOString() : String(t);
  return relativo(iso);
}

function linkRepo(url) {
  try {
    const u = new URL(String(url || ''));
    if (u.protocol !== 'https:' || u.hostname !== 'github.com' || u.username || u.password) return null;
    if (!/^\/[A-Za-z0-9-]{1,39}\/[A-Za-z0-9._-]{1,100}\/?$/.test(u.pathname)) return null;
    return `https://github.com${u.pathname.replace(/\/$/, '')}`;
  } catch { return null; }
}

function linkHttps(url) {
  try {
    const u = new URL(String(url || ''));
    if (u.protocol !== 'https:' || u.username || u.password) return null;
    return u.href;
  } catch { return null; }
}

export async function carregarPulso(estado) {
  const r = await buscar(PULSO_API, { cacheMin: 2, chave: 'pulso:resumo', timeout: 15000 });
  estado.pulso = r.dados;
  estado.origem.pulso = r.origem;
  return r;
}

export function renderIniPulso(estado) {
  const box = $('#ini-pulso'); if (!box) return;
  limpar(box);
  const d = estado.pulso;
  if (!d || !Array.isArray(d.repos)) {
    box.append(h('li', { class: 'vazio' }, 'Não foi possível carregar agora. Você pode abrir o Pulso completo.'));
    return;
  }
  const itens = d.repos.slice(0, 4);
  if (!itens.length) { box.append(h('li', { class: 'vazio' }, 'Sem projetos no recorte agora.')); return; }
  for (const r of itens) {
    const bloq = r.seguranca && r.seguranca.nivel === 'bloqueado';
    const url = bloq ? null : linkRepo(r.url);
    const nome = limpo(r.nome) || 'projeto';
    const ganho = (r.ganho != null && isFinite(r.ganho) && r.ganho_horas)
      ? `+${inteiro(r.ganho)} ★ em ${inteiro(r.ganho_horas)} h`
      : (r.estrelas != null && isFinite(r.estrelas) ? inteiro(r.estrelas) + ' ★' : '');
    const titulo = url ? h('a', { href: url }, nome) : h('span', {}, nome);
    const extra = bloq ? h('span', { class: 'bloq' }, ' link não exibido') : null;
    box.append(h('li', {}, ganho ? h('time', {}, ganho) : null, titulo, extra));
  }
}

export function renderPaginaPulso(estado) {
  const st = $('#pulso-status'), reposEl = $('#pulso-repos'), newsEl = $('#pulso-news');
  if (!st || !reposEl || !newsEl) return;
  const d = estado.pulso, origem = estado.origem.pulso;
  limpar(reposEl); limpar(newsEl);
  if (!d || !Array.isArray(d.repos) || !Array.isArray(d.noticias)) {
    st.textContent = 'Não foi possível carregar o pulso agora. Abra o Pulso completo ou tente de novo em instantes.';
    reposEl.append(h('p', { class: 'vazio' }, 'Sem dados no momento.'));
    newsEl.append(h('p', { class: 'vazio' }, 'Sem dados no momento.'));
    return;
  }
  const partes = [];
  if (origem === 'rede') partes.push('ao vivo do Solara Pulso');
  else if (origem === 'cache-recente' || origem === 'cache') partes.push('último recorte salvo neste aparelho');
  if (d.geradoEm) partes.push('atualizado ' + relativoTs(d.geradoEm));
  st.textContent = partes.join(' · ') || 'Recorte do Solara Pulso.';

  if (!d.repos.length) reposEl.append(h('p', { class: 'vazio' }, 'Sem projetos no recorte agora.'));
  for (const r of d.repos) {
    const bloq = r.seguranca && r.seguranca.nivel === 'bloqueado';
    const url = bloq ? null : linkRepo(r.url);
    const nivel = r.seguranca && r.seguranca.nivel;
    const selo = nivel === 'cuidado' ? h('span', { class: 'etq' }, 'cuidado') : (bloq ? h('span', { class: 'etq' }, 'bloqueado') : null);
    const ganho = (r.ganho != null && isFinite(r.ganho) && r.ganho_horas)
      ? h('span', {}, h('b', {}, (r.ganho > 0 ? '+' : '') + inteiro(r.ganho)), ` estrelas em ${inteiro(r.ganho_horas)} h`)
      : null;
    const est = r.estrelas != null && isFinite(r.estrelas) ? h('span', {}, h('b', {}, compacto(r.estrelas)), ' estrelas') : null;
    const lang = r.linguagem ? h('span', {}, limpo(r.linguagem)) : null;
    const ritmo = r.ritmo_nome ? h('span', {}, limpo(r.ritmo_nome)) : null;
    const acoes = url
      ? h('div', { class: 'acoes' }, h('a', { href: url }, 'Ver no GitHub ↗'))
      : h('p', { class: 'bloq' }, limpo(r.seguranca && r.seguranca.motivo) || 'Link não exibido.');
    const graf = Array.isArray(r.spark) && r.spark.length > 1 ? sparkline(r.spark, { w: 160, hgt: 36 }) : null;
    reposEl.append(h('article', { class: 'cartao' },
      h('h3', {}, limpo(r.nome) || 'projeto', selo),
      r.descricao ? h('p', {}, limpo(r.descricao)) : null,
      h('div', { class: 'pulso-meta' }, ganho, est, lang, ritmo),
      graf,
      acoes
    ));
  }

  if (!d.noticias.length) newsEl.append(h('p', { class: 'vazio' }, 'Sem notícias no recorte agora.'));
  for (const n of d.noticias) {
    const url = linkHttps(n.url);
    const meta = [n.fonte_nome && limpo(n.fonte_nome), n.dominio && limpo(n.dominio), n.pontos != null && isFinite(n.pontos) ? inteiro(n.pontos) + ' pts' : '', relativoTs(n.criado)].filter(Boolean).join(' · ');
    const corpo = [h('div', { class: 'meta' }, meta), h('h3', {}, limpo(n.titulo) || 'Notícia')];
    newsEl.append(url ? h('a', { class: 'noticia', href: url }, ...corpo) : h('div', { class: 'noticia' }, ...corpo));
  }
}
