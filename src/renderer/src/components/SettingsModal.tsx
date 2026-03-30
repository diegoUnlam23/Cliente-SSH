import { SubTitleBar } from './SubTitleBar'
import { useState } from 'react'
import { terminalConfig } from '../types/types'

export const SettingsModal = () => {
  const [config, setConfig] = useState<terminalConfig>({
    fontFamily: 'monospace',
    fontSize: 14,
    cursorBlink: true,
    cursorStyle: 'block',
    encoding: 'UTF-8',
    bellStyle: 'none',
    backspaceKey: '127',
    theme: {
      background: '#1e293b',
      foreground: '#f8fafc',
      cursor: '#f8fafc'
    }
  })

  return (
    <div className="flex flex-col h-screen w-screen bg-slate-900 text-white overflow-hidden border border-slate-700 shadow-2xl">
      {/* Header con TitleBar */}
      <SubTitleBar />

      {/* Body - Scrollable */}
      <div className="flex-1 p-6 space-y-6 overflow-y-auto custom-scrollbar">
        <h2 className="text-xl font-bold text-blue-400 mb-4 px-1">Configuración</h2>

        {/* Apariencia del Cursor */}
        <section className="space-y-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Cursor</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <label className="text-xs text-slate-400">Estilo</label>
              <select
                value={config.cursorStyle}
                onChange={(e) => setConfig({ ...config, cursorStyle: e.target.value as any })}
                className="bg-slate-900 border border-slate-600 rounded p-2 text-sm outline-none focus:border-blue-500 transition-colors"
              >
                <option value="block">Block (█)</option>
                <option value="underline">Underline (_)</option>
                <option value="bar">Bar (|)</option>
              </select>
            </div>
            <div className="flex items-center gap-2 pt-6">
              <input
                type="checkbox"
                id="cursorBlink"
                checked={config.cursorBlink}
                onChange={(e) => setConfig({ ...config, cursorBlink: e.target.checked })}
                className="accent-blue-500 w-4 h-4"
              />
              <label htmlFor="cursorBlink" className="text-sm cursor-pointer select-none">
                Cursor Parpadeante
              </label>
            </div>
          </div>
        </section>

        {/* Translation / Encoding */}
        <section className="space-y-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Codificación (Translation)
          </h3>
          <select
            value={config.encoding}
            onChange={(e) => setConfig({ ...config, encoding: e.target.value })}
            className="w-full bg-slate-900 border border-slate-600 rounded p-2 text-sm outline-none focus:border-blue-500 transition-colors"
          >
            <option value="UTF-8">UTF-8</option>
            <option value="ISO-8859-1">ISO-8859-1 (Latin-1)</option>
            <option value="Windows-1252">Windows-1252</option>
          </select>
        </section>

        {/* Colores */}
        <section className="space-y-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Colores</h3>
          <div className="flex items-center justify-between p-2 bg-slate-900/50 rounded border border-slate-800">
            <span className="text-sm">Color de Fondo</span>
            <input
              type="color"
              value={config.theme.background}
              onChange={(e) =>
                setConfig({
                  ...config,
                  theme: { ...config.theme, background: e.target.value }
                })
              }
              className="w-8 h-8 rounded bg-transparent border-none cursor-pointer"
            />
          </div>
        </section>

        {/* Teclas Especiales */}
        <section className="space-y-4 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
          <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Tecla Backspace
          </h3>
          <div className="flex gap-6 p-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="radio"
                name="backspace"
                className="accent-blue-500"
                checked={config.backspaceKey === '127'}
                onChange={() => setConfig({ ...config, backspaceKey: '127' })}
              />
              Control-? (127)
            </label>
            <label className="flex items-center gap-2 cursor-pointer text-sm">
              <input
                type="radio"
                name="backspace"
                className="accent-blue-500"
                checked={config.backspaceKey === '8'}
                onChange={() => setConfig({ ...config, backspaceKey: '8' })}
              />
              Control-H (8)
            </label>
          </div>
        </section>
      </div>

      {/* Footer */}
      <div className="p-4 bg-slate-900/80 border-t border-slate-700 flex justify-end gap-3">
        <button
          onClick={() => window.ToolBar.close()}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-lg transition-all active:scale-95 shadow-lg"
        >
          Guardar y Aplicar
        </button>
      </div>
    </div>
  )
}
