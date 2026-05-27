/**
 * Inicialización de eventos una vez que el DOM está completamente cargado.
 */
document.addEventListener('DOMContentLoaded', () => {
    configurarValidacionesEnTiempoReal();
    configurarFirmaYEnvio();
    configurarVistaEspejo();
});

/* ==========================================================================
   1. EXPRESIONES REGULARES Y REGLAS BÁSICAS
   ========================================================================== */
const REGEX = {
    // Permite letras, espacios y tildes
    soloLetras: /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/,
    // Formato estándar de correo electrónico
    correo: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    // Formato celular Ecuador: Inicia con 09 y tiene 10 dígitos
    celularEc: /^09\d{8}$/,
    // Permite números enteros o con hasta 2 decimales
    montos: /^\d+(\.\d{1,2})?$/
};

/* ==========================================================================
   2. FUNCIONES DE VALIDACIÓN ESPECÍFICAS
   ========================================================================== */

/**
 * Valida matemáticamente una cédula ecuatoriana (Módulo 10).
 */
function validarCedulaEcuatoriana(cedula) {
    if (typeof cedula !== 'string' || cedula.length !== 10 || isNaN(cedula)) return false;
    
    const provincia = parseInt(cedula.substring(0, 2), 10);
    if (provincia < 1 || provincia > 24) return false;

    const tercerDigito = parseInt(cedula.substring(2, 3), 10);
    if (tercerDigito >= 6) return false; 

    const coeficientes = [2, 1, 2, 1, 2, 1, 2, 1, 2];
    let suma = 0;

    for (let i = 0; i < 9; i++) {
        let valor = parseInt(cedula[i], 10) * coeficientes[i];
        if (valor > 9) valor -= 9;
        suma += valor;
    }

    const digitoVerificadorEsperado = (Math.ceil(suma / 10) * 10) - suma;
    const digitoVerificadorReal = parseInt(cedula[9], 10);

    return (digitoVerificadorEsperado === 10 ? 0 : digitoVerificadorEsperado) === digitoVerificadorReal;
}

/**
 * Inyecta un mensaje de error debajo del input.
 */
function mostrarError(input, mensaje, esValido) {
    let errorSpan = input.nextElementSibling;
    
    if (!errorSpan || !errorSpan.classList.contains('error-msg')) {
        errorSpan = document.createElement('span');
        errorSpan.className = 'error-msg';
        input.parentNode.insertBefore(errorSpan, input.nextSibling);
    }

    if (!esValido) {
        input.classList.add('input-error');
        input.classList.remove('input-success');
        errorSpan.textContent = mensaje;
    } else {
        input.classList.remove('input-error');
        input.classList.add('input-success');
        errorSpan.textContent = '';
    }
}

/* ==========================================================================
   3. CONFIGURACIÓN DE VALIDACIONES EN TIEMPO REAL
   ========================================================================== */
function configurarValidacionesEnTiempoReal() {
    
    // Nombres, Apellidos y Firmas (Solo Letras)
    const inputsNombres = document.querySelectorAll('input[name="nombres"], input[name^="resp_"], input[name^="firma_"], input[name="nombre_director"], input[name="nombre_oficial"], input[name="nombre_recibe"], input[name="jefe_inmediato"], input[name="servidor_tramites"], input[name="cargo"], input[name="grupo"]');
    
    inputsNombres.forEach(input => {
        input.addEventListener('keypress', (e) => {
            if (!REGEX.soloLetras.test(e.key)) e.preventDefault();
        });
        input.addEventListener('blur', (e) => {
            const val = e.target.value.trim();
            if (val.length > 0) {
                const valido = val.length >= 3 && REGEX.soloLetras.test(val);
                mostrarError(e.target, "Ingrese un valor válido (solo letras, mín. 3 caracteres).", valido);
            } else if (e.target.required) {
                mostrarError(e.target, "Este campo es obligatorio.", false);
            } else {
                mostrarError(e.target, "", true); 
            }
        });
    });

    // Cédula / Pasaporte
    const inputIdentificacion = document.querySelector('input[name="identificacion"]');
    if (inputIdentificacion) {
        inputIdentificacion.addEventListener('keypress', (e) => {
            if (isNaN(e.key)) e.preventDefault();
        });
        inputIdentificacion.addEventListener('blur', (e) => {
            const val = e.target.value.trim();
            if (val.length === 10) {
                const valido = validarCedulaEcuatoriana(val);
                mostrarError(e.target, "La cédula ingresada no es válida matemáticamente.", valido);
            } else if (val.length > 0 && val.length < 10) {
                mostrarError(e.target, "Debe tener al menos 10 dígitos.", false);
            } else if (val.length >= 10) {
                mostrarError(e.target, "", true);
            } else if (e.target.required) {
                mostrarError(e.target, "Este campo es obligatorio.", false);
            }
        });
    }

    // Correo Electrónico
    const inputEmail = document.querySelector('input[type="email"]');
    if (inputEmail) {
        inputEmail.addEventListener('blur', (e) => {
            const val = e.target.value.trim();
            if (val.length > 0) {
                const valido = REGEX.correo.test(val);
                mostrarError(e.target, "Ingrese un correo válido.", valido);
            } else if (e.target.required) {
                mostrarError(e.target, "Este campo es obligatorio.", false);
            }
        });
    }

    // Número Celular
    const inputCelular = document.querySelector('input[name="num_celular"]');
    if (inputCelular) {
        inputCelular.addEventListener('keypress', (e) => {
            if (isNaN(e.key) || e.target.value.length >= 10) e.preventDefault();
        });
        inputCelular.addEventListener('blur', (e) => {
            const val = e.target.value.trim();
            if (val.length > 0) {
                const valido = REGEX.celularEc.test(val);
                mostrarError(e.target, "El número debe iniciar con 09 y tener 10 dígitos.", valido);
            } else if (e.target.required) {
                mostrarError(e.target, "Este campo es obligatorio.", false);
            }
        });
    }

    // Montos Económicos
    const inputsDeducibles = document.querySelectorAll('input[type="number"]:not([name="num_hojas"]):not([name="dias_vac"]), .input-dinamico, input[id^="val_"]');
    inputsDeducibles.forEach(input => {
        input.addEventListener('blur', (e) => {
            const val = e.target.value.trim();
            if (val !== "" && !REGEX.montos.test(val)) {
                const parsed = parseFloat(val);
                if (!isNaN(parsed)) {
                    e.target.value = parsed.toFixed(2);
                }
            }
            if (val !== "" && parseFloat(e.target.value) < 0) {
                mostrarError(e.target, "No se permiten valores negativos.", false);
            } else {
                mostrarError(e.target, "", true);
            }
        });
    });
}

/* ==========================================================================
   4. CONTROL DE INTERACTIVIDAD (TABLAS Y RADIOS)
   ========================================================================== */

window.marcarPregunta = function(elemento) {
    const contenedor = elemento.closest('tr') || elemento;
    contenedor.classList.toggle('marcada');
};

window.toggleField = function(fieldId, isEnabled) {
    const campo = document.getElementById(fieldId);
    if (campo) {
        campo.disabled = !isEnabled;
        if (!isEnabled) {
            campo.value = '';
            campo.classList.remove('input-error', 'input-success');
            let errorSpan = campo.nextElementSibling;
            if(errorSpan && errorSpan.classList.contains('error-msg')) errorSpan.textContent = '';
            const celda = campo.closest('td');
            if (celda) celda.classList.add('disabled-cell');
        } else {
            const celda = campo.closest('td');
            if (celda) celda.classList.remove('disabled-cell');
            campo.focus();
        }
    }
};

/* ==========================================================================
   5. VALIDACIÓN GLOBAL DE FORMULARIOS Y FIRMA
   ========================================================================== */

window.validarEnvio = function(event) {
    event.preventDefault();
    const form = event.target;
    
    const requeridos = form.querySelectorAll('input[required], textarea[required]');
    let faltanDatos = false;
    
    requeridos.forEach(req => {
        if (req.type === 'radio') {
            const groupName = req.name;
            const checked = form.querySelector(`input[name="${groupName}"]:checked`);
            if (!checked) faltanDatos = true;
        } else if (!req.value.trim() && !req.disabled) {
            mostrarError(req, "Este campo es obligatorio.", false);
            faltanDatos = true;
        }
    });

    const errores = form.querySelectorAll('.input-error');
    
    if (errores.length > 0 || faltanDatos) {
        alert("Existen errores o campos requeridos sin llenar. Por favor, revise el formulario.");
        const primerError = form.querySelector('.input-error') || form.querySelector('input[required]:invalid');
        if (primerError) {
            primerError.scrollIntoView({ behavior: 'smooth', block: 'center' });
            primerError.focus();
        }
        return false;
    }
    
    alert("Sección validada correctamente.");
};

function configurarFirmaYEnvio() {
    const formAutorizacion = document.getElementById('formAutorizacion');
    
    if(formAutorizacion) {
        formAutorizacion.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const erroresGlobales = document.querySelectorAll('.input-error');
            if (erroresGlobales.length > 0) {
                alert("Debe corregir todos los errores antes de generar la firma.");
                erroresGlobales[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                return;
            }

            const inputFirma = document.getElementById('firma_saliente');
            const inputCC = document.getElementById('cc_saliente');
            const valorFirma = inputFirma.value.trim();
            const valorCC = inputCC.value.trim();
            
            if (!REGEX.soloLetras.test(valorFirma) || valorFirma.split(' ').length < 2) {
                mostrarError(inputFirma, "Ingrese al menos un nombre y un apellido válidos.", false);
                return;
            }
            
            if (valorCC.length !== 10 || !validarCedulaEcuatoriana(valorCC)) {
                mostrarError(inputCC, "Cédula inválida.", false);
                return;
            }

            mostrarError(inputFirma, "", true);
            mostrarError(inputCC, "", true);
            
            document.getElementById('displayNombre').textContent = valorFirma.toUpperCase();
            
            const fechaActual = new Date();
            const opcionesFecha = { 
                year: 'numeric', month: '2-digit', day: '2-digit', 
                hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false 
            };
            const fechaString = fechaActual.toLocaleString('es-EC', opcionesFecha);
            document.getElementById('displayFecha').textContent = `Fecha: ${fechaString} (UTC-05:00)`;
            
            document.getElementById('inputFirmaWrapper').classList.add('hidden');
            inputCC.closest('.bloque-cc').classList.add('hidden');
            document.getElementById('selloFirmaEC').classList.remove('hidden');
            
            this.querySelector('.btn-submit').classList.add('hidden');
            
            setTimeout(() => {
                alert("Proceso finalizado. El documento está listo para ser guardado o exportado a PDF.");
                actualizarEspejo(); // Actualiza la vista espejo final
            }, 300);
        });
    }
}

/* ==========================================================================
   6. LÓGICA DE LA VISTA ESPEJO (TIEMPO REAL)
   ========================================================================== */

function configurarVistaEspejo() {
    const inputs = document.querySelectorAll('input, textarea, select');
    
    // Escuchar cambios en todos los campos para actualizar el espejo
    inputs.forEach(input => {
        input.addEventListener('input', actualizarEspejo);
        input.addEventListener('change', actualizarEspejo);
    });
}

function actualizarEspejo() {
    const contenidoEspejo = document.getElementById('contenidoEspejo');
    let htmlFinal = "";

    // Iterar por todos los formularios presentes en la página
    document.querySelectorAll('form').forEach(form => {
        const formData = new FormData(form);
        let sectionHTML = "";
        
        // Buscar el título de la sección para organizar visualmente el PDF
        let tituloElement = form.querySelector('.seccion-titulo, .titulo-seccion');
        let tituloSeccion = tituloElement ? tituloElement.innerText.trim() : "DETALLES DE SECCIÓN";

        formData.forEach((value, key) => {
            // Filtrar valores vacíos
            if(value && value.trim() !== "") {
                // Dar formato amigable a las claves (ej: 'num_celular' -> 'NUM CELULAR')
                let formattedKey = key.replace(/_/g, ' ').toUpperCase();
                
                // Estilos en línea para asegurar que el PDF los capture correctamente
                sectionHTML += `
                    <div style="display: flex; justify-content: space-between; padding: 6px 0; border-bottom: 1px solid #eee; font-size: 14px;">
                        <strong style="color: #333;">${formattedKey}:</strong> 
                        <span style="color: #000;">${value}</span>
                    </div>`;
            }
        });

        // Si la sección tiene datos, agregar el título y los datos al HTML final
        if (sectionHTML !== "") {
            htmlFinal += `
                <div style="margin-bottom: 20px;">
                    <h3 style="background-color: #003366; color: white; padding: 8px 12px; font-size: 14px; text-transform: uppercase; margin-bottom: 10px; border-radius: 4px;">
                        ${tituloSeccion}
                    </h3>
                    <div style="padding: 0 10px;">
                        ${sectionHTML}
                    </div>
                </div>`;
        }
    });

    // Validar si ya se generó la firma electrónica y añadirla al espejo
    const selloFirma = document.getElementById('selloFirmaEC');
    if (selloFirma && !selloFirma.classList.contains('hidden')) {
        const nombreFirma = document.getElementById('displayNombre').innerText;
        const fechaFirma = document.getElementById('displayFecha').innerText;
        
        htmlFinal += `
            <div style="margin-top: 40px; text-align: center; padding: 20px; border: 2px solid #003366; border-radius: 8px;">
                <p style="font-size: 12px; color: #555; margin: 0 0 5px 0;">Firmado electrónicamente por:</p>
                <h3 style="color: #003366; margin: 0 0 5px 0; font-size: 18px;">${nombreFirma}</h3>
                <p style="font-size: 12px; color: #777; margin: 0;">${fechaFirma}</p>
            </div>
        `;
    }

    if (htmlFinal === "") {
        htmlFinal = "<em>Empiece a llenar el formulario para ver la vista previa aquí...</em>";
    }

    contenidoEspejo.innerHTML = htmlFinal;
}

/* ==========================================================================
   7. EXPORTACIÓN A PDF (REQUIERE html2pdf.js EN EL HTML)
   ========================================================================== */

window.generarPDF = function() {
    // Forzar actualización del espejo antes de imprimir
    actualizarEspejo();
    
    const elemento = document.getElementById('hojaEspejo');
    
    const configuracionPDF = {
        margin:       [0.5, 0.5, 0.5, 0.5], // Márgenes en pulgadas
        filename:     'PazYSalvo_INAMHI.pdf',
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'in', format: 'letter', orientation: 'portrait' }
    };
    
    // Generar y descargar el PDF
    html2pdf().set(configuracionPDF).from(elemento).save();
};