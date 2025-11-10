// busqueda avanzada de eventos
class AdvancedSearch {
    constructor() {
        this.filters = {
            categoria: 'todas',
            modalidad: 'todas',
            horasLibres: 'todas',
            fecha: 'todas',
            ubicacion: 'todas'
        };
    }

    filterEvents(eventos, searchTerm = '') {
        let filtered = eventos;

        if (searchTerm) {
            const term = searchTerm.toLowerCase();
            filtered = filtered.filter(e => 
                e.nombre.toLowerCase().includes(term) ||
                e.descripcion.toLowerCase().includes(term) ||
                e.categoria.toLowerCase().includes(term) ||
                e.ubicacion.toLowerCase().includes(term)
            );
        }

        if (this.filters.categoria !== 'todas') {
            filtered = filtered.filter(e => e.categoria === this.filters.categoria);
        }

        if (this.filters.modalidad !== 'todas') {
            filtered = filtered.filter(e => e.modalidad === this.filters.modalidad);
        }

        if (this.filters.horasLibres !== 'todas') {
            const [min, max] = this.getHorasRange(this.filters.horasLibres);
            filtered = filtered.filter(e => {
                const hl = parseInt(e.horasLibres);
                return hl >= min && (max === Infinity || hl <= max);
            });
        }

        if (this.filters.fecha !== 'todas') {
            filtered = this.filterByDate(filtered, this.filters.fecha);
        }

        return filtered;
    }

    getHorasRange(range) {
        const ranges = {
            '1-2': [1, 2],
            '3-5': [3, 5],
            '6-10': [6, 10],
            'mas-10': [11, Infinity]
        };
        return ranges[range] || [0, Infinity];
    }

    filterByDate(eventos, dateFilter) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        
        return eventos.filter(e => {
            const eventDate = new Date(e.fecha);
            const eventDay = new Date(eventDate.getFullYear(), eventDate.getMonth(), eventDate.getDate());
            
            switch(dateFilter) {
                case 'hoy':
                    return eventDay.getTime() === today.getTime();
                case 'esta-semana':
                    const weekFromNow = new Date(today.getTime() + 7 * 24 * 60 * 60 * 1000);
                    return eventDay >= today && eventDay < weekFromNow;
                case 'este-mes':
                    return eventDate.getMonth() === now.getMonth() && 
                           eventDate.getFullYear() === now.getFullYear();
                case 'proximo-mes':
                    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);
                    return eventDate.getMonth() === nextMonth.getMonth() && 
                           eventDate.getFullYear() === nextMonth.getFullYear();
                default:
                    return true;
            }
        });
    }

    sortEvents(eventos, sortBy) {
        const sorted = [...eventos];
        
        switch(sortBy) {
            case 'fecha-asc':
                return sorted.sort((a, b) => new Date(a.fecha) - new Date(b.fecha));
            case 'fecha-desc':
                return sorted.sort((a, b) => new Date(b.fecha) - new Date(a.fecha));
            case 'nombre-asc':
                return sorted.sort((a, b) => a.nombre.localeCompare(b.nombre));
            case 'nombre-desc':
                return sorted.sort((a, b) => b.nombre.localeCompare(a.nombre));
            case 'hl-asc':
                return sorted.sort((a, b) => a.horasLibres - b.horasLibres);
            case 'hl-desc':
                return sorted.sort((a, b) => b.horasLibres - a.horasLibres);
            case 'popularidad':
                return sorted.sort((a, b) => (b.inscritos || 0) - (a.inscritos || 0));
            default:
                return sorted;
        }
    }

    updateFilter(filterName, value) {
        this.filters[filterName] = value;
    }

    resetFilters() {
        this.filters = {
            categoria: 'todas',
            modalidad: 'todas',
            horasLibres: 'todas',
            fecha: 'todas',
            ubicacion: 'todas'
        };
    }

    getActiveFiltersCount() {
        return Object.values(this.filters).filter(v => v !== 'todas').length;
    }

    getActiveFiltersText() {
        const active = [];
        if (this.filters.categoria !== 'todas') active.push(`Categoría: ${this.filters.categoria}`);
        if (this.filters.modalidad !== 'todas') active.push(`Modalidad: ${this.filters.modalidad}`);
        if (this.filters.horasLibres !== 'todas') active.push(`HL: ${this.filters.horasLibres}`);
        if (this.filters.fecha !== 'todas') active.push(`Fecha: ${this.filters.fecha}`);
        return active.join(', ');
    }
}

function toggleAdvancedFilters() {
    const panel = document.getElementById('advancedFiltersPanel');
    if (panel) {
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
    }
}

function applyAdvancedFilters() {
    const searchSystem = window.advancedSearch || new AdvancedSearch();
    
    searchSystem.updateFilter('categoria', document.getElementById('filterCategoria')?.value || 'todas');
    searchSystem.updateFilter('modalidad', document.getElementById('filterModalidad')?.value || 'todas');
    searchSystem.updateFilter('horasLibres', document.getElementById('filterHorasLibres')?.value || 'todas');
    searchSystem.updateFilter('fecha', document.getElementById('filterFecha')?.value || 'todas');
    
    const searchTerm = document.getElementById('eventSearch')?.value || '';
    const todosEventos = JSON.parse(localStorage.getItem('eventos') || '[]');
    const filtered = searchSystem.filterEvents(todosEventos, searchTerm);
    const sortBy = document.getElementById('sortEvents')?.value || 'fecha-asc';
    const sorted = searchSystem.sortEvents(filtered, sortBy);
    
    displayFilteredEvents(sorted);
    updateFilterBadge(searchSystem.getActiveFiltersCount());
}

function displayFilteredEvents(eventos) {
    const container = document.getElementById('eventosGrid') || document.getElementById('eventosDisponibles');
    
    if (!container) return;
    
    if (eventos.length === 0) {
        container.innerHTML = `
            <div class="no-results">
                <svg width="80" height="80" viewBox="0 0 24 24" fill="none">
                    <circle cx="11" cy="11" r="8" stroke="currentColor" stroke-width="2"/>
                    <path d="M21 21L16.65 16.65" stroke="currentColor" stroke-width="2"/>
                </svg>
                <h3>No se encontraron eventos</h3>
                <p>Intenta ajustar los filtros de búsqueda</p>
                <button onclick="resetAllFilters()" class="btn-primary">Limpiar filtros</button>
            </div>
        `;
        return;
    }
    
    container.innerHTML = eventos.map(evento => createEventCard(evento)).join('');
}

function resetAllFilters() {
    const searchSystem = window.advancedSearch || new AdvancedSearch();
    searchSystem.resetFilters();
    
    // Limpiar inputs
    const inputs = ['filterCategoria', 'filterModalidad', 'filterHorasLibres', 'filterFecha', 'eventSearch', 'sortEvents'];
    inputs.forEach(id => {
        const element = document.getElementById(id);
        if (element) element.value = element.tagName === 'INPUT' ? '' : 'todas';
    });
    
    // Recargar eventos
    applyAdvancedFilters();
}

function updateFilterBadge(count) {
    const badge = document.getElementById('filterBadge');
    if (badge) {
        badge.textContent = count;
        badge.style.display = count > 0 ? 'inline-block' : 'none';
    }
}

window.advancedSearch = new AdvancedSearch();
