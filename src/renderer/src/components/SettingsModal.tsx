import { SubTitleBar } from './SubTitleBar'
import { useState, useEffect } from 'react'
import { terminalConfig } from '../types/types'
import { useConnections, SSHConnection } from '../hooks/useConnections'
import { Monitor, Keyboard, Layers, Save, Palette } from 'lucide-react'

// Esquemas de colores corregidos y completos
const COLOR_SCHEMES = {
  default: {
    background: '#0f172a',
    foreground: '#f8fafc',
    cursor: '#f8fafc',
    black: '#000000',
    red: '#ef4444',
    green: '#22c55e',
    yellow: '#eab308',
    blue: '#3b82f6',
    magenta: '#a855f7',
    cyan: '#06b6d4',
    white: '#ffffff'
  },
  dracula: {
    background: '#282a36',
    foreground: '#f8f8f2',
    cursor: '#f8f8f2',
    black: '#21222c',
    red: '#ff5555',
    green: '#50fa7b',
    yellow: '#f1fa8c',
    blue: '#bd93f9',
    magenta: '#ff79c6',
    cyan: '#8be9fd',
    white: '#f8f8f2'
  },
  nord: {
    background: '#2e3440',
    foreground: '#d8dee9',
    cursor: '#d8dee9',
    black: '#3b4252',
    red: '#bf616a',
    green: '#a3be8c',
    yellow: '#ebcb8b',
    blue: '#81a1c1',
    magenta: '#b48ead',
    cyan: '#88c0d0',
    white: '#e5e9f0'
  },
  oneDark: {
    background: '#282c34',
    foreground: '#abb2bf',
    cursor: '#abb2bf',
    black: '#282c34',
    red: '#e06c75',
    green: '#98c379',
    yellow: '#d19a66',
    blue: '#61afef',
    magenta: '#c678dd',
    cyan: '#56b6c2',
    white: '#abb2bf'
  }
}

export const SettingsModal = () => {
  const { connections } = useConnections()
  const [tempConnections, setTempConnections] = useState<SSHConnection[]>([])
  const [activeTab, setActiveTab] = useState<'terminal' | 'keyboard' | 'sessions' | 'colors'>(
    'sessions'
  )
  const [selectedConnId, setSelectedConnId] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)

  // Sincronización inicial
  useEffect(() => {
    if (connections.length > 0 && tempConnections.length === 0) {
      setTempConnections(JSON.parse(JSON.stringify(connections)))
    }
  }, [connections])

  // Obtener config segura
  const getConfigForConn = (connId: string | null): terminalConfig => {
    const conn = tempConnections.find((c) => c.id === connId)
    if (conn?.config) return conn.config

    return {
      fontFamily: 'monospace',
      fontSize: 14,
      cursorBlink: true,
      cursorStyle: 'block',
      encoding: 'UTF-8',
      bellStyle: 'none',
      backspaceKey: '127',
      theme: { ...COLOR_SCHEMES.default }
    }
  }

  // UPDATE INMUTABLE: Asegurar que guardamos cada cambio
  const updateActiveConfig = (newConfig: Partial<terminalConfig>) => {
    if (!selectedConnId) return

    setTempConnections((prev) => {
      return prev.map((c) => {
        if (c.id === selectedConnId) {
          const currentConfig = c.config || getConfigForConn(null)

          // Merge profundo si hay theme
          const updatedConfig = { ...currentConfig, ...newConfig }
          if (newConfig.theme) {
            updatedConfig.theme = { ...currentConfig.theme, ...newConfig.theme }
          }

          return { ...c, config: updatedConfig }
        }
        return c
      })
    })
  }

  const applyScheme = (schemeName: keyof typeof COLOR_SCHEMES) => {
    updateActiveConfig({ theme: { ...COLOR_SCHEMES[schemeName] } })
  }

  const handleSave = async () => {
    setIsSaving(true)
    await window.terminalAPI.saveConnections(tempConnections)

    // Notificar a todas las ventanas que recarguen
    window.terminalAPI.notifyUpdate()

    setTimeout(() => {
      setIsSaving(false)
      window.ToolBar.close()
    }, 600)
  }

  const activeConfig = getConfigForConn(selectedConnId)
  const selectedConn = tempConnections.find((c) => c.id === selectedConnId)

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900 text-white overflow-hidden border border-slate-700 shadow-2xl">
      <SubTitleBar />

      <div className="flex flex-1 w-full overflow-hidden">
        <aside className="w-60 bg-slate-950/50 border-r border-slate-700 flex flex-col">
          <div className="p-4 border-b border-slate-800 text-center">
            <h2 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">
              Configuración
            </h2>
          </div>
          <nav className="flex-1 p-2 space-y-1">
            <button
              onClick={() => setActiveTab('sessions')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'sessions' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800/50'}`}
            >
              <Layers size={16} /> Sesiones
            </button>
            <button
              onClick={() => setActiveTab('terminal')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'terminal' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800/50'}`}
            >
              <Monitor size={16} /> Terminal
            </button>
            <button
              onClick={() => setActiveTab('colors')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'colors' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800/50'}`}
            >
              <Palette size={16} /> Colores
            </button>
            <button
              onClick={() => setActiveTab('keyboard')}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === 'keyboard' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/20' : 'text-slate-400 hover:bg-slate-800/50'}`}
            >
              <Keyboard size={16} /> Teclado
            </button>
          </nav>
          {selectedConn && (
            <div className="p-4 border-t border-slate-800 bg-slate-900/30">
              <p className="text-[9px] text-slate-500 uppercase font-black tracking-tighter mb-1">
                Perfil activo
              </p>
              <p className="text-[11px] text-blue-400 truncate font-bold">{selectedConn.name}</p>
            </div>
          )}
        </aside>

        <main className="flex-1 flex flex-col bg-slate-900 overflow-y-auto custom-scrollbar p-10">
          {!selectedConnId && activeTab !== 'sessions' ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-10 border-2 border-dashed border-slate-800 rounded-3xl">
              <Layers size={48} className="text-slate-800 mb-4" />
              <h2 className="text-lg font-bold text-slate-500 mb-1">Sin sesión seleccionada</h2>
              <button
                onClick={() => setActiveTab('sessions')}
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-black transition-all"
              >
                IR A SESIONES
              </button>
            </div>
          ) : activeTab === 'sessions' ? (
            <div className="space-y-6">
              <header className="mb-6">
                <h1 className="text-2xl font-black mb-1">Mis Sesiones</h1>
              </header>
              <div className="grid gap-3">
                {tempConnections.map((conn) => (
                  <div
                    key={conn.id}
                    onClick={() => {
                      setSelectedConnId(conn.id)
                      setActiveTab('terminal')
                    }}
                    className={`p-4 rounded-xl border transition-all flex items-center justify-between cursor-pointer ${selectedConnId === conn.id ? 'bg-blue-600/10 border-blue-500/50 ring-1 ring-blue-500/20' : 'bg-slate-800/20 border-slate-800 hover:border-slate-700'}`}
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${selectedConnId === conn.id ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20' : 'bg-slate-800 text-slate-500'}`}
                      >
                        <Layers size={18} />
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-200 text-sm">{conn.name}</h3>
                        <p className="text-[10px] text-slate-500 font-mono">
                          {conn.username}@{conn.host}
                        </p>
                      </div>
                    </div>
                    <div
                      className={`text-[9px] font-black uppercase tracking-widest px-2.5 py-1 rounded-md ${selectedConnId === conn.id ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-600'}`}
                    >
                      {selectedConnId === conn.id ? 'Seleccionado' : 'Configurar'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : activeTab === 'colors' ? (
            <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header>
                <h1 className="text-2xl font-black mb-1">Esquemas de Colores</h1>
              </header>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Presets
                  </span>
                  <div className="h-[1px] bg-slate-800/50 flex-1"></div>
                </div>
                <div className="grid grid-cols-4 gap-3">
                  {Object.keys(COLOR_SCHEMES).map((name) => (
                    <button
                      key={name}
                      onClick={() => applyScheme(name as any)}
                      className="p-3 bg-slate-950 border border-slate-800 rounded-xl hover:border-blue-500 transition-all text-[10px] font-black uppercase tracking-widest flex flex-col items-center gap-2"
                    >
                      <div className="flex gap-1">
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: COLOR_SCHEMES[name].background }}
                        ></div>
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: COLOR_SCHEMES[name].foreground }}
                        ></div>
                        <div
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: COLOR_SCHEMES[name].blue }}
                        ></div>
                      </div>
                      {name}
                    </button>
                  ))}
                </div>
              </section>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Personalizado
                  </span>
                  <div className="h-[1px] bg-slate-800/50 flex-1"></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50 text-[10px] font-bold text-slate-400">
                    FONDO
                    <input
                      type="color"
                      value={activeConfig.theme.background}
                      onChange={(e) =>
                        updateActiveConfig({ theme: { background: e.target.value } })
                      }
                      className="w-8 h-8 rounded bg-transparent border-none cursor-pointer"
                    />
                  </div>
                  <div className="flex items-center justify-between p-3 bg-slate-950/50 rounded-xl border border-slate-800/50 text-[10px] font-bold text-slate-400">
                    TEXTO
                    <input
                      type="color"
                      value={activeConfig.theme.foreground}
                      onChange={(e) =>
                        updateActiveConfig({ theme: { foreground: e.target.value } })
                      }
                      className="w-8 h-8 rounded bg-transparent border-none cursor-pointer"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-3 pt-2">
                  {['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'].map(
                    (color) => (
                      <div
                        key={color}
                        className="flex flex-col items-center gap-1.5 p-2 bg-slate-950/30 rounded-xl border border-slate-800/50"
                      >
                        <span className="text-[8px] font-black text-slate-600 uppercase tracking-tighter">
                          {color}
                        </span>
                        <input
                          type="color"
                          value={(activeConfig.theme as any)[color] || '#ffffff'}
                          onChange={(e) =>
                            updateActiveConfig({ theme: { [color]: e.target.value } })
                          }
                          className="w-8 h-8 rounded bg-transparent border-none cursor-pointer"
                        />
                      </div>
                    )
                  )}
                </div>
              </section>
            </div>
          ) : activeTab === 'terminal' ? (
            <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header>
                <h1 className="text-2xl font-black mb-1">Apariencia</h1>
              </header>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Cursor
                  </span>
                  <div className="h-[1px] bg-slate-800/50 flex-1"></div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                      Estilo
                    </label>
                    <select
                      value={activeConfig.cursorStyle}
                      onChange={(e) => updateActiveConfig({ cursorStyle: e.target.value as any })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-blue-500 transition-all"
                    >
                      <option value="block">Bloque (█)</option>
                      <option value="underline">Subrayado (_)</option>
                      <option value="bar">Barra (|)</option>
                    </select>
                  </div>
                  <div className="flex items-end pb-0.5">
                    <label className="flex items-center gap-3 cursor-pointer group p-2 bg-slate-950/30 rounded-lg border border-transparent hover:border-slate-800 transition-all w-full">
                      <input
                        type="checkbox"
                        checked={activeConfig.cursorBlink}
                        onChange={(e) => updateActiveConfig({ cursorBlink: e.target.checked })}
                        className="accent-blue-500 w-4 h-4 rounded"
                      />
                      <span className="text-[11px] font-bold text-slate-400 group-hover:text-white transition-colors">
                        Parpadeo activo
                      </span>
                    </label>
                  </div>
                </div>
              </section>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Fuente
                  </span>
                  <div className="h-[1px] bg-slate-800/50 flex-1"></div>
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                      Familia
                    </label>
                    <input
                      type="text"
                      value={activeConfig.fontFamily}
                      onChange={(e) => updateActiveConfig({ fontFamily: e.target.value })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                      Tamaño (pt)
                    </label>
                    <input
                      type="number"
                      value={activeConfig.fontSize}
                      onChange={(e) => updateActiveConfig({ fontSize: parseInt(e.target.value) })}
                      className="bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs outline-none focus:border-blue-500 transition-all"
                    />
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <header>
                <h1 className="text-2xl font-black mb-1">Teclado y Entrada</h1>
              </header>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Translation
                  </span>
                  <div className="h-[1px] bg-slate-800/50 flex-1"></div>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">
                    Codificación
                  </label>
                  <select
                    value={activeConfig.encoding}
                    onChange={(e) => updateActiveConfig({ encoding: e.target.value })}
                    className="bg-slate-950 border border-slate-800 rounded-lg p-2.5 text-xs outline-none focus:border-blue-500 transition-all"
                  >
                    <option value="UTF-8">UTF-8</option>
                    <option value="ISO-8859-1">Latin-1 (ISO-8859-1)</option>
                    <option value="Windows-1252">Windows-1252</option>
                  </select>
                </div>
              </section>
              <section className="space-y-4">
                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.2em]">
                    Teclas
                  </span>
                  <div className="h-[1px] bg-slate-800/50 flex-1"></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => updateActiveConfig({ backspaceKey: '127' })}
                    className={`p-3 rounded-xl border text-[10px] font-black transition-all ${activeConfig.backspaceKey === '127' ? 'bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-500/10' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-600'}`}
                  >
                    CONTROL-? (127)
                  </button>
                  <button
                    onClick={() => updateActiveConfig({ backspaceKey: '8' })}
                    className={`p-3 rounded-xl border text-[10px] font-black transition-all ${activeConfig.backspaceKey === '8' ? 'bg-blue-600 border-blue-400 text-white shadow-md shadow-blue-500/10' : 'bg-slate-950 border-slate-800 text-slate-500 hover:border-slate-600'}`}
                  >
                    CONTROL-H (8)
                  </button>
                </div>
              </section>
            </div>
          )}
        </main>
      </div>

      <footer className="p-4 bg-slate-950 border-t border-slate-800 flex justify-between items-center">
        <div className="px-2">
          {selectedConnId && (
            <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse"></div>
              <span className="text-[9px] font-black text-slate-600 uppercase tracking-widest">
                Ajustes por sesión
              </span>
            </div>
          )}
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => window.ToolBar.close()}
            className="px-4 py-2 text-slate-500 hover:text-white font-bold text-xs transition-colors"
          >
            Cancelar
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-black rounded-lg transition-all active:scale-95 flex items-center gap-2 disabled:opacity-50"
          >
            {isSaving ? (
              <div className="w-3 h-3 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Save size={14} />
            )}
            <span className="text-[11px] uppercase tracking-wider">Guardar</span>
          </button>
        </div>
      </footer>
    </div>
  )
}
