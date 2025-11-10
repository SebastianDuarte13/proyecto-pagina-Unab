// ==========================================
// PORTAL UNAB - Verificación de Autenticación
// ==========================================

// Verificar si el usuario está autenticado
function checkAuth() {
  const isLoggedIn = localStorage.getItem('isLoggedIn');
  const userData = localStorage.getItem('userData');

  // Si no está logueado, redirigir al login
  if (isLoggedIn !== 'true' || !userData) {
    // No redirigir si ya estamos en login.html
    if (!window.location.pathname.includes('login.html')) {
      window.location.href = 'login.html';
    }
    return null;
  }

  return JSON.parse(userData);
}

// Cargar datos del usuario en la página
function loadUserData() {
  const user = checkAuth();
  
  if (!user) return;

  // Actualizar elementos del DOM con los datos del usuario
  const elements = {
    'userName': user.nombreCompleto,
    'userInitials': `${user.nombre.charAt(0)}${user.apellido.charAt(0)}`,
    'userCareer': user.programa,
    'user-name': user.nombreCompleto,
    'user-name-header': user.nombreCompleto
  };

  Object.entries(elements).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  });

  // Actualizar horas libres si existen los elementos
  updateHorasLibres(user.horasLibres);
}

// Actualizar visualización de horas libres
function updateHorasLibres(horasLibres) {
  if (!horasLibres) return;

  const { acumuladas = 0, meta = 20 } = horasLibres;
  const faltantes = meta - acumuladas;
  const porcentaje = Math.round((acumuladas / meta) * 100);

  // Actualizar elementos
  const updates = {
    'hlTotal': `${acumuladas}/${meta}`,
    'hl-current': `${acumuladas}/${meta}`,
    'hl-accumulated': acumuladas,
    'hl-remaining': faltantes,
    'hl-goal': meta,
    'hl-percentage': `${porcentaje}% completado`
  };

  Object.entries(updates).forEach(([id, value]) => {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  });

  // Actualizar barra de progreso
  const progressBar = document.getElementById('hl-progress-bar');
  if (progressBar) {
    progressBar.style.width = `${porcentaje}%`;
  }
}

// Manejar cierre de sesión
function setupLogout() {
  const logoutBtn = document.getElementById('logoutBtn');
  
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      
      if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
        localStorage.removeItem('userData');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('rememberMe');
        
        // Mostrar mensaje
        alert('Sesión cerrada exitosamente');
        
        // Redirigir al login
        window.location.href = 'login.html';
      }
    });
  }
}

// Inicializar cuando cargue el DOM
document.addEventListener('DOMContentLoaded', () => {
  // Solo verificar auth si NO estamos en login.html
  if (!window.location.pathname.includes('login.html')) {
    loadUserData();
    setupLogout();
  }
});

// Exponer funciones globalmente
window.checkAuth = checkAuth;
window.logout = logout;

console.log('✅ Sistema de autenticación verificado');
