import { contextBridge, ipcRenderer } from 'electron'

contextBridge.exposeInMainWorld('terminalAPI', {
  // Conexiones
  getConnections: () => ipcRenderer.invoke('get-connections'),
  saveConnections: (connections: any[]) => ipcRenderer.invoke('save-connections', connections),
  
  // Notificar cambios a todas las ventanas
  notifyUpdate: () => ipcRenderer.send('broadcast-connections'),

  // SSH & Terminal
  sendData: (data: any) => ipcRenderer.send('terminal:input', data),
  resize: (payload: { sessionId: string; cols: number; rows: number }) => ipcRenderer.send('terminal:resize', payload),

  onData: (callback: (data: string) => void, sessionId: string) => {
    const channel = sessionId === 'system' ? 'system:reload-connections' : `terminal:output:${sessionId}`
    const listener = (_event: any, data: string) => callback(data)
    ipcRenderer.on(channel, listener)
    return () => ipcRenderer.removeListener(channel, listener)
  },

  onSSHError: (callback: (msg: string) => void, sessionId: string) => {
    const channel = `ssh:error:${sessionId}`
    const listener = (_event: any, msg: string) => callback(msg)
    ipcRenderer.on(channel, listener)
    return () => ipcRenderer.removeListener(channel, listener)
  },

  // NUEVO: Listener para cierre de sesión
  onClose: (callback: () => void, sessionId: string) => {
    const channel = `terminal:closed:${sessionId}`
    const listener = () => callback()
    ipcRenderer.on(channel, listener)
    return () => ipcRenderer.removeListener(channel, listener)
  },

  connect: (payload: { sessionId: string; config: any }) => ipcRenderer.send('ssh-connect', payload),
  disconnect: (sessionId: string) => ipcRenderer.send('terminal:close', sessionId)
})

contextBridge.exposeInMainWorld('ToolBar', {
  minimize: () => ipcRenderer.send('window-minimize'),
  maximize: () => ipcRenderer.send('window-maximize'),
  close: () => ipcRenderer.send('window-close'),
  options: () => ipcRenderer.send('subwindow')
})
