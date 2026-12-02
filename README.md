# Chat en tiempo real

Actividad: **Conocer JavaScript desde el lado del servidor**.

Chat sencillo donde varios clientes pueden conversar en tiempo real. El servidor está hecho
con Node.js y usa WebSockets (Socket.io) para que todos los mensajes lleguen al instante a
todos los usuarios conectados.

## 🔗 Enlace de la app

**App en línea:** _(pegar aquí el enlace de Render, por ejemplo https://chat-tiempo-real.onrender.com)_

> ⚠️ El primer acceso puede tardar **~1 minuto**: el plan gratuito de Render "duerme" el
> servicio cuando nadie lo usa y lo despierta con la primera visita.

## Funciones

- Enviar mensajes con el botón **Enviar** o con la tecla **Enter**.
- Todos los usuarios conectados reciben los mensajes al instante.
- Aviso de **"X está escribiendo..."**.
- Aviso cuando alguien se une o sale del chat.
- Contador de usuarios en línea.
- Indicador de conexión (**Conectado / Reconectando...**) y reconexión automática; el nombre
  se guarda en el navegador para no perderlo.
- Diseño responsivo (se ve bien en celular).

## Tecnologías

- [Node.js](https://nodejs.org/) (v24 LTS)
- [Express](https://expressjs.com/) — sirve los archivos de la carpeta `public`
- [Socket.io](https://socket.io/) — comunicación en tiempo real (WebSockets)
- HTML, CSS y JavaScript sin frameworks en el cliente

## Estructura

```
├── index.js          # Servidor (Express + Socket.io)
├── package.json
└── public/
    ├── index.html    # Interfaz del chat
    ├── styles.css    # Estilos
    └── chat.js       # Lógica del cliente
```

## Cómo correrlo localmente

1. Instalar [Node.js](https://nodejs.org/) 24 LTS.
2. Clonar el repositorio e instalar dependencias:
   ```bash
   git clone <url-del-repositorio>
   cd chat-tiempo-real
   npm install
   ```
3. Iniciar el servidor:
   ```bash
   npm start
   ```
4. Abrir http://localhost:3000 en dos o más pestañas del navegador y chatear.

La ruta http://localhost:3000/health responde `ok` para comprobar que el servidor está vivo.

## Despliegue en Render

La actividad pedía usar Heroku, pero **Heroku ya no tiene plan gratuito**, así que se usó
[Render](https://render.com/) con su plan Free.

Pasos:

1. Subir el código a un repositorio de GitHub.
2. En el dashboard de Render: **New > Web Service**.
3. Conectar la cuenta de GitHub y elegir este repositorio.
4. Configuración:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
5. Crear el servicio y esperar a que termine el deploy. Render da una URL del tipo
   `https://<nombre>.onrender.com`.

El servidor usa `process.env.PORT`, que es el puerto que Render asigna automáticamente.

**Nota:** en el plan gratuito Render puede cortar las conexiones WebSocket después de unos
minutos. El cliente de Socket.io se reconecta solo y vuelve a enviar el nombre del usuario,
así que el chat sigue funcionando (verás "Reconectando..." por un momento).
