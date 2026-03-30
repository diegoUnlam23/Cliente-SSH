import React, { useState } from 'react'
import { Plus, Server, Trash2, Globe } from 'lucide-react'
import { SSHConnection } from '../hooks/useConnections'

interface SidebarProps {
  connections: SSHConnection[]
  onConnect: (conn: SSHConnection) => void
  onAdd: (conn: Omit<SSHConnection, 'id'>) => void
  onDelete: (id: string) => void
}

export const Sidebar: React.FC<SidebarProps> = ({ connections, onConnect, onAdd, onDelete }) => {
  const [showForm, setShowForm] = useState(false)
  const [newConn, setNewConn] = useState<Omit<SSHConnection, 'id'>>({
    name: '',
    host: '',
    port: 22,
    username: '',
    password: '',
    encoding: 'UTF-8'
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAdd(newConn)
    setShowForm(false)
    setNewConn({ name: '', host: '', port: 22, username: '', password: '', encoding: 'UTF-8' })
  }

  return (
    <aside className="w-64 bg-slate-800 flex flex-col h-full border-r border-slate-700 shadow-xl overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
        <h2 className="font-bold text-slate-200 text-sm tracking-widest uppercase">Connections</h2>
        <button 
          onClick={() => setShowForm(!showForm)}
          className="p-1.5 hover:bg-blue-600 rounded-md transition-colors text-blue-400 hover:text-white"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
        {showForm && (
          <form onSubmit={handleSubmit} className="p-3 bg-slate-900 rounded-lg border border-blue-500/30 mb-4 space-y-3 animate-in fade-in slide-in-from-top-2">
            <input 
              placeholder="Name" 
              className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
              value={newConn.name}
              onChange={e => setNewConn({...newConn, name: e.target.value})}
              required
            />
            <input 
              placeholder="Host" 
              className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
              value={newConn.host}
              onChange={e => setNewConn({...newConn, host: e.target.value})}
              required
            />
            <div className="flex gap-2">
              <input 
                placeholder="User" 
                className="flex-1 bg-slate-800 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
                value={newConn.username}
                onChange={e => setNewConn({...newConn, username: e.target.value})}
                required
              />
              <input 
                placeholder="Port" 
                type="number"
                className="w-16 bg-slate-800 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
                value={newConn.port}
                onChange={e => setNewConn({...newConn, port: parseInt(e.target.value)})}
                required
              />
            </div>
            <input 
              placeholder="Password" 
              type="password"
              className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-xs outline-none focus:border-blue-500"
              value={newConn.password || ''}
              onChange={e => setNewConn({...newConn, password: e.target.value})}
            />
            <button type="submit" className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 rounded text-xs font-bold transition-colors">
              Save Connection
            </button>
          </form>
        )}

        {connections.length === 0 && !showForm && (
          <div className="text-center py-10 opacity-30">
            <Globe className="w-10 h-10 mx-auto mb-2" />
            <p className="text-[10px] uppercase">No saved hosts</p>
          </div>
        )}

        {connections.map((conn) => (
          <div 
            key={conn.id}
            className="group flex items-center justify-between p-2.5 rounded-lg hover:bg-slate-700/50 cursor-pointer transition-all border border-transparent hover:border-slate-600"
            onClick={() => onConnect(conn)}
          >
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="w-8 h-8 rounded-md bg-slate-700 flex items-center justify-center text-blue-400 shrink-0">
                <Server className="w-4 h-4" />
              </div>
              <div className="overflow-hidden">
                <p className="text-sm font-medium text-slate-200 truncate leading-tight">{conn.name}</p>
                <p className="text-[10px] text-slate-500 truncate">{conn.username}@{conn.host}</p>
              </div>
            </div>
            <button 
              onClick={(e) => { e.stopPropagation(); onDelete(conn.id) }}
              className="p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-500/20 hover:text-red-400 rounded-md transition-all"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        ))}
      </div>
    </aside>
  )
}
