// Cliente del chat. Socket.io se reconecta solo si se pierde la conexión
// (reconnection: true es el valor por defecto, aquí lo dejamos explícito).
const socket = io({
  reconnection: true,
  reconnectionDelay: 1000,
  reconnectionDelayMax: 5000
});

// Elementos de la página
const formulario = document.getElementById('formulario');
const usuario = document.getElementById('usuario');
const mensaje = document.getElementById('mensaje');
const mensajes = document.getElementById('mensajes');
const ventana = document.getElementById('ventana');
const escribiendo = document.getElementById('escribiendo');
const estado = document.getElementById('estado');
const enLinea = document.getElementById('en-linea');

// Recuperar el nombre guardado (así se conserva al recargar o reconectar)
usuario.value = localStorage.getItem('nombre') || '';

usuario.addEventListener('change', () => {
  localStorage.setItem('nombre', usuario.value.trim());
  avisarNombre();
});

// Le dice al servidor quién somos (si ya escribimos un nombre)
function avisarNombre() {
  const nombre = usuario.value.trim();
  if (nombre) {
    socket.emit('unirse', nombre);
  }
}

// Baja el scroll hasta el último mensaje
function bajarScroll() {
  ventana.scrollTop = ventana.scrollHeight;
}

// Agrega un párrafo de aviso (gris y centrado)
function agregarAviso(texto) {
  const p = document.createElement('p');
  p.className = 'aviso';
  p.textContent = texto; // textContent evita que se inyecte HTML
  mensajes.appendChild(p);
  bajarScroll();
}

// Enviar mensaje (botón Enviar o tecla Enter, porque es un formulario)
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  const nombre = usuario.value.trim();
  const texto = mensaje.value.trim();
  if (!nombre || !texto) return;

  localStorage.setItem('nombre', nombre);
  socket.emit('chat', { usuario: nombre, mensaje: texto });
  mensaje.value = '';
  mensaje.focus();
});

// Avisar que estamos escribiendo
mensaje.addEventListener('input', () => {
  const nombre = usuario.value.trim();
  if (nombre) {
    socket.emit('typing', nombre);
  }
});

// ---- Eventos que llegan del servidor ----

// Nuevo mensaje de chat
socket.on('chat', (datos) => {
  escribiendo.textContent = '';

  const div = document.createElement('div');
  div.className = 'mensaje';
  if (datos.usuario === usuario.value.trim()) {
    div.classList.add('mensaje--mio');
  }

  const autor = document.createElement('strong');
  autor.textContent = datos.usuario;

  const texto = document.createElement('span');
  texto.textContent = datos.mensaje;

  div.appendChild(autor);
  div.appendChild(texto);
  mensajes.appendChild(div);
  bajarScroll();
});

// Alguien más está escribiendo: mostramos el aviso por 2 segundos
let temporizador;
socket.on('typing', (nombre) => {
  escribiendo.textContent = `${nombre} está escribiendo...`;
  clearTimeout(temporizador);
  temporizador = setTimeout(() => {
    escribiendo.textContent = '';
  }, 2000);
});

// Avisos de conexión / desconexión de otros usuarios
socket.on('aviso', agregarAviso);

// Número de usuarios en línea
socket.on('en-linea', (total) => {
  enLinea.textContent = `${total} en línea`;
});

// ---- Estado de la conexión ----

socket.on('connect', () => {
  estado.textContent = 'Conectado';
  estado.className = 'estado estado--conectado';
  // Al conectar (o reconectar) volvemos a enviar el nombre
  avisarNombre();
});

socket.on('disconnect', () => {
  estado.textContent = 'Reconectando...';
  estado.className = 'estado estado--reconectando';
});
