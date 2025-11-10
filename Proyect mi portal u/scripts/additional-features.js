// estadisticas del dashboard
class DashboardStats {
    constructor() {
        this.userData = JSON.parse(localStorage.getItem('userData') || '{}');
    }

    getStats() {
        const eventosCompletados = JSON.parse(localStorage.getItem('eventosCompletados') || '[]');
        const eventosInscritos = JSON.parse(localStorage.getItem('eventosInscritos') || '[]');
        const eventosCancelados = JSON.parse(localStorage.getItem('eventosCancelados') || '[]');

        const totalHL = eventosCompletados.reduce((sum, e) => sum + (parseInt(e.horasLibres) || 0), 0);
        const hlRequeridas = 60;
        const progreso = Math.min((totalHL / hlRequeridas) * 100, 100);

        return {
            totalEventosCompletados: eventosCompletados.length,
            totalEventosInscritos: eventosInscritos.length,
            totalEventosCancelados: eventosCancelados.length,
            totalHorasLibres: totalHL,
            horasRequeridas: hlRequeridas,
            horasFaltantes: Math.max(hlRequeridas - totalHL, 0),
            porcentajeProgreso: progreso.toFixed(1),
            eventosPorMes: this.getEventosPorMes(eventosCompletados),
            horasPorCategoria: this.getHorasPorCategoria(eventosCompletados),
            promedioCalificacion: this.getPromedioCalificacion(eventosCompletados)
        };
    }

    getEventosPorMes(eventos) {
        const meses = {};
        eventos.forEach(e => {
            const mes = new Date(e.fecha).toLocaleDateString('es-ES', { month: 'short' });
            meses[mes] = (meses[mes] || 0) + 1;
        });
        return meses;
    }

    getHorasPorCategoria(eventos) {
        const categorias = {};
        eventos.forEach(e => {
            const cat = e.categoria || 'Otro';
            categorias[cat] = (categorias[cat] || 0) + (parseInt(e.horasLibres) || 0);
        });
        return categorias;
    }

    getPromedioCalificacion(eventos) {
        const ratings = eventos.filter(e => e.rating).map(e => parseFloat(e.rating));
        if (ratings.length === 0) return 0;
        return (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(1);
    }

    renderChart(containerId, type, data) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (type === 'bar') {
            this.renderBarChart(container, data);
        } else if (type === 'pie') {
            this.renderPieChart(container, data);
        } else if (type === 'line') {
            this.renderLineChart(container, data);
        }
    }

    renderBarChart(container, data) {
        const max = Math.max(...Object.values(data));
        container.innerHTML = `
            <div class="chart-bars">
                ${Object.entries(data).map(([label, value]) => `
                    <div class="bar-group">
                        <div class="bar-container">
                            <div class="bar" style="height: ${(value / max) * 100}%">
                                <span class="bar-value">${value}</span>
                            </div>
                        </div>
                        <span class="bar-label">${label}</span>
                    </div>
                `).join('')}
            </div>
        `;
    }

    renderPieChart(container, data) {
        const total = Object.values(data).reduce((sum, v) => sum + v, 0);
        let currentAngle = 0;
        const colors = ['#e9a427', '#8600dd', '#1e3a5f', '#4CAF50', '#FF5722', '#2196F3'];

        container.innerHTML = `
            <div class="pie-chart">
                <svg viewBox="0 0 200 200" style="transform: rotate(-90deg)">
                    ${Object.entries(data).map(([label, value], index) => {
                        const percentage = (value / total) * 100;
                        const angle = (percentage / 100) * 360;
                        const largeArc = angle > 180 ? 1 : 0;
                        
                        const x1 = 100 + 90 * Math.cos((currentAngle * Math.PI) / 180);
                        const y1 = 100 + 90 * Math.sin((currentAngle * Math.PI) / 180);
                        currentAngle += angle;
                        const x2 = 100 + 90 * Math.cos((currentAngle * Math.PI) / 180);
                        const y2 = 100 + 90 * Math.sin((currentAngle * Math.PI) / 180);

                        return `
                            <path d="M 100 100 L ${x1} ${y1} A 90 90 0 ${largeArc} 1 ${x2} ${y2} Z"
                                  fill="${colors[index % colors.length]}" stroke="#fff" stroke-width="2"/>
                        `;
                    }).join('')}
                </svg>
                <div class="pie-legend">
                    ${Object.entries(data).map(([label, value], index) => `
                        <div class="legend-item">
                            <span class="legend-color" style="background: ${colors[index % colors.length]}"></span>
                            <span class="legend-label">${label}: ${value} HL (${((value/total)*100).toFixed(1)}%)</span>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    }
}

// recordatorios automaticos
class ReminderSystem {
    constructor() {
        this.checkReminders();
        this.startReminderCheck();
    }

    checkReminders() {
        const eventos = JSON.parse(localStorage.getItem('eventosInscritos') || '[]');
        const now = new Date();

        eventos.forEach(evento => {
            const eventDate = new Date(evento.fecha);
            const hoursUntil = (eventDate - now) / (1000 * 60 * 60);

            if (hoursUntil > 23 && hoursUntil <= 24) {
                this.sendReminder(evento, '24 horas');
            }
            else if (hoursUntil > 0.9 && hoursUntil <= 1) {
                this.sendReminder(evento, '1 hora');
            }
        });
    }

    sendReminder(evento, timeframe) {
        if (window.notificationSystem) {
            notificationSystem.addNotification({
                type: 'recordatorio',
                title: `Recordatorio: ${evento.nombre}`,
                message: `El evento comienza en ${timeframe}. ¡No olvides asistir!`,
                eventId: evento.id,
                timestamp: new Date().toISOString()
            });
        }

        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification('Mi Portal U - Recordatorio', {
                body: `${evento.nombre} comienza en ${timeframe}`,
                icon: '/favicon.ico',
                badge: '/favicon.ico'
            });
        }
    }

    startReminderCheck() {
        setInterval(() => this.checkReminders(), 30 * 60 * 1000);
    }

    requestPermission() {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }
}

// historial de actividad del usuario
class ActivityHistory {
    constructor() {
        this.activities = this.loadActivities();
    }

    addActivity(type, description, details = {}) {
        const activity = {
            id: Date.now(),
            type: type,
            description: description,
            details: details,
            timestamp: new Date().toISOString()
        };

        this.activities.unshift(activity);
        if (this.activities.length > 100) {
            this.activities = this.activities.slice(0, 100);
        }
        this.saveActivities();
        return activity;
    }

    getActivities(limit = 20, type = null) {
        let filtered = this.activities;
        if (type) {
            filtered = filtered.filter(a => a.type === type);
        }
        return filtered.slice(0, limit);
    }

    getActivityStats() {
        const stats = {
            total: this.activities.length,
            porTipo: {},
            ultimaSemana: 0
        };

        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

        this.activities.forEach(activity => {
            stats.porTipo[activity.type] = (stats.porTipo[activity.type] || 0) + 1;
            if (new Date(activity.timestamp) > weekAgo) {
                stats.ultimaSemana++;
            }
        });

        return stats;
    }

    exportHistory() {
        const data = JSON.stringify(this.activities, null, 2);
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `historial_actividades_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    loadActivities() {
        return JSON.parse(localStorage.getItem('activityHistory') || '[]');
    }

    saveActivities() {
        localStorage.setItem('activityHistory', JSON.stringify(this.activities));
    }
}

// codigos QR para eventos
class QRSystem {
    generateQRForEvent(eventoId) {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const qrData = {
            eventoId: eventoId,
            userId: userData.codigo,
            userName: userData.nombre,
            timestamp: new Date().toISOString()
        };

        const qrString = btoa(JSON.stringify(qrData));
        const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrString)}`;

        return qrUrl;
    }

    showQRModal(eventoId, eventoNombre) {
        const qrUrl = this.generateQRForEvent(eventoId);
        const modalHTML = `
            <div class="modal active" id="qrModal">
                <div class="modal-content">
                    <button class="modal-close" onclick="cerrarQRModal()">&times;</button>
                    <h2>Código QR de Asistencia</h2>
                    <p class="subtitle">${eventoNombre}</p>
                    <div class="qr-container">
                        <img src="${qrUrl}" alt="QR Code" class="qr-image">
                        <p class="qr-instructions">Presenta este código al ingresar al evento</p>
                    </div>
                    <div class="modal-actions">
                        <button onclick="descargarQR('${qrUrl}', '${eventoNombre}')" class="btn-primary">
                            Descargar QR
                        </button>
                        <button onclick="cerrarQRModal()" class="btn-secondary">Cerrar</button>
                    </div>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    validateQR(qrData) {
        try {
            const data = JSON.parse(atob(qrData));
            const qrTime = new Date(data.timestamp);
            const now = new Date();
            const hoursDiff = (now - qrTime) / (1000 * 60 * 60);
            
            return hoursDiff <= 24;
        } catch {
            return false;
        }
    }
}

function cerrarQRModal() {
    const modal = document.getElementById('qrModal');
    if (modal) modal.remove();
}

function descargarQR(url, eventoNombre) {
    fetch(url)
        .then(response => response.blob())
        .then(blob => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `QR_${eventoNombre.replace(/\s+/g, '_')}.png`;
            a.click();
            URL.revokeObjectURL(url);
        });
}

// tema oscuro y personalizacion
class ThemeManager {
    constructor() {
        this.currentTheme = localStorage.getItem('theme') || 'light';
        this.applyTheme(this.currentTheme);
    }

    toggleTheme() {
        this.currentTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentTheme);
        localStorage.setItem('theme', this.currentTheme);
    }

    applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.textContent = theme === 'dark' ? '☀' : '☾';
        }
    }

    setAccentColor(color) {
        document.documentElement.style.setProperty('--color-primary', color);
        localStorage.setItem('accentColor', color);
    }

    setFontSize(size) {
        const sizes = { small: '14px', medium: '16px', large: '18px' };
        document.documentElement.style.setProperty('--base-font-size', sizes[size] || sizes.medium);
        localStorage.setItem('fontSize', size);
    }
}

// exportar datos del usuario
class DataExporter {
    exportProfile() {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        const data = JSON.stringify(userData, null, 2);
        this.downloadFile(data, `perfil_${userData.codigo}_${Date.now()}.json`, 'application/json');
    }

    exportEventHistory() {
        const completados = JSON.parse(localStorage.getItem('eventosCompletados') || '[]');
        const inscritos = JSON.parse(localStorage.getItem('eventosInscritos') || '[]');
        const cancelados = JSON.parse(localStorage.getItem('eventosCancelados') || '[]');

        const data = {
            completados,
            inscritos,
            cancelados,
            exportDate: new Date().toISOString()
        };

        this.downloadFile(JSON.stringify(data, null, 2), `historial_eventos_${Date.now()}.json`, 'application/json');
    }

    exportAllData() {
        const allData = {
            userData: JSON.parse(localStorage.getItem('userData') || '{}'),
            eventosCompletados: JSON.parse(localStorage.getItem('eventosCompletados') || '[]'),
            eventosInscritos: JSON.parse(localStorage.getItem('eventosInscritos') || '[]'),
            eventosCancelados: JSON.parse(localStorage.getItem('eventosCancelados') || '[]'),
            ratings: JSON.parse(localStorage.getItem('eventRatings') || '[]'),
            notifications: JSON.parse(localStorage.getItem('notifications') || '[]'),
            activityHistory: JSON.parse(localStorage.getItem('activityHistory') || '[]'),
            exportDate: new Date().toISOString()
        };

        this.downloadFile(JSON.stringify(allData, null, 2), `mi_portal_u_backup_${Date.now()}.json`, 'application/json');
    }

    exportAsCSV() {
        const eventos = JSON.parse(localStorage.getItem('eventosCompletados') || '[]');
        const csv = this.convertToCSV(eventos);
        this.downloadFile(csv, `eventos_completados_${Date.now()}.csv`, 'text/csv');
    }

    convertToCSV(data) {
        if (data.length === 0) return '';
        
        const headers = Object.keys(data[0]);
        const rows = data.map(obj => headers.map(h => JSON.stringify(obj[h] || '')).join(','));
        
        return [headers.join(','), ...rows].join('\n');
    }

    downloadFile(content, filename, mimeType) {
        const blob = new Blob([content], { type: mimeType });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
    }
}

window.dashboardStats = new DashboardStats();
window.reminderSystem = new ReminderSystem();
window.activityHistory = new ActivityHistory();
window.qrSystem = new QRSystem();
window.themeManager = new ThemeManager();
window.dataExporter = new DataExporter();

reminderSystem.requestPermission();
