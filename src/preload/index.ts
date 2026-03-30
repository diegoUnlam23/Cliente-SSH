import { contextBridge, ipcRenderer } from 'electron'
import { electronAPI } from '@electron-toolkit/preload'
// Custom APIs for renderer
const api = {}

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI)
    contextBridge.exposeInMainWorld('api', api)
  } catch (error) {
    console.error(error)
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI
  // @ts-ignore (define in dts)
  window.api = api
}

contextBridge.exposeInMainWorld('terminalAPI', {
  // Conexiones
  getConnections: () => ipcRenderer.invoke('get-connections'),
  saveConnections: (connections: any[]) => ipcRenderer.invoke('save-connections', connections),

  // SSH & Terminal
  sendData: (data: any) => ipcRenderer.send('terminal:input', data),
  resize: (sessionId: string, cols: number, rows: number) => ipcRenderer.send('terminal:resize', { sessionId, cols, rows }),

  onData: (callback: (data: string) => void, sessionId: string) => {
    ipcRenderer.removeAllListeners(`terminal:output:${sessionId}`)
    ipcRenderer.on(`terminal:output:${sessionId}`, (_event, data) => callback(data))
  },
  onSSHError: (callback: (msg: string) => void, sessionId: string) => {
    ipcRenderer.removeAllListeners(`ssh:error:${sessionId}`)
    ipcRenderer.on(`ssh:error:${sessionId}`, (_event, msg) => callback(msg))
  },
  connect: (payload: { sessionId: string; config: any }) => ipcRenderer.send('ssh-connect', payload)
})

contextBridge.exposeInMainWorld('ToolBar', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  options: () => ipcRenderer.send('subwindow')
})
