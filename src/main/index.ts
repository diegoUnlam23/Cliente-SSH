import { app, shell, BrowserWindow, ipcMain } from 'electron'
import { join } from 'path'
import { existsSync, promises as fs } from 'fs'
import { electronApp, optimizer, is } from '@electron-toolkit/utils'
import { Client } from 'ssh2'
import icon from '../../resources/icon.png?asset'
import iconv from 'iconv-lite'

const CONNECTIONS_FILE = join(app.getPath('userData'), 'connections.json')

// Mapa para gestionar múltiples sesiones SSH activas
const activeSessions = new Map<string, { conn: Client; stream: any }>()

function registerIpcHandlers(): void {
  // Handlers de Conexiones JSON
  ipcMain.handle('get-connections', async () => {
    try {
      if (!existsSync(CONNECTIONS_FILE)) return []
      const data = await fs.readFile(CONNECTIONS_FILE, 'utf-8')
      return JSON.parse(data)
    } catch (error) {
      console.error('Error reading connections:', error)
      return []
    }
  })

  ipcMain.handle('save-connections', async (_, connections) => {
    try {
      await fs.writeFile(CONNECTIONS_FILE, JSON.stringify(connections, null, 2))
      return true
    } catch (error) {
      console.error('Error saving connections:', error)
      return false
    }
  })

  // Handlers de SSH Multi-sesión
  ipcMain.on('ssh-connect', (event, { sessionId, config }) => {
    console.log(`[SSH] Intentando conectar a ${config.host} para la sesión ${sessionId}`)
    
    if (activeSessions.has(sessionId)) {
      activeSessions.get(sessionId)?.conn.end()
      activeSessions.delete(sessionId)
    }

    const conn = new Client()
    conn
      .on('ready', () => {
        console.log(`[SSH] Sesión ${sessionId} lista (ready)`)
        conn.shell(
          {
            term: 'xterm-256color',
            cols: config.cols || 80,
            rows: config.rows || 24
          },
          (err, stream) => {
            if (err) {
              console.error(`[SSH] Error al crear shell: ${err.message}`)
              return event.reply(`ssh:error:${sessionId}`, err.message)
            }

            activeSessions.set(sessionId, { conn, stream })

            stream.on('data', (data: Buffer) => {
              const decoded = iconv.decode(data, config.encoding || 'UTF-8')
              event.reply(`terminal:output:${sessionId}`, decoded)
            })

            stream.on('close', () => {
              console.log(`[SSH] Stream cerrado para ${sessionId}`)
              conn.end()
              activeSessions.delete(sessionId)
              event.reply(`terminal:closed:${sessionId}`)
            })
          }
        )
      })
      .on('keyboard-interactive', (_name, _instructions, _instructionsLang, prompts, finish) => {
        console.log(`[SSH] Autenticación interactiva solicitada (${prompts.length} prompts)`)
        if (prompts.length > 0 && config.password) {
          finish([config.password])
        } else {
          finish([])
        }
      })
      .on('error', (err) => {
        console.error(`[SSH] Error en conexión ${sessionId}: ${err.message}`)
        event.reply(`ssh:error:${sessionId}`, err.message)
      })
      .connect({
        host: config.host,
        port: config.port || 22,
        username: config.username,
        password: config.password,
        tryKeyboard: true, // Forzar modo interactivo
        agent: null,       // Ignorar agentes locales para evitar conflictos
        readyTimeout: 40000,
        keepaliveInterval: 10000,
        // Añadir algoritmos comunes por si el servidor es muy moderno o antiguo
        algorithms: {
          serverHostKey: ['ssh-ed25519', 'ecdsa-sha2-nistp256', 'rsa-sha2-512', 'rsa-sha2-256', 'ssh-rsa'],
          kex: ['curve25519-sha256@libssh.org', 'ecdh-sha2-nistp256', 'diffie-hellman-group14-sha256'],
          cipher: ['aes128-ctr', 'aes192-ctr', 'aes256-ctr', 'aes128-gcm@openssh.com']
        }
      })

  })

  ipcMain.on('terminal:input', (_, { sessionId, data }) => {
    const session = activeSessions.get(sessionId)
    if (session?.stream?.writable) {
      session.stream.write(data)
    }
  })

  ipcMain.on('terminal:resize', (_, { sessionId, cols, rows }) => {
    const session = activeSessions.get(sessionId)
    if (session?.stream) {
      session.stream.setWindow(rows, cols, 0, 0)
    }
  })

  ipcMain.on('terminal:close', (_, sessionId) => {
    const session = activeSessions.get(sessionId)
    if (session) {
      session.conn.end()
      activeSessions.delete(sessionId)
    }
  })
}

function createWindow(): void {
  const mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    show: false,
    autoHideMenuBar: true,
    ...(process.platform === 'linux' ? { icon } : {}),
    frame: false,
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  mainWindow.on('ready-to-show', () => {
    mainWindow.maximize()
    mainWindow.show()
  })

  ipcMain.on('window-minimize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.minimize()
  })
  ipcMain.on('window-maximize', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    if (win?.isMaximized()) {
      win.unmaximize()
    } else {
      win?.maximize()
    }
  })
  ipcMain.on('window-close', (event) => {
    const win = BrowserWindow.fromWebContents(event.sender)
    win?.close()
  })

  ipcMain.on('subwindow', () => {
    createSubWindows()
  })

  mainWindow.webContents.setWindowOpenHandler((details) => {
    shell.openExternal(details.url)
    return { action: 'deny' }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    mainWindow.loadURL(process.env['ELECTRON_RENDERER_URL'])
  } else {
    mainWindow.loadFile(join(__dirname, '../renderer/index.html'))
  }
}

app.whenReady().then(() => {
  electronApp.setAppUserModelId('com.electron')
  app.on('browser-window-created', (_, window) => {
    optimizer.watchWindowShortcuts(window)
  })
  registerIpcHandlers()
  createWindow()
  app.on('activate', function () {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

process.on('uncaughtException', (error) => {
  console.log('Capturado error global:', error)
})

function createSubWindows() {
  const subWindow = new BrowserWindow({
    width: 450,
    height: 550,
    show: false,
    autoHideMenuBar: true,
    frame: false,
    resizable: false,
    backgroundColor: '#0f172a',
    webPreferences: {
      preload: join(__dirname, '../preload/index.js'),
      sandbox: false
    }
  })

  if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
    subWindow.loadURL(`${process.env['ELECTRON_RENDERER_URL']}#/settings`)
  } else {
    const indexPath = join(__dirname, '../renderer/index.html')
    subWindow.loadURL(`file://${indexPath}#/settings`)
  }

  subWindow.once('ready-to-show', () => {
    subWindow.show()
  })
}
