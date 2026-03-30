import React, { useState, useEffect } from 'react'
import { TittleBar } from './components/TittleBar'
import { Sidebar } from './components/Sidebar'
import { TerminalPane } from './components/TerminalPane'
import { useSessions } from './hooks/useSessions'
import { useConnections } from './hooks/useConnections'
import { terminalConfig } from './types/types'
import { X, GripVertical, Maximize2, KeyRound } from 'lucide-react'

interface Pane {
  id: string
  sessionIds: string[]
  activeSessionId: string | null
}

function App(): React.JSX.Element {
  const { sessions, openSession, closeSession } = useSessions()
  const { connections, addConnection, deleteConnection, reloadConnections } = useConnections()

  const [panes, setPanes] = useState<Pane[]>([])
  const [focusedPaneId, setFocusedPaneId] = useState<string | null>(null)
  const [draggedSessionId, setDraggedSessionId] = useState<string | null>(null)
  const [dropZone, setDropZone] = useState<{
    paneId: string
    position: 'top' | 'bottom' | 'left' | 'right' | 'center'
  } | null>(null)

  const [config, setConfig] = useState<terminalConfig>({
    fontFamily: 'monospace',
    fontSize: 14,
    cursorBlink: true,
    cursorStyle: 'block',
    encoding: 'UTF-8',
    bellStyle: 'none',
    backspaceKey: '127',
    theme: { background: '#0f172a', foreground: '#f8fafc', cursor: '#f8fafc' }
  })

  // Escuchar eventos globales de sistema para recargar conexiones
  useEffect(() => {
    const cleanup = window.terminalAPI.onData(() => {
      reloadConnections()
    }, 'system')
    return () => { if (typeof cleanup === 'function') cleanup() }
  }, [])

  // Sincronización de sesiones y paneles
  useEffect(() => {
    if (sessions.length === 0) {
      setPanes([])
      setFocusedPaneId(null)
      return
    }

    const lastSession = sessions[sessions.length - 1]

    setPanes((prev) => {
      // Si la sesión ya está asignada, no hacer nada
      if (prev.some((p) => p.sessionIds.includes(lastSession.id))) return prev

      // Si no hay paneles, crear el primero
      if (prev.length === 0) {
        setFocusedPaneId('main-pane')
        return [{ id: 'main-pane', sessionIds: [lastSession.id], activeSessionId: lastSession.id }]
      }

      // Añadir al panel enfocado
      const targetPaneId = focusedPaneId || prev[0].id
      return prev.map((p) => {
        if (p.id === targetPaneId) {
          return {
            ...p,
            sessionIds: [...p.sessionIds, lastSession.id],
            activeSessionId: lastSession.id
          }
        }
        return p
      })
    })
  }, [sessions.length]) // Solo reaccionar cuando cambia el número de sesiones

  const handleDragStart = (sessionId: string) => setDraggedSessionId(sessionId)

  const handleDragOver = (e: React.DragEvent, paneId: string) => {
    e.preventDefault()
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const w = rect.width
    const h = rect.height

    if (x < w * 0.2) setDropZone({ paneId, position: 'left' })
    else if (x > w * 0.8) setDropZone({ paneId, position: 'right' })
    else if (y < h * 0.2) setDropZone({ paneId, position: 'top' })
    else if (y > h * 0.8) setDropZone({ paneId, position: 'bottom' })
    else setDropZone({ paneId, position: 'center' })
  }

  const handleDrop = (e: React.DragEvent, targetPaneId: string) => {
    e.preventDefault()
    if (!draggedSessionId || !dropZone) return

    setPanes((prev) => {
      let next = prev.map((p) => ({
        ...p,
        sessionIds: p.sessionIds.filter((id) => id !== draggedSessionId)
      }))

      if (dropZone.position === 'center') {
        const target = next.find((p) => p.id === targetPaneId)
        if (target) {
          target.sessionIds.push(draggedSessionId)
          target.activeSessionId = draggedSessionId
          setFocusedPaneId(target.id)
        }
      } else {
        const newPaneId = crypto.randomUUID()
        const newPane: Pane = {
          id: newPaneId,
          sessionIds: [draggedSessionId],
          activeSessionId: draggedSessionId
        }
        const targetIdx = next.findIndex((p) => p.id === targetPaneId)
        const isAfter = dropZone.position === 'right' || dropZone.position === 'bottom'
        next.splice(isAfter ? targetIdx + 1 : targetIdx, 0, newPane)
        setFocusedPaneId(newPaneId)
      }
      return next.filter((p) => p.sessionIds.length > 0)
    })
    setDropZone(null)
  }

  const closeSessionInPane = (sessionId: string, paneId: string) => {
    closeSession(sessionId)
    setPanes((prev) => {
      const next = prev.map((p) => {
        if (p.id === paneId) {
          const filtered = p.sessionIds.filter((id) => id !== sessionId)
          return {
            ...p,
            sessionIds: filtered,
            activeSessionId: filtered[filtered.length - 1] || null
          }
        }
        return p
      })
      return next.filter((p) => p.sessionIds.length > 0)
    })
  }

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-slate-950 text-slate-300">
      <TittleBar />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar
          connections={connections}
          onConnect={openSession}
          onAdd={addConnection}
          onDelete={deleteConnection}
        />

        <main className="flex-1 flex overflow-hidden border-l border-slate-900 bg-slate-950">
          {panes.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-slate-700 gap-4">
              <Maximize2 className="w-12 h-12 opacity-10" />
              <p className="text-[10px] uppercase tracking-widest font-bold">No Active Sessions</p>
            </div>
          ) : (
            <div className="flex flex-1 h-full gap-2 w-full overflow-hidden p-2">
              {panes.map((pane) => (
                <div
                  key={pane.id}
                  className={`flex-1 flex flex-col border-r border-slate-700 last:border-0 relative min-w-0 ${focusedPaneId === pane.id ? 'ring-1 ring-inset ring-blue-500/20' : ''}`}
                  onClick={() => setFocusedPaneId(pane.id)}
                  onDragOver={(e) => handleDragOver(e, pane.id)}
                  onDrop={(e) => handleDrop(e, pane.id)}
                  onDragLeave={() => setDropZone(null)}
                >
                  <div className="flex bg-slate-900 border-b border-slate-800 h-7 items-center overflow-hidden">
                    <div className="flex flex-1 h-full overflow-x-auto no-scrollbar scroll-smooth ">
                      {pane.sessionIds.map((id) => {
                        const session = sessions.find((s) => s.id === id)
                        if (!session) return null
                        return (
                          <div
                            key={id}
                            draggable
                            onDragStart={() => handleDragStart(id)}
                            onClick={(e) => {
                              e.stopPropagation()
                              setPanes((prev) =>
                                prev.map((p) =>
                                  p.id === pane.id ? { ...p, activeSessionId: id } : p
                                )
                              )
                            }}
                            className={`group flex items-center h-full px-3 min-w-[120px] border-r border-slate-800 cursor-pointer text-[11px] font-medium transition-colors ${
                              pane.activeSessionId === id
                                ? 'bg-slate-800 text-blue-400 border-b-2 border-b-blue-500 rounded-t-lg'
                                : 'bg-slate-900 text-slate-500 hover:bg-slate-800/50'
                            }`}
                          >
                            <KeyRound className="w-3 h-3 mr-1 opacity-20" />
                            <span className="truncate flex-1 pl-2 text-[13px]">
                              {session.connection.name}
                            </span>
                            <X
                              className="w-3 h-3 ml-2 opacity-0 group-hover:opacity-100 hover:text-white"
                              onClick={(e) => {
                                e.stopPropagation()
                                closeSessionInPane(id, pane.id)
                              }}
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex-1 relative bg-slate-950 overflow-hidden ">
                    {pane.sessionIds.map((id) => {
                      const session = sessions.find((s) => s.id === id)
                      if (!session) return null
                      const latestConn = connections.find((c) => c.id === session.connection.id) || session.connection
                      return (
                        <TerminalPane
                          key={id}
                          session={{ ...session, connection: latestConn }}
                          config={config}
                          isActive={pane.activeSessionId === id}
                          isFocused={focusedPaneId === pane.id}
                          onCloseTab={() => closeSessionInPane(id, pane.id)}
                        />
                      )
                    })}
                    {dropZone?.paneId === pane.id && (
                      <div
                        className={`absolute pointer-events-none bg-blue-500/10 border-2 border-blue-500/30 z-50 transition-all ${
                          dropZone.position === 'left'
                            ? 'inset-y-0 left-0 w-1/2'
                            : dropZone.position === 'right'
                              ? 'inset-y-0 right-0 w-1/2'
                              : dropZone.position === 'top'
                                ? 'inset-x-0 top-0 h-1/2'
                                : dropZone.position === 'bottom'
                                  ? 'inset-x-0 bottom-0 h-1/2'
                                  : 'inset-0'
                        }`}
                      />
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default App
