// notificaciones del portal
class NotificationSystem {
    constructor() {
        this.notifications = this.loadNotifications();
        this.init();
    }

    init() {
        this.createNotificationBell();
        this.checkUpcomingEvents();
        this.startAutoCheck();
    }

    createNotificationBell() {
        const bellHTML = `
            <div class="notification-bell" id="notificationBell">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M18 8C18 6.4087 17.3679 4.88258 16.2426 3.75736C15.1174 2.63214 13.5913 2 12 2C10.4087 2 8.88258 2.63214 7.75736 3.75736C6.63214 4.88258 6 6.4087 6 8C6 15 3 17 3 17H21C21 17 18 15 18 8Z" stroke="currentColor" stroke-width="2"/>
                    <path d="M13.73 21C13.5542 21.3031 13.3019 21.5547 12.9982 21.7295C12.6946 21.9044 12.3504 21.9965 12 21.9965C11.6496 21.9965 11.3054 21.9044 11.0018 21.7295C10.6982 21.5547 10.4458 21.3031 10.27 21" stroke="currentColor" stroke-width="2"/>
                </svg>
                <span class="notification-badge" id="notificationBadge" style="display: none;">0</span>
            </div>
            <div class="notification-dropdown" id="notificationDropdown" style="display: none;">
                <div class="notification-header">
                    <h4>Notificaciones</h4>
                    <button onclick="notificationSystem.markAllAsRead()">Marcar todas como leídas</button>
                </div>
                <div class="notification-list" id="notificationList">
                    <p class="no-notifications">No tienes notificaciones nuevas</p>
                </div>
            </div>
        `;
        
        // Insertar en el header
        const userQuick = document.querySelector('.user-quick');
        if (userQuick) {
            userQuick.insertAdjacentHTML('afterbegin', bellHTML);
            this.attachEventListeners();
        }
    }

    attachEventListeners() {
        const bell = document.getElementById('notificationBell');
        const dropdown = document.getElementById('notificationDropdown');
        
        if (bell) {
            bell.addEventListener('click', (e) => {
                e.stopPropagation();
                dropdown.style.display = dropdown.style.display === 'none' ? 'block' : 'none';
            });
        }

        document.addEventListener('click', () => {
            if (dropdown) dropdown.style.display = 'none';
        });
    }

    checkUpcomingEvents() {
        const eventos = JSON.parse(localStorage.getItem('eventosInscritos') || '[]');
        const now = new Date();
        const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

        eventos.forEach(evento => {
            const eventDate = new Date(evento.fecha);
            if (eventDate > now && eventDate <= oneDayFromNow) {
                this.addNotification({
                    type: 'evento-proximo',
                    title: '¡Evento próximo!',
                    message: `El evento "${evento.nombre}" es mañana a las ${evento.hora}`,
                    eventId: evento.id,
                    timestamp: new Date().toISOString()
                });
            }
        });

        this.updateBadge();
    }

    addNotification(notification) {
        notification.id = Date.now();
        notification.read = false;
        this.notifications.unshift(notification);
        this.saveNotifications();
        this.renderNotifications();
        this.updateBadge();
    }

    markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) {
            notification.read = true;
            this.saveNotifications();
            this.updateBadge();
            this.renderNotifications();
        }
    }

    markAllAsRead() {
        this.notifications.forEach(n => n.read = true);
        this.saveNotifications();
        this.updateBadge();
        this.renderNotifications();
    }

    updateBadge() {
        const unreadCount = this.notifications.filter(n => !n.read).length;
        const badge = document.getElementById('notificationBadge');
        if (badge) {
            if (unreadCount > 0) {
                badge.textContent = unreadCount;
                badge.style.display = 'flex';
            } else {
                badge.style.display = 'none';
            }
        }
    }

    renderNotifications() {
        const list = document.getElementById('notificationList');
        if (!list) return;

        if (this.notifications.length === 0) {
            list.innerHTML = '<p class="no-notifications">No tienes notificaciones nuevas</p>';
            return;
        }

        list.innerHTML = this.notifications.map(n => `
            <div class="notification-item ${n.read ? 'read' : 'unread'}" onclick="notificationSystem.markAsRead(${n.id})">
                <div class="notification-icon ${n.type}">
                    ${this.getIconByType(n.type)}
                </div>
                <div class="notification-content">
                    <h5>${n.title}</h5>
                    <p>${n.message}</p>
                    <span class="notification-time">${this.getTimeAgo(n.timestamp)}</span>
                </div>
            </div>
        `).join('');
    }

    getIconByType(type) {
        const icons = {
            'evento-proximo': '�',
            'evento-completado': '✓',
            'evento-cancelado': '✗',
            'nueva-hl': '★',
            'recordatorio': '!'
        };
        return icons[type] || '•';
    }

    getTimeAgo(timestamp) {
        const now = new Date();
        const time = new Date(timestamp);
        const diff = Math.floor((now - time) / 1000);

        if (diff < 60) return 'Hace un momento';
        if (diff < 3600) return `Hace ${Math.floor(diff / 60)} minutos`;
        if (diff < 86400) return `Hace ${Math.floor(diff / 3600)} horas`;
        return `Hace ${Math.floor(diff / 86400)} días`;
    }

    startAutoCheck() {
        // Revisar cada 5 minutos
        setInterval(() => {
            this.checkUpcomingEvents();
        }, 5 * 60 * 1000);
    }

    loadNotifications() {
        return JSON.parse(localStorage.getItem('notifications') || '[]');
    }

    saveNotifications() {
        localStorage.setItem('notifications', JSON.stringify(this.notifications));
    }
}

// inicializar
let notificationSystem;
document.addEventListener('DOMContentLoaded', () => {
    notificationSystem = new NotificationSystem();
});
