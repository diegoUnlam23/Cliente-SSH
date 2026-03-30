import { Minus, X } from 'lucide-react'

export const SubTitleBar = (): React.JSX.Element => {
  return (
    <div
      className="flex justify-end w-full h-8 bg-slate-900 text-slate-400 items-center select-none border-b border-slate-700"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className="flex h-full" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        <button
          onClick={() => window.ToolBar.minimize()}
          className="w-10 h-full flex items-center justify-center hover:bg-slate-800 transition-colors"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => window.ToolBar.close()}
          className="w-10 h-full flex items-center justify-center hover:bg-red-600 hover:text-white transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
