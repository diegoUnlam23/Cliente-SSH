import { Terminal } from 'xterm'
import { FitAddon } from 'xterm-addon-fit'
import 'xterm/css/xterm.css'
import { type terminalConfig } from './types/types'

export const TabTerminal = (): React.JSX.Element => {
  const termRef = useRef<HTMLDivElement>(null)
  const terminal = useRef<Terminal | null>(null)
  const fitAddon = useRef<FitAddon | null>(null)
  const onDataDisposable = useRef<{ dispose: () => void } | null>(null)
}
