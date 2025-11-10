// ==========================================
// PORTAL UNAB - JavaScript Principal
// ==========================================

// Datos simulados del usuario
const userData = {
  nombre: "Johan Sebastian",
  apellido: "Duarte Reyes",
  nombreCompleto: "Johan Sebastian Duarte Reyes",
  codigo: "U00187469",
  email: "jduarte@unab.edu.co",
  facultad: "Ingeniería",
  programa: "Ingeniería de Sistemas",
  horasLibres: {
    acumuladas: 0,
    meta: 20,
  },
}

// Base de datos de eventos simulada
const eventosData = [
  {
    id: 1,
    nombre: "Ingeniotic 2024",
    descripcion: "Congreso de Ingeniería y Tecnología con conferencias, talleres y networking",
    categoria: "academico",
    fecha: "2024-12-15",
    horaInicio: "08:00",
    horaFin: "18:00",
    lugar: "Auditorio Principal UNAB",
    horasLibres: 4,
    cuposDisponibles: 150,
    cuposTotales: 200,
    requisitos: ["Estudiante activo", "Inscripción previa"],
    instructor: "Dr. Carlos Martínez",
    estado: "abierto",
  },
  {
    id: 2,
    nombre: "UNAB Fest 2024",
    descripcion: "Festival cultural con música, danza, teatro y exposiciones artísticas",
    categoria: "cultural",
    fecha: "2024-12-20",
    horaInicio: "14:00",
    horaFin: "22:00",
    lugar: "Campus UNAB",
    horasLibres: 3,
    cuposDisponibles: 500,
    cuposTotales: 500,
    requisitos: ["Estudiante activo"],
    instructor: "Dirección Cultural",
    estado: "abierto",
  },
  {
    id: 3,
    nombre: "Semana de Ingeniería",
    descripcion: "Semana dedicada a talleres, conferencias y competencias de ingeniería",
    categoria: "academico",
    fecha: "2025-01-10",
    horaInicio: "08:00",
    horaFin: "17:00",
    lugar: "Facultad de Ingeniería",
    horasLibres: 5,
    cuposDisponibles: 80,
    cuposTotales: 100,
    requisitos: ["Estudiante de Ingeniería", "Inscripción previa"],
    instructor: "Facultad de Ingeniería",
    estado: "abierto",
  },
  {
    id: 4,
    nombre: "Ulibro 2024",
    descripcion: "Feria del libro con presentaciones de autores, talleres literarios y más",
    categoria: "cultural",
    fecha: "2025-01-25",
    horaInicio: "09:00",
    horaFin: "19:00",
    lugar: "Plaza Central UNAB",
    horasLibres: 2,
    cuposDisponibles: 300,
    cuposTotales: 300,
    requisitos: ["Estudiante activo"],
    instructor: "Dirección Cultural",
    estado: "abierto",
  },
  {
    id: 5,
    nombre: "Torneo Deportivo Interfacultades",
    descripcion: "Competencia deportiva entre las diferentes facultades de la UNAB",
    categoria: "deportivo",
    fecha: "2025-02-05",
    horaInicio: "08:00",
    horaFin: "16:00",
    lugar: "Canchas Deportivas UNAB",
    horasLibres: 3,
    cuposDisponibles: 200,
    cuposTotales: 250,
    requisitos: ["Estudiante activo", "Registro por equipo"],
    instructor: "Bienestar Universitario",
    estado: "abierto",
  },
  {
    id: 6,
    nombre: "Hackathon UNAB 2025",
    descripcion: "Maratón de programación de 48 horas para desarrollar soluciones innovadoras",
    categoria: "academico",
    fecha: "2025-02-15",
    horaInicio: "08:00",
    horaFin: "18:00",
    lugar: "Laboratorios de Sistemas",
    horasLibres: 6,
    cuposDisponibles: 50,
    cuposTotales: 60,
    requisitos: ["Conocimientos de programación", "Inscripción por equipos"],
    instructor: "Programa de Ingeniería de Sistemas",
    estado: "abierto",
  },
  {
    id: 7,
    nombre: "Seminario de Emprendimiento",
    descripcion: "Charlas y talleres sobre creación de empresas y gestión de startups",
    categoria: "social",
    fecha: "2025-02-28",
    horaInicio: "14:00",
    horaFin: "18:00",
    lugar: "Auditorio de Negocios",
    horasLibres: 2,
    cuposDisponibles: 120,
    cuposTotales: 150,
    requisitos: ["Estudiante activo"],
    instructor: "Facultad de Economía y Negocios",
    estado: "abierto",
  },
  {
    id: 8,
    nombre: "Jornada de Responsabilidad Social",
    descripcion: "Actividades de servicio comunitario y voluntariado",
    categoria: "social",
    fecha: "2025-03-10",
    horaInicio: "08:00",
    horaFin: "14:00",
    lugar: "Comunidades aledañas",
    horasLibres: 4,
    cuposDisponibles: 100,
    cuposTotales: 100,
    requisitos: ["Estudiante activo", "Compromiso de asistencia"],
    instructor: "Dirección de Transformación Social",
    estado: "abierto",
  },
]

// Almacenamiento local
const Storage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key)
      return item ? JSON.parse(item) : null
    } catch (error) {
      console.error("[v0] Error al leer del localStorage:", error)
      return null
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch (error) {
      console.error("[v0] Error al escribir en localStorage:", error)
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key)
    } catch (error) {
      console.error("[v0] Error al eliminar de localStorage:", error)
    }
  },
}

// Inicializar datos si no existen
if (!Storage.get("userData")) {
  Storage.set("userData", userData)
}

if (!Storage.get("eventos")) {
  Storage.set("eventos", eventosData)
}

if (!Storage.get("eventosRegistrados")) {
  Storage.set("eventosRegistrados", [])
}

// Funciones de utilidad
const Utils = {
  formatDate: (dateString) => {
    const date = new Date(dateString)
    const options = {
      year: "numeric",
      month: "long",
      day: "numeric",
      weekday: "long",
    }
    return date.toLocaleDateString("es-ES", options)
  },

  formatShortDate: (dateString) => {
    const date = new Date(dateString)
    const options = {
      day: "numeric",
      month: "short",
      year: "numeric",
    }
    return date.toLocaleDateString("es-ES", options)
  },

  getCurrentDate: () => {
    const date = new Date()
    const options = {
      day: "numeric",
      month: "long",
      year: "numeric",
    }
    return date.toLocaleDateString("es-ES", options)
  },

  isEventPast: (dateString) => {
    const eventDate = new Date(dateString)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return eventDate < today
  },

  getCategoryColor: (categoria) => {
    const colors = {
      cultural: "bg-cultural",
      academico: "bg-academico",
      deportivo: "bg-deportivo",
      social: "bg-social",
    }
    return colors[categoria] || "bg-academico"
  },

  showNotification: (message, type = "success") => {
    const notification = document.createElement("div")
    notification.className = `notification notification-${type}`
    notification.textContent = message
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 1rem 1.5rem;
      background: ${type === "success" ? "#84d800" : "#dc3545"};
      color: white;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      z-index: 9999;
      font-weight: 600;
      animation: slideIn 0.3s ease;
    `

    document.body.appendChild(notification)

    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease"
      setTimeout(() => notification.remove(), 300)
    }, 3000)
  },
}

// Actualizar fecha en el header
document.addEventListener("DOMContentLoaded", () => {
  const currentDateElement = document.getElementById("current-date")
  if (currentDateElement) {
    currentDateElement.textContent = Utils.getCurrentDate()
  }

  // Actualizar nombre de usuario en todos los lugares
  const user = Storage.get("userData")
  if (user) {
    const userNameElements = document.querySelectorAll("#user-name, #user-name-header")
    userNameElements.forEach((el) => {
      if (el) el.textContent = user.nombreCompleto
    })
  }
})

// Agregar estilos de animación
const style = document.createElement("style")
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(100%);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(100%);
      opacity: 0;
    }
  }
`
document.head.appendChild(style)

console.log("[v0] Portal UNAB - Sistema inicializado correctamente")
