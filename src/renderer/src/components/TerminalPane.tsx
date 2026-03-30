import React, { useEffect, useRef } from 'react'
import { Terminal } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import 'xterm/css/xterm.css'
import { SSHSession } from '../hooks/useSessions'
import { terminalConfig } from '../types/types'

interface TerminalPaneProps {
  session: SSHSession
  config: terminalConfig
  isActive: boolean
}

export const TerminalPane: React.FC<TerminalPaneProps> = ({ session, config, isActive }) => {
  const termRef = useRef<HTMLDivElement>(null)
  const terminal = useRef<Terminal | null>(null)
  const fitAddon = useRef<FitAddon | null>(null)

  useEffect(() => {
    if (!terminal.current && termRef.current) {
      terminal.current = new Terminal({
        cursorBlink: config.cursorBlink,
        cursorStyle: config.cursorStyle,
        fontFamily: config.fontFamily,
        fontSize: config.fontSize,
        theme: config.theme,
        allowProposedApi: true
      })
      fitAddon.current = new FitAddon()
      terminal.current.loadAddon(fitAddon.current)
      terminal.current.open(termRef.current)
      
      // Suscribirse a los datos de esta sesión específica
      window.terminalAPI.onData((data: string) => {
        terminal.current?.write(data)
      }, session.id)

      window.terminalAPI.onSSHError((msg: string) => {
        terminal.current?.write(`\r\n\x1b[31m[SSH ERROR] ${msg}\x1b[0m\r\n`)
      }, session.id)

      terminal.current.onData((data) => {
        window.terminalAPI.sendData({ sessionId: session.id, data })
      })

      // Conectar SSH con un pequeño delay para asegurar que los listeners están listos
      setTimeout(() => {
        window.terminalAPI.connect({
          sessionId: session.id,
          config: {
            host: session.connection.host,
            port: session.connection.port,
            username: session.connection.username,
            password: session.connection.password,
            encoding: session.connection.encoding,
            cols: terminal.current?.cols || 80,
            rows: terminal.current?.rows || 24
          }
        })
      }, 50)

      setTimeout(() => fitAddon.current?.fit(), 100)
    }

    const handleResize = () => fitAddon.current?.fit()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      // No cerramos la sesión aquí, solo limpiamos listeners visuales
    }
  }, [])

  useEffect(() => {
    if (isActive && fitAddon.current) {
      setTimeout(() => fitAddon.current?.fit(), 10)
    }
  }, [isActive])

  return (
    <div 
      className={`w-full h-full flex flex-col ${isActive ? 'block' : 'hidden'}`}
      style={{ backgroundColor: config.theme.background }}
    >
      <div ref={termRef} className="flex-1 w-full h-full overflow-hidden" />
    </div>
  )
}
