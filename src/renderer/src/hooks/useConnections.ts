import { useState, useEffect } from 'react'
import { terminalConfig } from '../types/types'

export interface SSHConnection {
  id: string
  name: string
  host: string
  port: number
  username: string
  password?: string
  encoding: string
  config?: terminalConfig
}

export const useConnections = () => {
  const [connections, setConnections] = useState<SSHConnection[]>([])
  const [loading, setLoading] = useState(true)

  const loadConnections = async () => {
    const data = await window.terminalAPI.getConnections()
    setConnections(data)
    setLoading(false)
  }

  const addConnection = async (conn: Omit<SSHConnection, 'id'>) => {
    const newConn = { ...conn, id: crypto.randomUUID() }
    const updated = [...connections, newConn]
    await window.terminalAPI.saveConnections(updated)
    setConnections(updated)
  }

  const deleteConnection = async (id: string) => {
    const updated = connections.filter((c) => c.id !== id)
    await window.terminalAPI.saveConnections(updated)
    setConnections(updated)
  }

  useEffect(() => {
    loadConnections()

    // Escuchar cambios en las conexiones desde el sistema
    const cleanup = window.terminalAPI.onData((data: string) => {
      if (data === 'reload-connections') {
        loadConnections()
      }
    }, 'system')

    return () => {
      if (typeof cleanup === 'function') cleanup()
    }
  }, [])

  return { connections, loading, addConnection, deleteConnection, reloadConnections: loadConnections }
}
