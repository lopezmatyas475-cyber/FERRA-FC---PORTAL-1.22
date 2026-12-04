# Manual Operativo, Seguridad y Control Maestro — Ferra FC (FRFC)

Este documento reúne las recomendaciones clave para administrar el **Portal Oficial de Ferra FC**, operar el **Control Maestro**, resolver fallas habituales, prevenir fugas de información y mantener la aplicación limpia y segura.

---

## 1. Recomendaciones para el Control Maestro

### A. Accesos y Roles
* **PIN de Control Maestro:** Utilizá exclusivamente los códigos asignados (`1234` para Matías / `5678` para Administración). No los compartas en grupos de WhatsApp ni los escribas en notas públicas.
* **Modo Guardián (`Solo Lectura` vs. `Edición Habilitada`):**
  * Mantené activado **Guardián: Solo Lectura** cuando solo estés revisando datos o mostrando la pantalla a terceros.
  * Activá **Edición Habilitada** únicamente al modificar cuotas, categorías, beneficios invisibles o estados de comprobantes, y volvé a bloquearlo al terminar.

### B. Gestión Mensual de Cuotas (Ciclo día 1°)
* **Inicio de mes:** El día 1° de cada mes, desde **Jugadores, Categorías y Beneficios Invisibles**, presioná **"Iniciar Mes: Marcar Todas Impagas"** para reiniciar el ciclo mensual.
* **Verificación de comprobantes:** Cuando una familia sube un comprobante PDF o JPG, ingresa en estado `Pendiente`. Al presionar **Verificar**, el sistema actualiza automáticamente al jugador a **Cuota al día**.
* **Beneficios Invisibles (`2x1`, `3x2`, `Beca 50%`, `Beca 100%`):**
  * Configuralos desde Control Maestro. Las familias **nunca** ven el motivo del beneficio ni la etiqueta interna; solo visualizan su monto final establecido.

### C. Respaldo Periódico de Datos
* **Descarga Excel (`.csv`):** Al menos una vez por semana (o antes de reiniciar un mes), descargá la planilla desde el botón **Descargar Excel (.csv)** como respaldo local fuera del navegador.
* **Sincronización Google Drive y Sheets:** Verificá que la URL del Web App de Google Apps Script (`doPost`) esté pegada en la pestaña **Apps Script / Webhook Drive & Sheets**.

---

## 2. Solución de Problemas Frecuentes (Troubleshooting)

| Síntoma / Problema | Causa Probable | Solución Rápida |
| :--- | :--- | :--- |
| **Los comprobantes no llegan a Google Drive o Google Sheets** | La URL del Webhook de Apps Script no está guardada o la implementación en Google no tiene permiso para *"Cualquier usuario"*. | Entrá a **Apps Script / Webhook**, verificá la URL terminada en `/exec` y en Google Apps Script implementá como **Aplicación web → Ejecutar como: Yo → Quién tiene acceso: Cualquier usuario**. |
| **No puedo editar cuotas, categorías ni verificar pagos** | Está activado el bloqueo de seguridad **Guardián: Solo Lectura**. | Tocá el botón **Guardián** en la barra superior de Control Maestro para cambiarlo a **Edición Habilitada**. |
| **Al cambiar de computadora o celular no veo los datos cargados** | Los datos locales se guardan en el `localStorage` del navegador (`ferra_fc_complete_v6_state`) si no está conectado el Webhook. | Conectá el **Apps Script Webhook** para centralizar todo en Google Sheets/Drive, o usá siempre el mismo navegador/dispositivo principal para administración. |
| **El almacenamiento del navegador se llena** | Se subieron muchas imágenes pesadas en vista previa local. | La app recorta automáticamente vistas previas mayores a ~120 KB, pero conviene descargar el `.csv` mensual y limpiar historial viejo del navegador si se vuelve lento. |
| **Una familia olvidó su clave o cargó mal una categoría** | Error de tipeo al registrarse. | Desde **Control Maestro → Jugadores, Categorías y Beneficios**, podés corregir la rama y categoría del jugador al instante. |

---

## 3. Prevención de Errores de Fuga (Datos, Privacidad y Dinero)

1. **Fuga de Información Interna hacia Familias:**
   * **Nunca** ingreses al Control Maestro desde un dispositivo compartido con familias sin cerrar sesión después.
   * El **Chatbot de Familias** tiene bloqueo automático ante consultas sobre claves, PIN, Control Maestro o beneficios (`2x1`, `3x2`, becas). No pegues contraseñas en los **Comunicados del Club**.
2. **Fuga en Almacenamiento Local (`localStorage`):**
   * Evitá usar la función *"Borrar datos de navegación / cookies y datos de sitios"* en el navegador donde administrás el club sin haber descargado antes el respaldo **Excel (`.csv`)**.
3. **Fuga de Cobros o Comprobantes Duplicados:**
   * Antes de marcar un comprobante como **Verificado**, revisá en la tabla de **Registro de Pagos** que la **Fecha de Pago**, el **Mes** y el **Monto** no correspondan a un comprobante ya verificado anteriormente para el mismo jugador.
   * Si un comprobante es ilegible o tiene un monto incorrecto, marcalo como **Observado** (no lo dejes en `Pendiente` indefinidamente).
4. **Fuga de Código o URL del Webhook:**
   * La URL de tu Google Apps Script (`/exec`) permite escribir filas en tu planilla y crear archivos en tu Drive. No la publiques en redes sociales ni en documentos abiertos.

---

## 4. Limpieza de Virus, Archivos Maliciosos y Mantenimiento Seguro

Aunque esta aplicación web funciona en el navegador y no instala ejecutables en la PC, **las familias suben archivos (comprobantes)** y los administradores descargan planillas. Seguí estas reglas de higiene digital:

### A. Higiene ante Archivos Subidos por Usuarios
* **Validación de formato:** La app solo acepta archivos `.pdf` e imágenes (`.jpg`, `.jpeg`, `.png`). **Nunca** descargues ni abras archivos `.exe`, `.bat`, `.scr`, `.vbs`, `.zip` o `.apk` si alguien intentara enviarlos por WhatsApp en lugar del portal.
* **Prefijo seguro:** El sistema renombra automáticamente cada comprobante con formato limpio (`YYYY-MM-DD_Apellido_Nombre_Mes.pdf`), eliminando caracteres especiales peligrosos.
* **Vista previa en Drive:** Revisá los comprobantes directamente desde el visor integrado de **Google Drive**, que analiza los archivos en la nube antes de mostrarlos, evitando descargar archivos innecesarios a tu computadora.

### B. Limpieza y Desinfección si Sospechás de Malware en tu Dispositivo
Si notás ventanas emergentes extrañas, redirecciones o lentitud anormal en el navegador:
1. **Revisá extensiones del navegador:** Entrá a *Configuración → Extensiones* (Chrome/Edge) y eliminá cualquier extensión desconocida o que no hayas instalado vos.
2. **Limpiá caché sin perder tus datos (o respaldando primero):**
   * Primero descargá **Descargar Excel (.csv)** desde Control Maestro.
   * Luego limpiá *Imágenes y archivos almacenados en caché* (sin marcar datos de sitios si querés conservar la sesión, o borrá todo y restaurá desde tu respaldo).
3. **Análisis del sistema:**
   * En Windows, ejecutá **Seguridad de Windows → Protección contra virus y amenazas → Examen completo**.
4. **Rotación de credenciales:**
   * Ante cualquier sospecha de acceso no autorizado, cambiá la contraseña de tu cuenta de Google (Drive/Sheets) y actualizá la clave de profesores o PIN de administración.

---

## 5. Checklist Rápido del Administrador (Cada Semana)
- [ ] Revisar comprobantes en estado `Pendiente` y pasarlos a `Verificado` u `Observado`.
- [ ] Verificar que la planilla de **Google Sheets** coincida con los pagos verificados.
- [ ] Confirmar horarios y sedes del sábado antes del miércoles para los recordatorios de WhatsApp de los profes.
- [ ] Descargar una copia **Excel (`.csv`)** de respaldo los viernes.