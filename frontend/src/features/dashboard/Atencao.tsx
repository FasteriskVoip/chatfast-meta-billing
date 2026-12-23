import { TriangleAlert } from 'lucide-react';
import { formatarNumero, formatarPercentual } from '@/components/shared/formatos';
import type { Resumo } from './tipos';

/** Abaixo disso a entrega vira assunto do gestor. */
const ENTREGA_MINIMA = 0.95;

/** Só o que pede ação; sem problema, não ocupa espaço. */
export function Atencao({ resumo }: { resumo: Resumo }) {
  const { envio, porNumero } = resumo;
  const itens = porNumero
    .filter((n) => n.qualidade === 'RED' || n.qualidade === 'YELLOW')
    .map((n) => `${n.display}: qualidade ${n.qualidade === 'RED' ? 'baixa' : 'média'} na Meta. Revise o conteúdo e a frequência dos envios para evitar limitação.`);
  if (envio.taxaEntrega !== null && envio.taxaEntrega < ENTREGA_MINIMA) {
    itens.push(`Só ${formatarPercentual(envio.taxaEntrega)} das mensagens foram entregues (${formatarNumero(envio.naoEntregues)} não chegaram). Revise a base de contatos.`);
  }
  if (itens.length === 0) return null;
  return (
    <section aria-label="Pontos de atenção" className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-atencao-texto">
      <h2 className="flex items-center gap-2 font-semibold"><TriangleAlert className="size-4" aria-hidden /> Pontos de atenção</h2>
      <ul className="mt-1 list-disc space-y-0.5 pl-10">{itens.map((t) => <li key={t}>{t}</li>)}</ul>
    </section>
  );
}
