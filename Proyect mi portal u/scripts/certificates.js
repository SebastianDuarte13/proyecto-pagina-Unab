// generador de certificados
class CertificateExporter {
    constructor() {
        this.init();
    }

    init() {
        // cargar jsPDF si no esta
        if (typeof window.jspdf === 'undefined') {
            const script = document.createElement('script');
            script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
            document.head.appendChild(script);
        }
    }

    async generateCertificate(evento) {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF({
            orientation: 'landscape',
            unit: 'mm',
            format: 'a4'
        });

        const userData = JSON.parse(localStorage.getItem('userData') || '{}');
        
        // fondo azul
        doc.setFillColor(30, 58, 95);
        doc.rect(0, 0, 297, 210, 'F');
        
        // borde naranja
        doc.setDrawColor(233, 164, 39);
        doc.setLineWidth(2);
        doc.rect(10, 10, 277, 190);
        
        // logo
        doc.setFillColor(233, 164, 39);
        doc.circle(148.5, 40, 15, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(30);
        doc.setFont('helvetica', 'bold');
        doc.text('U', 148.5, 45, { align: 'center' });

        doc.setTextColor(233, 164, 39);
        doc.setFontSize(32);
        doc.text('CERTIFICADO DE PARTICIPACIÓN', 148.5, 70, { align: 'center' });

        doc.setDrawColor(233, 164, 39);
        doc.setLineWidth(0.5);
        doc.line(50, 75, 247, 75);

        doc.setTextColor(255, 255, 255);
        doc.setFontSize(14);
        doc.text('La Universidad Autónoma de Bucaramanga certifica que', 148.5, 90, { align: 'center' });

        doc.setFontSize(24);
        doc.setFont('helvetica', 'bold');
        doc.text(userData.nombre || 'Estudiante', 148.5, 105, { align: 'center' });

        doc.setFontSize(14);
        doc.setFont('helvetica', 'normal');
        doc.text(`Participó en el evento "${evento.nombre}"`, 148.5, 120, { align: 'center' });
        doc.text(`Realizado el ${new Date(evento.fecha).toLocaleDateString('es-ES')}`, 148.5, 130, { align: 'center' });
        
        doc.setFontSize(12);
        doc.text(`Equivalente a ${evento.horasLibres} horas libres`, 148.5, 140, { align: 'center' });

        const codigo = `CERT-${evento.id}-${userData.codigo || '000000'}`;
        doc.setFontSize(10);
        doc.setTextColor(200, 200, 200);
        doc.text(`Código de verificación: ${codigo}`, 148.5, 180, { align: 'center' });

        doc.text(`Fecha de emisión: ${new Date().toLocaleDateString('es-ES')}`, 148.5, 188, { align: 'center' });

        doc.save(`Certificado_${evento.nombre.replace(/\s+/g, '_')}_${userData.nombre.replace(/\s+/g, '_')}.pdf`);

        if (window.notificationSystem) {
            notificationSystem.addNotification({
                type: 'nueva-hl',
                title: 'Certificado generado',
                message: `Se ha generado el certificado para "${evento.nombre}"`,
                timestamp: new Date().toISOString()
            });
        }
    }

    async exportMultipleCertificates(eventos) {
        for (const evento of eventos) {
            await this.generateCertificate(evento);
            await new Promise(resolve => setTimeout(resolve, 500));
        }
    }

    generateQRCode(data) {
        return `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(data)}`;
    }
}

function exportarCertificado(eventoId) {
    const eventos = JSON.parse(localStorage.getItem('eventosCompletados') || '[]');
    const evento = eventos.find(e => e.id === eventoId);
    
    if (evento) {
        const exporter = new CertificateExporter();
        exporter.generateCertificate(evento);
    } else {
        alert('No se encontró el evento');
    }
}

function exportarTodosCertificados() {
    const eventos = JSON.parse(localStorage.getItem('eventosCompletados') || '[]');
    
    if (eventos.length === 0) {
        alert('No tienes eventos completados para exportar');
        return;
    }

    if (confirm(`¿Deseas exportar ${eventos.length} certificado(s)?`)) {
        const exporter = new CertificateExporter();
        exporter.exportMultipleCertificates(eventos);
    }
}

const certificateExporter = new CertificateExporter();
