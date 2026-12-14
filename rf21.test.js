// Execute da raiz do projeto com node --test rf21.test.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const LP = { SUPABASE: { url: 'teste', key: 'teste' }, icon: () => '', render() {} };
const context = vm.createContext({ window: { LP, supabase: { createClient: () => ({}) } } });
for (const file of ['data', 'store', 'views-user', 'views-manager']) {
  vm.runInContext(fs.readFileSync('app/js/' + file + '.js', 'utf8'), context, { filename: file });
}
const carteira = { id: 'C', nome: 'Carteira', categoria: 'outros', local: 'CI',
  entrada: '2026-08-01T09:00', status: 'devolvido', devolucao: { em: '2026-12-12T23:59:59.999' } };
const bolsa = { id: 'B', nome: 'Bolsa', categoria: 'roupas', local: 'CI',
  entrada: '2026-12-12T00:00', status: 'destinado', destinacao: { em: '2026-12-13T00:00' } };
const dia = { filtroPeriodo: 'personalizado', de: '2026-12-12', ate: '2026-12-12' };
const itens = [carteira, bolsa];
function ids(movimento, periodo = dia) {
  return LP.movimentacoes(itens, { ...periodo, movimento }).map(i => i.id).join('');
}

test('Inclui o último instante do dia e exclui a meia-noite seguinte', () => {
  assert.equal(ids('saida'), 'C');
  assert.equal(ids('entrada'), 'B');
  assert.equal(ids(''), 'CB');
  assert.equal(ids('saida', { ...dia, de: '2026-12-14' }), '');
});

test('Saídas recentes incluem entregas antigas no cadastro e destinações', () => {
  const em = new Date(Date.now() - LP.DAY).toISOString();
  const filtro = { movimento: 'saida', filtroPeriodo: '7' };
  for (const tipo of ['doacao', 'descarte', 'reaproveitamento']) {
    const lista = [{ ...bolsa, destinacao: { tipo, em } }, { ...carteira, devolucao: { em } }];
    assert.equal(LP.movimentacoes(lista, filtro).length, 2);
  }
  for (const status of ['abandonado', 'disponivel', 'solicitado']) {
    assert.equal(LP.movimentacoes([{ status, entrada: em }], filtro).length, 0);
  }
});

test('Uma linha por item e ordenação pela data aplicável', () => {
  const lista = LP.movimentacoes(itens, { ...dia, ate: '2026-12-13' });
  assert.equal(lista.length, 2);
  assert.equal(lista[1].movimentoEm, bolsa.destinacao.em);
  assert.equal(LP.movimentacoes([bolsa], dia)[0].movimentoEm, bolsa.entrada);
  assert.equal(carteira.movimentoEm, undefined);
  for (const [ordem, esperado] of Object.entries({ recentes: 'BC', antigos: 'CB', nome: 'BC' })) {
    assert.equal(LP.ordenarItens(lista, ordem, { campoData: 'movimentoEm' }).map(i => i.id).join(''), esperado);
  }
});

test('Painel combina busca, categoria, status, datas e limpeza', () => {
  Object.assign(LP.store.state, { itens, sessao: { perfil: 'gestor', nome: 'Teste' } });
  Object.assign(LP.gui, dia, { movimento: 'saida', filtroStatus: 'devolvido', filtroCat: 'outros', busca: 'cart' });
  const html = LP.views.g_itens();
  assert.match(html, /Carteira/);
  assert.doesNotMatch(html, /Bolsa/);
  assert.match(html, /data-label="Saída">12.12.2026/);
  LP.inputs['g-de']({ value: '2026-12-14' });
  assert.match(LP.views.g_itens(), /role="alert"/);
  LP.actions['g-limpar-filtros']();
  assert.equal(LP.gui.movimento + LP.gui.de + LP.gui.ate + LP.gui.filtroPeriodo, '');
  assert.match(LP.views.g_itens(), /Bolsa/);
});
