import { useEffect, useRef, useState } from 'react'

const PROTOCOL_VERSION = '2026-01-26'
const HOST_TIMEOUT_MS = 3000

type JsonObject = Record<string, unknown>

type HostContext = {
  theme?: 'light' | 'dark'
  displayMode?: string
  toolInfo?: { tool?: { name?: string } }
}

type ToolResult = {
  structuredContent?: JsonObject
  content?: { type: string; text?: string }[]
  isError?: boolean
}

export type McpAppStatus = 'waiting' | 'connected' | 'standalone'

export type McpAppState = {
  status: McpAppStatus
  hostName: string | null
  context: HostContext
  toolInput: JsonObject | null
  toolResult: ToolResult | null
}

const isObject = (value: unknown): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

export function useMcpApp(appName: string, appVersion: string): McpAppState {
  const [state, setState] = useState<McpAppState>({
    status: window.parent === window ? 'standalone' : 'waiting',
    hostName: null,
    context: {},
    toolInput: null,
    toolResult: null,
  })
  const nextId = useRef(1)

  useEffect(() => {
    if (window.parent === window) return

    const send = (message: JsonObject) => window.parent.postMessage({ jsonrpc: '2.0', ...message }, '*')
    const initializeId = nextId.current++
    let connected = false

    const reportSize = () =>
      send({
        method: 'ui/notifications/size-changed',
        params: { width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight },
      })

    const onMessage = (event: MessageEvent) => {
      const message = event.data
      if (!isObject(message) || message.jsonrpc !== '2.0') return

      if (message.id === initializeId && !message.method) {
        const result = isObject(message.result) ? message.result : {}
        const hostInfo = isObject(result.hostInfo) ? result.hostInfo : {}
        connected = true
        setState(current => ({
          ...current,
          status: 'connected',
          hostName: typeof hostInfo.name === 'string' ? hostInfo.name : null,
          context: isObject(result.hostContext) ? (result.hostContext as HostContext) : {},
        }))
        send({ method: 'ui/notifications/initialized', params: {} })
        reportSize()
        return
      }

      const params = isObject(message.params) ? message.params : {}
      if (message.method === 'ui/notifications/tool-input') {
        setState(current => ({ ...current, toolInput: isObject(params.arguments) ? params.arguments : {} }))
      } else if (message.method === 'ui/notifications/tool-result') {
        setState(current => ({ ...current, toolResult: params as ToolResult }))
      } else if (message.method === 'ui/notifications/host-context-changed') {
        setState(current => ({ ...current, context: { ...current.context, ...(params as HostContext) } }))
      }
      if (message.id !== undefined && typeof message.method === 'string') send({ id: message.id, result: {} })
    }

    window.addEventListener('message', onMessage)
    const resize = new ResizeObserver(() => connected && reportSize())
    resize.observe(document.body)
    const timeout = window.setTimeout(() => {
      if (!connected) setState(current => ({ ...current, status: 'standalone' }))
    }, HOST_TIMEOUT_MS)

    send({
      id: initializeId,
      method: 'ui/initialize',
      params: { appInfo: { name: appName, version: appVersion }, appCapabilities: {}, protocolVersion: PROTOCOL_VERSION },
    })

    return () => {
      window.removeEventListener('message', onMessage)
      resize.disconnect()
      window.clearTimeout(timeout)
    }
  }, [appName, appVersion])

  useEffect(() => {
    document.documentElement.classList.toggle('dark', state.context.theme === 'dark')
  }, [state.context.theme])

  return state
}
