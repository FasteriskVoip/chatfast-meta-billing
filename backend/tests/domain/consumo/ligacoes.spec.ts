import { describe, expect, it } from 'vitest';
import { agregarLigacoes } from '../../../server/domain/consumo/agregacao.js';

const ag = (ls: Parameters<typeof agregarLigacoes>[0], c: Parameters<typeof agregarLigacoes>[1], de = '2026-11-01', ate = '2026-11-03') =>
  agregarLigacoes(ls, c, de, ate);
const cot = [{ valor: '5.0000', vigenteDesde: '2026-01-01' }];
const l = (p: Partial<Parameters<typeof agregarLigacoes>[0][number]>) =>
  ({ data: '2026-11-02', moeda: 'USD', quantidade: 2, segundos: 120, segundosCobrados: 0, originadas: 0, custo: '1.000000', semCusto: 0, ...p });

describe('agregarLigacoes', () => {
  it('soma quantidade e segundos, converte o custo para BRL e calcula a média', () => {
    expect(ag([l({}), l({ data: '2026-11-03', quantidade: 1, segundos: 30, custo: '0.500000' })], cot)).toMatchObject({
      quantidade: 3, segundos: 150, segundosCobrados: 0, duracaoMediaSeg: 50, tarifaEstimada: null, custoBrl: '7.500000', custoSituacao: 'completo',
    });
  });

  it('sem custo da Meta: preço fixo de R$ 0,0556/min só nas ligações feitas pela empresa', () => {
    // 600 s cobrados = 10 min × 0,0556; as recebidas (segundos - cobrados) não entram
    expect(ag([l({ custo: null, semCusto: 1, segundos: 900, segundosCobrados: 600 })], cot))
      .toMatchObject({ custoBrl: '0.556000', custoSituacao: 'completo', segundosCobrados: 600, tarifaEstimada: '0.0556' });
    expect(ag([l({}), l({ custo: null, semCusto: 1, segundosCobrados: 60 })], cot)).toMatchObject({ custoBrl: '5.055600', custoSituacao: 'completo' });
  });

  it('custo ausente nunca vira zero', () => {
    // antes da vigência da tabela não há preço
    expect(ag([l({ data: '2026-09-30', custo: null, semCusto: 1 })], cot)).toMatchObject({ custoBrl: null, custoSituacao: 'indisponivel' });
    expect(ag([l({})], [])).toMatchObject({ custoBrl: null, custoSituacao: 'sem_cotacao' });
  });

  it('sem ligações: zero ligações, média nula', () => {
    expect(ag([], cot)).toMatchObject({ quantidade: 0, segundos: 0, segundosCobrados: 0, duracaoMediaSeg: null, tarifaEstimada: null, custoBrl: '0.000000', custoSituacao: 'completo' });
  });

  it('série diária com todos os dias do período, recebidas × originadas', () => {
    const r = ag([l({ quantidade: 5, originadas: 2, segundos: 600, segundosCobrados: 200 })], cot);
    expect(r.originadas).toBe(2);
    expect(r.serie).toEqual([
      { data: '2026-11-01', recebidas: 0, originadas: 0, segRecebidos: 0, segOriginados: 0 },
      { data: '2026-11-02', recebidas: 3, originadas: 2, segRecebidos: 400, segOriginados: 200 },
      { data: '2026-11-03', recebidas: 0, originadas: 0, segRecebidos: 0, segOriginados: 0 },
    ]);
  });
});
