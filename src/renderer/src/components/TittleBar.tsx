import { Minus, Square, X, Menu } from 'lucide-react'

export const TittleBar = (): React.JSX.Element => {
  const buttons = [
    { 
      icon: <Minus className="w-3.5 h-3.5" />, 
      onClick: () => window.ToolBar.minimize(),
      hoverClass: 'hover:bg-slate-700'
    },
    { 
      icon: <Square className="w-3.5 h-3.5" />, 
      onClick: () => window.ToolBar.maximize(),
      hoverClass: 'hover:bg-slate-700'
    },
    { 
      icon: <X className="w-3.5 h-3.5" />, 
      onClick: () => window.ToolBar.close(),
      hoverClass: 'hover:bg-red-600'
    }
  ]

  return (
    <div
      className="flex justify-between w-full h-10 bg-slate-900 text-slate-300 items-center border-b border-slate-800 select-none"
      style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
    >
      <div className="flex items-center gap-2 px-3">
        <button 
          className="p-1.5 hover:bg-slate-800 rounded-md transition-colors"
          style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          onClick={() => window.ToolBar.options()}
        >
          <Menu className="w-4 h-4" />
        </button>
        <span className="text-xs font-medium tracking-wider uppercase opacity-70">SSH Client</span>
      </div>

      <div className="flex h-full" style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}>
        {buttons.map((btn, index) => (
          <button
            key={index}
            onClick={btn.onClick}
            className={`w-12 h-full flex items-center justify-center transition-colors ${btn.hoverClass}`}
          >
            {btn.icon}
          </button>
        ))}
      </div>
    </div>
  )
}
