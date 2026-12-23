import { describe, expect, it } from 'vitest';
import { comparadorNulosNoFim, resumirConsumo } from './ListaClientes';
import type { ConsumoMes } from './tipos';

type C = { nome: string; custo: number | null };
const lista: C[] = [
  { nome: 'Clínica', custo: 731.5 },
  { nome: 'Sem custo', custo: null },
  { nome: 'Rádio Táxi', custo: 2412.38 },
  { nome: 'Ótica', custo: 0 },
];
const ordem = (desc: boolean, porNome = false) =>
  [...lista].sort(comparadorNulosNoFim<C>((c) => (porNome ? c.nome : c.custo), desc)).map((c) => c.nome);

describe('ordenação da lista de clientes', () => {
  it('custo do maior para o menor, e o inverso; sem custo sempre no fim', () => {
    expect(ordem(true)).toEqual(['Rádio Táxi', 'Clínica', 'Ótica', 'Sem custo']);
    expect(ordem(false)).toEqual(['Ótica', 'Clínica', 'Rádio Táxi', 'Sem custo']);
  });

  it('nome em ordem alfabética do português (acento não vai para o fim)', () => {
    expect(ordem(false, true)).toEqual(['Clínica', 'Ótica', 'Rádio Táxi', 'Sem custo']);
  });
});

describe('indicadores da lista de clientes', () => {
  const linha = (clienteId: string, custoBrl: string | null, custoFasteriskBrl: string | null): ConsumoMes['clientes'][number] => ({
    clienteId, custoBrl, custoFasteriskBrl, custoSituacao: custoBrl === null ? 'indisponivel' : 'completo',
    enviadas: 0, mensagens: 0, cobradas: 0, gratuitas: 0, grupoCusto: null,
  });
  const consumo = [linha('taxi', '10.00', '15.00'), linha('taxiSemMeta', null, '7.00'), linha('outro', '4.00', null)];

  it('soma só os clientes do filtro', () => {
    expect(resumirConsumo(consumo, new Set(['taxi', 'taxiSemMeta', 'outro'])))
      .toEqual({ custoMeta: 14, incompleto: true, receitaTaxi: 22, margemTotal: 5, taxiSemMeta: 1 });
    expect(resumirConsumo(consumo, new Set(['outro'])))
      .toEqual({ custoMeta: 4, incompleto: false, receitaTaxi: null, margemTotal: null, taxiSemMeta: 0 });
  });

  it('nenhum custo conhecido no filtro é null, nunca 0', () => {
    expect(resumirConsumo(consumo, new Set(['taxiSemMeta'])).custoMeta).toBeNull();
    expect(resumirConsumo(consumo, new Set()).custoMeta).toBeNull();
  });
});
