import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { useMcpApp, type McpAppStatus } from '@/hooks/use-mcp-app'
import { Plug, Server, Workflow } from 'lucide-react'

const STATUS_LABEL: Record<McpAppStatus, string> = {
  waiting: 'aguardando o host',
  connected: 'conectado',
  standalone: 'fora de um host MCP',
}

function formatValue(value: unknown): string {
  return typeof value === 'object' && value !== null ? JSON.stringify(value) : String(value)
}

function KeyValues({ value, empty }: { value: Record<string, unknown> | null | undefined; empty: string }) {
  const entries = value ? Object.entries(value) : []
  if (entries.length === 0) return <p className="text-sm text-muted-foreground">{empty}</p>
  return (
    <dl className="grid grid-cols-[max-content_1fr] gap-x-6 gap-y-2 text-sm">
      {entries.map(([key, item]) => (
        <div key={key} className="contents">
          <dt className="text-muted-foreground">{key}</dt>
          <dd className="font-medium break-words">{formatValue(item)}</dd>
        </div>
      ))}
    </dl>
  )
}

export default function App() {
  const { status, hostName, context, toolInput, toolResult } = useMcpApp('mcp-app-externo', '3.0.0')
  const fallbackText = toolResult?.content?.find(item => item.type === 'text')?.text

  return (
    <main className="min-h-screen bg-background p-4 text-foreground">
      <div className="mx-auto flex max-w-2xl flex-col gap-4">
        <header className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h1 className="text-lg font-semibold">MCP App externo</h1>
            <Badge>v3 · React + shadcn</Badge>
          </div>
          <Badge variant={status === 'connected' ? 'secondary' : 'outline'}>
            <Plug />
            {STATUS_LABEL[status]}
          </Badge>
        </header>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Workflow className="size-4" />
              Saída do flow
            </CardTitle>
            <CardDescription>O structuredContent que o Data Hub devolveu na chamada da ferramenta.</CardDescription>
          </CardHeader>
          <CardContent>
            {toolResult?.structuredContent ? (
              <KeyValues value={toolResult.structuredContent} empty="O flow devolveu um objeto vazio." />
            ) : (
              <p className="text-sm text-muted-foreground">{fallbackText ?? 'Nenhum resultado recebido ainda.'}</p>
            )}
            <Separator className="my-4" />
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">Argumentos</p>
            <KeyValues value={toolInput} empty="A ferramenta foi chamada sem argumentos." />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Server className="size-4" />
              Host
            </CardTitle>
            <CardDescription>O que o host informou no ui/initialize.</CardDescription>
          </CardHeader>
          <CardContent>
            <KeyValues
              value={{
                nome: hostName ?? '-',
                ferramenta: context.toolInfo?.tool?.name ?? '-',
                'modo de exibição': context.displayMode ?? '-',
                tema: context.theme ?? '-',
              }}
              empty="-"
            />
          </CardContent>
        </Card>

        <p className="text-xs text-muted-foreground">
          React + shadcn/ui, empacotado num HTML único pelo Vite e servido pela Vercel.
        </p>
      </div>
    </main>
  )
}
