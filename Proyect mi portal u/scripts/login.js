// ==========================================
// PORTAL UNAB - Sistema de Autenticación
// ==========================================

// ⚠️ CREDENCIALES DE PRUEBA (No usar en producción)
const CREDENTIALS = {
  // Usuario de ejemplo 1
  "jduarte@unab.edu.co": {
    password: "unab2024",
    nombre: "Johan Sebastian",
    apellido: "Duarte Reyes",
    codigo: "U00123456",
    programa: "Ingeniería de Sistemas",
    facultad: "Ingeniería",
    rol: "estudiante"
  },
  // Usuario de ejemplo 2
  "admin@unab.edu.co": {
    password: "admin123",
    nombre: "Administrador",
    apellido: "Portal",
    codigo: "U00000001",
    programa: "Administración",
    facultad: "Administrativas",
    rol: "admin"
  },
  // Usuario de ejemplo 3
  "estudiante@unab.edu.co": {
    password: "estudiante123",
    nombre: "María",
    apellido: "García López",
    codigo: "U00654321",
    programa: "Medicina",
    facultad: "Ciencias de la Salud",
    rol: "estudiante"
  }
};

// Cambiar entre tabs (Login / Registro)
function showTab(tabName) {
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');
  const tabBtns = document.querySelectorAll('.tab-btn');

  tabBtns.forEach(btn => btn.classList.remove('active'));

  if (tabName === 'login') {
    loginForm.classList.add('active');
    registerForm.classList.remove('active');
    tabBtns[0].classList.add('active');
  } else {
    loginForm.classList.remove('active');
    registerForm.classList.add('active');
    tabBtns[1].classList.add('active');
  }
}

// Manejar inicio de sesión
function handleLogin(event) {
  event.preventDefault();
  
  const email = document.getElementById('loginEmail').value.trim();
  const password = document.getElementById('loginPassword').value;
  const remember = document.querySelector('input[name="remember"]').checked;

  // Validar credenciales
  if (CREDENTIALS[email] && CREDENTIALS[email].password === password) {
    const userData = CREDENTIALS[email];
    
    // Guardar datos del usuario
    const userSession = {
      nombre: userData.nombre,
      apellido: userData.apellido,
      nombreCompleto: `${userData.nombre} ${userData.apellido}`,
      codigo: userData.codigo,
      email: email,
      facultad: userData.facultad,
      programa: userData.programa,
      rol: userData.rol,
      horasLibres: {
        acumuladas: 0,
        meta: 20
      }
    };

    // Guardar en localStorage
    localStorage.setItem('userData', JSON.stringify(userSession));
    localStorage.setItem('isLoggedIn', 'true');
    
    if (remember) {
      localStorage.setItem('rememberMe', 'true');
    }

    // Mostrar mensaje de éxito
    showAlert('¡Inicio de sesión exitoso! Redirigiendo...', 'success');

    // Redirigir al dashboard
    setTimeout(() => {
      window.location.href = 'index.html';
    }, 1500);

  } else {
    showAlert('Correo o contraseña incorrectos. Por favor, intenta de nuevo.', 'error');
  }
}

// Manejar registro
function handleRegister(event) {
  event.preventDefault();

  const firstName = document.getElementById('firstName').value.trim();
  const lastName = document.getElementById('lastName').value.trim();
  const email = document.getElementById('registerEmail').value.trim();
  const studentId = document.getElementById('studentId').value.trim();
  const career = document.getElementById('career').value;
  const password = document.getElementById('registerPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  // Validaciones
  if (!email.endsWith('@unab.edu.co')) {
    showAlert('Debes usar un correo institucional @unab.edu.co', 'error');
    return;
  }

  if (password !== confirmPassword) {
    showAlert('Las contraseñas no coinciden', 'error');
    return;
  }

  if (password.length < 6) {
    showAlert('La contraseña debe tener al menos 6 caracteres', 'error');
    return;
  }

  // Verificar si el usuario ya existe
  if (CREDENTIALS[email]) {
    showAlert('Este correo ya está registrado. Por favor, inicia sesión.', 'error');
    return;
  }

  // En un sistema real, aquí se enviaría al backend
  // Por ahora, solo mostramos un mensaje de éxito
  showAlert('¡Registro exitoso! Por favor, inicia sesión.', 'success');
  
  // Cambiar a la pestaña de login
  setTimeout(() => {
    showTab('login');
    document.getElementById('loginEmail').value = email;
  }, 1500);
}

// Mostrar alertas
function showAlert(message, type = 'success') {
  const alertDiv = document.getElementById('authAlert');
  const alertMessage = document.getElementById('alertMessage');
  
  alertDiv.className = `alert alert-${type}`;
  alertMessage.textContent = message;
  alertDiv.style.display = 'block';

  // Ocultar después de 5 segundos
  setTimeout(() => {
    alertDiv.style.display = 'none';
  }, 5000);
}

// Iniciar sesión con Google (simulado)
function loginWithGoogle() {
  showAlert('Función de inicio de sesión con Google próximamente disponible', 'error');
}

// Verificar si ya está logueado
document.addEventListener('DOMContentLoaded', () => {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  
  // Si ya está logueado y está en login.html, redirigir al dashboard
  if (isLoggedIn === 'true' && window.location.pathname.includes('login.html')) {
    window.location.href = 'index.html';
  }

  // Agregar event listeners a los formularios
  const loginForm = document.querySelector('#loginForm form');
  const registerForm = document.querySelector('#registerForm form');

  if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
  }

  if (registerForm) {
    registerForm.addEventListener('submit', handleRegister);
  }
});

// Función para cerrar sesión (puede ser llamada desde cualquier página)
function logout() {
  localStorage.removeItem('userData');
  localStorage.removeItem('isLoggedIn');
  localStorage.removeItem('rememberMe');
  window.location.href = 'login.html';
}

// Hacer disponible globalmente
window.showTab = showTab;
window.handleLogin = handleLogin;
window.handleRegister = handleRegister;
window.loginWithGoogle = loginWithGoogle;
window.logout = logout;

console.log('🔐 Sistema de autenticación cargado');
console.log('📧 Credenciales de prueba:');
console.log('   • jduarte@unab.edu.co / unab2024');
console.log('   • admin@unab.edu.co / admin123');
console.log('   • estudiante@unab.edu.co / estudiante123');
