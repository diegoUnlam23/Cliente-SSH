import { useState } from 'react'
import { SSHConnection } from './useConnections'

export interface SSHSession {
  id: string
  connection: SSHConnection
  isActive: boolean
}

export const useSessions = () => {
  const [sessions, setSessions] = useState<SSHSession[]>([])
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null)

  const openSession = (connection: SSHConnection) => {
    const newSessionId = crypto.randomUUID()
    const newSession: SSHSession = {
      id: newSessionId,
      connection,
      isActive: true
    }
    setSessions((prev) => [...prev, newSession])
    setActiveSessionId(newSessionId)
  }

  const closeSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id))
    if (activeSessionId === id) {
      setActiveSessionId(sessions[sessions.length - 2]?.id || null)
    }
    // Avisar al proceso principal para liberar recursos
    window.terminalAPI.sendData({ sessionId: id, data: '', close: true })
  }

  return { sessions, activeSessionId, openSession, closeSession, setActiveSessionId }
}
