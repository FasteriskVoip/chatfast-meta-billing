import { describe, expect, it, vi } from 'vitest';
import { criarDashboardService } from '../../server/services/dashboard.service.js';
import { CID_A, ConsumoMemoria, RepoMemoria } from '../fakes.js';

async function resumo(taxi: boolean, custo?: 'meta') {
  const repo = new RepoMemoria();
  const consumo = new ConsumoMemoria();
  const conta = repo.addConta(repo.addCliente({ companyid: CID_A, taxi }), { moeda: 'BRL' });
  const n = repo.addNumero(conta);
  await consumo.upsertLigacoes([
    { companyid: CID_A, contaWabaId: conta.id, numeroId: n.id, data: '2026-11-02', quantidade: 3, segundos: 300, segundosCobrados: 120, originadas: 1, custo: '2.500000', moeda: 'BRL' },
  ]);
  const svc = criarDashboardService({ repo, consumo, sync: { sincronizarConta: vi.fn() }, emSegundoPlano: () => {} });
  return (await svc.resumo(CID_A, { de: '2026-11-01', ate: '2026-11-30', custo })).ligacoes;
}

describe('dashboard: ligações', () => {
  it('cliente comum vê quantidade, minutos e custo da Meta', async () => {
    expect(await resumo(false)).toMatchObject({
      quantidade: 3, originadas: 1, segundos: 300, segundosCobrados: 120, duracaoMediaSeg: 100, custo: { valor: '2.500000', situacao: 'completo', tarifaEstimada: null },
    });
  });

  it('cliente Taxi vê o custo da Meta das ligações (o grupo de custo vale só para mensagens)', async () => {
    expect((await resumo(true)).custo).toEqual({ valor: '2.500000', situacao: 'completo', tarifaEstimada: null });
    expect((await resumo(true, 'meta')).custo).toEqual({ valor: '2.500000', situacao: 'completo', tarifaEstimada: null });
  });

  it('no mesmo dia, a conta sem custo é estimada mesmo que outra conta informe o custo', async () => {
    const repo = new RepoMemoria();
    const consumo = new ConsumoMemoria();
    const cliente = repo.addCliente({ companyid: CID_A });
    for (const custo of ['2.000000', null]) {
      const conta = repo.addConta(cliente, { moeda: 'BRL' });
      await consumo.upsertLigacoes([{ companyid: CID_A, contaWabaId: conta.id, numeroId: repo.addNumero(conta).id, data: '2026-11-02',
        quantidade: 1, segundos: 600, segundosCobrados: 600, originadas: 1, custo, moeda: 'BRL' }]);
    }
    const svc = criarDashboardService({ repo, consumo, sync: { sincronizarConta: vi.fn() }, emSegundoPlano: () => {} });
    const { ligacoes } = await svc.resumo(CID_A, { de: '2026-11-01', ate: '2026-11-30' });
    // 2,00 informado + 10 min × 0,0556 estimado
    expect(ligacoes.custo).toMatchObject({ valor: '2.556000', situacao: 'completo' });
  });
});
