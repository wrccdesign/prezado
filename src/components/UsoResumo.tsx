import { Loader2 } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useUsoResumo } from "@/hooks/useUsoResumo";
import { USO_EVENTOS_DESDE, usoVazio } from "@/lib/usoResumo";

/** O que a conta já fez, contado dos registros reais de uso. */
export function UsoResumo() {
  const { data, isLoading, isError } = useUsoResumo();

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-heading text-lg">O que você já fez no Honorífico</CardTitle>
        <CardDescription>
          Contagem dos registros da sua conta. O mês segue o horário de Brasília. Exportações de cálculo e
          citações passaram a ser contadas em {USO_EVENTOS_DESDE}; o que veio antes não aparece.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" /> Carregando...
          </div>
        ) : isError || !data ? (
          <p className="text-sm text-muted-foreground">Não foi possível carregar o resumo.</p>
        ) : usoVazio(data) ? (
          <p className="text-sm text-muted-foreground">Ainda não há uso registrado nesta conta.</p>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="font-medium">Atividade</TableHead>
                <TableHead className="text-right font-medium">Neste mês</TableHead>
                <TableHead className="text-right font-medium">Total</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map(l => (
                <TableRow key={l.action}>
                  <TableCell>{l.label}</TableCell>
                  <TableCell className="text-right tabular-nums">{l.mes}</TableCell>
                  <TableCell className="text-right tabular-nums">{l.total}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
