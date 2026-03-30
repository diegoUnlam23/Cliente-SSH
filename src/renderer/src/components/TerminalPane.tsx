import React, { useEffect, useRef, useState } from 'react'
import { Terminal } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import 'xterm/css/xterm.css'
import { SSHSession } from '../hooks/useSessions'
import { terminalConfig } from '../types/types'

interface TerminalPaneProps {
  session: SSHSession
  config: terminalConfig
  isActive: boolean
  isFocused: boolean
  onCloseTab: () => void
}

export const TerminalPane: React.FC<TerminalPaneProps> = ({ session, config, isActive, isFocused, onCloseTab }) => {
  const termRef = useRef<HTMLDivElement>(null)
  const terminal = useRef<Terminal | null>(null)
  const fitAddon = useRef<FitAddon | null>(null)
  const [isClosed, setIsClosed] = useState(false)
  
  // Refs para mantener estado actualizado dentro de los callbacks de xterm
  const isClosedRef = useRef(false)
  const activeConfigRef = useRef<terminalConfig>(config)

  useEffect(() => { isClosedRef.current = isClosed }, [isClosed])

  const activeConfig: terminalConfig = {
    ...config,
    ...session.connection.config,
    theme: {
      ...config.theme,
      ...(session.connection.config?.theme || {})
    }
  }

  // Actualizar la Ref siempre que cambie la config
  useEffect(() => {
    activeConfigRef.current = activeConfig
  }, [activeConfig])

  const connectSSH = () => {
    if (!terminal.current) return
    window.terminalAPI.connect({
      sessionId: session.id,
      config: {
        host: session.connection.host,
        port: session.connection.port,
        username: session.connection.username,
        password: session.connection.password,
        encoding: activeConfig.encoding || session.connection.encoding || 'UTF-8',
        cols: terminal.current.cols || 80,
        rows: terminal.current.rows || 24
      }
    })
  }

  useEffect(() => {
    if (!terminal.current && termRef.current) {
      terminal.current = new Terminal({
        cursorBlink: activeConfig.cursorBlink,
        cursorStyle: activeConfig.cursorStyle,
        fontFamily: activeConfig.fontFamily,
        fontSize: activeConfig.fontSize,
        theme: activeConfig.theme,
        allowProposedApi: true
      })
      fitAddon.current = new FitAddon()
      terminal.current.loadAddon(fitAddon.current)
      terminal.current.open(termRef.current)

      // Enfocar inmediatamente si es la pestaña activa y tiene el foco del panel
      if (isActive && isFocused) {
        setTimeout(() => {
          terminal.current?.focus()
        }, 100)
      }

      terminal.current.onData((data) => {
        if (isClosedRef.current) {
          const key = data.toLowerCase()
          if (key === 'r') {
            setIsClosed(false)
            terminal.current?.reset()
            terminal.current?.write('\x1b[32mReconectando...\x1b[0m\r\n')
            connectSSH()
          } else if (key === 'x') {
            onCloseTab()
          }
          return
        }

        // Usar la Ref para obtener la config más reciente
        if (data === '\x7f' && activeConfigRef.current.backspaceKey === '8') {
          window.terminalAPI.sendData({ sessionId: session.id, data: '\x08' })
        } else {
          window.terminalAPI.sendData({ sessionId: session.id, data })
        }
      })

      setTimeout(() => connectSSH(), 100)
      setTimeout(() => fitAddon.current?.fit(), 150)
    }
  }, [])

  // Efecto para enfocar y ajustar tamaño cuando la pestaña se vuelve activa o recibe foco
  useEffect(() => {
    if (isActive && terminal.current) {
      if (isFocused) {
        setTimeout(() => {
          terminal.current?.focus()
        }, 50)
      }
      fitAddon.current?.fit()
    }
  }, [isActive, isFocused])

  useEffect(() => {
    if (!terminal.current) return

    const cleanupData = window.terminalAPI.onData((data: string) => {
      terminal.current?.write(data)
    }, session.id)

    const cleanupError = window.terminalAPI.onSSHError((msg: string) => {
      terminal.current?.write(`\r\n\x1b[31m[SSH ERROR] ${msg}\x1b[0m\r\n`)
    }, session.id)

    const cleanupClose = (window.terminalAPI as any).onClose(() => {
      setIsClosed(true)
      terminal.current?.write('\r\n\r\n\x1b[41m\x1b[37m SESIÓN CERRADA \x1b[0m')
      terminal.current?.write('\r\n\x1b[1m\x1b[33m[R] Reconectar | [X] Cerrar pestaña\x1b[0m\r\n')
    }, session.id)

    return () => {
      if (typeof cleanupData === 'function') cleanupData()
      if (typeof cleanupError === 'function') cleanupError()
      if (typeof cleanupClose === 'function') cleanupClose()
    }
  }, [session.id])

  useEffect(() => {
    const handleResize = () => {
      fitAddon.current?.fit()
      if (terminal.current) {
        window.terminalAPI.resize({
          sessionId: session.id,
          cols: terminal.current.cols,
          rows: terminal.current.rows
        })
      }
    }
    window.addEventListener('resize', handleResize)
    if (isActive) setTimeout(handleResize, 50)
    return () => window.removeEventListener('resize', handleResize)
  }, [isActive, session.id])

  useEffect(() => {
    if (terminal.current) {
      terminal.current.options.cursorBlink = activeConfig.cursorBlink
      terminal.current.options.cursorStyle = activeConfig.cursorStyle
      terminal.current.options.fontFamily = activeConfig.fontFamily
      terminal.current.options.fontSize = activeConfig.fontSize
      terminal.current.options.theme = activeConfig.theme
    }
  }, [JSON.stringify(activeConfig)])

  return (
    <div
      className={`w-full h-full flex flex-col ${isActive ? 'block' : 'hidden'}`}
      style={{ backgroundColor: activeConfig.theme.background }}
    >
      <div ref={termRef} className="flex-1 w-full h-full overflow-hidden p-2" />
    </div>
  )
}
