/// <reference types="vite/client" />
export interface ITerminalAPI {
  sendData: (data: string) => void
  resize: (cols: number, rows: number) => void
  onData: (callback: (data: string) => void) => void
  onSSHError: (callback: (msg: string) => void) => void
  connect: (config: any) => void
}

declare global {
  interface Window {
    terminalAPI: ITerminalAPI
  }
}
