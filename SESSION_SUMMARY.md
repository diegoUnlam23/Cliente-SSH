# SSH Client - Resumen de Sesión

## 🚀 Estado Actual del Proyecto
El proyecto es un cliente SSH avanzado desarrollado con **Electron, React y TypeScript**. Se ha implementado una arquitectura multi-sesión escalable con un sistema de layout dinámico inspirado en IDEs modernos como Zed o VS Code.

## ✨ Funcionalidades Implementadas

### 1. Proceso Principal (Main Process)
- **Multi-sesión SSH**: Gestión de múltiples conexiones simultáneas mediante un `Map` indexado por `sessionId`.
- **Autenticación SSH Robusta**:
    - Soporte para métodos `password` y `keyboard-interactive`.
    - Configuración de algoritmos modernos (SHA-2, Ed25519) para máxima compatibilidad.
    - Desactivación de agentes SSH locales (`agent: null`) para evitar conflictos de autenticación.
- **Persistencia JSON**: Handlers de IPC para leer/escribir `connections.json` en la carpeta `userData`.
- **Ventanas Múltiples**: Soporte para ventana principal y ventana de ajustes independiente mediante rutas de hash (`#/settings`).
- **Control de Ventanas Genérico**: Los botones de la barra de título actúan sobre la ventana que los solicita.

### 2. Interfaz de Usuario (Renderer)
- **Layout de Mosaico (Tiling)**:
    - Sistema de paneles dinámicos que permite dividir la pantalla en 4 direcciones (arriba, abajo, izquierda, derecha) mediante arrastre.
    - Indicadores visuales de "zonas calientes" (hot zones) durante el arrastre.
    - Distribución de espacio equitativa (50/50) mediante Flexbox.
- **Gestión de Pestañas**:
    - Pestañas arrastrables y reordenables dentro de cada panel.
    - Estilo visual minimalista inspirado en el editor Zed.
- **Sidebar Funcional**:
    - Formulario para añadir nuevas conexiones (Nombre, Host, Puerto, Usuario, Password).
    - Lista de conexiones persistente con opción de borrado.
- **Terminal (xterm.js)**:
    - Componente `TerminalPane` que encapsula la lógica de `xterm.js` y `FitAddon`.
    - Suscripción dinámica a canales de datos específicos por sesión.

### 3. Barra de Títulos (TitleBars)
- **`TittleBar.tsx`**: Barra principal con menú de opciones, título y controles de ventana.
- **`SubTitleBar.tsx`**: Barra minimalista para la ventana de ajustes (solo minimizar y cerrar).

## 🛠️ Problemas Resueltos en esta Sesión
1.  **Error SSH "methods failed"**: Se solucionó forzando la desactivación del agente local y añadiendo soporte interactivo de teclado.
2.  **Sincronización de Sesiones**: Se corrigió el `useEffect` en `App.tsx` para que las nuevas sesiones aparezcan instantáneamente en el panel enfocado.
3.  **Layout Split**: Se ajustó la lógica de división para que sea intuitiva (multidireccional) y respete las proporciones de pantalla.
4.  **Error en Preload**: Se corrigió un typo crítico (`exposeInInMainWorld`) que impedía la comunicación entre procesos.

## 📝 Próximos Pasos
- Implementar la sincronización de configuraciones (colores, fuentes) entre la ventana de ajustes y la ventana principal.
- Añadir soporte para llaves SSH (archivos `.pem`/`.pub`).
- Mejorar el feedback visual de conexión (spinner/loading state).
- Implementar búsqueda en el buffer de la terminal.

---
*Sesión finalizada el 30 de marzo de 2026.*
