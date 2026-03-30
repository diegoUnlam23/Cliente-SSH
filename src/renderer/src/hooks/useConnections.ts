import { useState, useEffect } from 'react'

export interface SSHConnection {
  id: string
  name: string
  host: string
  port: number
  username: string
  password?: string
  encoding: string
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
  }, [])

  return { connections, loading, addConnection, deleteConnection }
}
