import { CalendarDays, CheckCheck, Gauge, Info, Receipt, Send, TrendingUp, Wallet } from 'lucide-react';
import { formatarBRL, formatarData, formatarDiaMes, formatarNumero, formatarPercentual } from '@/components/shared/formatos';
import { TOM } from '@/components/shared/tons';
import { Kpi } from '@/components/shared/visual';
import { Custo } from './Custo';
import { projecaoDoMes, somarCustos, variacao } from './gestao';
import { NOME_GRUPO, semGratis, type Grupo, type Resumo } from './tipos';

const inteiro = (n: number) => formatarNumero(Math.round(n));

/** O custo é a primeira pergunta do cliente: vem em destaque; envio e entrega ao lado. */
export function Destaques({ resumo, anterior: periodoPassado, hoje, foco }: { resumo: Resumo; anterior: Resumo | null; hoje: string; foco?: Grupo | null }) {
  const { envio, periodo, total } = resumo;
  const gratuitas = total.volume - total.cobradas;
  const taxi = semGratis(resumo);
  // Período que é só hoje está pela metade: comparar com um dia inteiro mostraria uma queda que não existe.
  const soHoje = periodo.de === hoje;
  const anterior = soHoje ? null : periodoPassado;
  // Total gasto = mensagens + ligações. Com categoria filtrada, só as mensagens dela (ligação não tem categoria).
  const mensagensDe = (r: Resumo) => ({ valor: r.total.custoBrl, situacao: r.total.custoSituacao });
  const totalDe = (r: Resumo) => (foco ? mensagensDe(r) : somarCustos(mensagensDe(r), r.ligacoes.custo));
  const gasto = totalDe(resumo);
  const gastoAntes = anterior && totalDe(anterior);
  // Custo parcial ou indisponível não entra em conta: compararia valores incompletos.
  const completo = (c: ReturnType<typeof totalDe> | null) => (c?.situacao === 'completo' && c.valor !== null ? Number(c.valor) : null);
  const custo = completo(gasto);
  const custoAntes = completo(gastoAntes);
  const delta = custo !== null && custoAntes !== null ? variacao(custo, custoAntes) : null;
  const deltaEnviadas = anterior && !foco ? variacao(envio.enviadas, anterior.envio.enviadas) : null;
  const projecao = custo !== null ? projecaoDoMes(custo, periodo.de, periodo.ate, hoje) : null;
  const vs = anterior && `vs. ${[...new Set([anterior.periodo.de, anterior.periodo.ate])].map(formatarDiaMes).join(' a ')}`;
  const seta = (d: number) => `${d >= 0 ? '▲' : '▼'} ${formatarPercentual(Math.abs(d))}`;
  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,22rem)_1fr]">
      <section aria-label="Custo do período" className="flex flex-col justify-between gap-4 rounded-2xl bg-gradient-to-br from-blue-600 to-blue-500 p-6 text-white shadow-sm">
        <div className="space-y-1">
          <p className="flex items-center gap-2 text-[11px] font-semibold tracking-wide text-white/80 uppercase">
            <Wallet className="size-4" aria-hidden /> {foco ? `Custo de ${NOME_GRUPO[foco]} no período` : 'Total gasto no período (estimado)'}
          </p>
          <p className="text-4xl leading-tight font-bold tabular-nums [&_svg]:text-white/80">
            <Custo valor={gasto.valor} situacao={gasto.situacao} diasSemCusto={total.custoSituacao === 'parcial' ? total.diasSemCusto : undefined} />
          </p>
          <p className="text-xs text-white/80">{formatarData(periodo.de)} a {formatarData(periodo.ate)}</p>
          {delta !== null && (
            <p className="pt-1 text-sm">
              <span className="font-semibold tabular-nums">{seta(delta)}</span>{' '}
              <span className="text-white/80">{vs} ({formatarBRL(gastoAntes!.valor)})</span>
            </p>
          )}
          {projecao !== null && (
            <p className="text-sm">
              <span className="text-white/80">Previsão para o mês:</span>{' '}
              <span className="font-semibold tabular-nums">{formatarBRL(projecao.toFixed(2))}</span>
            </p>
          )}
        </div>
        {!foco && (
          <dl className="space-y-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm [&_svg]:text-white/80">
            {([['Mensagens', mensagensDe(resumo)], ['Ligações', resumo.ligacoes.custo]] as const).map(([rotulo, parte]) => (
              <div key={rotulo} className="flex items-center justify-between gap-2">
                <dt className="text-white/80">{rotulo}</dt>
                <dd className="font-semibold"><Custo valor={parte.valor} situacao={parte.situacao} /></dd>
              </div>
            ))}
          </dl>
        )}
        {foco && (
          <p className="flex items-center justify-between gap-2 rounded-xl bg-white/10 px-3 py-2.5 text-sm">
            <span className="text-white/80">{taxi ? 'Mensagens cobradas' : 'Cobradas · grátis'}</span>
            <span className="font-semibold tabular-nums">{formatarNumero(total.cobradas)}{!taxi && ` · ${formatarNumero(gratuitas)}`}</span>
          </p>
        )}
        {resumo.custo === 'meta' && (
          <p className="text-[10px] leading-snug text-white/70">
            Convertido para R$ pela cotação de cada dia
            {total.convertidoComCotacaoPosterior && ' · parte com cotação posterior'}. Valor aproximado: a cobrança oficial é a fatura da Meta.
          </p>
        )}
      </section>

      <section
        aria-label="Envio e entrega"
        className={`grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 shadow-sm xl:grid-cols-3 [&>*]:bg-card`}
      >
        <Kpi icone={Send} tom={TOM.marca} rotulo="Enviadas" valor={envio.enviadas} formatar={inteiro}
          detalhe={soHoje ? 'hoje, até a última atualização' : deltaEnviadas === null
            ? `${formatarNumero(Math.round(envio.mediaDiaria))} por dia em média`
            : `${seta(deltaEnviadas)} ${vs}`} />
        <Kpi icone={CheckCheck} tom={TOM.sucesso} rotulo="Entregues" valor={envio.entregues} formatar={inteiro}
          detalhe={`${formatarNumero(envio.naoEntregues)} não entregues`} />
        <Kpi icone={Gauge} tom={TOM.sucesso} rotulo="Taxa de entrega" valor={envio.taxaEntrega} formatar={(n) => formatarPercentual(n)}
          detalhe="das enviadas chegaram" corValor="text-ok-texto" />
        {/* Com categoria filtrada, cobradas/grátis já estão no cartão de custo; o resto aqui não segue o filtro. */}
        {!foco && (
          <Kpi icone={Receipt} tom={TOM.marca} rotulo="Mensagens cobradas" valor={total.cobradas} formatar={inteiro}
            detalhe={taxi ? 'todas as mensagens do período' : `${formatarNumero(gratuitas)} foram grátis`} />
        )}
        <Kpi icone={TrendingUp} tom={TOM.aviso} rotulo="Dia de pico" valor={envio.pico?.enviadas ?? null} formatar={inteiro}
          detalhe={envio.pico ? `enviadas em ${formatarData(envio.pico.data)}` : 'sem envios'} />
        <Kpi icone={CalendarDays} tom={TOM.neutro} rotulo="Dias com envio" valor={envio.diasComEnvio} formatar={inteiro}
          detalhe={`de ${envio.diasNoPeriodo} ${envio.diasNoPeriodo === 1 ? 'dia' : 'dias'} no período`} />
        {foco && (
          <div className="flex items-start gap-2 p-4 text-xs leading-relaxed text-slate-500 sm:p-5">
            <Info className="mt-0.5 size-4 shrink-0 text-slate-400" aria-hidden />
            <p>
              Envio e entrega contam <b className="font-semibold text-slate-700">todas as categorias</b> (a Meta não os separa).
              Custo e cobradas: só {NOME_GRUPO[foco]}.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}
