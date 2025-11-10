// sistema de calificaciones
class RatingSystem {
    constructor() {
        this.ratings = this.loadRatings();
    }

    addRating(eventoId, rating) {
        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        const newRating = {
            eventoId: eventoId,
            userId: userData.codigo,
            userName: userData.nombre,
            rating: rating.stars,
            comment: rating.comment,
            aspects: rating.aspects,
            timestamp: new Date().toISOString()
        };

        this.ratings.push(newRating);
        this.saveRatings();
        this.updateEventRating(eventoId);
        
        return newRating;
    }

    updateEventRating(eventoId) {
        const eventRatings = this.ratings.filter(r => r.eventoId === eventoId);
        if (eventRatings.length === 0) return;

        const avgRating = eventRatings.reduce((sum, r) => sum + r.rating, 0) / eventRatings.length;
        const eventos = JSON.parse(localStorage.getItem('eventosCompletados') || '[]');
        const evento = eventos.find(e => e.id === eventoId);
        if (evento) {
            evento.rating = avgRating.toFixed(1);
            evento.totalRatings = eventRatings.length;
            localStorage.setItem('eventosCompletados', JSON.stringify(eventos));
        }
    }

    getEventRating(eventoId) {
        const eventRatings = this.ratings.filter(r => r.eventoId === eventoId);
        if (eventRatings.length === 0) return null;

        const avgRating = eventRatings.reduce((sum, r) => sum + r.rating, 0) / eventRatings.length;
        
        return {
            average: avgRating.toFixed(1),
            total: eventRatings.length,
            distribution: this.getRatingDistribution(eventRatings),
            comments: eventRatings.filter(r => r.comment).slice(0, 5)
        };
    }

    getRatingDistribution(ratings) {
        const dist = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
        ratings.forEach(r => dist[r.rating]++);
        return dist;
    }

    getUserRating(eventoId, userId) {
        return this.ratings.find(r => r.eventoId === eventoId && r.userId === userId);
    }

    loadRatings() {
        return JSON.parse(localStorage.getItem('eventRatings') || '[]');
    }

    saveRatings() {
        localStorage.setItem('eventRatings', JSON.stringify(this.ratings));
    }
}

function abrirModalCalificacion(eventoId) {
    const userData = JSON.parse(localStorage.getItem('userData') || '{}');
    const ratingSystem = new RatingSystem();
    const existingRating = ratingSystem.getUserRating(eventoId, userData.codigo);

    const modalHTML = `
        <div class="modal active" id="ratingModal">
            <div class="modal-content">
                <button class="modal-close" onclick="cerrarModalCalificacion()">&times;</button>
                <h2>Califica este evento</h2>
                <p class="subtitle">Tu opinión nos ayuda a mejorar</p>
                
                <div class="rating-container">
                    <label>Calificación general:</label>
                    <div class="star-rating" id="starRating">
                        ${[5, 4, 3, 2, 1].map(i => `
                            <input type="radio" id="star${i}" name="rating" value="${i}" ${existingRating && existingRating.rating === i ? 'checked' : ''}>
                            <label for="star${i}" title="${i} estrellas">★</label>
                        `).join('')}
                    </div>
                    <span id="ratingValue" class="rating-value">${existingRating ? existingRating.rating : '0'} estrellas</span>
                </div>

                <div class="aspects-rating">
                    <h3>Aspectos específicos:</h3>
                    <div class="aspect-item">
                        <label>Organización:</label>
                        <select id="aspectOrganizacion" class="form-control">
                            <option value="5">Excelente</option>
                            <option value="4">Buena</option>
                            <option value="3" selected>Regular</option>
                            <option value="2">Mala</option>
                            <option value="1">Muy mala</option>
                        </select>
                    </div>
                    <div class="aspect-item">
                        <label>Contenido:</label>
                        <select id="aspectContenido" class="form-control">
                            <option value="5">Excelente</option>
                            <option value="4">Bueno</option>
                            <option value="3" selected>Regular</option>
                            <option value="2">Malo</option>
                            <option value="1">Muy malo</option>
                        </select>
                    </div>
                    <div class="aspect-item">
                        <label>Ponente/Instructor:</label>
                        <select id="aspectPonente" class="form-control">
                            <option value="5">Excelente</option>
                            <option value="4">Bueno</option>
                            <option value="3" selected>Regular</option>
                            <option value="2">Malo</option>
                            <option value="1">Muy malo</option>
                        </select>
                    </div>
                    <div class="aspect-item">
                        <label>Instalaciones:</label>
                        <select id="aspectInstalaciones" class="form-control">
                            <option value="5">Excelentes</option>
                            <option value="4">Buenas</option>
                            <option value="3" selected>Regulares</option>
                            <option value="2">Malas</option>
                            <option value="1">Muy malas</option>
                        </select>
                    </div>
                </div>

                <div class="form-group">
                    <label for="commentText">Comentarios (opcional):</label>
                    <textarea id="commentText" class="form-control" rows="4" 
                        placeholder="Cuéntanos tu experiencia...">${existingRating ? existingRating.comment || '' : ''}</textarea>
                </div>

                <div class="modal-actions">
                    <button onclick="cerrarModalCalificacion()" class="btn-secondary">Cancelar</button>
                    <button onclick="submitRating(${eventoId})" class="btn-primary">
                        ${existingRating ? 'Actualizar' : 'Enviar'} Calificación
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHTML);

    const stars = document.querySelectorAll('#starRating input');
    stars.forEach(star => {
        star.addEventListener('change', (e) => {
            document.getElementById('ratingValue').textContent = `${e.target.value} estrellas`;
        });
    });
}

function cerrarModalCalificacion() {
    const modal = document.getElementById('ratingModal');
    if (modal) modal.remove();
}

function submitRating(eventoId) {
    const rating = document.querySelector('input[name="rating"]:checked')?.value;
    
    if (!rating) {
        alert('Por favor selecciona una calificación');
        return;
    }

    const ratingData = {
        stars: parseInt(rating),
        comment: document.getElementById('commentText').value,
        aspects: {
            organizacion: parseInt(document.getElementById('aspectOrganizacion').value),
            contenido: parseInt(document.getElementById('aspectContenido').value),
            ponente: parseInt(document.getElementById('aspectPonente').value),
            instalaciones: parseInt(document.getElementById('aspectInstalaciones').value)
        }
    };

    const ratingSystem = new RatingSystem();
    ratingSystem.addRating(eventoId, ratingData);

    if (window.notificationSystem) {
        notificationSystem.addNotification({
            type: 'nueva-hl',
            title: 'Calificación enviada',
            message: 'Gracias por tu feedback',
            timestamp: new Date().toISOString()
        });
    }

    alert('¡Gracias por tu calificación!');
    cerrarModalCalificacion();
    
    if (typeof cargarEventosCompletados === 'function') {
        cargarEventosCompletados();
    }
}

function mostrarCalificacionesEvento(eventoId) {
    const ratingSystem = new RatingSystem();
    const ratingData = ratingSystem.getEventRating(eventoId);

    if (!ratingData) {
        return '<p class="no-ratings">Este evento aún no tiene calificaciones</p>';
    }

    return `
        <div class="event-ratings">
            <div class="rating-summary">
                <div class="rating-avg">
                    <span class="rating-number">${ratingData.average}</span>
                    <div class="rating-stars">${'★'.repeat(Math.round(parseFloat(ratingData.average)))}${'☆'.repeat(5 - Math.round(parseFloat(ratingData.average)))}</div>
                    <span class="rating-count">${ratingData.total} calificaciones</span>
                </div>
                <div class="rating-distribution">
                    ${Object.entries(ratingData.distribution).reverse().map(([stars, count]) => `
                        <div class="dist-row">
                            <span>${stars}★</span>
                            <div class="dist-bar">
                                <div class="dist-fill" style="width: ${(count / ratingData.total) * 100}%"></div>
                            </div>
                            <span>${count}</span>
                        </div>
                    `).join('')}
                </div>
            </div>
            ${ratingData.comments.length > 0 ? `
                <div class="rating-comments">
                    <h4>Comentarios destacados:</h4>
                    ${ratingData.comments.map(c => `
                        <div class="comment-item">
                            <div class="comment-header">
                                <span class="comment-author">${c.userName}</span>
                                <span class="comment-rating">${'★'.repeat(c.rating)}</span>
                            </div>
                            <p class="comment-text">${c.comment}</p>
                        </div>
                    `).join('')}
                </div>
            ` : ''}
        </div>
    `;
}

window.ratingSystem = new RatingSystem();
