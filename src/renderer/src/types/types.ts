export interface terminalConfig {
  fontFamily: string
  fontSize: number
  cursorBlink: boolean
  theme: {
    background: string
    foreground: string
    cursor: string
  }
  cursorStyle: 'block' | 'underline' | 'bar'
  encoding: string
  bellStyle: 'none' | 'visual' | 'sound'
  backspaceKey?: string
}
