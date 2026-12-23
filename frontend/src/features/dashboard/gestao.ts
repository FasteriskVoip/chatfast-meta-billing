// Contas para o gestor: total gasto, período de comparação, variação e projeção do mês.
import type { SituacaoCusto } from './tipos';

const DIA = 86_400_000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);

/**
 * Mês corrido (começa no dia 1) compara com os mesmos dias do mês anterior; os demais períodos,
 * com a janela de mesmo tamanho imediatamente antes.
 */
export function periodoAnterior(de: string, ate: string): { de: string; ate: string } {
  const [a, m] = de.split('-').map(Number) as [number, number];
  if (de.endsWith('-01') && ate.slice(0, 7) === de.slice(0, 7)) {
    const ultimo = new Date(Date.UTC(a, m - 1, 0)).getUTCDate();
    // Mês fechado compara com o mês anterior inteiro (28, 30 ou 31 dias).
    const fechado = Number(ate.slice(8)) === new Date(Date.UTC(a, m, 0)).getUTCDate();
    const dia = fechado ? ultimo : Math.min(Number(ate.slice(8)), ultimo);
    return { de: iso(Date.UTC(a, m - 2, 1)), ate: iso(Date.UTC(a, m - 2, dia)) };
  }
  const fim = Date.parse(de) - DIA;
  return { de: iso(fim - (Date.parse(ate) - Date.parse(de))), ate: iso(fim) };
}

/** Variação relativa (0.12 = +12%); null quando não há base para comparar. */
export const variacao = (atual: number, anterior: number) => (anterior > 0 ? (atual - anterior) / anterior : null);

/**
 * Projeção do fechamento do mês; só faz sentido para "do dia 1 até hoje", antes do último dia.
 * ponytail: ritmo linear, contando hoje como dia cheio e sem distinguir fim de semana.
 */
export function projecaoDoMes(valor: number, de: string, ate: string, hoje: string): number | null {
  if (ate !== hoje || de !== `${hoje.slice(0, 7)}-01`) return null;
  const [a, m, dia] = hoje.split('-').map(Number) as [number, number, number];
  const dias = new Date(Date.UTC(a, m, 0)).getUTCDate();
  return dia < dias ? (valor / dia) * dias : null;
}

type Parte = { valor: string | null; situacao: SituacaoCusto };

/**
 * Total gasto = mensagens + ligações, somando os centavos já arredondados (as partes na tela fecham com o total).
 * Falta uma parte: o total é parcial; faltam as duas: não há total. Custo ausente nunca vira zero.
 */
export function somarCustos(mensagens: Parte, ligacoes: Parte): Parte {
  const valores = [mensagens.valor, ligacoes.valor].filter((v): v is string => v !== null);
  if (valores.length === 0) return { valor: null, situacao: mensagens.situacao };
  const centavos = valores.reduce((t, v) => t + Math.round(Number(v) * 100), 0);
  const completo = mensagens.situacao === 'completo' && ligacoes.situacao === 'completo';
  return { valor: (centavos / 100).toFixed(2), situacao: completo ? 'completo' : 'parcial' };
}
