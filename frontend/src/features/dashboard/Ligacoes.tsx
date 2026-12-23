import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import { CircleHelp, Clock, Info, Phone, PhoneIncoming, PhoneOutgoing, Timer, Wallet } from 'lucide-react';
import { ChartContainer, ChartLegend, ChartLegendContent, ChartTooltip, ChartTooltipContent, type ChartConfig } from '@/components/ui/chart';
import { formatarDiaMes, formatarNumero } from '@/components/shared/formatos';
import { TOM } from '@/components/shared/tons';
import { Kpi, Segmentado, TituloCartao } from '@/components/shared/visual';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { formatarPreco } from '@/features/admin/tipos';
import { Custo } from './Custo';
import type { Resumo } from './tipos';

// Arredonda antes de dividir: o contador animado passa valores quebrados (119,7 viraria "1min 60s").
const duracao = (seg: number) => {
  const s = Math.round(seg);
  return `${Math.floor(s / 60)}min ${String(s % 60).padStart(2, '0')}s`;
};
const minutos = (seg: number) => formatarNumero(Math.round(seg / 60));

/** Recebidas em azul (grátis), originadas em âmbar (as cobradas): as mesmas cores na barra de minutos e no gráfico. */
const COR = { recebidas: '#3B82F6', originadas: '#F59E0B' } as const;
const config = {
  recebidas: { label: 'Recebidas', color: COR.recebidas },
  originadas: { label: 'Originadas pela empresa', color: COR.originadas },
} satisfies ChartConfig;
const EIXO = { tickLine: false, axisLine: false, fontSize: 11, stroke: '#8A94A6' } as const;
const animar = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

function Legenda({ cor, children }: { cor: string; children: React.ReactNode }) {
  return <span><span className="mr-1 inline-block size-2 rounded-full" style={{ background: cor }} aria-hidden />{children}</span>;
}

/** Ligações do WhatsApp (call_analytics). Não seguem o filtro de categoria. */
export function Ligacoes({ ligacoes }: { ligacoes: Resumo['ligacoes'] }) {
  const [medida, setMedida] = useState<'quantidade' | 'minutos'>('quantidade');
  const { custo, segundos, segundosCobrados, originadas } = ligacoes;
  const recebidas = ligacoes.quantidade - originadas;
  const pctOriginado = segundos === 0 ? 0 : (segundosCobrados / segundos) * 100;
  const explicaEstimado = custo.tarifaEstimada
    && `Estimado: a Meta não informa o custo desta conta. Calculado com a tarifa fixa da Meta, ${formatarPreco(custo.tarifaEstimada)} por minuto de ligação originada pela empresa.`;
  const dados = ligacoes.serie.map((d) => ({
    dia: formatarDiaMes(d.data),
    recebidas: medida === 'quantidade' ? d.recebidas : Math.round(d.segRecebidos / 60),
    originadas: medida === 'quantidade' ? d.originadas : Math.round(d.segOriginados / 60),
  }));

  return (
    <section aria-labelledby="titulo-ligacoes" className="overflow-hidden rounded-2xl border border-slate-200 bg-card shadow-sm">
      <div className="px-4 pt-4 sm:px-5 sm:pt-5">
        <TituloCartao icone={Phone} titulo={<span id="titulo-ligacoes">Ligações</span>}
          descricao="Chamadas de voz pelo WhatsApp. A Meta cobra só as originadas pela empresa; as recebidas são grátis." />
      </div>
      <div className="mt-3 grid grid-cols-2 gap-px border-y border-slate-100 bg-slate-100 lg:grid-cols-4 [&>*]:bg-card">
        <Kpi icone={Phone} tom={TOM.marca} rotulo="Ligações" valor={ligacoes.quantidade} formatar={(n) => formatarNumero(Math.round(n))}
          detalhe={
            <span className="flex flex-wrap gap-x-2">
              <span className="inline-flex items-center gap-1"><PhoneIncoming className="size-3" style={{ color: COR.recebidas }} aria-hidden />{formatarNumero(recebidas)} recebidas</span>
              <span className="inline-flex items-center gap-1"><PhoneOutgoing className="size-3" style={{ color: COR.originadas }} aria-hidden />{formatarNumero(originadas)} originadas</span>
            </span>
          } />
        <Kpi icone={Clock} tom={TOM.neutro} rotulo="Minutos" valor={segundos / 60} formatar={(n) => formatarNumero(Math.round(n))}
          detalhe={
            <span className="block min-w-36 space-y-1">
              <span className="mt-0.5 flex h-1.5 overflow-hidden rounded-full" style={{ background: COR.recebidas }} aria-hidden>
                <span className="ml-auto" style={{ width: `${pctOriginado}%`, background: COR.originadas }} />
              </span>
              <span className="flex flex-wrap gap-x-2">
                <Legenda cor={COR.recebidas}>{formatarNumero(Math.round(segundos / 60) - Math.round(segundosCobrados / 60))} min recebidas</Legenda>
                <Legenda cor={COR.originadas}>{minutos(segundosCobrados)} min originadas</Legenda>
              </span>
            </span>
          } />
        <Kpi icone={Timer} tom={TOM.neutro} rotulo="Duração média" valor={ligacoes.duracaoMediaSeg} formatar={duracao}
          detalhe="por ligação" />
        <div className="flex flex-col items-start gap-2 p-4 sm:flex-row sm:gap-3 sm:p-5">
          <span className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${TOM.aviso}`}><Wallet className="size-4" aria-hidden /></span>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wide text-slate-500 uppercase">Custo das ligações</p>
            <p className="text-2xl font-semibold text-slate-800">
              <Custo valor={custo.valor} situacao={custo.situacao} />
            </p>
            <p className="text-xs text-slate-500">
              {minutos(segundosCobrados)} min cobrados de {minutos(segundos)}
              {explicaEstimado && (
                <Tooltip>
                  <TooltipTrigger className="ml-1.5 inline-flex items-center gap-0.5 rounded-full bg-amber-50 px-1.5 text-[11px] font-medium text-atencao-texto">
                    estimado <Info className="size-3" aria-hidden />
                    <span className="sr-only">{explicaEstimado}</span>
                  </TooltipTrigger>
                  <TooltipContent className="max-w-64">{explicaEstimado}</TooltipContent>
                </Tooltip>
              )}
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-semibold text-slate-700">Ligações por dia</p>
          <Segmentado rotulo="Medida do gráfico de ligações" opcoes={[['quantidade', 'Quantidade'], ['minutos', 'Minutos']] as const}
            valor={medida} onChange={setMedida} />
        </div>
        <ChartContainer config={config} className="aspect-auto h-56 w-full">
          <BarChart data={dados} maxBarSize={40}>
            <CartesianGrid vertical={false} stroke="#EDEFF5" />
            <XAxis dataKey="dia" {...EIXO} />
            <YAxis {...EIXO} width={40} allowDecimals={false} />
            <ChartTooltip cursor={{ fill: '#F4F6FA' }} content={<ChartTooltipContent />} />
            <ChartLegend content={<ChartLegendContent />} verticalAlign="top" />
            <Bar dataKey="recebidas" stackId="l" fill="var(--color-recebidas)" isAnimationActive={animar} animationDuration={700} />
            <Bar dataKey="originadas" stackId="l" fill="var(--color-originadas)" radius={[4, 4, 0, 0]} isAnimationActive={animar} animationDuration={700} />
          </BarChart>
        </ChartContainer>
        <details className="text-xs">
          <summary className="inline-flex cursor-pointer list-none items-center gap-1 font-medium text-slate-500 hover:text-blue-600 [&::-webkit-details-marker]:hidden">
            <CircleHelp className="size-3.5" aria-hidden /> E as ligações recusadas ou perdidas?
          </summary>
          <p className="mt-2 rounded-lg bg-slate-50 p-3 leading-relaxed text-slate-500">
            A Meta só informa ligações concluídas (quantidade, duração e custo). Ligações recusadas, perdidas ou não atendidas não
            aparecem nos relatórios da Meta, por isso não estão aqui.
          </p>
        </details>
      </div>
    </section>
  );
}
