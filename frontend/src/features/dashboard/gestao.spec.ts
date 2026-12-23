import { describe, expect, it } from 'vitest';
import { periodoAnterior, projecaoDoMes, somarCustos, variacao } from './gestao';

describe('gestão', () => {
  it('período anterior: mesmos dias do mês passado, mês fechado inteiro ou janela de mesmo tamanho', () => {
    expect(periodoAnterior('2026-12-01', '2026-12-23')).toEqual({ de: '2026-11-01', ate: '2026-11-23' });
    expect(periodoAnterior('2026-11-01', '2026-11-30')).toEqual({ de: '2026-10-01', ate: '2026-10-31' });
    expect(periodoAnterior('2026-03-01', '2026-03-30')).toEqual({ de: '2026-02-01', ate: '2026-02-28' });
    expect(periodoAnterior('2026-12-17', '2026-12-23')).toEqual({ de: '2026-12-10', ate: '2026-12-16' });
  });

  it('total gasto: partes arredondadas somam o total; custo ausente não vira zero', () => {
    const ok = (valor: string) => ({ valor, situacao: 'completo' as const });
    const sem = { valor: null, situacao: 'indisponivel' as const };
    expect(somarCustos(ok('2038.264000'), ok('0.983193'))).toEqual({ valor: '2039.24', situacao: 'completo' });
    expect(somarCustos(ok('10.000000'), sem)).toEqual({ valor: '10.00', situacao: 'parcial' });
    expect(somarCustos(sem, sem)).toEqual({ valor: null, situacao: 'indisponivel' });
  });

  it('variação sem base é nula', () => {
    expect(variacao(112, 100)).toBeCloseTo(0.12);
    expect(variacao(5, 0)).toBeNull();
  });

  it('projeção só no mês corrente até hoje', () => {
    expect(projecaoDoMes(230, '2026-12-01', '2026-12-23', '2026-12-23')).toBeCloseTo(310);
    expect(projecaoDoMes(230, '2026-12-10', '2026-12-23', '2026-12-23')).toBeNull();
    expect(projecaoDoMes(230, '2026-11-01', '2026-11-30', '2026-12-23')).toBeNull();
  });
});
