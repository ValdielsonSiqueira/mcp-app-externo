# MCP App externo

MCP App de um arquivo só (`index.html`), sem dependência e sem build, para testar o gatilho MCP do Data Hub apontando para uma URL fora dele.

Fala o protocolo MCP Apps direto por `postMessage`: faz o `ui/initialize`, mostra os argumentos da ferramenta (`ui/notifications/tool-input`), a saída do flow (`structuredContent` de `ui/notifications/tool-result`) e o contexto do host (nome, ferramenta, modo de exibição e tema).

Não carrega nada de fora: o host bloqueia domínio externo quando o recurso não declara CSP.
