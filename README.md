# MCP App externo

MCP App em React com shadcn/ui para testar o gatilho MCP do Data Hub apontando para uma URL fora dele.

O `vite build` gera um único `dist/index.html`, com JavaScript, CSS e fontes embutidos: o host bloqueia domínio externo quando o recurso não declara CSP, então nada pode ser carregado de fora.

O hook `src/hooks/use-mcp-app.ts` fala o protocolo MCP Apps direto por `postMessage`: faz o `ui/initialize`, recebe os argumentos da ferramenta (`ui/notifications/tool-input`), a saída do flow (`structuredContent` de `ui/notifications/tool-result`) e o contexto do host (nome, ferramenta, modo de exibição e tema).

```bash
npm install
npm run dev      # desenvolvimento
npm run build    # gera dist/index.html
```

A Vercel builda com o `vercel.json`.
