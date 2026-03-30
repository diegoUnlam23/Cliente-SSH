export interface terminalConfig {
  fontFamily: string
  fontSize: number
  cursorBlink: boolean
  theme: {
    background: string
    foreground: string
    cursor: string
    black?: string
    red?: string
    green?: string
    yellow?: string
    blue?: string
    magenta?: string
    cyan?: string
    white?: string
    brightBlack?: string
    brightRed?: string
    brightGreen?: string
    brightYellow?: string
    brightBlue?: string
    brightMagenta?: string
    brightCyan?: string
    brightWhite?: string
  }
  cursorStyle: 'block' | 'underline' | 'bar'
  encoding: string
  bellStyle: 'none' | 'visual' | 'sound'
  backspaceKey?: string
}
