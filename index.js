// Servidor del chat: Express sirve los archivos estáticos y Socket.io
// se encarga de la comunicación en tiempo real entre los clientes.
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Render asigna el puerto en la variable de entorno PORT
const PORT = process.env.PORT || 3000;

// Servir la carpeta "public" (index.html, styles.css, chat.js)
app.use(express.static(path.join(__dirname, 'public')));

// Ruta de salud: sirve para comprobar que el servidor está vivo
app.get('/health', (req, res) => {
  res.send('ok');
});

// Guardamos el nombre de cada socket conectado para los avisos de entrada/salida
const usuarios = {};

// Limpia y recorta un texto recibido del cliente
function limpiar(texto, max) {
  return String(texto || '').trim().slice(0, max);
}

io.on('connection', (socket) => {
  // Cada vez que alguien se conecta, avisamos a todos cuántos hay en línea
  io.emit('en-linea', io.engine.clientsCount);

  // El cliente nos dice su nombre al conectarse (y también al reconectarse)
  socket.on('unirse', (nombre) => {
    nombre = limpiar(nombre, 30);
    if (!nombre) return;
    const yaEstaba = usuarios[socket.id] === nombre;
    usuarios[socket.id] = nombre;
    if (!yaEstaba) {
      // Avisar a los demás que alguien entró
      socket.broadcast.emit('aviso', `${nombre} se unió al chat`);
    }
  });

  // Mensaje de chat: se reenvía a TODOS (incluido quien lo envió)
  socket.on('chat', (datos) => {
    const usuario = limpiar(datos && datos.usuario, 30);
    const mensaje = limpiar(datos && datos.mensaje, 500);
    if (!usuario || !mensaje) return;
    usuarios[socket.id] = usuario;
    io.emit('chat', { usuario, mensaje });
  });

  // "Está escribiendo": se reenvía a todos MENOS a quien escribe
  socket.on('typing', (usuario) => {
    socket.broadcast.emit('typing', limpiar(usuario, 30));
  });

  // Al desconectarse, avisamos y actualizamos el contador
  socket.on('disconnect', () => {
    const nombre = usuarios[socket.id];
    delete usuarios[socket.id];
    if (nombre) {
      io.emit('aviso', `${nombre} salió del chat`);
    }
    io.emit('en-linea', io.engine.clientsCount);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en el puerto ${PORT}`);
});
