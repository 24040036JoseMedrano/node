// =====================
//  SISTEMA DE ALERTAS
// =====================
function showAlert(type, title, message) {
  let container = document.getElementById('alert-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'alert-container';
    document.body.appendChild(container);
  }

  const icons = { success: '✓', error: '✕', info: 'i' };

  const toast = document.createElement('div');
  toast.className = 'alert-toast ' + type;
  toast.innerHTML =
    '<div class="alert-icon">' + icons[type] + '</div>' +
    '<div class="alert-body">' +
      '<span class="alert-title">' + title + '</span>' +
      '<span class="alert-msg">' + message + '</span>' +
    '</div>' +
    '<button class="alert-close" onclick="dismissAlert(this)">✕</button>' +
    '<div class="alert-progress"></div>';

  container.appendChild(toast);
  setTimeout(function () { dismissAlert(toast.querySelector('.alert-close')); }, 4000);
}

function dismissAlert(btn) {
  const toast = btn.closest ? btn.closest('.alert-toast') : btn;
  if (!toast || toast.classList.contains('hide')) return;
  toast.classList.add('hide');
  setTimeout(function () { if (toast.parentNode) toast.remove(); }, 300);
}

// Helpers con título y mensaje separados
const alert = {
  success: function (title, msg) { showAlert('success', title, msg); },
  error:   function (title, msg) { showAlert('error',   title, msg); },
  info:    function (title, msg) { showAlert('info',    title, msg); }
};

// Compatibilidad con llamadas antiguas toastr.xxx('mensaje')
const toastr = {
  success: function (msg) { showAlert('success', 'Listo', msg); },
  error:   function (msg) { showAlert('error',   'Atención', msg); },
  info:    function (msg) { showAlert('info',    'Info', msg); },
  warning: function (msg) { showAlert('info',    'Aviso', msg); }
};


// =====================
//  CARGAR CURSOS
// =====================
async function cargarCursos() {
  const contenedor = document.getElementById('cursos');
  if (!contenedor) return;

  try {
    const res = await fetch('/api/cursos');
    const cursos = await res.json();

    if (cursos.length === 0) {
      contenedor.innerHTML = '<div class="empty-state"><p>Aun no hay cursos registrados.</p></div>';
      return;
    }

    contenedor.innerHTML = cursos.map((c, i) => `
      <div class="card" style="animation-delay: ${i * 0.08}s">
        <div class="card-header">
          <span class="card-num">${String(i + 1).padStart(2, '0')}</span>
          <p class="card-category">Curso</p>
          <h3 class="card-title">${c.nombre_curso}</h3>
        </div>
        <div class="card-body">
          <p class="card-instructor">Instructor: <strong>${c.instructor}</strong></p>
          <div class="card-meta">
            <div class="card-meta-item">
              <span class="meta-label">Costo</span>
              <span class="meta-value">$${Number(c.costo).toLocaleString()}</span>
            </div>
            <div class="card-meta-item">
              <span class="meta-label">Duracion</span>
              <span class="meta-value">${c.horas}h</span>
            </div>
          </div>
          <span class="card-badge">Disponible</span>
        </div>
      </div>
    `).join('');

    setTimeout(aplicarTilt, 100);
  } catch (err) {
    console.error('Error al cargar cursos:', err);
  }
}

cargarCursos();


// =====================
//  LOGIN
// =====================
const loginForm = document.getElementById('loginForm');

if (loginForm) {
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(loginForm));

    // Validaciones
    if (!data.correo && !data.password) {
      return alert.error('Campos vacíos', 'Por favor ingresa tu correo y contraseña.');
    }
    if (!data.correo) {
      return alert.error('Correo requerido', 'Ingresa tu correo electrónico para continuar.');
    }
    if (!data.password) {
      return alert.error('Contraseña requerida', 'Ingresa tu contraseña para continuar.');
    }

    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (!result.ok) {
        // Mensaje del servidor (ej: "Credenciales incorrectas")
        return alert.error('Acceso denegado', result.mensaje);
      }

      if (result.rol === 'admin') {
        alert.success('Bienvenida, ' + result.nombre, 'Ingresando al panel de administración...');
        setTimeout(() => { window.location.href = '/dashboard'; }, 1400);
      } else {
        alert.success('Hola, ' + result.nombre, 'Bienvenida de vuelta a la plataforma.');
        setTimeout(() => { window.location.href = '/'; }, 1400);
      }

    } catch (err) {
      alert.error('Error de conexión', 'No se pudo conectar con el servidor. Intenta de nuevo.');
    }
  });
}


// =====================
//  REGISTRO
// =====================
const registerForm = document.getElementById('registerForm');

if (registerForm) {
  registerForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(registerForm));

    // Validaciones
    if (!data.nombre) {
      return alert.error('Nombre requerido', 'Por favor ingresa tu nombre completo.');
    }
    if (!data.correo) {
      return alert.error('Correo requerido', 'Ingresa un correo electrónico válido.');
    }
    if (!data.password) {
      return alert.error('Contraseña requerida', 'Elige una contraseña para tu cuenta.');
    }
    if (data.password.length < 6) {
      return alert.error('Contraseña muy corta', 'La contraseña debe tener al menos 6 caracteres.');
    }

    try {
      const res = await fetch('/api/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (!result.ok) {
        // Ej: "Ese correo ya está registrado"
        return alert.error('No se pudo registrar', result.mensaje);
      }

      alert.success('Cuenta creada', '¡Tu cuenta ha sido creada con éxito! Inicia sesión para continuar.');
      setTimeout(() => { window.location.href = '/login.html'; }, 1800);

    } catch (err) {
      alert.error('Error de conexión', 'No se pudo conectar con el servidor. Intenta de nuevo.');
    }
  });
}


// =====================
//  MODAL — solo cierra con X
// =====================
const btnAbrirForm   = document.getElementById('btnAbrirForm');
const btnCerrarModal = document.getElementById('btnCerrarModal');
const formContainer  = document.getElementById('formContainer');

function abrirModal()  { if (formContainer) formContainer.classList.add('active'); }
function cerrarModal() { if (formContainer) formContainer.classList.remove('active'); }

if (btnAbrirForm)   btnAbrirForm.addEventListener('click', abrirModal);
if (btnCerrarModal) btnCerrarModal.addEventListener('click', cerrarModal);

if (formContainer) {
  formContainer.addEventListener('click', function (e) { e.stopPropagation(); });
}


// =====================
//  CREAR CURSO
// =====================
const cursoForm = document.getElementById('cursoForm');

if (cursoForm) {
  cursoForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(cursoForm));

    // Validaciones
    if (!data.nombre_curso) {
      return alert.error('Campo requerido', 'Ingresa el nombre del curso.');
    }
    if (!data.instructor) {
      return alert.error('Campo requerido', 'Ingresa el nombre del instructor.');
    }
    if (!data.costo || Number(data.costo) <= 0) {
      return alert.error('Costo inválido', 'Ingresa un costo mayor a $0.');
    }
    if (!data.horas || Number(data.horas) <= 0) {
      return alert.error('Horas inválidas', 'Ingresa una duración mayor a 0 horas.');
    }

    try {
      const res = await fetch('/api/cursos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });

      const result = await res.json();

      if (!result.ok) {
        return alert.error('Error al guardar', result.mensaje);
      }

      alert.success('Curso registrado', '"' + data.nombre_curso + '" se agregó correctamente.');
      cursoForm.reset();
      cerrarModal();
      cargarCursos();

    } catch (err) {
      alert.error('Error de conexión', 'No se pudo guardar el curso. Intenta de nuevo.');
    }
  });
}


// =====================
//  LOGOUT
// =====================
const btnLogout = document.getElementById('logout');

if (btnLogout) {
  btnLogout.addEventListener('click', async () => {
    try { await fetch('/api/logout'); } catch (e) {}
    alert.info('Sesión cerrada', 'Has cerrado sesión correctamente. Hasta pronto.');
    setTimeout(() => { window.location.href = '/'; }, 1200);
  });
}


// =====================
//  EFECTO TILT 3D EN CARDS
// =====================
function aplicarTilt() {
  document.querySelectorAll('.card').forEach(card => {
    if (card.dataset.tilt) return;
    card.dataset.tilt = 'true';

    card.addEventListener('mousemove', (e) => {
      const rect    = card.getBoundingClientRect();
      const cx      = rect.left + rect.width  / 2;
      const cy      = rect.top  + rect.height / 2;
      const rotateY =  ((e.clientX - cx) / (rect.width  / 2)) * 10;
      const rotateX = -((e.clientY - cy) / (rect.height / 2)) * 10;
      const mx = ((e.clientX - rect.left) / rect.width)  * 100;
      const my = ((e.clientY - rect.top)  / rect.height) * 100;
      card.style.transform = `perspective(900px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.03,1.03,1.03)`;
      card.style.setProperty('--mx', mx + '%');
      card.style.setProperty('--my', my + '%');
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)';
    });
  });
}

setTimeout(aplicarTilt, 400);