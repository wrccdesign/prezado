import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { UsarNaPeticaoButton } from './UsarNaPeticaoButton';
import { buildCalculoPrompt, resumoPeticaoCalculo } from '@/lib/calculoIA';
import type { PeticaoPrefill } from '@/lib/peticaoPrefill';
import { track } from '@/lib/track';

export function ExplicarCalculoButton({ origem, resumo }: { origem: string; resumo: string }) {
  const navigate = useNavigate();
  return <Button variant="outline" size="sm" onClick={() => {
    track('calc_explain_clicked', { calculadora: origem });
    navigate('/chat', { state: { calculationPrompt: buildCalculoPrompt(origem, resumo) } });
  }}>Explicar este cálculo</Button>;
}

export function CalculoIAActions(props: { payload: PeticaoPrefill; label: string; variant?: 'default' | 'outline' | 'ghost'; size?: 'sm' | 'default' }) {
  return <div className="flex flex-wrap items-start gap-2">
    <ExplicarCalculoButton origem={props.payload.origem ?? 'calculadora'} resumo={resumoPeticaoCalculo(props.payload)} />
    <UsarNaPeticaoButton {...props} />
    <p className="w-full text-note text-navy/60">O cálculo é grátis. A IA usa as cotas do plano ou da demonstração. No Chat jurídico, revise e envie a pergunta.</p>
  </div>;
}