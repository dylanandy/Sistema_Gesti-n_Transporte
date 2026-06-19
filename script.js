const usuariosDB = {
    'gerente': { pass: '123', name: 'Gerente de Operaciones', role: 'gerente' },
    'funcionario': { pass: '123', name: 'Inspector de Terreno', role: 'funcionario' },
    'ciudadano': { pass: '123', name: 'Claudio Ciudadano', role: 'ciudadano' }
};

// Base de datos de flota extendida con Información del Conductor y Horarios Comparativos
let listaBuses = [
    { id: 0, numero: 'F13', matricula: 'BJ-FS-84', programado: '08:15', real: '08:19', conductor: 'Manuel Matus', rut: '14.321.455-K', desfase: 4, estado: 'Normal' },
    { id: 1, numero: '124', matricula: 'CH-XW-91', programado: '08:30', real: '08:42', conductor: 'Rosa Espinoza', rut: '16.884.211-3', desfase: 12, estado: 'Crítico' },
    { id: 2, numero: 'F10', matricula: 'FL-GK-12', programado: '08:45', real: '08:45', conductor: 'Carlos Plaza', rut: '12.445.902-8', desfase: 0, estado: 'A tiempo' },
    { id: 3, numero: '205', matricula: 'DX-TR-55', programado: '09:00', real: '09:05', conductor: 'Jorge Muñoz', rut: '15.223.741-2', desfase: 5, estado: 'Normal' },
    { id: 4, numero: '210', matricula: 'AA-PL-09', programado: '09:15', real: '09:16', conductor: 'Elena Poblete', rut: '17.102.559-6', desfase: 1, estado: 'A tiempo' }
];

let tablaHorariosRed = [
    { servicio: 'F13', tipo: 'Diurno', primera: '05:30', ultima: '23:15', frecuencia: '8-12 min' },
    { servicio: '210', tipo: '24 Horas / Nocturno', primera: 'Continuo', ultima: 'Continuo', frecuencia: '15-20 min (Noche)' },
    { servicio: '124', tipo: 'Diurno', primera: '06:00', ultima: '22:45', frecuencia: '10-15 min' },
    { servicio: 'F10', tipo: 'Diurno/Vespértino', primera: '06:15', ultima: '23:00', frecuencia: '9-14 min' },
    { servicio: '205x', tipo: 'Nocturno Expreso', primera: '00:15', ultima: '04:45', frecuencia: '30 min' }
];

let buzonReclamos = [
    { codigo: 'REC-001', usuario: 'Vecino Central', detalle: 'La línea F13 redujo su frecuencia por la tarde en Vicuña Mackenna.' },
    { codigo: 'REC-002', usuario: 'Usuario Maipú', detalle: 'El recorrido 124 no se detuvo en el paradero de Av. Pajaritos.' }
];

let alertasDesvios = [
    { id: 1, mensaje: "⚠️ [TRÁFICO]: Congestión menor en el eje central del tramo metropolitano." }
];

let rolSesionActiva = '';

function redirigirAContraseña(event) {
    if (event.key === 'Enter') {
        event.preventDefault();
        document.getElementById('pass').focus();
    }
}

function establecerFecha() {
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    const elemento = document.getElementById('current-date');
    if (elemento) elemento.innerText = new Date().toLocaleDateString('es-ES', opciones);
}

function mostrarNotificacion(mensaje, tipo = 'info') {
    const contenedor = document.getElementById('notificaciones-container');
    const boxMensaje = document.createElement('div');
    boxMensaje.className = `alerta-mensaje ${tipo}`;
    boxMensaje.innerText = mensaje;
    contenedor.appendChild(boxMensaje);
    setTimeout(() => {
        boxMensaje.style.animation = "slideIn 0.3s ease reverse forwards";
        setTimeout(() => boxMensaje.remove(), 300);
    }, 4000);
}

function registrarNuevaCuenta() {
    const nuevoUser = document.getElementById('reg-user').value.trim().toLowerCase();
    const nuevaPass = document.getElementById('reg-pass').value;
    const nuevoNombre = document.getElementById('reg-name').value.trim();

    if (!nuevoUser || !nuevaPass || !nuevoNombre) {
        mostrarNotificacion("Todos los campos son obligatorios.", "error");
        return;
    }
    usuariosDB[nuevoUser] = { pass: nuevaPass, name: nuevoNombre, role: 'ciudadano' };
    mostrarNotificacion(`¡Cuenta de ${nuevoNombre} registrada!`, "exito");
    document.getElementById('reg-user').value = '';
    document.getElementById('reg-pass').value = '';
    document.getElementById('reg-name').value = '';
}

function login() {
    const userVal = document.getElementById('user').value.trim().toLowerCase();
    const passVal = document.getElementById('pass').value;
    
    if (usuariosDB[userVal] && usuariosDB[userVal].pass === passVal) {
        document.getElementById('login-box').classList.add('hidden');
        document.getElementById('app-box').classList.remove('hidden');
        
        const current = usuariosDB[userVal];
        document.getElementById('welcome-msg').innerText = current.name;
        document.getElementById('badge-rol').innerText = current.role;
        
        rolSesionActiva = current.role;
        establecerFecha();
        mostrarNotificacion(`Acceso concedido como ${current.role}.`, 'exito');
        cambiarVista('panel'); 
    } else {
        mostrarNotificacion("Credenciales incorrectas.", 'error');
    }
}

function cambiarVista(vista) {
    const navPanel = document.getElementById('nav-panel');
    const navSoporte = document.getElementById('nav-soporte');
    const tituloPagina = document.getElementById('titulo-pagina');
    const wsPanel = document.getElementById('workspace-panel');
    const wsSoporte = document.getElementById('workspace-soporte');

    if (vista === 'panel') {
        navPanel.classList.add('active');
        navSoporte.classList.remove('active');
        tituloPagina.innerText = "Tablero de Control e Información Vial";
        wsPanel.classList.remove('hidden');
        wsSoporte.classList.add('hidden');
        renderizarModuloDeRol(rolSesionActiva);
    } else if (vista === 'soporte') {
        navPanel.classList.remove('active');
        navSoporte.classList.add('active');
        tituloPagina.innerText = "Soporte Técnico Corporativo";
        wsPanel.classList.add('hidden');
        wsSoporte.classList.remove('hidden');
    }
}

function calcularRutaGPS() {
    const origenInput = document.getElementById('gps-origen').value.trim().toLowerCase();
    const destinoInput = document.getElementById('gps-destino').value.trim().toLowerCase();
    const horario = document.getElementById('gps-horario').value;
    const contenedor = document.getElementById('resultado-gps');
    
    if (!origenInput || !destinoInput) {
        mostrarNotificacion("Ingresa origen y destino.", "error");
        return;
    }

    const comunasValidas = ['puente alto', 'la florida', 'santiago', 'maipu', 'maipú', 'providencia', 'las condes', 'ñuñoa', 'san bernardo'];
    if (!comunasValidas.includes(origenInput) || !comunasValidas.includes(destinoInput)) {
        contenedor.innerHTML = `<div class="gps-container" style="border-left:4px solid var(--danger); background:#1e1b1b;"><div style="font-weight:bold; color:#f87171;">❌ UBICACIÓN FUERA DE RANGO</div></div>`;
        return;
    }

    let tiempoBase = origenInput.includes('puente') && destinoInput.includes('maipu') ? 75 : 40;
    let tiempoFinal = Math.round(tiempoBase * (horario.includes('punta') ? 1.35 : 1.0));

    contenedor.innerHTML = `
        <div class="gps-container">
            <div>🛰️ TELEMETRÍA TRANSREGIO CHILE</div>
            <div class="gps-linea">📍 Origen: ${origenInput} | Destino: ${destinoInput}</div>
            <div style="color:#4ade80; font-size:1.1rem; margin-top:8px;">⏱️ Tiempo estimado: ${tiempoFinal} minutos</div>
        </div>
    `;
}

function renderizarModuloDeRol(role) {
    const workspace = document.getElementById('workspace-panel');
    workspace.innerHTML = ''; 

    // --- 1. MODULO CORPORATIVO DE GERENCIA (VISIÓN DE ACCIDENTES, INGRESOS Y ANALÍTICA DE OPERACIONES) ---
    if (role === 'gerente') {
        workspace.innerHTML += `
            <div class="modulo-card" style="grid-column: span 2;">
                <h3>📊 Panel de Visión Estratégica (Exclusivo Gerencia)</h3>
                <p class="subtitle">Métricas en tiempo real de validación, incidentes críticos y flujos financieros.</p>
                <div class="metric-box-container">
                    <div class="metric-mini-card danger-light">
                        <span style="color:var(--danger); font-size:1.3rem; font-weight:bold;">🚨 2</span>
                        <p style="font-size:0.72rem; color:#7f1d1d; font-weight:600;">Accidentes Reportados</p>
                    </div>
                    <div class="metric-mini-card" style="background:#fffbeb; border-color:#fde68a;">
                        <span style="color:var(--warning); font-size:1.3rem; font-weight:bold;">1 Unidad</span>
                        <p style="font-size:0.72rem; color:#78350f; font-weight:600;">En Retraso Mayor</p>
                    </div>
                    <div class="metric-mini-card" style="background:#f0fdf4; border-color:#bbf7d0;">
                        <span style="color:var(--success); font-size:1.3rem; font-weight:bold;">$4.2M CLP</span>
                        <p style="font-size:0.72rem; color:#14532d; font-weight:600;">Ingresos Totales Hoy</p>
                    </div>
                </div>
                <h4>📈 Tendencia de Validación Económica</h4>
                <div class="grafico-barras">
                    <div class="columna-grafico" style="height: 40%;" data-valor="$0.9M"><div class="label-grafico" style="position:absolute; bottom:-22px; width:100%;">08:00</div></div>
                    <div class="columna-grafico" style="height: 85%;" data-valor="$2.1M"><div class="label-grafico" style="position:absolute; bottom:-22px; width:100%;">12:00</div></div>
                    <div class="columna-grafico" style="height: 60%;" data-valor="$1.2M"><div class="label-grafico" style="position:absolute; bottom:-22px; width:100%;">16:00</div></div>
                </div>
                <div class="divisor-line" style="margin-top:25px;"></div>
                <h4>⚠️ Reporte de Accidentes y Bloqueos de Vías</h4>
                <table style="margin-top:10px;">
                    <thead><tr><th>Incidente</th><th>Servicio</th><th>Ubicación</th><th>Acción</th></tr></thead>
                    <tbody>
                        <tr><td>Bloqueo / Colisión</td><td><b>210</b></td><td>Vicuña Mackenna P.14</td><td><button class="btn-danger" style="padding:4px; font-size:0.7rem;" onclick="mostrarNotificacion('Flota desviada', 'info')">Desviar Línea</button></td></tr>
                        <tr><td>Falla de Inyección</td><td><b>124</b></td><td>Av. Pajaritos</td><td><button class="btn-primary" style="padding:4px; font-size:0.7rem;" onclick="mostrarNotificacion('Asistencia enviada', 'info')">Enviar Grúa</button></td></tr>
                    </tbody>
                </table>
            </div>
        `;
    }

    // --- 2. TABLA COMPARTIDA DE CONTROL OPERATIVO: CONDUCTORES Y DESFASE HORARIO (GERENTE Y FUNCIONARIO VEDEN) ---
    if (role === 'gerente' || role === 'funcionario') {
        let htmlTablaControl = `
            <div class="modulo-card" style="grid-column: span 2;">
                <h3>📋 Monitor Corporativo: Control de Desfase de Salidas e Información del Conductor</h3>
                <p class="subtitle">Análisis comparativo entre el Horario Programado de despacho y la Salida Real de terminales.</p>
                <table>
                    <thead>
                        <tr>
                            <th>Servicio</th>
                            <th>Conductor Asignado</th>
                            <th>RUT Operador</th>
                            <th>H. Programado</th>
                            <th>H. Real Salida</th>
                            <th>Desfase</th>
                            ${role === 'funcionario' ? '<th>Acción Inspector</th>' : ''}
                        </tr>
                    </thead>
                    <tbody>
        `;
        listaBuses.forEach(bus => {
            let colorDesfase = bus.desfase === 0 ? 'color:var(--success); font-weight:bold;' : (bus.desfase > 10 ? 'color:var(--danger); font-weight:bold;' : 'color:var(--warning); font-weight:bold;');
            htmlTablaControl += `
                <tr>
                    <td><strong>${bus.numero}</strong> <span style="font-size:0.75rem; color:#64748b; display:block;">${bus.matricula}</span></td>
                    <td>👤 ${bus.conductor}</td>
                    <td style="color:#64748b; font-family:monospace;">${bus.rut}</td>
                    <td>${bus.programado}</td>
                    <td>${bus.real}</td>
                    <td><span style="${colorDesfase}">${bus.desfase === 0 ? 'A tiempo' : `+${bus.desfase} min`}</span></td>
                    ${role === 'funcionario' ? `
                        <td>
                            <button class="btn-primary" style="padding:4px 8px; font-size:0.75rem;" onclick="mostrarNotificacion('Registro de retraso guardado para ${bus.conductor}', 'exito')">Justificar</button>
                        </td>
                    ` : ''}
                </tr>
            `;
        });
        htmlTablaControl += `</tbody></table></div>`;
        workspace.innerHTML += htmlTablaControl;

        // --- 3. APARTADO DE RECLAMOS DE CIUDADANOS (COMPARTIDO PARA GERENTE Y FUNCIONARIO) ---
        let htmlReclamos = `
            <div class="modulo-card" style="grid-column: ${role === 'gerente' ? '1' : 'span 2'}">
                <h3>📥 Buzón Compartido: Reclamos y Demandas Ciudadanas</h3>
                <p class="subtitle">Mensajes de disconformidad de usuarios ingresados vía portal TransRegio.</p>
                <div id="lista-reclamos-compartido">
        `;
        buzonReclamos.forEach(rec => {
            htmlReclamos += `
                <div style="background:#f8fafc; padding:12px; border:1px solid var(--border); margin-bottom:8px; border-radius:6px;">
                    <div style="display:flex; justify-content:space-between; font-size:0.75rem; color:#64748b;">
                        <strong>Folio: ${rec.codigo}</strong>
                        <span>👤 ${rec.usuario}</span>
                    </div>
                    <p style="margin-top:6px; font-size:0.85rem; color:#334155; line-height:1.3;">${rec.detalle}</p>
                </div>
            `;
        });
        htmlReclamos += `</div></div>`;
        workspace.innerHTML += htmlReclamos;
    }

    // --- 4. CRONOGRAMA GLOBAL DE FRECUENCIAS (VISTO POR ABSOLUTAMENTE TODOS LOS ROLES) ---
    let htmlHorarios = `
        <div class="modulo-card" style="grid-column: span 2;">
            <h3>🕒 Cronograma Global de Frecuencias (Frecuencias Diurnas y Nocturnas)</h3>
            <p class="subtitle">Horarios oficiales de salida vigentes y frecuencias para toda la Red Metropolitana.</p>
            <table>
                <thead>
                    <tr>
                        <th>Recorrido / Servicio</th>
                        <th>Regimen Operativo</th>
                        <th>Primer Despacho</th>
                        <th>Último Despacho</th>
                        <th>Frecuencia Estimada</th>
                    </tr>
                </thead>
                <tbody>
    `;
    tablaHorariosRed.forEach(horario => {
        const esNocturno = horario.tipo.toLowerCase().includes('nocturno');
        htmlHorarios += `
            <tr style="${esNocturno ? 'background: #f8fafc; font-weight: 500;' : ''}">
                <td><strong>${horario.servicio}</strong> ${esNocturno ? '🌙' : '☀️'}</td>
                <td><span class="badge" style="background:${esNocturno ? '#1e1b4b' : '#e0f2fe'}; color:${esNocturno ? '#c7d2fe' : '#0369a1'};">${horario.tipo}</span></td>
                <td>${horario.primera}</td>
                <td>${horario.ultima}</td>
                <td><span style="color:#0f172a; font-weight:bold;">${horario.frecuencia}</span></td>
            </tr>
        `;
    });
    htmlHorarios += `</tbody></table></div>`;
    workspace.innerHTML += htmlHorarios;

    // --- 5. COMPLEMENTOS EXCLUSIVOS PARA LA VISTA DEL CIUDADANO ---
    if (role === 'ciudadano') {
        workspace.innerHTML += `
            <div class="modulo-card">
                <h3>🧭 Planificador de Viaje GPS Intercomunal</h3>
                <div class="form-group">
                    <label>Comuna de Origen:</label>
                    <input type="text" id="gps-origen" placeholder="Ej: Puente Alto, La Florida...">
                </div>
                <div class="form-group">
                    <label>Comuna de Destino:</label>
                    <input type="text" id="gps-destino" placeholder="Ej: Maipú, Providencia...">
                </div>
                <div class="form-group">
                    <label>Horario del Viaje:</label>
                    <select id="gps-horario">
                        <option value="valle">Hora Valle (Tránsito normal)</option>
                        <option value="punta_manana">Hora Punta Mañana (07:00 - 09:00)</option>
                        <option value="punta_tarde">Hora Punta Tarde (17:30 - 20:00)</option>
                        <option value="baja">Horario Bajo / Nocturno (23:00+)</option>
                    </select>
                </div>
                <button class="btn-success" onclick="calcularRutaGPS()">Calcular Tiempo Real</button>
                <div id="resultado-gps"></div>
            </div>

            <div class="modulo-card">
                <h3>📢 Alertas y Desvíos Activos</h3>
                <div id="contenedor-alertas-ciudadano"></div>
                <div class="divisor-line"></div>
                <h4>Reportar una Queja / Reclamo formal</h4>
                <div class="form-group" style="margin-top:10px;">
                    <textarea id="reclamo-txt" rows="2" placeholder="Describe lo ocurrido para que lo revise el Funcionario y el Gerente..."></textarea>
                </div>
                <button class="btn-danger" onclick="enviarReclamoDesdeCiudadano()">Enviar Reclamo a la Central</button>
            </div>
        `;
        pintarAlertasCiudadano();
    }

    // Módulos complementarios inferiores secundarios de Gerencia
    if (role === 'gerente') {
        workspace.innerHTML += `
            <div class="modulo-card">
                <h3>🚨 Consola de Avisos Globales</h3>
                <div class="form-group">
                    <label>Publicar un aviso masivo a los ciudadanos:</label>
                    <input type="text" id="alerta-gerencia-txt" placeholder="Ej: Desvíos por reparaciones...">
                </div>
                <button onclick="inyectarAlertaMasiva()" class="btn-danger">Emitir Alerta Red</button>
            </div>
        `;
    }
}

function pintarAlertasCiudadano() {
    const cont = document.getElementById('contenedor-alertas-ciudadano');
    if (!cont) return;
    cont.innerHTML = alertasDesvios.length === 0 
        ? "<p style='color:var(--success); font-size:0.85rem;'>✅ Sin anomalías viales reportadas.</p>" 
        : alertasDesvios.map(al => `<div class="alert-box-mini">${al.mensaje}</div>`).join('');
}

function inyectarAlertaMasiva() {
    const txt = document.getElementById('alerta-gerencia-txt').value.trim();
    if (!txt) return;
    alertasDesvios.push({ id: Date.now(), mensaje: `🛑 [ALERTA GERENCIA]: ${txt}` });
    mostrarNotificacion("Aviso publicado.", "error");
    document.getElementById('alerta-gerencia-txt').value = '';
}

function enviarReclamoDesdeCiudadano() {
    const txt = document.getElementById('reclamo-txt').value.trim();
    if (!txt) return;
    const cod = 'REC-0' + (buzonReclamos.length + 1);
    buzonReclamos.push({ codigo: cod, usuario: 'Portal Ciudadano', detalle: txt });
    mostrarNotificacion(`Reclamo enviado bajo folio ${cod}.`, 'exito');
    document.getElementById('reclamo-txt').value = '';
}
function enviarReclamoDesdeCiudadano() {
    const txt = document.getElementById('reclamo-txt').value.trim();
    if (!txt) {
        mostrarNotificacion("Por favor, describe el problema antes de enviar.", "advertencia");
        return;
    }
    
    // Generar un código correlativo automático limpio
    const cod = 'REC-0' + (buzonReclamos.length + 1);
    
    // Insertar el nuevo reclamo simulando tu sesión de ciudadano
    buzonReclamos.push({ 
        codigo: cod, 
        usuario: 'Portal Ciudadano (Tú)', 
        detalle: txt 
    });
    
    mostrarNotificacion(`Reclamo enviado con éxito bajo el folio ${cod}.`, 'exito');
    
    // Limpiar la caja de texto para el próximo reclamo
    document.getElementById('reclamo-txt').value = '';
    
    // ¡CRÍTICO!: Re-renderiza el panel actual para que el reclamo aparezca inmediatamente en la vista
    renderizarModuloDeRol(rolSesionActiva);
}
function logout() {
    document.getElementById('app-box').classList.add('hidden');
    document.getElementById('login-box').classList.remove('hidden');
    document.getElementById('user').value = '';
    document.getElementById('pass').value = '';
    rolSesionActiva = '';
    mostrarNotificacion("Sesión terminada. Datos limpios.", 'info');
}