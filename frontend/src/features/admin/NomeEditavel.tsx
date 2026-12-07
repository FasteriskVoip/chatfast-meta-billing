import { useState } from 'react';
import { Check, Pencil, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

/** Nome com lápis ao lado: clica, edita, Enter salva e Esc cancela. */
export function NomeEditavel({ nome, rotulo, onSalvar }: { nome: string; rotulo: string; onSalvar: (nome: string) => Promise<boolean> }) {
  const [valor, setValor] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  if (valor === null) {
    return (
      <span className="inline-flex items-center gap-1">
        {nome}
        <Button variant="ghost" size="icon-sm" className="text-slate-400 hover:text-slate-700" aria-label={`Renomear ${rotulo}`}
          onClick={() => setValor(nome)}>
          <Pencil className="size-3.5" aria-hidden />
        </Button>
      </span>
    );
  }

  const limpo = valor.trim();
  async function salvar() {
    if (salvando) return;
    if (!limpo || limpo === nome) return setValor(null);
    setSalvando(true);
    try {
      // Falhou: o editor fica aberto com o texto, para tentar de novo.
      if (await onSalvar(limpo)) setValor(null);
    } finally {
      setSalvando(false);
    }
  }

  return (
    // span, não form: fica dentro de um <h2>/<h3>, que só aceita conteúdo inline.
    <span className="inline-flex items-center gap-1">
      <Input autoFocus value={valor} maxLength={120} aria-label={`Nome ${rotulo}`} className="h-8 w-64 text-sm font-normal"
        onChange={(e) => setValor(e.target.value)} onKeyDown={(e) => {
          if (e.key === 'Enter') void salvar();
          if (e.key === 'Escape') setValor(null);
        }} />
      <Button type="button" size="icon" onClick={() => void salvar()} disabled={salvando || !limpo} aria-label="Salvar nome">
        <Check aria-hidden />
      </Button>
      <Button type="button" variant="ghost" size="icon" onClick={() => setValor(null)} aria-label="Cancelar">
        <X aria-hidden />
      </Button>
    </span>
  );
}
