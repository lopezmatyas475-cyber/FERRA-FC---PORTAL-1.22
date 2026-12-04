import React, { useState, useEffect, useMemo } from 'react';
import {
  Shield,
  Users,
  Trophy,
  FolderOpen,
  Folder,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertCircle,
  Upload,
  Copy,
  Check,
  Search,
  ExternalLink,
  Send,
  Sparkles,
  Lock,
  Unlock,
  ClipboardCheck,
  Link2,
  BarChart3,
  MessageSquare,
  Bell,
  Shirt,
  MapPin,
  LogOut,
  Plus,
  Calendar,
  DollarSign,
  Eye,
  X,
  Award,
  Bot,
  Trash2,
  Edit3
} from 'lucide-react';

// ============================================================================
// CONSTANTES DE RAMAS, CATEGORÍAS, TORNEOS Y CREDENCIALES (FERRA FC - FRFC)
// ============================================================================
const STORAGE_KEY = 'ferra_fc_complete_v6_state';

const DEFAULT_CATEGORIAS_POR_RAMA = {
  Infantil: ['2013', '2014', '2015', '2016', '2017', '2018', '2019', '2020', '2021'],
  Juvenil: ['2008', '2009', '2010', '2011', '2012', '2013'] // F8 y F11 unificado
};

const MESES_OPCIONES = [
  'Matrícula / Fichaje',
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre'
];

const TORNEOS_SABADO = [
  {
    id: 'promocion',
    nombre: 'Torneo Promoción (Infantiles)',
    rama: 'Infantil',
    rival: 'Defensores del Norte',
    condicion: 'Local',
    sede: 'Predio Ferra FC — Cancha 1 (José C. Paz)',
    fecha: 'Sábado 05/12/2026',
    indumentaria: 'Titular Azul y Amarillo + Short Negro',
    profeCargo: 'Cristian Gabriel',
    horarios: [
      { cat: '2013-2014', citacion: '09:00 hs', inicio: '09:30 hs' },
      { cat: '2015-2016', citacion: '10:15 hs', inicio: '10:45 hs' },
      { cat: '2017-2018', citacion: '11:30 hs', inicio: '12:00 hs' },
      { cat: '2019-2021', citacion: '12:30 hs', inicio: '13:00 hs' }
    ]
  },
  {
    id: 'metropolitano',
    nombre: 'Torneo Metropolitano (Infantiles)',
    rama: 'Infantil',
    rival: 'Club Social y Deportivo',
    condicion: 'Visitante',
    sede: 'Polideportivo Municipal — Cancha Auxiliar',
    fecha: 'Sábado 05/12/2026',
    indumentaria: 'Alternativa Blanca + Medias Azules',
    profeCargo: 'Cristian Gabriel & Matías López',
    horarios: [
      { cat: '2013', citacion: '09:00 hs', inicio: '09:30 hs' },
      { cat: '2014', citacion: '09:50 hs', inicio: '10:20 hs' },
      { cat: '2015', citacion: '10:40 hs', inicio: '11:10 hs' },
      { cat: '2016', citacion: '11:30 hs', inicio: '12:00 hs' }
    ]
  },
  {
    id: 'lifir',
    nombre: 'Torneo Juveniles LIFIR',
    rama: 'Juvenil',
    rival: 'Atlético Juventud',
    condicion: 'Local',
    sede: 'Predio Ferra FC — Cancha Principal',
    fecha: 'Sábado 05/12/2026',
    indumentaria: 'Titular Azul y Amarillo + Short Negro',
    profeCargo: 'Cristian Gabriel',
    horarios: [
      { cat: 'Categoría Única Juveniles (2008-2013)', citacion: '14:00 hs', inicio: '14:30 hs' }
    ]
  },
  {
    id: 'f11',
    nombre: 'Torneo Juvenil Fútbol 11',
    rama: 'Juvenil',
    rival: 'Deportivo Unión',
    condicion: 'Visitante',
    sede: 'Estadio Auxiliar Deportivo Unión',
    fecha: 'Sábado 05/12/2026',
    indumentaria: 'Alternativa Blanca + Short Negro',
    profeCargo: 'Cristian Gabriel & Matías López',
    horarios: [
      { cat: '2008-2009', citacion: '13:30 hs', inicio: '14:15 hs' },
      { cat: '2010-2011', citacion: '15:00 hs', inicio: '15:45 hs' },
      { cat: '2012-2013', citacion: '16:30 hs', inicio: '17:15 hs' }
    ]
  }
];

const DEFAULT_THEME = {
  negro: '#09090b',
  azul: '#1e3a8a',
  amarillo: '#facc15'
};

const GOOGLE_APPS_SCRIPT_CODE = `// ============================================================================
// GOOGLE APPS SCRIPT - CONEXIÓN DIRECTA WEB FERRA FC -> DRIVE & GOOGLE SHEETS
// ============================================================================
const NOMBRE_CARPETA_RAIZ = "Comprobantes_Pagos";
const NOMBRE_HOJA_DESTINO = "Registro de Pagos";

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = ss.getSheetByName(NOMBRE_HOJA_DESTINO) || ss.getSheets()[0];

    const rama = (data.rama || "Infantil").trim();
    const categoria = String(data.categoria || "").trim();
    const apellidoNombre = (data.apellidoNombre || "Jugador").trim();
    const fechaPago = (data.fechaPago || Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy-MM-dd")).trim();
    const mesAbona = (data.mesAbona || "Mes").trim();
    const monto = Number(data.monto) || 0;
    const formato = (data.formato || "PDF").trim();

    const anio = fechaPago.substring(0, 4) || new Date().getFullYear().toString();
    const carpetaRaiz = obtenerOCrearCarpeta(DriveApp.getRootFolder(), NOMBRE_CARPETA_RAIZ);
    const carpetaAnio = obtenerOCrearCarpeta(carpetaRaiz, anio);
    const nombreRama = rama.toLowerCase().includes("juvenil") ? "Juveniles" : "Infantiles";
    const carpetaRama = obtenerOCrearCarpeta(carpetaAnio, nombreRama);
    const carpetaCategoria = obtenerOCrearCarpeta(carpetaRama, "Categoria_" + categoria);

    let urlArchivoDrive = "Sin archivo adjunto";
    const nombreFinal = data.archivoNombreRenombrado || (fechaPago + "_" + limpiarTexto(apellidoNombre) + "_" + limpiarTexto(mesAbona) + ".pdf");

    if (data.fileBase64 && data.mimeType) {
      const bytes = Utilities.base64Decode(data.fileBase64);
      const blob = Utilities.newBlob(bytes, data.mimeType, nombreFinal);
      const archivoGuardado = carpetaCategoria.createFile(blob);
      urlArchivoDrive = archivoGuardado.getUrl();
    }

    hoja.appendRow([
      new Date(),
      rama,
      categoria,
      apellidoNombre,
      fechaPago,
      mesAbona,
      monto,
      formato,
      urlArchivoDrive,
      "Pendiente"
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, url: urlArchivoDrive, nombreArchivo: nombreFinal }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function obtenerOCrearCarpeta(padre, nombre) {
  const iter = padre.getFoldersByName(nombre);
  return iter.hasNext() ? iter.next() : padre.createFolder(nombre);
}

function limpiarTexto(txt) {
  return String(txt)
    .normalize("NFD").replace(/[\\u0300-\\u036f]/g, "")
    .replace(/[^a-zA-Z0-9\\s]/g, "")
    .trim()
    .replace(/\\s+/g, "_");
}`;

// ============================================================================
// FUNCIONES AUXILIARES DE CUOTA, MES ACTUAL Y BENEFICIOS INVISIBLES
// ============================================================================
const formatARS = (num) =>
  new Intl.NumberFormat('es-AR', {
    style: 'currency',
    currency: 'ARS',
    maximumFractionDigits: 0
  }).format(Number(num) || 0);

const sanitizarSegmento = (str) =>
  String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '_');

function obtenerInfoMesActual() {
  const ahora = new Date();
  const meses = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre'
  ];
  const mesNombre = meses[ahora.getMonth()];
  const anio = ahora.getFullYear();
  return {
    mesNombre,
    anio,
    leyendaImpaga: `CUOTA IMPAGA DESDE EL 1° DE ${mesNombre.toUpperCase()} ${anio} — PENDIENTE DE PAGO`
  };
}

/**
 * Calcula la cuota mensual establecida por jugador considerando el beneficio invisible
 * ('ninguno' | '2x1' | '3x2' | 'beca_parcial' | 'beca_total') sin mostrar jamás
 * el motivo del beneficio a la familia.
 */
function calcularCuotaEstablecidaJugador(jugador, jugadoresFamilia, beneficioSecreto, cuotasBase) {
  const base = (cuotasBase && cuotasBase[jugador.rama]) || (jugador.rama === 'Juvenil' ? 30000 : 25000);
  const idx = (jugadoresFamilia || []).findIndex((j) => j.id === jugador.id);
  if (idx === -1) return base;

  if (beneficioSecreto === '2x1') {
    return idx % 2 === 1 ? 0 : base;
  }
  if (beneficioSecreto === '3x2') {
    return idx % 3 === 2 ? 0 : base;
  }
  if (beneficioSecreto === 'beca_parcial') {
    return Math.round(base * 0.5);
  }
  if (beneficioSecreto === 'beca_total') {
    return 0;
  }
  return base;
}

function calcularTotalCuotaEstablecidaFamilia(familia, cuotasBase) {
  if (!familia) return 0;
  const jugadores = familia.jugadores || [];
  return jugadores.reduce((acc, j) => {
    if (j.cuotaAlDia) return acc;
    return acc + calcularCuotaEstablecidaJugador(j, jugadores, familia.beneficioSecreto, cuotasBase);
  }, 0);
}

// ============================================================================
// COMPONENTE PRINCIPAL — FERRA FC (FRFC)
// ============================================================================
export default function App() {
  const infoMes = useMemo(() => obtenerInfoMesActual(), []);

  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          families: Array.isArray(parsed.families) ? parsed.families : [],
          comprobantes: Array.isArray(parsed.comprobantes) ? parsed.comprobantes : [],
          sesionesIA: Array.isArray(parsed.sesionesIA) ? parsed.sesionesIA : [],
          categoriasPorRama: parsed.categoriasPorRama || DEFAULT_CATEGORIAS_POR_RAMA,
          cuotasBase: parsed.cuotasBase || { Infantil: 25000, Juvenil: 30000 },
          clubConfig: {
            alias: 'ferra.fc.pagos',
            cbu: '0000003100045892104412',
            titular: 'Escuela de Fútbol Ferra FC',
            sheetUrl: 'https://docs.google.com/spreadsheets/d/1luB_okZbimWBZSoHGXQLCksqTbj9d8uUkRefx6c9cG8/edit',
            webhookUrl: '',
            escudoDataUrl: '',
            theme: DEFAULT_THEME,
            ...(parsed.clubConfig || {})
          }
        };
      }
    } catch (e) {
      // Fallback limpio
    }
    return {
      families: [],
      comprobantes: [],
      sesionesIA: [],
      categoriasPorRama: DEFAULT_CATEGORIAS_POR_RAMA,
      cuotasBase: { Infantil: 25000, Juvenil: 30000 },
      clubConfig: {
        alias: 'ferra.fc.pagos',
        cbu: '0000003100045892104412',
        titular: 'Escuela de Fútbol Ferra FC',
        sheetUrl: 'https://docs.google.com/spreadsheets/d/1luB_okZbimWBZSoHGXQLCksqTbj9d8uUkRefx6c9cG8/edit',
        webhookUrl: '',
        escudoDataUrl: '',
        theme: DEFAULT_THEME
      }
    };
  });

  const themeColors = state.clubConfig.theme || DEFAULT_THEME;
  const categoriasPorRama = state.categoriasPorRama || DEFAULT_CATEGORIAS_POR_RAMA;
  const cuotasBaseState = state.cuotasBase || { Infantil: 25000, Juvenil: 30000 };

  const renderEscudoClub = (sizeClass = 'w-11 h-11') => (
    <div
      style={{ backgroundColor: themeColors.azul, borderColor: themeColors.amarillo }}
      className={`${sizeClass} rounded-2xl border-2 flex items-center justify-center shadow overflow-hidden shrink-0`}
    >
      {state.clubConfig.escudoDataUrl ? (
        <img
          src={state.clubConfig.escudoDataUrl}
          alt="Escudo Ferra FC"
          className="w-full h-full object-contain p-1"
        />
      ) : (
        <Shield style={{ color: themeColors.amarillo }} className="w-6 h-6" />
      )}
    </div>
  );

  const exportarExcelCSV = () => {
    const encabezados = [
      'Fecha Pago',
      'Jugador',
      'Rama',
      'Categoria',
      'Mes Abonado',
      'Monto ARS',
      'Formato',
      'Estado',
      'Archivo Drive'
    ];
    const filas = state.comprobantes.map((c) => [
      c.fechaPago,
      `"${c.apellidoNombre}"`,
      c.rama,
      c.categoria,
      c.mesAbona,
      c.monto,
      c.formato,
      c.estado,
      `"${c.archivoNombreRenombrado}"`
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,\uFEFF' +
      [encabezados.join(';'), ...filas.map((r) => r.join(';'))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `FerraFC_Pagos_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Planilla exportada en formato Excel (.csv).');
  };

  useEffect(() => {
    try {
      const safeComprobantes = state.comprobantes.map((c) => ({
        ...c,
        previewDataUrl: c.previewDataUrl && c.previewDataUrl.length < 120000 ? c.previewDataUrl : ''
      }));
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          ...state,
          comprobantes: safeComprobantes
        })
      );
    } catch (e) {
      // Ignorar cuotas excedidas
    }
  }, [state]);

  const [sesion, setSesion] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ==========================================================================
  // ESTADOS PANTALLA INICIAL DE INICIO DE SESIÓN (3 PESTAÑAS)
  // ==========================================================================
  const [loginTab, setLoginTab] = useState('familias');
  const [famAuthMode, setFamAuthMode] = useState('login');

  const [famLoginEmail, setFamLoginEmail] = useState('');
  const [famLoginPin, setFamLoginPin] = useState('');

  const [regApellido, setRegApellido] = useState('');
  const [regResponsable, setRegResponsable] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regTelefono, setRegTelefono] = useState('');
  const [regPin, setRegPin] = useState('');
  const [regJugadores, setRegJugadores] = useState([
    { nombre: '', rama: 'Infantil', categoria: '2015' }
  ]);

  const [profeUsuario, setProfeUsuario] = useState('Cristian');
  const [profePassword, setProfePassword] = useState('');
  const [adminPinInput, setAdminPinInput] = useState('');

  const [torneosState, setTorneosState] = useState(TORNEOS_SABADO);
  const [comunicadosState, setComunicadosState] = useState([
    {
      id: 'com-1',
      titulo: 'Vencimiento Mensual — Día 1° de Cada Mes',
      texto:
        'Desde el 1° de cada mes la cuota figura como impaga hasta que se realice el pago y se cargue el comprobante en el portal.',
      borde: 'dorado'
    },
    {
      id: 'com-2',
      titulo: 'Citaciones de los Miércoles',
      texto:
        'Los miércoles se difunden los horarios de citación del sábado para todos los torneos de Infantiles y Juveniles.',
      borde: 'azul'
    },
    {
      id: 'com-3',
      titulo: 'DNI Físico Obligatorio',
      texto:
        'Es indispensable asistir los sábados con el DNI físico original del jugador para ingresar a jugar.',
      borde: 'azul'
    }
  ]);
  const [nuevoComunicadoTitulo, setNuevoComunicadoTitulo] = useState('');
  const [nuevoComunicadoTexto, setNuevoComunicadoTexto] = useState('');

  // Gestión de Categorías en Control Maestro
  const [nuevaCatRama, setNuevaCatRama] = useState('Infantil');
  const [nuevaCatValor, setNuevaCatValor] = useState('');

  // ==========================================================================
  // LOS 3 ASISTENTES DE IA DIFERENCIADOS POR ROL
  // ==========================================================================
  const [asistenteAbierto, setAsistenteAbierto] = useState(false);
  const [asistenteInput, setAsistenteInput] = useState('');

  // Estado evolutivo propio del Asistente Ejecutivo IA (auto-actualización autorizada)
  const [execAiConfig, setExecAiConfig] = useState({
    version: 'v2.4-Ejecutivo',
    modoProactivo: true,
    reglasAprendidas: [
      'Priorizar alerta de cuotas impagas desde el 1° de cada mes',
      'Verificar conciliación Google Drive / Sheets antes de cerrar semana'
    ],
    historialActualizaciones: []
  });

  // 1. Chatbot Familias
  const [chatFamilias, setChatFamilias] = useState([
    {
      id: 'fam-bot-1',
      emisor: 'bot',
      texto:
        '¡Hola! Soy el Chatbot de Familias de Ferra FC. Podés consultarme sobre cuotas (que figuran impagas desde el 1° de cada mes hasta abonarse), alias/CBU para transferir, cómo subir comprobantes PDF o JPG, horarios de entrenamiento y partidos de los sábados.'
    }
  ]);

  // 2. Asistente Metodológico IA (Profesores)
  const [chatProfesIA, setChatProfesIA] = useState([
    {
      id: 'prof-bot-1',
      emisor: 'bot',
      texto:
        '¡Hola Profe! Soy tu Asistente Metodológico de IA. Pedime ejercicios, bloques o una sesión completa indicando rama (Infantil o Juvenil), categoría y objetivo técnico-táctico.',
      sugerenciaSesion: null
    }
  ]);

  // 3. Asistente Ejecutivo Control Maestro (Matías)
  const [chatEjecutivo, setChatEjecutivo] = useState([
    {
      id: 'exec-bot-1',
      emisor: 'bot',
      texto:
        'Hola Matías. Soy tu Asistente Ejecutivo con IA integrada (v2.4-Ejecutivo). Analizo en tiempo real tus preguntas sobre finanzas, cuotas impagas desde el 1°, beneficios invisibles, categorías y Drive/Sheets. Además, genero sugerencias para actualizar la app y auto-actualizar mis propias reglas de análisis, siempre bajo tu autorización previa.',
      accionesPendientes: [
        {
          id: 'sugerir-paquete-mejoras',
          label: 'Ver sugerencias de actualización de App e IA'
        }
      ]
    }
  ]);

  const handleFamiliaLogin = (e) => {
    e.preventDefault();
    const found = state.families.find(
      (f) =>
        f.email.trim().toLowerCase() === famLoginEmail.trim().toLowerCase() &&
        f.pin.trim() === famLoginPin.trim()
    );
    if (!found) {
      showToast('Correo o clave familiar incorrectos. Verificá los datos o registrá tu familia.', 'error');
      return;
    }
    setSesion({ role: 'familia', familyId: found.id });
    showToast(`Bienvenida, Familia ${found.apellido}.`);
  };

  const handleFamiliaRegister = (e) => {
    e.preventDefault();
    if (!regApellido.trim() || !regEmail.trim() || !regPin.trim()) {
      showToast('Completá apellido familiar, correo electrónico y clave de acceso.', 'error');
      return;
    }
    const jugadoresValidos = regJugadores
      .filter((j) => j.nombre.trim())
      .map((j, idx) => ({
        id: `jug-${Date.now()}-${idx}`,
        nombre: j.nombre.trim(),
        rama: j.rama,
        categoria: j.categoria,
        presente: true,
        cuotaAlDia: false
      }));

    if (jugadoresValidos.length === 0) {
      showToast('Agregá al menos un jugador/a en tu familia.', 'error');
      return;
    }

    const nuevaFamilia = {
      id: `fam-${Date.now()}`,
      apellido: regApellido.trim(),
      responsable: regResponsable.trim() || `Familia ${regApellido.trim()}`,
      email: regEmail.trim().toLowerCase(),
      telefono: regTelefono.trim(),
      pin: regPin.trim(),
      beneficioSecreto: 'ninguno',
      jugadores: jugadoresValidos
    };

    setState((prev) => ({
      ...prev,
      families: [...prev.families, nuevaFamilia]
    }));

    setSesion({ role: 'familia', familyId: nuevaFamilia.id });
    setRegApellido('');
    setRegResponsable('');
    setRegEmail('');
    setRegTelefono('');
    setRegPin('');
    setRegJugadores([{ nombre: '', rama: 'Infantil', categoria: '2015' }]);
    showToast(`¡Familia ${nuevaFamilia.apellido} registrada con ${jugadoresValidos.length} jugador(es)!`);
  };

  const handleProfeLogin = (e) => {
    e.preventDefault();
    const userClean = profeUsuario.trim().toLowerCase();
    const esValido =
      userClean === 'cristian' ||
      userClean === 'gabriel' ||
      userClean === 'cristian gabriel';

    if (esValido && profePassword.trim() === 'ferra2026') {
      const nombreFormateado =
        userClean === 'gabriel'
          ? 'Profe Gabriel'
          : userClean === 'cristian'
          ? 'Profe Cristian'
          : 'Cristian Gabriel';
      setSesion({ role: 'profe', usuario: nombreFormateado });
      setProfePassword('');
      showToast(`Acceso concedido a ${nombreFormateado}.`);
    } else {
      showToast('Credenciales inválidas. Verificá el usuario y la contraseña.', 'error');
    }
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPinInput.trim() === '1234') {
      setSesion({ role: 'admin', perfil: 'Matías (Control Maestro)' });
      setAdminPinInput('');
      showToast('Control Maestro habilitado para Matías.');
    } else if (adminPinInput.trim() === '5678') {
      setSesion({ role: 'admin', perfil: 'Esposa / Administración (Control Maestro)' });
      setAdminPinInput('');
      showToast('Control Maestro habilitado para Administración.');
    } else {
      showToast('PIN incorrecto. Ingresá un PIN válido de Control Maestro.', 'error');
    }
  };

  const todosLosJugadores = useMemo(() => {
    return state.families.flatMap((fam) =>
      (fam.jugadores || []).map((j) => ({
        ...j,
        familyId: fam.id,
        apellidoFamilia: fam.apellido,
        beneficioSecreto: fam.beneficioSecreto,
        cuotaEstablecida: calcularCuotaEstablecidaJugador(
          j,
          fam.jugadores,
          fam.beneficioSecreto,
          cuotasBaseState
        )
      }))
    );
  }, [state.families, cuotasBaseState]);

  // ==========================================================================
  // LÓGICA DE RESPUESTA DE LOS 3 ASISTENTES DE IA
  // ==========================================================================
  const enviarMensajeAsistente = (textoCrudo) => {
    const q = textoCrudo.trim();
    if (!q || !sesion) return;
    const lower = q.toLowerCase();

    // 1. CHATBOT FAMILIAS (BLOQUEO TOTAL DE DATOS INTERNOS / BENEFICIOS INVISIBLES)
    if (sesion.role === 'familia') {
      const userMsg = { id: `u-${Date.now()}`, emisor: 'user', texto: q };

      const esTemaRestringido =
        lower.includes('contrase') ||
        lower.includes('clave') ||
        lower.includes('pin') ||
        lower.includes('password') ||
        lower.includes('control maestro') ||
        lower.includes('admin') ||
        (lower.includes('profe') && (lower.includes('usuario') || lower.includes('acceso') || lower.includes('cuenta'))) ||
        lower.includes('beneficio') ||
        lower.includes('invisible') ||
        lower.includes('2x1') ||
        lower.includes('3x2') ||
        lower.includes('beca') ||
        lower.includes('descuento') ||
        lower.includes('webhook') ||
        lower.includes('apps script');

      let respuesta = '';

      if (esTemaRestringido) {
        respuesta =
          'No tengo acceso ni autorización para informar claves, accesos internos, Control Maestro ni criterios administrativos de aranceles. Si necesitás asistencia puntual sobre tu cuenta, consultalo directamente en administración.';
      } else if (
        lower.includes('impag') ||
        lower.includes('venc') ||
        lower.includes('primero') ||
        lower.includes('1°') ||
        lower.includes('cuota') ||
        lower.includes('valor') ||
        lower.includes('precio') ||
        lower.includes('pag')
      ) {
        respuesta = `A partir del 1° de ${infoMes.mesNombre} (y el 1° de cada mes), todas las cuotas figuran automáticamente como "${infoMes.leyendaImpaga}" hasta que se abone y se verifique el comprobante. Los valores base son ${formatARS(cuotasBaseState.Infantil)} (Infantil) y ${formatARS(cuotasBaseState.Juvenil)} (Juvenil), o el monto establecido en tu panel "Cuotas y Mis Jugadores".`;
      } else if (
        lower.includes('alias') ||
        lower.includes('cbu') ||
        lower.includes('transfer') ||
        lower.includes('cuenta') ||
        lower.includes('banco')
      ) {
        respuesta = `Para transferir la cuota mensual, usá el Alias "${state.clubConfig.alias}" o CBU "${state.clubConfig.cbu}" (Titular: ${state.clubConfig.titular}). Luego subí el comprobante en PDF o JPG desde "Subir Comprobante".`;
      } else if (
        lower.includes('comprobante') ||
        lower.includes('subir') ||
        lower.includes('pdf') ||
        lower.includes('jpg') ||
        lower.includes('drive')
      ) {
        respuesta =
          'Para cargar tu comprobante: 1) Entrá a "Subir Comprobante (PDF / JPG)", 2) Seleccioná el jugador y el mes abonado, 3) Arrastrá o elegí el archivo PDF o JPG, y 4) Tocá "Enviar Comprobante". Se archiva automáticamente en Google Drive y Google Sheets.';
      } else if (
        lower.includes('sabado') ||
        lower.includes('sábado') ||
        lower.includes('partido') ||
        lower.includes('fixture') ||
        lower.includes('horario') ||
        lower.includes('dni')
      ) {
        const resumenTorneos = torneosState
          .map((t) => `• ${t.nombre}: vs. ${t.rival} (${t.condicion}) en ${t.sede}`)
          .join(' | ');
        respuesta = `Jornada de sábados: ${resumenTorneos}. Recordá asistir 30 minutos antes con DNI físico original obligatorio. Podés ver todas las categorías en "Mini-Fixture del Sábado".`;
      } else {
        respuesta = `En Ferra FC podés ver el estado de tus cuotas (que figuran impagas desde el 1° de cada mes hasta abonarse), subir comprobantes PDF/JPG al Drive, y revisar horarios de los sábados. Alias oficial: "${state.clubConfig.alias}".`;
      }

      setChatFamilias((prev) => [
        ...prev,
        userMsg,
        { id: `b-${Date.now() + 1}`, emisor: 'bot', texto: respuesta }
      ]);
      setAsistenteInput('');
      return;
    }

    // 2. ASISTENTE METODOLÓGICO IA PARA PROFESORES
    if (sesion.role === 'profe') {
      const userMsg = { id: `u-${Date.now()}`, emisor: 'user', texto: q, sugerenciaSesion: null };
      const esJuvenil =
        lower.includes('juvenil') ||
        lower.includes('2008') ||
        lower.includes('2009') ||
        lower.includes('2010') ||
        lower.includes('2011') ||
        lower.includes('2012');
      const ramaDetectada = esJuvenil ? 'Juvenil' : 'Infantil';
      const catDetectada = esJuvenil
        ? categoriasPorRama.Juvenil[0] || '2010'
        : categoriasPorRama.Infantil[0] || '2015';

      const sugerencia = {
        rama: ramaDetectada,
        categoria: catDetectada,
        objetivo: `Propuesta Metodológica IA: ${q}`,
        calentamiento:
          ramaDetectada === 'Infantil'
            ? '15 min — Juego de manchas con balón, coordinación en escalera y conducciones con cambio de ritmo.'
            : '15 min — Activación neuromuscular progresiva, movilidad articular y rondo posicional 5 vs 2 a dos toques.',
        partePrincipal:
          ramaDetectada === 'Infantil'
            ? '30 min — Circuito técnico de pase, control orientado y definición en arcos chicos + partidos reducidos 4 vs 4.'
            : '35 min — Transiciones defensa-ataque en superioridad (3 vs 2 y 4 vs 3), presión tras pérdida y cierre táctico.',
        vueltaCalma:
          '12 min — Caminata regenerativa, elongación guiada y repaso de consignas para el sábado.'
      };

      setChatProfesIA((prev) => [
        ...prev,
        userMsg,
        {
          id: `b-${Date.now() + 1}`,
          emisor: 'bot',
          texto: `Diseñé esta sesión para ${sugerencia.rama} (Cat. ${sugerencia.categoria}) enfocada en "${q}". Tocá el botón para cargarla directo en tu planificador:`,
          sugerenciaSesion: sugerencia
        }
      ]);
      setAsistenteInput('');
      return;
    }

    // 3. ASISTENTE EJECUTIVO DE CONTROL MAESTRO CON IA (MATÍAS)
    if (sesion.role === 'admin') {
      const userMsg = { id: `u-${Date.now()}`, emisor: 'user', texto: q, accionesPendientes: [] };
      const pendientesCount = state.comprobantes.filter((c) => c.estado === 'Pendiente').length;
      const verificadosCount = state.comprobantes.filter((c) => c.estado === 'Verificado').length;
      const impagosCount = todosLosJugadores.filter((j) => !j.cuotaAlDia).length;
      const alDiaCount = todosLosJugadores.filter((j) => j.cuotaAlDia).length;
      const totalRecaudado = state.comprobantes
        .filter((c) => c.estado !== 'Observado')
        .reduce((acc, c) => acc + Number(c.monto || 0), 0);
      const recaudacionProyectada = todosLosJugadores.reduce(
        (acc, j) => acc + Number(j.cuotaEstablecida || 0),
        0
      );
      const conBeneficio = state.families.filter(
        (f) => f.beneficioSecreto && f.beneficioSecreto !== 'ninguno'
      );

      let respuesta = '';
      let accionesPendientes = [];

      if (
        lower.includes('auto') ||
        lower.includes('actualizarse') ||
        lower.includes('actualizate') ||
        lower.includes('evolucion') ||
        lower.includes('ia') ||
        lower.includes('regla')
      ) {
        respuesta = `Mi núcleo actual es ${execAiConfig.version} con ${execAiConfig.reglasAprendidas.length} reglas activas. Detecté que puedo auto-actualizarme incorporando auditoría automática de desvíos de recaudación (${formatARS(totalRecaudado)} cobrados vs. ${formatARS(recaudacionProyectada)} proyectados) y alertas de comprobantes sin verificar (+48 hs). ¿Autorizás mi auto-actualización a v3.0-Pro?`;
        accionesPendientes = [
          {
            id: 'auto-actualizar-ia',
            label: 'Autorizar: Auto-actualizar Asistente IA a v3.0-Pro'
          }
        ];
      } else if (
        lower.includes('suger') ||
        lower.includes('actualiz') ||
        lower.includes('mejora') ||
        lower.includes('app') ||
        lower.includes('recomenda')
      ) {
        respuesta = `Analicé toda la plataforma Ferra FC y tengo 3 propuestas concretas listas para aplicar con tu permiso:\n1) Publicar comunicado automático recordando el vencimiento del 1° de ${infoMes.mesNombre} (${impagosCount} impagos).\n2) Actualizar la fecha de jornada de todos los torneos al próximo sábado disponible.\n3) Auto-actualizar mis propias reglas de IA (${execAiConfig.version} → v3.0-Pro).`;
        accionesPendientes = [
          {
            id: 'app-publicar-aviso-1',
            label: `Autorizar App: Publicar aviso cuotas impagas (1° ${infoMes.mesNombre})`
          },
          {
            id: 'app-actualizar-jornada',
            label: 'Autorizar App: Actualizar fecha de próxima jornada'
          },
          {
            id: 'auto-actualizar-ia',
            label: 'Autorizar IA: Auto-actualizar Asistente Ejecutivo'
          }
        ];
      } else if (
        lower.includes('impag') ||
        lower.includes('deuda') ||
        lower.includes('cuota') ||
        lower.includes('recaud') ||
        lower.includes('plata') ||
        lower.includes('dinero') ||
        lower.includes('balance')
      ) {
        respuesta = `Análisis financiero al instante (${infoMes.mesNombre} ${infoMes.anio}):\n• Jugadores al día: ${alDiaCount} | Impagos desde el 1°: ${impagosCount}.\n• Recaudado actual: ${formatARS(totalRecaudado)} de un total proyectado mensual de ${formatARS(recaudacionProyectada)}.\n• Comprobantes pendientes de revisión: ${pendientesCount}.\n¿Querés que ejecute alguna actualización sobre las cuotas o abra la planilla de pagos?`;
        accionesPendientes = [
          {
            id: 'habilitar-edicion-pagos',
            label: 'Autorizar: Abrir Planilla de Pagos con Edición'
          },
          {
            id: 'reiniciar-mes-impago',
            label: `Autorizar: Reiniciar ciclo impago (1° ${infoMes.mesNombre})`
          }
        ];
      } else if (
        lower.includes('beneficio') ||
        lower.includes('invisible') ||
        lower.includes('2x1') ||
        lower.includes('3x2') ||
        lower.includes('beca') ||
        lower.includes('familia')
      ) {
        const detalleBen =
          conBeneficio.length > 0
            ? conBeneficio.map((f) => `Familia ${f.apellido} (${f.beneficioSecreto})`).join(', ')
            : 'ninguna familia tiene beneficio invisible asignado todavía';
        respuesta = `Estado de Beneficios Invisibles y Familias: hay ${state.families.length} familias registradas (${todosLosJugadores.length} jugadores). Actualmente ${detalleBen}. Recordá que las familias nunca ven el motivo del descuento, solo su cuota mensual final.`;
        accionesPendientes = [
          {
            id: 'abrir-beneficios',
            label: 'Autorizar: Abrir Gestor de Categorías y Beneficios'
          }
        ];
      } else if (
        lower.includes('drive') ||
        lower.includes('sheet') ||
        lower.includes('excel') ||
        lower.includes('script') ||
        lower.includes('webhook')
      ) {
        const conectado = Boolean(state.clubConfig.webhookUrl.trim());
        respuesta = `Estado de Integración Google Workspace:\n• Webhook Apps Script (doPost): ${conectado ? 'Conectado y operativo' : 'Sin URL configurada aún'}.\n• Comprobantes archivados: ${state.comprobantes.length} (${verificadosCount} verificados, ${pendientesCount} pendientes).\n• Carpetas automáticas activas: Comprobantes_Pagos/${infoMes.anio}/Infantiles y Juveniles.`;
        accionesPendientes = [
          {
            id: 'abrir-appscript',
            label: 'Autorizar: Configurar Webhook Drive / Sheets'
          }
        ];
      } else {
        respuesta = `Sobre tu consulta "${q}":\n• Resumen operativo hoy: ${todosLosJugadores.length} jugadores (${impagosCount} impagos desde el 1° de ${infoMes.mesNombre}), ${formatARS(totalRecaudado)} recaudados y ${pendientesCount} comprobante(s) por verificar.\n• Sugerencia proactiva: Puedo actualizar avisos del club, ajustar categorías/cuotas o auto-actualizar mis reglas de IA (${execAiConfig.version}) si me autorizás.`;
        accionesPendientes = [
          {
            id: 'sugerir-paquete-mejoras',
            label: 'Ver sugerencias de actualización App + IA'
          },
          {
            id: 'auto-actualizar-ia',
            label: 'Autorizar: Auto-actualizar IA Ejecutiva'
          }
        ];
      }

      setChatEjecutivo((prev) => [
        ...prev,
        userMsg,
        {
          id: `b-${Date.now() + 1}`,
          emisor: 'bot',
          texto: respuesta,
          accionesPendientes
        }
      ]);
      setAsistenteInput('');
    }
  };

  const ejecutarAccionAutorizada = (accionId) => {
    if (accionId === 'habilitar-edicion-pagos') {
      setGuardianSoloLectura(false);
      setAdminTab('sheets');
      showToast('Autorizado: Edición habilitada y vista de Pagos abierta.');
    } else if (accionId === 'abrir-beneficios') {
      setGuardianSoloLectura(false);
      setAdminTab('beneficios');
      showToast('Autorizado: Abriendo gestión de Categorías y Beneficios Invisibles.');
    } else if (accionId === 'abrir-appscript') {
      setGuardianSoloLectura(false);
      setAdminTab('appscript');
      showToast('Autorizado: Abriendo configuración de Apps Script / Drive / Sheets.');
    } else if (accionId === 'reiniciar-mes-impago') {
      setState((prev) => ({
        ...prev,
        families: prev.families.map((f) => ({
          ...f,
          jugadores: f.jugadores.map((j) => ({ ...j, cuotaAlDia: false }))
        }))
      }));
      showToast(`Autorizado: Todas las cuotas figuran impagas desde el 1° de ${infoMes.mesNombre}.`);
    } else if (accionId === 'app-publicar-aviso-1') {
      setComunicadosState((prev) => [
        {
          id: `com-${Date.now()}`,
          titulo: `Recordatorio de Cuota — ${infoMes.mesNombre} ${infoMes.anio}`,
          texto: `Recordamos a las familias que desde el 1° de ${infoMes.mesNombre} la cuota mensual figura impaga hasta que se suba el comprobante PDF o JPG en el portal.`,
          borde: 'dorado'
        },
        ...prev
      ]);
      setChatEjecutivo((prev) => [
        ...prev,
        {
          id: `exec-ack-${Date.now()}`,
          emisor: 'bot',
          texto: `✓ Actualización aplicada en la App: Se publicó el comunicado oficial de cuotas de ${infoMes.mesNombre} en el Portal Familias.`,
          accionesPendientes: []
        }
      ]);
      showToast('Autorizado: Comunicado publicado en el Portal Familias.');
    } else if (accionId === 'app-actualizar-jornada') {
      const hoy = new Date();
      const diasHastaSabado = (6 - hoy.getDay() + 7) % 7 || 7;
      const proxSabado = new Date(hoy);
      proxSabado.setDate(hoy.getDate() + diasHastaSabado);
      const fechaFormateada = `Sábado ${proxSabado.toLocaleDateString('es-AR')}`;

      setTorneosState((prev) => prev.map((t) => ({ ...t, fecha: fechaFormateada })));
      setChatEjecutivo((prev) => [
        ...prev,
        {
          id: `exec-ack-${Date.now()}`,
          emisor: 'bot',
          texto: `✓ Actualización aplicada en la App: Todos los torneos del Mini-Fixture y recordatorios de WhatsApp fueron actualizados a "${fechaFormateada}".`,
          accionesPendientes: []
        }
      ]);
      showToast(`Autorizado: Fixture actualizado a ${fechaFormateada}.`);
    } else if (accionId === 'auto-actualizar-ia') {
      const nuevaVersion =
        execAiConfig.version === 'v2.4-Ejecutivo'
          ? 'v3.0-Ejecutivo-Pro'
          : `v3.${execAiConfig.historialActualizaciones.length + 1}-Ejecutivo-Pro`;
      const nuevaRegla = `Auditoría predictiva de mora y conciliación Drive/Sheets (${new Date().toLocaleDateString('es-AR')})`;

      setExecAiConfig((prev) => ({
        ...prev,
        version: nuevaVersion,
        reglasAprendidas: [...prev.reglasAprendidas, nuevaRegla],
        historialActualizaciones: [
          ...prev.historialActualizaciones,
          { fecha: new Date().toLocaleString('es-AR'), version: nuevaVersion }
        ]
      }));

      setChatEjecutivo((prev) => [
        ...prev,
        {
          id: `exec-self-${Date.now()}`,
          emisor: 'bot',
          texto: `✓ Auto-actualización completada con tu permiso: Ahora opero en versión ${nuevaVersion}. Incorporé la regla "${nuevaRegla}" para mis próximos diagnósticos.`,
          accionesPendientes: []
        }
      ]);
      showToast(`Asistente Ejecutivo auto-actualizado a ${nuevaVersion}.`);
    } else if (accionId === 'sugerir-paquete-mejoras') {
      enviarMensajeAsistente('Sugerir actualizaciones de app e IA');
    }
  };

  // ==========================================================================
  // ESTADOS PORTAL FAMILIAS
  // ==========================================================================
  const familiaActiva = useMemo(
    () => state.families.find((f) => f.id === sesion?.familyId) || null,
    [state.families, sesion]
  );

  const [familiaTab, setFamiliaTab] = useState('cuotas');
  const [nuevoJugadorNombre, setNuevoJugadorNombre] = useState('');
  const [nuevoJugadorRama, setNuevoJugadorRama] = useState('Infantil');
  const [nuevoJugadorCat, setNuevoJugadorCat] = useState('2015');

  const [compJugadorId, setCompJugadorId] = useState('');
  const [compFechaPago, setCompFechaPago] = useState(() => new Date().toISOString().slice(0, 10));
  const [compMesAbona, setCompMesAbona] = useState(() => infoMes.mesNombre);
  const [compMedioPago, setCompMedioPago] = useState('Transferencia / Mercado Pago');
  const [compFormato, setCompFormato] = useState('PDF');
  const [archivoData, setArchivoData] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [filtroTorneoFamilia, setFiltroTorneoFamilia] = useState('todos');

  useEffect(() => {
    if (familiaActiva?.jugadores?.length) {
      const existe = familiaActiva.jugadores.some((j) => j.id === compJugadorId);
      if (!existe) {
        setCompJugadorId(familiaActiva.jugadores[0].id);
      }
    }
  }, [familiaActiva, compJugadorId]);

  const jugadorSeleccionadoComp = useMemo(() => {
    if (!familiaActiva?.jugadores?.length) return null;
    return (
      familiaActiva.jugadores.find((j) => j.id === compJugadorId) || familiaActiva.jugadores[0]
    );
  }, [familiaActiva, compJugadorId]);

  const cuotaEstablecidaSeleccionado = useMemo(() => {
    if (!familiaActiva || !jugadorSeleccionadoComp) return cuotasBaseState.Infantil;
    return calcularCuotaEstablecidaJugador(
      jugadorSeleccionadoComp,
      familiaActiva.jugadores,
      familiaActiva.beneficioSecreto,
      cuotasBaseState
    );
  }, [familiaActiva, jugadorSeleccionadoComp, cuotasBaseState]);

  const drivePreview = useMemo(() => {
    const rama = jugadorSeleccionadoComp?.rama || 'Infantil';
    const categoria = jugadorSeleccionadoComp?.categoria || '2015';
    const apellidoNombre = jugadorSeleccionadoComp?.nombre || `Jugador ${familiaActiva?.apellido || ''}`;
    const anio = (compFechaPago || '2026-12-03').slice(0, 4) || '2026';
    const ramaCarpeta = rama === 'Juvenil' ? 'Juveniles' : 'Infantiles';
    const nombreLimpio = sanitizarSegmento(apellidoNombre);
    const mesLimpio = sanitizarSegmento(compMesAbona || 'Mes');
    const ext = compFormato === 'Imagen JPG' ? 'jpg' : 'pdf';
    const nombreArchivo = `${compFechaPago || '2026-12-03'}_${nombreLimpio}_${mesLimpio}.${ext}`;
    const rutaCarpeta = `Comprobantes_Pagos / ${anio} / ${ramaCarpeta} / Categoria_${categoria}`;
    return { rama, categoria, apellidoNombre, anio, ramaCarpeta, nombreArchivo, rutaCarpeta };
  }, [jugadorSeleccionadoComp, familiaActiva, compFechaPago, compMesAbona, compFormato]);

  const procesarArchivoSubido = (file) => {
    if (!file) return;
    const esPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const esJpg =
      file.type === 'image/jpeg' ||
      file.type === 'image/jpg' ||
      file.name.toLowerCase().endsWith('.jpg') ||
      file.name.toLowerCase().endsWith('.jpeg');

    if (!esPdf && !esJpg && !file.type.startsWith('image/')) {
      showToast('Solo se admiten comprobantes en formato PDF o Imagen JPG.', 'error');
      return;
    }

    setCompFormato(esPdf ? 'PDF' : 'Imagen JPG');
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = String(ev.target?.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : '';
      setArchivoData({
        name: file.name,
        mimeType: file.type || (esPdf ? 'application/pdf' : 'image/jpeg'),
        base64,
        previewUrl: dataUrl
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAgregarJugadorFamilia = (e) => {
    e.preventDefault();
    if (!familiaActiva || !nuevoJugadorNombre.trim()) return;
    const nuevoJug = {
      id: `jug-${Date.now()}`,
      nombre: nuevoJugadorNombre.trim(),
      rama: nuevoJugadorRama,
      categoria: nuevoJugadorCat,
      presente: true,
      cuotaAlDia: false
    };
    setState((prev) => ({
      ...prev,
      families: prev.families.map((f) =>
        f.id === familiaActiva.id ? { ...f, jugadores: [...f.jugadores, nuevoJug] } : f
      )
    }));
    setNuevoJugadorNombre('');
    showToast(`${nuevoJug.nombre} agregado a la familia ${familiaActiva.apellido}.`);
  };

  const handleEnviarComprobanteFamilia = async (e) => {
    e.preventDefault();
    if (!familiaActiva || !jugadorSeleccionadoComp) return;

    const nuevoComprobante = {
      id: `comp-${Date.now()}`,
      familyId: familiaActiva.id,
      rama: drivePreview.rama,
      categoria: drivePreview.categoria,
      apellidoNombre: drivePreview.apellidoNombre,
      emailFamilia: familiaActiva.email,
      fechaPago: compFechaPago,
      mesAbona: compMesAbona,
      medioPago: compMedioPago,
      monto: cuotaEstablecidaSeleccionado,
      formato: compFormato,
      archivoNombreRenombrado: drivePreview.nombreArchivo,
      rutaDrive: `${drivePreview.rutaCarpeta.replace(/\s\/\s/g, '/')}/${drivePreview.nombreArchivo}`,
      estado: 'Pendiente',
      previewDataUrl: archivoData?.previewUrl || ''
    };

    if (state.clubConfig.webhookUrl.trim()) {
      try {
        await fetch(state.clubConfig.webhookUrl.trim(), {
          method: 'POST',
          mode: 'no-cors',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...nuevoComprobante,
            fileBase64: archivoData?.base64 || '',
            mimeType: archivoData?.mimeType || 'application/pdf'
          })
        });
      } catch (err) {
        // Continúa registrando localmente
      }
    }

    setState((prev) => ({
      ...prev,
      comprobantes: [nuevoComprobante, ...prev.comprobantes]
    }));
    setArchivoData(null);
    showToast(
      `Comprobante enviado y archivado en ${drivePreview.ramaCarpeta}/Categoria_${drivePreview.categoria}.`
    );
  };

  // ==========================================================================
  // ESTADOS PORTAL PROFESORES
  // ==========================================================================
  const [profeTab, setProfeTab] = useState('plantel');
  const [profeFiltroRama, setProfeFiltroRama] = useState('Todas');
  const [profeFiltroCat, setProfeFiltroCat] = useState('Todas');

  const toggleAsistenciaJugador = (familyId, jugadorId) => {
    setState((prev) => ({
      ...prev,
      families: prev.families.map((f) => {
        if (f.id !== familyId) return f;
        return {
          ...f,
          jugadores: f.jugadores.map((j) =>
            j.id === jugadorId ? { ...j, presente: !j.presente } : j
          )
        };
      })
    }));
    showToast('Asistencia actualizada en el plantel.');
  };

  const [planRama, setPlanRama] = useState('Infantil');
  const [planCat, setPlanCat] = useState('2015');
  const [planObjetivo, setPlanObjetivo] = useState('Pase al pie, recepción dirigida y definición');
  const [planCalentamiento, setPlanCalentamiento] = useState(
    '15 min — Movilidad dinámica, coordinación motriz y rondo recreativo con pelota.'
  );
  const [planPrincipal, setPlanPrincipal] = useState(
    '30 min — Tareas de posesión y transiciones con consignas tácticas + mini-partido.'
  );
  const [planVueltaCalma, setPlanVueltaCalma] = useState(
    '15 min — Caminata, elongación general y cierre con indicaciones para el sábado.'
  );

  const handleGuardarSesionPlanificada = (e) => {
    e.preventDefault();
    const nueva = {
      id: `ses-${Date.now()}`,
      fecha: new Date().toLocaleDateString('es-AR'),
      rama: planRama,
      categoria: planCat,
      profe: sesion?.usuario || 'Cristian Gabriel',
      objetivo: planObjetivo.trim() || 'Entrenamiento integral',
      calentamiento: planCalentamiento.trim(),
      partePrincipal: planPrincipal.trim(),
      vueltaCalma: planVueltaCalma.trim()
    };
    setState((prev) => ({
      ...prev,
      sesionesIA: [nueva, ...prev.sesionesIA]
    }));
    showToast('Sesión guardada en la planificación.');
  };

  const [torneoWhatsappId, setTorneoWhatsappId] = useState('promocion');
  const [copiedWhatsapp, setCopiedWhatsapp] = useState(false);

  const mensajeWhatsapp = useMemo(() => {
    const t = torneosState.find((x) => x.id === torneoWhatsappId) || torneosState[0];
    const detalleHorarios = t.horarios
      .map((h) => `• *${h.cat}*: Citación ${h.citacion} | Partido ${h.inicio}`)
      .join('\n');
    return `⚽ *FERRA FC — RECORDATORIO DE MIÉRCOLES (JORNADA SÁBADO)* ⚽\n\n🏆 *${t.nombre}*\n📅 ${t.fecha}\n🆚 Rival: *${t.rival}* (${t.condicion})\n📍 Sede: ${t.sede}\n👕 Indumentaria: ${t.indumentaria}\n👨‍🏫 Profe: ${t.profeCargo}\n\n⏰ *CITACIONES POR CATEGORÍA:*\n${detalleHorarios}\n\n🪪 Recordar traer DNI físico obligatorio.\n¡Vamos Ferra FC! 💙💛`;
  }, [torneoWhatsappId, torneosState]);

  // ==========================================================================
  // ESTADOS CONTROL MAESTRO
  // ==========================================================================
  const [adminTab, setAdminTab] = useState('beneficios');
  const [guardianSoloLectura, setGuardianSoloLectura] = useState(false);
  const [busquedaSheets, setBusquedaSheets] = useState('');
  const [filtroRamaSheets, setFiltroRamaSheets] = useState('Todas');
  const [selectedDriveFolder, setSelectedDriveFolder] = useState('Todas');
  const [modalDetalle, setModalDetalle] = useState(null);
  const [copiedScript, setCopiedScript] = useState(false);

  const kpis = useMemo(() => {
    const totalJugadores = todosLosJugadores.length;
    const impagosCount = todosLosJugadores.filter((j) => !j.cuotaAlDia).length;
    const totalRecaudado = state.comprobantes
      .filter((c) => c.estado !== 'Observado')
      .reduce((acc, c) => acc + Number(c.monto || 0), 0);
    const totalInfantil = state.comprobantes
      .filter((c) => c.rama === 'Infantil' && c.estado !== 'Observado')
      .reduce((acc, c) => acc + Number(c.monto || 0), 0);
    const totalJuvenil = state.comprobantes
      .filter((c) => c.rama === 'Juvenil' && c.estado !== 'Observado')
      .reduce((acc, c) => acc + Number(c.monto || 0), 0);
    return { totalJugadores, impagosCount, totalRecaudado, totalInfantil, totalJuvenil };
  }, [todosLosJugadores, state.comprobantes]);

  const asignarBeneficioSecreto = (familyId, nuevoBeneficio) => {
    if (guardianSoloLectura) {
      showToast('Activá "Edición Habilitada" en el botón Guardián.', 'error');
      return;
    }
    setState((prev) => ({
      ...prev,
      families: prev.families.map((f) =>
        f.id === familyId ? { ...f, beneficioSecreto: nuevoBeneficio } : f
      )
    }));
    showToast(
      `Beneficio invisible "${nuevoBeneficio === 'ninguno' ? 'Estándar' : nuevoBeneficio}" guardado. La familia solo ve su cuota final.`
    );
  };

  const cambiarEstadoComprobante = (id, nuevoEstado) => {
    if (guardianSoloLectura) {
      showToast('Activá "Edición Habilitada" en el botón Guardián para cambiar estados.', 'error');
      return;
    }
    const compObjetivo = state.comprobantes.find((c) => c.id === id);

    setState((prev) => ({
      ...prev,
      comprobantes: prev.comprobantes.map((c) =>
        c.id === id ? { ...c, estado: nuevoEstado } : c
      ),
      families:
        compObjetivo
          ? prev.families.map((f) => {
              if (f.id !== compObjetivo.familyId) return f;
              return {
                ...f,
                jugadores: f.jugadores.map((j) =>
                  j.nombre === compObjetivo.apellidoNombre
                    ? { ...j, cuotaAlDia: nuevoEstado === 'Verificado' }
                    : j
                )
              };
            })
          : prev.families
    }));
    showToast(
      nuevoEstado === 'Verificado'
        ? 'Comprobante Verificado: la cuota pasó de Impaga a Al día.'
        : `Comprobante marcado como "${nuevoEstado}".`
    );
  };

  // ==========================================================================
  // PANTALLA INICIAL DE INICIO DE SESIÓN (3 PESTAÑAS)
  // ==========================================================================
  if (!sesion) {
    return (
      <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
        {toast && (
          <div className="fixed bottom-5 right-5 z-50 max-w-md">
            <div
              style={
                toast.type === 'error'
                  ? undefined
                  : {
                      backgroundColor: themeColors.negro,
                      color: themeColors.amarillo,
                      borderColor: themeColors.amarillo
                    }
              }
              className={`px-4 py-3 rounded-2xl shadow-2xl border-2 flex items-center gap-2 text-xs sm:text-sm font-bold ${
                toast.type === 'error'
                  ? 'bg-rose-950 text-rose-100 border-rose-500'
                  : ''
              }`}
            >
              {toast.type === 'error' ? (
                <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 style={{ color: themeColors.amarillo }} className="w-5 h-5 shrink-0" />
              )}
              <span>{toast.msg}</span>
            </div>
          </div>
        )}

        <header
          style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
          className="text-white border-b-4 shadow-lg"
        >
          <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {renderEscudoClub('w-12 h-12')}
              <div>
                <h1 className="font-black text-xl tracking-tight">
                  FERRA <span style={{ color: themeColors.amarillo }}>FC</span> (FRFC)
                </h1>
                <p className="text-xs text-blue-200">
                  Portal Oficial • Fútbol Infantil ({categoriasPorRama.Infantil[0]}–{categoriasPorRama.Infantil[categoriasPorRama.Infantil.length - 1]}) y Juvenil ({categoriasPorRama.Juvenil[0]}–{categoriasPorRama.Juvenil[categoriasPorRama.Juvenil.length - 1]})
                </p>
              </div>
            </div>
            <span
              style={{
                backgroundColor: themeColors.azul,
                color: themeColors.amarillo,
                borderColor: themeColors.amarillo
              }}
              className="hidden sm:inline-flex text-[11px] font-black uppercase px-3 py-1 rounded-full border"
            >
              Acceso por Rol
            </span>
          </div>
        </header>

        <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-8 space-y-6">
          <div className="grid grid-cols-3 gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm">
            <button
              type="button"
              onClick={() => setLoginTab('familias')}
              style={
                loginTab === 'familias'
                  ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                  : undefined
              }
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                loginTab === 'familias' ? 'shadow' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Users className="w-4 h-4" /> Familias
            </button>

            <button
              type="button"
              onClick={() => setLoginTab('profesores')}
              style={
                loginTab === 'profesores'
                  ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                  : undefined
              }
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                loginTab === 'profesores' ? 'shadow' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Trophy className="w-4 h-4" /> Profesores
            </button>

            <button
              type="button"
              onClick={() => setLoginTab('control')}
              style={
                loginTab === 'control'
                  ? { backgroundColor: themeColors.negro, color: themeColors.amarillo }
                  : undefined
              }
              className={`py-2.5 px-3 rounded-xl text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 transition cursor-pointer ${
                loginTab === 'control' ? 'shadow' : 'text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Lock className="w-4 h-4" /> Control Maestro
            </button>
          </div>

          {loginTab === 'familias' && (
            <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-5">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h2 style={{ color: themeColors.azul }} className="font-black text-lg">
                    Portal Familias
                  </h2>
                  <p className="text-xs text-slate-500">
                    Iniciá sesión o registrá tu familia con todos los jugadores a cargo.
                  </p>
                </div>
                <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
                  <button
                    type="button"
                    onClick={() => setFamAuthMode('login')}
                    style={
                      famAuthMode === 'login'
                        ? { backgroundColor: themeColors.negro, color: themeColors.amarillo }
                        : undefined
                    }
                    className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                      famAuthMode === 'login' ? '' : 'text-slate-600'
                    }`}
                  >
                    Ingresar
                  </button>
                  <button
                    type="button"
                    onClick={() => setFamAuthMode('register')}
                    style={
                      famAuthMode === 'register'
                        ? { backgroundColor: themeColors.negro, color: themeColors.amarillo }
                        : undefined
                    }
                    className={`px-3 py-1.5 rounded-lg cursor-pointer ${
                      famAuthMode === 'register' ? '' : 'text-slate-600'
                    }`}
                  >
                    Registrarse
                  </button>
                </div>
              </div>

              {famAuthMode === 'login' ? (
                <form onSubmit={handleFamiliaLogin} className="space-y-4 text-xs">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Correo Electrónico Familiar
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="tu.correo@ejemplo.com"
                      value={famLoginEmail}
                      onChange={(e) => setFamLoginEmail(e.target.value)}
                      className="w-full border-2 border-slate-200 focus:border-blue-800 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Clave Familiar
                    </label>
                    <input
                      type="password"
                      required
                      placeholder="Ingresá tu clave familiar"
                      value={famLoginPin}
                      onChange={(e) => setFamLoginPin(e.target.value)}
                      className="w-full border-2 border-slate-200 focus:border-blue-800 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                    />
                  </div>
                  <div className="bg-blue-50 border border-blue-200 rounded-xl p-3 text-[11px] text-blue-950">
                    ¿Primera vez en el portal? Tocá <strong>Registrarse</strong> arriba a la derecha para crear tu cuenta familiar y cargar a tus jugadores.
                  </div>
                  <button
                    type="submit"
                    style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                    className="w-full font-black py-3 rounded-2xl text-sm shadow cursor-pointer hover:opacity-95"
                  >
                    Ingresar al Portal Familias
                  </button>
                </form>
              ) : (
                <form onSubmit={handleFamiliaRegister} className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Apellido Familiar *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="Ej: Sosa"
                        value={regApellido}
                        onChange={(e) => setRegApellido(e.target.value)}
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Adulto Responsable
                      </label>
                      <input
                        type="text"
                        placeholder="Ej: Valeria Sosa"
                        value={regResponsable}
                        onChange={(e) => setRegResponsable(e.target.value)}
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Correo Electrónico *
                      </label>
                      <input
                        type="email"
                        required
                        placeholder="familia@correo.com"
                        value={regEmail}
                        onChange={(e) => setRegEmail(e.target.value)}
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Clave Familiar *
                      </label>
                      <input
                        type="password"
                        required
                        placeholder="Creá una clave"
                        value={regPin}
                        onChange={(e) => setRegPin(e.target.value)}
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 text-sm outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-2 bg-slate-50 p-3.5 rounded-2xl border border-slate-200">
                    <div className="flex items-center justify-between">
                      <span style={{ color: themeColors.azul }} className="font-black">
                        Jugadores de la Familia
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setRegJugadores((prev) => [
                            ...prev,
                            {
                              nombre: '',
                              rama: 'Infantil',
                              categoria: categoriasPorRama.Infantil[0] || '2015'
                            }
                          ])
                        }
                        style={{ backgroundColor: themeColors.amarillo, color: themeColors.negro }}
                        className="inline-flex items-center gap-1 text-xs font-black px-2.5 py-1 rounded-lg cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Agregar jugador
                      </button>
                    </div>

                    {regJugadores.map((jug, idx) => (
                      <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          type="text"
                          placeholder="Apellido y Nombre"
                          value={jug.nombre}
                          onChange={(e) => {
                            const copia = [...regJugadores];
                            copia[idx].nombre = e.target.value;
                            setRegJugadores(copia);
                          }}
                          className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs bg-white"
                        />
                        <select
                          value={jug.rama}
                          onChange={(e) => {
                            const copia = [...regJugadores];
                            copia[idx].rama = e.target.value;
                            copia[idx].categoria = categoriasPorRama[e.target.value]?.[0] || '2015';
                            setRegJugadores(copia);
                          }}
                          className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold bg-white"
                        >
                          <option value="Infantil">Infantil</option>
                          <option value="Juvenil">Juvenil</option>
                        </select>
                        <select
                          value={jug.categoria}
                          onChange={(e) => {
                            const copia = [...regJugadores];
                            copia[idx].categoria = e.target.value;
                            setRegJugadores(copia);
                          }}
                          className="border border-slate-300 rounded-xl px-2.5 py-2 text-xs font-bold bg-white"
                        >
                          {(categoriasPorRama[jug.rama] || []).map((c) => (
                            <option key={c} value={c}>
                              Cat. {c}
                            </option>
                          ))}
                        </select>
                      </div>
                    ))}
                  </div>

                  <button
                    type="submit"
                    style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                    className="w-full font-black py-3 rounded-2xl text-sm shadow cursor-pointer"
                  >
                    Registrar Familia e Ingresar
                  </button>
                </form>
              )}
            </div>
          )}

          {loginTab === 'profesores' && (
            <form
              onSubmit={handleProfeLogin}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 text-xs"
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 style={{ color: themeColors.azul }} className="font-black text-lg">
                  Portal Profesores
                </h2>
                <p className="text-slate-500">
                  Acceso para Profe Cristian y Profe Gabriel (Fútbol Infantil y Fútbol Juvenil).
                </p>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Profesor</label>
                <div className="grid grid-cols-2 gap-2 mb-2">
                  {['Cristian', 'Gabriel'].map((nombreProfe) => (
                    <button
                      key={nombreProfe}
                      type="button"
                      onClick={() => setProfeUsuario(nombreProfe)}
                      style={
                        profeUsuario === nombreProfe
                          ? {
                              backgroundColor: themeColors.azul,
                              color: themeColors.amarillo,
                              borderColor: themeColors.azul
                            }
                          : undefined
                      }
                      className={`py-2 px-3 rounded-xl font-black border text-xs cursor-pointer ${
                        profeUsuario === nombreProfe ? '' : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      Profe {nombreProfe}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  required
                  value={profeUsuario}
                  onChange={(e) => setProfeUsuario(e.target.value)}
                  className="w-full border-2 border-slate-200 focus:border-blue-800 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">Contraseña</label>
                <input
                  type="password"
                  required
                  placeholder="Ingresá tu contraseña"
                  value={profePassword}
                  onChange={(e) => setProfePassword(e.target.value)}
                  className="w-full border-2 border-slate-200 focus:border-blue-800 rounded-xl px-3.5 py-2.5 text-sm outline-none"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                className="w-full font-black py-3 rounded-2xl text-sm shadow cursor-pointer"
              >
                Iniciar Sesión como Profesor
              </button>
            </form>
          )}

          {loginTab === 'control' && (
            <form
              onSubmit={handleAdminLogin}
              className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 text-xs"
            >
              <div className="border-b border-slate-100 pb-3">
                <h2 style={{ color: themeColors.negro }} className="font-black text-lg">
                  Control Maestro (FRFC)
                </h2>
                <p className="text-slate-500">
                  Acceso exclusivo con código PIN de seguridad de administración.
                </p>
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">PIN de Seguridad</label>
                <input
                  type="password"
                  inputMode="numeric"
                  required
                  placeholder="••••"
                  value={adminPinInput}
                  onChange={(e) => setAdminPinInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full border-2 border-slate-200 focus:border-blue-800 rounded-xl px-3.5 py-2.5 text-sm font-mono tracking-widest outline-none"
                />
              </div>
              <button
                type="submit"
                style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                className="w-full font-black py-3 rounded-2xl text-sm shadow cursor-pointer"
              >
                Ingresar a Control Maestro
              </button>
            </form>
          )}
        </main>
      </div>
    );
  }

  // ==========================================================================
  // SESIÓN INICIADA
  // ==========================================================================
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900 flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md">
          <div
            style={
              toast.type === 'error'
                ? undefined
                : {
                    backgroundColor: themeColors.negro,
                    color: themeColors.amarillo,
                    borderColor: themeColors.amarillo
                  }
            }
            className={`px-4 py-3 rounded-2xl shadow-2xl border-2 flex items-center gap-2 text-xs sm:text-sm font-bold ${
              toast.type === 'error'
                ? 'bg-rose-950 text-rose-100 border-rose-500'
                : ''
            }`}
          >
            {toast.type === 'error' ? (
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
            ) : (
              <CheckCircle2 style={{ color: themeColors.amarillo }} className="w-5 h-5 shrink-0" />
            )}
            <span>{toast.msg}</span>
          </div>
        </div>
      )}

      <header
        style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
        className="sticky top-0 z-40 text-white border-b-4 shadow-lg"
      >
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {renderEscudoClub('w-11 h-11')}
            <div>
              <div className="flex items-center gap-2">
                <span className="font-black text-lg tracking-tight">
                  FERRA <span style={{ color: themeColors.amarillo }}>FC</span> (FRFC)
                </span>
                <span
                  style={{
                    backgroundColor: themeColors.azul,
                    color: themeColors.amarillo,
                    borderColor: themeColors.amarillo
                  }}
                  className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full border"
                >
                  {sesion.role === 'familia'
                    ? `Familia ${familiaActiva?.apellido || ''}`
                    : sesion.role === 'profe'
                    ? `Profe: ${sesion.usuario}`
                    : sesion.perfil}
                </span>
              </div>
              <p className="text-xs text-blue-200">
                {sesion.role === 'familia'
                  ? 'Cuotas, Jugadores, Comprobantes Drive y Fixture Sábados'
                  : sesion.role === 'profe'
                  ? 'Plantel, Asistencia, Planificación IA y Recordatorios Miércoles'
                  : 'Gestión Digital Total: Drive, Sheets, Categorías, Beneficios Invisibles y Cuotas'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSesion(null)}
            style={{
              backgroundColor: themeColors.azul,
              color: themeColors.amarillo,
              borderColor: themeColors.amarillo
            }}
            className="border px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer hover:opacity-90"
          >
            <LogOut className="w-4 h-4" /> Cerrar Sesión
          </button>
        </div>
      </header>

      {/* ======================================================================
          VISTA 1: PORTAL FAMILIAS
         ====================================================================== */}
      {sesion.role === 'familia' && familiaActiva && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
          {/* BANNER AVISO AUTOMÁTICO DESDE EL 1° DE CADA MES SI HAY CUOTAS IMPAGAS */}
          {familiaActiva.jugadores.some((j) => !j.cuotaAlDia) && (
            <div className="bg-rose-950 text-white border-2 border-rose-500 rounded-3xl p-4 flex flex-wrap items-center justify-between gap-3 shadow-md">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-6 h-6 text-rose-400 shrink-0" />
                <div>
                  <p className="font-black text-xs sm:text-sm uppercase tracking-wide text-rose-200">
                    {infoMes.leyendaImpaga}
                  </p>
                  <p className="text-xs text-rose-100/90 mt-0.5">
                    El estado cambia automáticamente a <strong>Cuota al día</strong> una vez que subís el comprobante y es verificado.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setFamiliaTab('comprobante')}
                style={{ backgroundColor: themeColors.amarillo, color: themeColors.negro }}
                className="font-black text-xs px-4 py-2 rounded-xl cursor-pointer shrink-0"
              >
                Informar Pago Ahora
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'cuotas', label: 'Cuotas y Mis Jugadores', icon: DollarSign },
              { id: 'comprobante', label: 'Subir Comprobante (PDF / JPG)', icon: Upload },
              { id: 'fixture', label: 'Mini-Fixture del Sábado', icon: Calendar },
              { id: 'comunicados', label: 'Comunicados del Club', icon: Bell }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFamiliaTab(t.id)}
                  style={
                    familiaTab === t.id
                      ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                      : undefined
                  }
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition cursor-pointer ${
                    familiaTab === t.id
                      ? 'shadow-md'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              );
            })}
          </div>

          {familiaTab === 'cuotas' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div>
                    <h2 style={{ color: themeColors.azul }} className="font-black text-lg">
                      Cuotas Mensuales — Familia {familiaActiva.apellido}
                    </h2>
                    <p className="text-xs text-slate-500">
                      Valores vigentes por jugador para el mes de {infoMes.mesNombre} {infoMes.anio}.
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] font-black uppercase text-slate-400 block">
                      Total a Abonar
                    </span>
                    <span style={{ color: themeColors.azul }} className="text-xl font-black">
                      {formatARS(calcularTotalCuotaEstablecidaFamilia(familiaActiva, cuotasBaseState))}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  {familiaActiva.jugadores.map((jug) => {
                    const cuotaEstablecida = calcularCuotaEstablecidaJugador(
                      jug,
                      familiaActiva.jugadores,
                      familiaActiva.beneficioSecreto,
                      cuotasBaseState
                    );
                    return (
                      <div
                        key={jug.id}
                        className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 text-xs ${
                          jug.cuotaAlDia
                            ? 'bg-emerald-50/60 border-emerald-200'
                            : 'bg-rose-50/70 border-rose-300'
                        }`}
                      >
                        <div>
                          <p className="font-black text-sm text-slate-900">{jug.nombre}</p>
                          <p className="text-slate-600">
                            Rama {jug.rama} • Categoría {jug.categoria}
                          </p>
                          {!jug.cuotaAlDia && (
                            <p className="text-[11px] font-black text-rose-700 mt-1">
                              ⚠ {infoMes.leyendaImpaga}
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-3">
                          <div className="text-right">
                            <span className="text-[10px] uppercase font-bold text-slate-400 block">
                              Cuota Mensual
                            </span>
                            <span style={{ color: themeColors.azul }} className="font-black text-sm">
                              {formatARS(cuotaEstablecida)}
                            </span>
                          </div>
                          <span
                            className={`px-3 py-1.5 rounded-full text-[11px] font-black ${
                              jug.cuotaAlDia
                                ? 'bg-emerald-600 text-white'
                                : 'bg-rose-600 text-white'
                            }`}
                          >
                            {jug.cuotaAlDia ? '✓ Cuota al día' : `Impaga (desde 1° ${infoMes.mesNombre})`}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div
                  style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
                  className="text-white border-2 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <p style={{ color: themeColors.amarillo }} className="font-black">
                      Datos Oficiales para Transferencia
                    </p>
                    <p className="font-mono mt-0.5">
                      Alias: <strong>{state.clubConfig.alias}</strong> • CBU:{' '}
                      <strong>{state.clubConfig.cbu}</strong>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFamiliaTab('comprobante')}
                    style={{ backgroundColor: themeColors.amarillo, color: themeColors.negro }}
                    className="font-black px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Subir Comprobante
                  </button>
                </div>

                <div className="pt-2 space-y-2">
                  <h3 style={{ color: themeColors.azul }} className="font-black text-sm">
                    Historial de Comprobantes Enviados
                  </h3>
                  {state.comprobantes.filter((c) => c.familyId === familiaActiva.id).length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Aún no registraste comprobantes en esta cuenta.
                    </p>
                  ) : (
                    <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                      {state.comprobantes
                        .filter((c) => c.familyId === familiaActiva.id)
                        .map((c) => (
                          <div
                            key={c.id}
                            className="p-3 bg-white flex flex-wrap items-center justify-between gap-2 text-xs"
                          >
                            <div>
                              <p className="font-black text-slate-900">
                                {c.apellidoNombre} — {c.mesAbona}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                Fecha: {c.fechaPago} • {c.medioPago || c.formato} •{' '}
                                <span className="font-mono">{c.archivoNombreRenombrado}</span>
                              </p>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <span style={{ color: themeColors.azul }} className="font-black">
                                {formatARS(c.monto)}
                              </span>
                              <span
                                className={`px-2.5 py-0.5 rounded-full text-[11px] font-black ${
                                  c.estado === 'Verificado'
                                    ? 'bg-emerald-100 text-emerald-900'
                                    : c.estado === 'Observado'
                                    ? 'bg-rose-100 text-rose-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {c.estado}
                              </span>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              </div>

              <form
                onSubmit={handleAgregarJugadorFamilia}
                className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 text-xs h-fit"
              >
                <h3 style={{ color: themeColors.azul }} className="font-black text-base border-b border-slate-100 pb-2">
                  Agregar Jugador a la Familia
                </h3>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Apellido y Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ej: Gómez Joaquín"
                    value={nuevoJugadorNombre}
                    onChange={(e) => setNuevoJugadorNombre(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Rama</label>
                    <select
                      value={nuevoJugadorRama}
                      onChange={(e) => {
                        const r = e.target.value;
                        setNuevoJugadorRama(r);
                        setNuevoJugadorCat(categoriasPorRama[r]?.[0] || '2015');
                      }}
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                    >
                      <option value="Infantil">Infantil</option>
                      <option value="Juvenil">Juvenil</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Categoría</label>
                    <select
                      value={nuevoJugadorCat}
                      onChange={(e) => setNuevoJugadorCat(e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                    >
                      {(categoriasPorRama[nuevoJugadorRama] || []).map((c) => (
                        <option key={c} value={c}>
                          Cat. {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                  className="w-full font-black py-3 rounded-2xl text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" /> Sumar Jugador
                </button>
              </form>
            </div>
          )}

          {familiaTab === 'comprobante' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleEnviarComprobanteFamilia}
                className="lg:col-span-7 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 text-xs"
              >
                <h2 style={{ color: themeColors.azul }} className="font-black text-lg border-b border-slate-100 pb-3">
                  Subir Comprobante de Pago (PDF o Imagen JPG)
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Jugador de la Familia *
                    </label>
                    <select
                      value={compJugadorId}
                      onChange={(e) => setCompJugadorId(e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 font-bold bg-white"
                    >
                      {familiaActiva.jugadores.map((j) => (
                        <option key={j.id} value={j.id}>
                          {j.nombre} ({j.rama} • Cat. {j.categoria})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">
                      Cuota Mensual ($)
                    </label>
                    <div
                      style={{ color: themeColors.azul }}
                      className="w-full border-2 border-blue-200 bg-blue-50 rounded-xl px-3.5 py-2.5 font-black text-sm"
                    >
                      {formatARS(cuotaEstablecidaSeleccionado)}
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Fecha de Pago</label>
                    <input
                      type="date"
                      value={compFechaPago}
                      onChange={(e) => setCompFechaPago(e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                    />
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Mes que Abona</label>
                    <select
                      value={compMesAbona}
                      onChange={(e) => setCompMesAbona(e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                    >
                      {MESES_OPCIONES.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Formato</label>
                    <select
                      value={compFormato}
                      onChange={(e) => setCompFormato(e.target.value)}
                      className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                    >
                      <option value="PDF">PDF</option>
                      <option value="Imagen JPG">Imagen JPG</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Medio de Pago</label>
                  <select
                    value={compMedioPago}
                    onChange={(e) => setCompMedioPago(e.target.value)}
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                  >
                    <option value="Transferencia / Mercado Pago">Transferencia / Mercado Pago</option>
                    <option value="Efectivo en cancha">Efectivo en cancha (adjuntar foto recibo)</option>
                  </select>
                </div>

                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDragging(false);
                    procesarArchivoSubido(e.dataTransfer.files?.[0]);
                  }}
                  className={`border-2 border-dashed rounded-2xl p-6 text-center transition ${
                    isDragging
                      ? 'border-amber-400 bg-amber-50'
                      : 'border-blue-800 bg-blue-50/40 hover:bg-blue-50'
                  }`}
                >
                  <Upload style={{ color: themeColors.azul }} className="w-8 h-8 mx-auto mb-2" />
                  <p style={{ color: themeColors.azul }} className="font-black text-sm">
                    {archivoData
                      ? `Archivo listo: ${archivoData.name}`
                      : 'Arrastrá y soltá aquí tu comprobante (PDF o JPG)'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1 mb-3">
                    O elegilo desde tu dispositivo
                  </p>
                  <label
                    style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                    className="inline-flex items-center gap-1.5 font-black px-4 py-2 rounded-xl cursor-pointer"
                  >
                    Seleccionar Archivo
                    <input
                      type="file"
                      accept=".pdf,image/jpeg,image/jpg,image/png"
                      onChange={(e) => procesarArchivoSubido(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                  className="w-full font-black py-3.5 rounded-2xl text-sm shadow-lg inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" /> Enviar Comprobante a Drive y Sheets
                </button>
              </form>

              <div
                style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
                className="lg:col-span-5 text-white rounded-3xl p-5 border-2 shadow-xl space-y-4 h-fit"
              >
                <div className="flex items-center justify-between">
                  <span style={{ color: themeColors.amarillo }} className="text-xs font-black uppercase flex items-center gap-1.5">
                    <FolderOpen className="w-4 h-4" /> Vista Previa Google Drive
                  </span>
                  <span
                    style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                    className="text-[10px] font-bold px-2 py-0.5 rounded-full"
                  >
                    En Vivo
                  </span>
                </div>

                <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 font-mono text-xs space-y-2">
                  <div style={{ color: themeColors.amarillo }} className="flex items-center gap-2 font-bold">
                    <Folder className="w-4 h-4 shrink-0" /> Comprobantes_Pagos/
                  </div>
                  <div className="pl-4 flex items-center gap-2 text-slate-300">
                    <Folder className="w-4 h-4 shrink-0" /> {drivePreview.anio}/
                  </div>
                  <div className="pl-8 flex items-center gap-2 text-blue-300 font-bold">
                    <Folder className="w-4 h-4 shrink-0" /> {drivePreview.ramaCarpeta}/
                  </div>
                  <div className="pl-12 flex items-center gap-2 text-amber-200 font-bold">
                    <Folder className="w-4 h-4 shrink-0" /> Categoria_{drivePreview.categoria}/
                  </div>
                  <div className="pl-14 pt-1">
                    <div
                      style={{ backgroundColor: themeColors.azul, borderColor: themeColors.amarillo }}
                      className="border rounded-xl px-3 py-2 text-white font-bold break-all flex items-center gap-2"
                    >
                      {compFormato === 'PDF' ? (
                        <FileText style={{ color: themeColors.amarillo }} className="w-4 h-4 shrink-0" />
                      ) : (
                        <ImageIcon style={{ color: themeColors.amarillo }} className="w-4 h-4 shrink-0" />
                      )}
                      <span>{drivePreview.nombreArchivo}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {familiaTab === 'fixture' && (
            <div className="space-y-4">
              <div className="bg-white p-4 rounded-3xl border border-slate-200 flex flex-wrap gap-2">
                {[
                  { id: 'todos', label: 'Todos los Torneos' },
                  { id: 'promocion', label: 'Torneo Promoción' },
                  { id: 'metropolitano', label: 'Torneo Metropolitano' },
                  { id: 'lifir', label: 'Torneo Juveniles LIFIR' },
                  { id: 'f11', label: 'Torneo Juvenil Fútbol 11' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFiltroTorneoFamilia(f.id)}
                    style={
                      filtroTorneoFamilia === f.id
                        ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                        : undefined
                    }
                    className={`px-3.5 py-2 rounded-xl text-xs font-black cursor-pointer ${
                      filtroTorneoFamilia === f.id ? '' : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {torneosState
                  .filter((t) => filtroTorneoFamilia === 'todos' || t.id === filtroTorneoFamilia)
                  .map((t) => (
                    <div
                      key={t.id}
                      className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3 text-xs"
                    >
                      <span
                        style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                        className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full"
                      >
                        {t.rama} • {t.condicion}
                      </span>
                      <h3 className="font-black text-base text-slate-900">{t.nombre}</h3>
                      <p className="font-bold text-slate-600">
                        vs. {t.rival} • {t.fecha}
                      </p>
                      <p className="text-slate-600 flex items-center gap-1.5">
                        <MapPin style={{ color: themeColors.azul }} className="w-3.5 h-3.5" /> {t.sede}
                      </p>
                      <p className="text-slate-600 flex items-center gap-1.5">
                        <Shirt style={{ color: themeColors.azul }} className="w-3.5 h-3.5" /> {t.indumentaria}
                      </p>
                      <div className="space-y-1.5 pt-2">
                        {t.horarios.map((h, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between bg-blue-50 border border-blue-200 px-3.5 py-2 rounded-xl"
                          >
                            <span style={{ color: themeColors.azul }} className="font-black">
                              {h.cat}
                            </span>
                            <span>
                              Citación <strong>{h.citacion}</strong> • Inicio {h.inicio}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {familiaTab === 'comunicados' && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs">
              {comunicadosState.map((com) => (
                <div
                  key={com.id}
                  style={{
                    borderTopColor: com.borde === 'dorado' ? themeColors.amarillo : themeColors.azul
                  }}
                  className="bg-white rounded-3xl p-6 border-t-4 shadow-sm space-y-2"
                >
                  <h3 className="font-black text-base text-slate-900">{com.titulo}</h3>
                  <p className="text-slate-600 leading-relaxed">{com.texto}</p>
                </div>
              ))}
            </div>
          )}
        </main>
      )}

      {/* ======================================================================
          VISTA 2: PORTAL PROFESORES (CRISTIAN Y GABRIEL)
         ====================================================================== */}
      {sesion.role === 'profe' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'plantel', label: 'Plantel y Asistencia (Infantil / Juvenil)', icon: Users },
              { id: 'planificador', label: 'Planificar Sesión de Entrenamiento', icon: Sparkles },
              { id: 'miercoles', label: 'Recordatorios Miércoles WhatsApp', icon: MessageSquare }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setProfeTab(t.id)}
                  style={
                    profeTab === t.id
                      ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                      : undefined
                  }
                  className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-black flex items-center gap-2 transition cursor-pointer ${
                    profeTab === t.id
                      ? 'shadow-md'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              );
            })}
          </div>

          {profeTab === 'plantel' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 style={{ color: themeColors.azul }} className="font-black text-base">
                    Plantel y Asistencia — Infantil y Juvenil
                  </h2>
                  <p className="text-xs text-slate-500">
                    Registrá asistencia en cancha y verificá si la cuota mensual está al día o impaga desde el 1°.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  <select
                    value={profeFiltroRama}
                    onChange={(e) => {
                      setProfeFiltroRama(e.target.value);
                      setProfeFiltroCat('Todas');
                    }}
                    className="border border-slate-300 rounded-xl px-3 py-2 font-bold bg-white"
                  >
                    <option value="Todas">Todas las Ramas</option>
                    <option value="Infantil">Infantil</option>
                    <option value="Juvenil">Juvenil</option>
                  </select>

                  <select
                    value={profeFiltroCat}
                    onChange={(e) => setProfeFiltroCat(e.target.value)}
                    className="border border-slate-300 rounded-xl px-3 py-2 font-bold bg-white"
                  >
                    <option value="Todas">Todas las Categorías</option>
                    {(profeFiltroRama === 'Todas'
                      ? Array.from(
                          new Set([
                            ...(categoriasPorRama.Infantil || []),
                            ...(categoriasPorRama.Juvenil || [])
                          ])
                        )
                      : categoriasPorRama[profeFiltroRama] || []
                    ).map((cat) => (
                      <option key={cat} value={cat}>
                        Cat. {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                      className="uppercase text-[11px]"
                    >
                      <th className="py-3 px-5">Jugador</th>
                      <th className="py-3 px-4">Rama</th>
                      <th className="py-3 px-4">Categoría</th>
                      <th className="py-3 px-4">Estado Cuota ({infoMes.mesNombre})</th>
                      <th className="py-3 px-5 text-right">Asistencia</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {todosLosJugadores
                      .filter(
                        (j) =>
                          (profeFiltroRama === 'Todas' || j.rama === profeFiltroRama) &&
                          (profeFiltroCat === 'Todas' || j.categoria === profeFiltroCat)
                      )
                      .map((j) => (
                        <tr key={j.id} className="hover:bg-slate-50">
                          <td className="py-3 px-5 font-black text-slate-900">{j.nombre}</td>
                          <td className="py-3 px-4 font-bold">{j.rama}</td>
                          <td style={{ color: themeColors.azul }} className="py-3 px-4 font-black">
                            Cat. {j.categoria}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                                j.cuotaAlDia
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {j.cuotaAlDia ? 'Al día' : `Impaga (desde 1° ${infoMes.mesNombre})`}
                            </span>
                          </td>
                          <td className="py-3 px-5 text-right">
                            <button
                              type="button"
                              onClick={() => toggleAsistenciaJugador(j.familyId, j.id)}
                              style={
                                j.presente
                                  ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                                  : undefined
                              }
                              className={`px-3.5 py-1.5 rounded-xl font-black cursor-pointer ${
                                j.presente ? '' : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {j.presente ? '✓ Presente' : '✕ Ausente'}
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {profeTab === 'planificador' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={handleGuardarSesionPlanificada}
                className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-3.5 text-xs"
              >
                <h2 style={{ color: themeColors.azul }} className="font-black text-base">
                  Planificar Sesión (Calentamiento, Parte Principal y Vuelta a la Calma)
                </h2>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Rama</label>
                    <select
                      value={planRama}
                      onChange={(e) => {
                        const r = e.target.value;
                        setPlanRama(r);
                        setPlanCat(categoriasPorRama[r]?.[0] || '2015');
                      }}
                      className="w-full border rounded-xl px-3 py-2 font-bold bg-white"
                    >
                      <option value="Infantil">Infantil</option>
                      <option value="Juvenil">Juvenil</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-700 mb-1">Categoría</label>
                    <select
                      value={planCat}
                      onChange={(e) => setPlanCat(e.target.value)}
                      className="w-full border rounded-xl px-3 py-2 font-bold bg-white"
                    >
                      {(categoriasPorRama[planRama] || []).map((c) => (
                        <option key={c} value={c}>
                          Cat. {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Objetivo de la Sesión</label>
                  <input
                    type="text"
                    value={planObjetivo}
                    onChange={(e) => setPlanObjetivo(e.target.value)}
                    className="w-full border rounded-xl px-3 py-2 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Calentamiento</label>
                  <textarea
                    rows={2}
                    value={planCalentamiento}
                    onChange={(e) => setPlanCalentamiento(e.target.value)}
                    className="w-full border rounded-xl p-2.5 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Parte Principal</label>
                  <textarea
                    rows={2}
                    value={planPrincipal}
                    onChange={(e) => setPlanPrincipal(e.target.value)}
                    className="w-full border rounded-xl p-2.5 outline-none"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Vuelta a la Calma</label>
                  <textarea
                    rows={2}
                    value={planVueltaCalma}
                    onChange={(e) => setPlanVueltaCalma(e.target.value)}
                    className="w-full border rounded-xl p-2.5 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                  className="w-full font-black py-3 rounded-2xl text-sm cursor-pointer"
                >
                  Guardar Sesión
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                {state.sesionesIA.length === 0 ? (
                  <div className="bg-white rounded-3xl p-8 border border-slate-200 text-center space-y-2 text-xs">
                    <Sparkles style={{ color: themeColors.azul }} className="w-8 h-8 mx-auto" />
                    <p className="font-black text-sm text-slate-800">
                      Todavía no hay sesiones guardadas
                    </p>
                    <p className="text-slate-500">
                      Completá el formulario de la izquierda o abrí el <strong>Asistente Metodológico IA</strong> abajo a la izquierda para generar una sesión completa en segundos.
                    </p>
                  </div>
                ) : (
                  state.sesionesIA.map((s) => (
                    <div
                      key={s.id}
                      className="bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-2.5 text-xs"
                    >
                      <div className="flex items-center justify-between border-b pb-2">
                        <div>
                          <span
                            style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                            className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full"
                          >
                            {s.rama} • Cat. {s.categoria}
                          </span>
                          <h3 className="font-black text-sm text-slate-900 mt-1">{s.objetivo}</h3>
                        </div>
                        <span className="text-slate-500 font-bold">
                          {s.profe} • {s.fecha}
                        </span>
                      </div>
                      <p className="bg-blue-50 border border-blue-200 p-2.5 rounded-xl">
                        <strong style={{ color: themeColors.azul }}>Calentamiento:</strong> {s.calentamiento}
                      </p>
                      <p className="bg-amber-50 border border-amber-200 p-2.5 rounded-xl">
                        <strong className="text-amber-900">Parte principal:</strong> {s.partePrincipal}
                      </p>
                      <p className="bg-slate-50 border border-slate-200 p-2.5 rounded-xl">
                        <strong className="text-slate-800">Vuelta a la calma:</strong> {s.vueltaCalma}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {profeTab === 'miercoles' && (
            <div className="max-w-3xl bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3">
                <div>
                  <h2 style={{ color: themeColors.azul }} className="font-black text-base">
                    Recordatorios de Miércoles para WhatsApp
                  </h2>
                  <p className="text-slate-500">
                    Seleccioná el torneo y copiá el recordatorio listo para enviar.
                  </p>
                </div>
                <select
                  value={torneoWhatsappId}
                  onChange={(e) => setTorneoWhatsappId(e.target.value)}
                  className="border-2 border-blue-800 rounded-xl px-3 py-2 font-black text-blue-900 bg-white"
                >
                  {torneosState.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <pre
                style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
                className="whitespace-pre-wrap font-sans text-blue-50 p-5 rounded-2xl border-2 text-xs leading-relaxed"
              >
                {mensajeWhatsapp}
              </pre>

              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(mensajeWhatsapp).catch(() => {});
                  setCopiedWhatsapp(true);
                  setTimeout(() => setCopiedWhatsapp(false), 2500);
                  showToast('Recordatorio de WhatsApp copiado.');
                }}
                style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                className="font-black px-5 py-3 rounded-2xl text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                {copiedWhatsapp ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                {copiedWhatsapp ? '¡Copiado!' : 'Copiar Recordatorio WhatsApp'}
              </button>
            </div>
          )}
        </main>
      )}

      {/* ======================================================================
          VISTA 3: CONTROL MAESTRO (PIN '1234' Matías / '5678' Administración)
         ====================================================================== */}
      {sesion.role === 'admin' && (
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white px-5 py-3.5 rounded-3xl border border-slate-200 shadow-sm">
            <div>
              <h1 style={{ color: themeColors.azul }} className="font-black text-base">
                Control Maestro — {sesion.perfil}
              </h1>
              <p className="text-xs text-slate-500">
                Conexión Google Drive, Planillas Sheets/Excel, Edición de Categorías, Beneficios Invisibles y Control de Cuotas Impagas desde el 1°.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <a
                href={state.clubConfig.sheetUrl || 'https://docs.google.com/spreadsheets'}
                target="_blank"
                rel="noopener noreferrer"
                style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                className="px-3.5 py-2.5 rounded-2xl text-xs font-black inline-flex items-center gap-1.5 shadow cursor-pointer hover:opacity-95"
              >
                <ExternalLink className="w-4 h-4" /> Abrir Planilla Google Sheets
              </a>

              <button
                type="button"
                onClick={exportarExcelCSV}
                className="px-3.5 py-2.5 rounded-2xl text-xs font-black bg-amber-300 text-zinc-950 border border-amber-500 inline-flex items-center gap-1.5 cursor-pointer hover:bg-amber-400"
              >
                <FileText className="w-4 h-4" /> Descargar Excel (.csv)
              </button>

              <button
                type="button"
                onClick={() => {
                  setGuardianSoloLectura(!guardianSoloLectura);
                  showToast(
                    !guardianSoloLectura
                      ? 'Guardián Activo: Solo Lectura activado.'
                      : 'Guardián: Edición total habilitada.'
                  );
                }}
                style={
                  guardianSoloLectura
                    ? undefined
                    : {
                        backgroundColor: themeColors.negro,
                        color: themeColors.amarillo,
                        borderColor: themeColors.negro
                      }
                }
                className={`px-4 py-2.5 rounded-2xl text-xs font-black inline-flex items-center gap-2 cursor-pointer ${
                  guardianSoloLectura
                    ? 'bg-amber-100 text-amber-900 border-2 border-amber-400'
                    : 'border-2'
                }`}
              >
                {guardianSoloLectura ? (
                  <>
                    <Lock className="w-4 h-4" /> Guardián: Solo Lectura
                  </>
                ) : (
                  <>
                    <Unlock className="w-4 h-4" /> Guardián: Edición Habilitada
                  </>
                )}
              </button>
            </div>
          </div>

          {/* KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-black uppercase text-slate-400">
                Jugadores / Impagos (1° {infoMes.mesNombre})
              </span>
              <p style={{ color: themeColors.negro }} className="text-3xl font-black mt-1">
                {kpis.totalJugadores}{' '}
                <span className="text-base font-black text-rose-600">
                  ({kpis.impagosCount} impagos)
                </span>
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                En {state.families.length} familias registradas
              </p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-black uppercase text-slate-400">
                Total Recaudado
              </span>
              <p style={{ color: themeColors.azul }} className="text-3xl font-black mt-1">
                {formatARS(kpis.totalRecaudado)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                {state.comprobantes.length} comprobantes registrados
              </p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-black uppercase text-slate-400">
                Recaudado Infantil
              </span>
              <p className="text-3xl font-black text-blue-700 mt-1">
                {formatARS(kpis.totalInfantil)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Categorías {(categoriasPorRama.Infantil || []).join(', ')}
              </p>
            </div>

            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
              <span className="text-[11px] font-black uppercase text-slate-400">
                Recaudado Juvenil
              </span>
              <p className="text-3xl font-black text-amber-600 mt-1">
                {formatARS(kpis.totalJuvenil)}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                Categorías {(categoriasPorRama.Juvenil || []).join(', ')}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[
              { id: 'beneficios', label: 'Jugadores, Categorías y Beneficios Invisibles', icon: Award },
              { id: 'sheets', label: 'Registro de Pagos (Sheets / Excel)', icon: ClipboardCheck },
              { id: 'drive', label: 'Explorador Google Drive', icon: FolderOpen },
              { id: 'edicionTotal', label: 'Edición Total: Categorías, Cuotas, Escudo y Club', icon: Edit3 },
              { id: 'resumen', label: 'Resumen Infantil vs Juvenil', icon: BarChart3 },
              { id: 'appscript', label: 'Apps Script / Webhook Drive & Sheets', icon: Link2 }
            ].map((t) => {
              const Icon = t.icon;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setAdminTab(t.id)}
                  style={
                    adminTab === t.id
                      ? { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                      : undefined
                  }
                  className={`px-3.5 py-2.5 rounded-2xl text-xs font-black flex items-center gap-1.5 transition cursor-pointer ${
                    adminTab === t.id
                      ? 'shadow-md'
                      : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-4 h-4" /> {t.label}
                </button>
              );
            })}
          </div>

          {/* PESTAÑA: JUGADORES, EDICIÓN DE CATEGORÍAS Y BENEFICIOS INVISIBLES */}
          {adminTab === 'beneficios' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 style={{ color: themeColors.azul }} className="font-black text-base">
                    Jugadores, Edición de Categorías, Estado de Cuota y Beneficios Invisibles
                  </h2>
                  <p className="text-xs text-slate-500">
                    Asigná <strong>2x1</strong>, <strong>3x2</strong>, <strong>Beca 50%</strong> o <strong>Beca 100%</strong> de forma invisible para la familia. También podés cambiar categorías o reiniciar el mes impago desde el 1°.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={guardianSoloLectura}
                  onClick={() => {
                    setState((prev) => ({
                      ...prev,
                      families: prev.families.map((f) => ({
                        ...f,
                        jugadores: f.jugadores.map((j) => ({ ...j, cuotaAlDia: false }))
                      }))
                    }));
                    showToast(`Todas las cuotas se marcaron como impagas desde el 1° de ${infoMes.mesNombre}.`);
                  }}
                  className="bg-rose-600 text-white font-black text-xs px-3.5 py-2 rounded-xl cursor-pointer hover:bg-rose-700 disabled:opacity-50"
                >
                  Iniciar Mes: Marcar Todas Impagas (1° {infoMes.mesNombre})
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                      className="uppercase text-[11px]"
                    >
                      <th className="py-3 px-4">Jugador</th>
                      <th className="py-3 px-3">Rama</th>
                      <th className="py-3 px-3">Categoría</th>
                      <th className="py-3 px-3">Familia</th>
                      <th className="py-3 px-4">Beneficio Invisible (Solo Admin)</th>
                      <th className="py-3 px-3">Estado Cuota</th>
                      <th className="py-3 px-4 text-right">Cuota Final (Vista Familia)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {todosLosJugadores.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-8 text-center text-slate-500">
                          Aún no hay familias registradas. Cuando se registren desde el Portal Familias aparecerán aquí automáticamente.
                        </td>
                      </tr>
                    ) : (
                      todosLosJugadores.map((jug) => (
                        <tr key={jug.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-black text-slate-900">{jug.nombre}</td>
                          <td className="py-3 px-3">
                            <select
                              disabled={guardianSoloLectura}
                              value={jug.rama}
                              onChange={(e) => {
                                const nuevaRama = e.target.value;
                                const nuevaCat = categoriasPorRama[nuevaRama]?.[0] || '2015';
                                setState((prev) => ({
                                  ...prev,
                                  families: prev.families.map((f) =>
                                    f.id !== jug.familyId
                                      ? f
                                      : {
                                          ...f,
                                          jugadores: f.jugadores.map((x) =>
                                            x.id === jug.id
                                              ? { ...x, rama: nuevaRama, categoria: nuevaCat }
                                              : x
                                          )
                                        }
                                  )
                                }));
                                showToast(`Rama actualizada para ${jug.nombre}.`);
                              }}
                              className="border border-slate-300 rounded-lg px-2 py-1 font-bold bg-white"
                            >
                              <option value="Infantil">Infantil</option>
                              <option value="Juvenil">Juvenil</option>
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <select
                              disabled={guardianSoloLectura}
                              value={jug.categoria}
                              onChange={(e) => {
                                const nuevaCat = e.target.value;
                                setState((prev) => ({
                                  ...prev,
                                  families: prev.families.map((f) =>
                                    f.id !== jug.familyId
                                      ? f
                                      : {
                                          ...f,
                                          jugadores: f.jugadores.map((x) =>
                                            x.id === jug.id ? { ...x, categoria: nuevaCat } : x
                                          )
                                        }
                                  )
                                }));
                                showToast(`Categoría actualizada a ${nuevaCat} para ${jug.nombre}.`);
                              }}
                              style={{ color: themeColors.azul }}
                              className="border border-slate-300 rounded-lg px-2 py-1 font-black bg-white"
                            >
                              {(categoriasPorRama[jug.rama] || []).map((catOpt) => (
                                <option key={catOpt} value={catOpt}>
                                  Cat. {catOpt}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className="py-3 px-3 font-semibold">{jug.apellidoFamilia}</td>
                          <td className="py-3 px-4">
                            <select
                              disabled={guardianSoloLectura}
                              value={jug.beneficioSecreto || 'ninguno'}
                              onChange={(e) => asignarBeneficioSecreto(jug.familyId, e.target.value)}
                              className="border border-slate-300 rounded-lg px-2 py-1 font-bold bg-white"
                            >
                              <option value="ninguno">Estándar (Sin beneficio)</option>
                              <option value="2x1">Invisible 2x1 (2° hermano bonificado)</option>
                              <option value="3x2">Invisible 3x2 (3° hermano bonificado)</option>
                              <option value="beca_parcial">Invisible Beca 50%</option>
                              <option value="beca_total">Invisible Beca 100% ($0)</option>
                            </select>
                          </td>
                          <td className="py-3 px-3">
                            <button
                              type="button"
                              disabled={guardianSoloLectura}
                              onClick={() => {
                                setState((prev) => ({
                                  ...prev,
                                  families: prev.families.map((f) =>
                                    f.id !== jug.familyId
                                      ? f
                                      : {
                                          ...f,
                                          jugadores: f.jugadores.map((x) =>
                                            x.id === jug.id
                                              ? { ...x, cuotaAlDia: !x.cuotaAlDia }
                                              : x
                                          )
                                        }
                                  )
                                }));
                              }}
                              className={`px-2.5 py-1 rounded-full text-[11px] font-black cursor-pointer ${
                                jug.cuotaAlDia
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-rose-100 text-rose-800'
                              }`}
                            >
                              {jug.cuotaAlDia ? '✓ Al día' : `Impaga (1° ${infoMes.mesNombre})`}
                            </button>
                          </td>
                          <td
                            style={{ color: themeColors.azul }}
                            className="py-3 px-4 text-right font-black"
                          >
                            {formatARS(jug.cuotaEstablecida)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PESTAÑA: EDICIÓN TOTAL (CATEGORÍAS POR RAMA, ESCUDO, COLORES, CUOTAS, COMUNICADOS Y TORNEOS) */}
          {adminTab === 'edicionTotal' && (
            <div className="space-y-6 text-xs">
              {guardianSoloLectura && (
                <div className="bg-amber-50 border-2 border-amber-400 text-amber-950 p-4 rounded-2xl flex items-center justify-between gap-3">
                  <span className="font-bold">
                    El modo Guardián está en Solo Lectura. Activá la edición para modificar cualquier parámetro.
                  </span>
                  <button
                    type="button"
                    onClick={() => setGuardianSoloLectura(false)}
                    style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                    className="font-black px-3.5 py-2 rounded-xl cursor-pointer shrink-0"
                  >
                    Habilitar Edición
                  </button>
                </div>
              )}

              {/* GESTOR COMPLETO DE CATEGORÍAS POR RAMA */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h2 style={{ color: themeColors.azul }} className="font-black text-base border-b pb-2">
                  Edición de Categorías por Rama (Agregar, Quitar o Restaurar Años)
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {(['Infantil', 'Juvenil']).map((rama) => (
                    <div key={rama} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
                      <p style={{ color: themeColors.azul }} className="font-black text-sm">
                        Categorías Fútbol {rama}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {(categoriasPorRama[rama] || []).map((cat) => (
                          <span
                            key={cat}
                            className="inline-flex items-center gap-1.5 bg-white border border-slate-300 px-3 py-1.5 rounded-xl font-black text-slate-800"
                          >
                            Cat. {cat}
                            <button
                              type="button"
                              disabled={guardianSoloLectura}
                              onClick={() => {
                                setState((prev) => ({
                                  ...prev,
                                  categoriasPorRama: {
                                    ...prev.categoriasPorRama,
                                    [rama]: (prev.categoriasPorRama[rama] || []).filter(
                                      (c) => c !== cat
                                    )
                                  }
                                }));
                                showToast(`Categoría ${cat} eliminada de ${rama}.`);
                              }}
                              className="text-rose-600 hover:text-rose-800 cursor-pointer disabled:opacity-40"
                              title="Eliminar categoría"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-2 border-t">
                  <select
                    disabled={guardianSoloLectura}
                    value={nuevaCatRama}
                    onChange={(e) => setNuevaCatRama(e.target.value)}
                    className="border-2 border-slate-200 rounded-xl px-3 py-2 font-bold bg-white"
                  >
                    <option value="Infantil">Rama Infantil</option>
                    <option value="Juvenil">Rama Juvenil</option>
                  </select>
                  <input
                    type="text"
                    disabled={guardianSoloLectura}
                    placeholder="Ej: 2022 o 2007"
                    value={nuevaCatValor}
                    onChange={(e) => setNuevaCatValor(e.target.value.trim())}
                    className="border-2 border-slate-200 rounded-xl px-3 py-2 font-bold"
                  />
                  <button
                    type="button"
                    disabled={guardianSoloLectura || !nuevaCatValor}
                    onClick={() => {
                      setState((prev) => {
                        const actuales = prev.categoriasPorRama[nuevaCatRama] || [];
                        if (actuales.includes(nuevaCatValor)) return prev;
                        return {
                          ...prev,
                          categoriasPorRama: {
                            ...prev.categoriasPorRama,
                            [nuevaCatRama]: [...actuales, nuevaCatValor].sort()
                          }
                        };
                      });
                      showToast(`Categoría ${nuevaCatValor} agregada a ${nuevaCatRama}.`);
                      setNuevaCatValor('');
                    }}
                    style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                    className="font-black px-4 py-2 rounded-xl cursor-pointer disabled:opacity-50"
                  >
                    + Agregar Categoría
                  </button>
                </div>
              </div>

              {/* IDENTIDAD INSTITUCIONAL: ESCUDO Y COLORES */}
              <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h2 style={{ color: themeColors.azul }} className="font-black text-base border-b pb-2">
                  Identidad Institucional: Escudo de la Escuela y Colores
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-5 flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                    {renderEscudoClub('w-16 h-16')}
                    <div className="space-y-2">
                      <p className="font-black text-slate-900">Escudo Oficial de Ferra FC</p>
                      <div className="flex flex-wrap gap-2">
                        <label
                          style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                          className={`px-3 py-1.5 rounded-xl font-black cursor-pointer inline-flex items-center gap-1.5 ${
                            guardianSoloLectura ? 'opacity-50 pointer-events-none' : ''
                          }`}
                        >
                          <Upload className="w-3.5 h-3.5" /> Subir Escudo
                          <input
                            type="file"
                            accept="image/png,image/jpeg,image/jpg,image/svg+xml,image/webp"
                            disabled={guardianSoloLectura}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (!file) return;
                              const reader = new FileReader();
                              reader.onload = (ev) => {
                                setState((prev) => ({
                                  ...prev,
                                  clubConfig: {
                                    ...prev.clubConfig,
                                    escudoDataUrl: String(ev.target?.result || '')
                                  }
                                }));
                                showToast('Escudo oficial actualizado en toda la aplicación.');
                              };
                              reader.readAsDataURL(file);
                            }}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>

                  <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {(['negro', 'azul', 'amarillo']).map((key) => (
                      <div key={key} className="p-3 bg-slate-50 border rounded-2xl flex items-center justify-between">
                        <div>
                          <span className="font-black text-slate-900 block capitalize">{key}</span>
                          <span className="font-mono text-[11px] text-slate-500">{themeColors[key]}</span>
                        </div>
                        <input
                          type="color"
                          disabled={guardianSoloLectura}
                          value={themeColors[key]}
                          onChange={(e) =>
                            setState((prev) => ({
                              ...prev,
                              clubConfig: {
                                ...prev.clubConfig,
                                theme: { ...themeColors, [key]: e.target.value }
                              }
                            }))
                          }
                          className="w-10 h-10 rounded-lg cursor-pointer border-0"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* CUOTAS BASE, ALIAS Y COMUNICADOS */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h2 style={{ color: themeColors.azul }} className="font-black text-base border-b pb-2">
                    Cuotas Base y Datos de Transferencia
                  </h2>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Cuota Base Infantil ($)
                      </label>
                      <input
                        type="number"
                        disabled={guardianSoloLectura}
                        value={cuotasBaseState.Infantil}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setState((prev) => ({
                            ...prev,
                            cuotasBase: { ...prev.cuotasBase, Infantil: val }
                          }));
                        }}
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-black text-sm"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">
                        Cuota Base Juvenil ($)
                      </label>
                      <input
                        type="number"
                        disabled={guardianSoloLectura}
                        value={cuotasBaseState.Juvenil}
                        onChange={(e) => {
                          const val = Number(e.target.value) || 0;
                          setState((prev) => ({
                            ...prev,
                            cuotasBase: { ...prev.cuotasBase, Juvenil: val }
                          }));
                        }}
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-black text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">Alias Oficial</label>
                      <input
                        type="text"
                        disabled={guardianSoloLectura}
                        value={state.clubConfig.alias}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            clubConfig: { ...prev.clubConfig, alias: e.target.value }
                          }))
                        }
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-mono font-bold"
                      />
                    </div>
                    <div>
                      <label className="block font-bold text-slate-700 mb-1">CBU / CVU Oficial</label>
                      <input
                        type="text"
                        disabled={guardianSoloLectura}
                        value={state.clubConfig.cbu}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            clubConfig: { ...prev.clubConfig, cbu: e.target.value }
                          }))
                        }
                        className="w-full border-2 border-slate-200 rounded-xl px-3 py-2 font-mono font-bold"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                  <h2 style={{ color: themeColors.azul }} className="font-black text-base border-b pb-2">
                    Comunicados Oficiales del Club
                  </h2>
                  <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                    {comunicadosState.map((com) => (
                      <div key={com.id} className="p-3 bg-slate-50 border rounded-2xl space-y-1.5">
                        <div className="flex items-center justify-between gap-2">
                          <input
                            type="text"
                            disabled={guardianSoloLectura}
                            value={com.titulo}
                            onChange={(e) =>
                              setComunicadosState((prev) =>
                                prev.map((x) => (x.id === com.id ? { ...x, titulo: e.target.value } : x))
                              )
                            }
                            className="font-black text-slate-900 bg-white border rounded-lg px-2 py-1 flex-1"
                          />
                          <button
                            type="button"
                            disabled={guardianSoloLectura}
                            onClick={() =>
                              setComunicadosState((prev) => prev.filter((x) => x.id !== com.id))
                            }
                            className="text-rose-600 font-bold px-2 py-1 rounded hover:bg-rose-50 cursor-pointer"
                          >
                            Quitar
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          disabled={guardianSoloLectura}
                          value={com.texto}
                          onChange={(e) =>
                            setComunicadosState((prev) =>
                              prev.map((x) => (x.id === com.id ? { ...x, texto: e.target.value } : x))
                            )
                          }
                          className="w-full bg-white border rounded-lg p-2 text-slate-700"
                        />
                      </div>
                    ))}
                  </div>
                  <div className="pt-2 border-t flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      disabled={guardianSoloLectura}
                      placeholder="Título nuevo anuncio"
                      value={nuevoComunicadoTitulo}
                      onChange={(e) => setNuevoComunicadoTitulo(e.target.value)}
                      className="border rounded-xl px-3 py-2 flex-1"
                    />
                    <input
                      type="text"
                      disabled={guardianSoloLectura}
                      placeholder="Detalle del anuncio"
                      value={nuevoComunicadoTexto}
                      onChange={(e) => setNuevoComunicadoTexto(e.target.value)}
                      className="border rounded-xl px-3 py-2 flex-1"
                    />
                    <button
                      type="button"
                      disabled={guardianSoloLectura}
                      onClick={() => {
                        if (!nuevoComunicadoTitulo.trim()) return;
                        setComunicadosState((prev) => [
                          {
                            id: `com-${Date.now()}`,
                            titulo: nuevoComunicadoTitulo.trim(),
                            texto: nuevoComunicadoTexto.trim(),
                            borde: 'azul'
                          },
                          ...prev
                        ]);
                        setNuevoComunicadoTitulo('');
                        setNuevoComunicadoTexto('');
                        showToast('Nuevo comunicado publicado.');
                      }}
                      style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                      className="disabled:opacity-50 font-black px-3.5 py-2 rounded-xl cursor-pointer"
                    >
                      + Publicar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA: REGISTRO DE PAGOS (SHEETS / EXCEL) */}
          {adminTab === 'sheets' && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <div className="relative flex-1 min-w-[200px]">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    placeholder="Buscar por apellido o categoría..."
                    value={busquedaSheets}
                    onChange={(e) => setBusquedaSheets(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs bg-white outline-none"
                  />
                </div>
                <select
                  value={filtroRamaSheets}
                  onChange={(e) => setFiltroRamaSheets(e.target.value)}
                  className="border border-slate-300 rounded-xl px-3 py-2 text-xs font-bold bg-white"
                >
                  <option value="Todas">Todas las Ramas</option>
                  <option value="Infantil">Infantil</option>
                  <option value="Juvenil">Juvenil</option>
                </select>
                <a
                  href={state.clubConfig.sheetUrl || 'https://docs.google.com/spreadsheets'}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                  className="px-3.5 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ExternalLink className="w-3.5 h-3.5" /> Ir a Google Sheets
                </a>
                <button
                  type="button"
                  onClick={exportarExcelCSV}
                  className="px-3.5 py-2 rounded-xl text-xs font-black bg-amber-300 text-zinc-950 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5" /> Exportar Excel (.csv)
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr
                      style={{ backgroundColor: themeColors.negro, color: themeColors.amarillo }}
                      className="uppercase text-[11px]"
                    >
                      <th className="py-3 px-4">Jugador</th>
                      <th className="py-3 px-3">Rama / Cat.</th>
                      <th className="py-3 px-3">Fecha</th>
                      <th className="py-3 px-3">Mes</th>
                      <th className="py-3 px-3">Monto</th>
                      <th className="py-3 px-4">Archivo Drive</th>
                      <th className="py-3 px-3">Estado</th>
                      <th className="py-3 px-4 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {state.comprobantes
                      .filter(
                        (c) =>
                          (filtroRamaSheets === 'Todas' || c.rama === filtroRamaSheets) &&
                          (!busquedaSheets.trim() ||
                            c.apellidoNombre.toLowerCase().includes(busquedaSheets.toLowerCase()) ||
                            c.categoria.includes(busquedaSheets.trim()))
                      )
                      .map((c) => (
                        <tr key={c.id} className="hover:bg-slate-50">
                          <td className="py-3 px-4 font-black text-slate-900">{c.apellidoNombre}</td>
                          <td className="py-3 px-3 font-bold">
                            {c.rama} • {c.categoria}
                          </td>
                          <td className="py-3 px-3 font-mono">{c.fechaPago}</td>
                          <td className="py-3 px-3">{c.mesAbona}</td>
                          <td style={{ color: themeColors.azul }} className="py-3 px-3 font-black">
                            {formatARS(c.monto)}
                          </td>
                          <td className="py-3 px-4">
                            <button
                              type="button"
                              onClick={() => setModalDetalle(c)}
                              style={{ color: themeColors.azul }}
                              className="inline-flex items-center gap-1 font-bold underline cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span className="max-w-[160px] truncate">
                                {c.archivoNombreRenombrado}
                              </span>
                            </button>
                          </td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2.5 py-1 rounded-full text-[11px] font-black ${
                                c.estado === 'Verificado'
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : c.estado === 'Observado'
                                  ? 'bg-rose-100 text-rose-800'
                                  : 'bg-amber-100 text-amber-800'
                              }`}
                            >
                              {c.estado}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => cambiarEstadoComprobante(c.id, 'Verificado')}
                              style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                              className="font-black px-2.5 py-1 rounded-lg text-[11px] cursor-pointer"
                            >
                              Verificar
                            </button>
                            <button
                              type="button"
                              onClick={() => cambiarEstadoComprobante(c.id, 'Observado')}
                              className="bg-rose-100 text-rose-800 font-bold px-2.5 py-1 rounded-lg text-[11px] cursor-pointer"
                            >
                              Observar
                            </button>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PESTAÑA: EXPLORADOR GOOGLE DRIVE */}
          {adminTab === 'drive' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div
                style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
                className="lg:col-span-5 text-white rounded-3xl p-5 border-2 space-y-4 text-xs font-mono"
              >
                <div className="flex items-center justify-between border-b border-zinc-800 pb-2">
                  <span style={{ color: themeColors.amarillo }} className="font-black uppercase flex items-center gap-1.5">
                    <FolderOpen className="w-4 h-4" /> Comprobantes_Pagos / {infoMes.anio}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedDriveFolder('Todas')}
                    className="text-[11px] underline text-slate-300 cursor-pointer"
                  >
                    Ver todas
                  </button>
                </div>

                <div>
                  <p className="font-bold text-blue-300 mb-1.5">📁 Infantiles /</p>
                  <div className="grid grid-cols-3 gap-1.5 pl-3">
                    {(categoriasPorRama.Infantil || []).map((cat) => {
                      const key = `Infantil-${cat}`;
                      const count = state.comprobantes.filter(
                        (c) => c.rama === 'Infantil' && c.categoria === cat
                      ).length;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedDriveFolder(key)}
                          style={
                            selectedDriveFolder === key
                              ? { backgroundColor: themeColors.amarillo, color: themeColors.negro }
                              : undefined
                          }
                          className={`px-2 py-1.5 rounded-xl text-[11px] flex justify-between cursor-pointer ${
                            selectedDriveFolder === key
                              ? 'font-black'
                              : 'bg-zinc-800 text-slate-200'
                          }`}
                        >
                          <span>Cat_{cat}</span>
                          <span>({count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p style={{ color: themeColors.amarillo }} className="font-bold mb-1.5">
                    📁 Juveniles /
                  </p>
                  <div className="grid grid-cols-3 gap-1.5 pl-3">
                    {(categoriasPorRama.Juvenil || []).map((cat) => {
                      const key = `Juvenil-${cat}`;
                      const count = state.comprobantes.filter(
                        (c) => c.rama === 'Juvenil' && c.categoria === cat
                      ).length;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setSelectedDriveFolder(key)}
                          style={
                            selectedDriveFolder === key
                              ? { backgroundColor: themeColors.amarillo, color: themeColors.negro }
                              : undefined
                          }
                          className={`px-2 py-1.5 rounded-xl text-[11px] flex justify-between cursor-pointer ${
                            selectedDriveFolder === key
                              ? 'font-black'
                              : 'bg-zinc-800 text-slate-200'
                          }`}
                        >
                          <span>Cat_{cat}</span>
                          <span>({count})</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7 bg-white rounded-3xl p-5 border border-slate-200 shadow-sm space-y-3">
                <h3 style={{ color: themeColors.azul }} className="font-black text-sm border-b pb-2.5">
                  {selectedDriveFolder === 'Todas'
                    ? 'Todos los Comprobantes en Drive'
                    : `Carpeta: ${selectedDriveFolder.replace('-', ' / Categoria_')}`}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {state.comprobantes
                    .filter((c) =>
                      selectedDriveFolder === 'Todas'
                        ? true
                        : `${c.rama}-${c.categoria}` === selectedDriveFolder
                    )
                    .map((c) => (
                      <div
                        key={c.id}
                        onClick={() => setModalDetalle(c)}
                        className="p-4 rounded-2xl border border-slate-200 hover:border-blue-800 bg-slate-50 cursor-pointer space-y-1.5 text-xs"
                      >
                        <div className="flex items-center justify-between">
                          {c.formato === 'PDF' ? (
                            <FileText className="w-5 h-5 text-rose-600" />
                          ) : (
                            <ImageIcon style={{ color: themeColors.azul }} className="w-5 h-5" />
                          )}
                          <span className="text-[10px] font-black bg-blue-100 text-blue-900 px-2 py-0.5 rounded-full">
                            {c.estado}
                          </span>
                        </div>
                        <p className="font-mono font-bold text-slate-900 break-all">
                          {c.archivoNombreRenombrado}
                        </p>
                        <p className="text-slate-500">
                          {c.apellidoNombre} • {formatARS(c.monto)}
                        </p>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* PESTAÑA: RESUMEN INFANTIL VS JUVENIL */}
          {adminTab === 'resumen' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {['Infantil', 'Juvenil'].map((rama) => (
                <div
                  key={rama}
                  className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden"
                >
                  <div
                    style={{ backgroundColor: themeColors.negro }}
                    className="px-5 py-4 text-white flex items-center justify-between"
                  >
                    <div>
                      <h3 style={{ color: themeColors.amarillo }} className="font-black text-base">
                        Fútbol {rama}
                      </h3>
                      <p className="text-[11px] text-blue-200">
                        Categorías {(categoriasPorRama[rama] || []).join(', ')}
                      </p>
                    </div>
                  </div>
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-50 border-b text-slate-500 uppercase text-[10px]">
                      <tr>
                        <th className="py-2.5 px-4">Categoría</th>
                        <th className="py-2.5 px-3">Pagos</th>
                        <th className="py-2.5 px-4 text-right">Recaudado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {(categoriasPorRama[rama] || []).map((cat) => {
                        const items = state.comprobantes.filter(
                          (c) => c.rama === rama && c.categoria === cat && c.estado !== 'Observado'
                        );
                        const monto = items.reduce((s, x) => s + Number(x.monto || 0), 0);
                        return (
                          <tr key={cat}>
                            <td className="py-2.5 px-4 font-black">Categoría {cat}</td>
                            <td className="py-2.5 px-3">{items.length}</td>
                            <td
                              style={{ color: themeColors.azul }}
                              className="py-2.5 px-4 text-right font-black"
                            >
                              {formatARS(monto)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ))}
            </div>
          )}

          {/* PESTAÑA: APPS SCRIPT / WEBHOOK DRIVE & GOOGLE SHEETS */}
          {adminTab === 'appscript' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
              <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200 shadow-sm space-y-4">
                <h3 style={{ color: themeColors.azul }} className="font-black text-base">
                  Conexión Google Drive y Google Sheets
                </h3>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    URL Web App Apps Script (doPost)
                  </label>
                  <input
                    type="url"
                    placeholder="https://script.google.com/macros/s/.../exec"
                    value={state.clubConfig.webhookUrl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        clubConfig: { ...prev.clubConfig, webhookUrl: e.target.value }
                      }))
                    }
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Enlace Planilla Google Sheets
                  </label>
                  <input
                    type="url"
                    value={state.clubConfig.sheetUrl}
                    onChange={(e) =>
                      setState((prev) => ({
                        ...prev,
                        clubConfig: { ...prev.clubConfig, sheetUrl: e.target.value }
                      }))
                    }
                    className="w-full border-2 border-slate-200 rounded-xl px-3 py-2.5 font-mono"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => showToast('Configuración de Drive y Google Sheets guardada.')}
                  style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                  className="w-full font-black py-3 rounded-xl cursor-pointer"
                >
                  Guardar Conexión
                </button>
              </div>

              <div
                style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
                className="lg:col-span-7 text-white rounded-3xl p-6 border-2 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 style={{ color: themeColors.amarillo }} className="font-black">
                    Código Google Apps Script (doPost)
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(GOOGLE_APPS_SCRIPT_CODE).catch(() => {});
                      setCopiedScript(true);
                      setTimeout(() => setCopiedScript(false), 2500);
                      showToast('Código Apps Script copiado.');
                    }}
                    style={{ backgroundColor: themeColors.amarillo, color: themeColors.negro }}
                    className="font-black px-3 py-1.5 rounded-xl inline-flex items-center gap-1 cursor-pointer"
                  >
                    {copiedScript ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedScript ? 'Copiado' : 'Copiar Código'}
                  </button>
                </div>
                <pre className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 font-mono text-[11px] text-blue-200 overflow-x-auto max-h-72">
                  {GOOGLE_APPS_SCRIPT_CODE}
                </pre>
              </div>
            </div>
          )}
        </main>
      )}

      {/* MODAL DETALLE COMPROBANTE */}
      {modalDetalle && (
        <div className="fixed inset-0 bg-black/75 z-50 flex items-center justify-center p-4">
          <div
            style={{ borderColor: themeColors.azul }}
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden border-2 shadow-2xl text-xs"
          >
            <div
              style={{ backgroundColor: themeColors.negro }}
              className="text-white px-5 py-3.5 flex items-center justify-between"
            >
              <span style={{ color: themeColors.amarillo }} className="font-black text-sm">
                {modalDetalle.apellidoNombre}
              </span>
              <button
                type="button"
                onClick={() => setModalDetalle(null)}
                className="text-blue-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              <div className="p-3 bg-slate-50 rounded-xl border font-mono text-[11px] break-all">
                📁 {modalDetalle.rutaDrive}
              </div>
              <p>
                <strong>Rama y Categoría:</strong> {modalDetalle.rama} • Cat. {modalDetalle.categoria}
              </p>
              <p>
                <strong>Mes y Monto:</strong> {modalDetalle.mesAbona} • {formatARS(modalDetalle.monto)}
              </p>
              <button
                type="button"
                onClick={() => setModalDetalle(null)}
                style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                className="w-full font-black py-2.5 rounded-xl cursor-pointer"
              >
                Cerrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================================
          LOS 3 ASISTENTES DE IA DIFERENCIADOS POR ROL (SIEMPRE VISIBLES)
         ====================================================================== */}
      <div className="fixed bottom-5 left-5 z-40">
        {asistenteAbierto ? (
          <div
            style={{ borderColor: themeColors.negro }}
            className="w-80 sm:w-96 bg-white rounded-3xl shadow-2xl border-2 overflow-hidden flex flex-col"
          >
            <div
              style={{ backgroundColor: themeColors.negro, borderColor: themeColors.amarillo }}
              className="text-white px-4 py-3 flex items-center justify-between border-b-2"
            >
              <div className="flex items-center gap-2">
                <div
                  style={{ backgroundColor: themeColors.amarillo, color: themeColors.negro }}
                  className="w-8 h-8 rounded-xl flex items-center justify-center"
                >
                  <Bot className="w-5 h-5" />
                </div>
                <div>
                  <p style={{ color: themeColors.amarillo }} className="font-black text-xs">
                    {sesion.role === 'familia'
                      ? 'Chatbot Familias — Ferra FC'
                      : sesion.role === 'profe'
                      ? 'Asistente Metodológico IA (Profes)'
                      : 'Asistente Ejecutivo — Control Maestro'}
                  </p>
                  <p className="text-[10px] text-blue-200">
                    {sesion.role === 'familia'
                      ? 'Cuotas desde el 1°, comprobantes, alias y sábados'
                      : sesion.role === 'profe'
                      ? 'Planificación IA, ejercicios y bloques por categoría'
                      : 'Auditoría de cuotas impagas, Drive, Sheets y mejoras'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setAsistenteAbierto(false)}
                className="text-blue-200 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-3.5 space-y-2.5 max-h-72 overflow-y-auto bg-slate-50 text-xs">
              {(sesion.role === 'familia'
                ? chatFamilias
                : sesion.role === 'profe'
                ? chatProfesIA
                : chatEjecutivo
              ).map((m) => (
                <div
                  key={m.id}
                  style={
                    m.emisor === 'bot'
                      ? undefined
                      : { backgroundColor: themeColors.azul, color: themeColors.amarillo }
                  }
                  className={`p-3 rounded-2xl leading-relaxed space-y-2 whitespace-pre-line ${
                    m.emisor === 'bot'
                      ? 'bg-white border border-slate-200 text-slate-800 mr-4'
                      : 'ml-6 font-semibold'
                  }`}
                >
                  <p>{m.texto}</p>

                  {m.sugerenciaSesion && (
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-2.5 text-[11px] space-y-1 text-slate-800">
                      <p>
                        <strong style={{ color: themeColors.azul }}>Calentamiento:</strong>{' '}
                        {m.sugerenciaSesion.calentamiento}
                      </p>
                      <p>
                        <strong style={{ color: themeColors.azul }}>Parte Principal:</strong>{' '}
                        {m.sugerenciaSesion.partePrincipal}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setPlanRama(m.sugerenciaSesion.rama);
                          setPlanCat(m.sugerenciaSesion.categoria);
                          setPlanObjetivo(m.sugerenciaSesion.objetivo);
                          setPlanCalentamiento(m.sugerenciaSesion.calentamiento);
                          setPlanPrincipal(m.sugerenciaSesion.partePrincipal);
                          setPlanVueltaCalma(m.sugerenciaSesion.vueltaCalma);
                          setProfeTab('planificador');
                          showToast('Propuesta cargada en tu Planificador de Sesiones.');
                        }}
                        style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                        className="mt-1 w-full font-black py-1.5 rounded-lg cursor-pointer"
                      >
                        Cargar en Planificador
                      </button>
                    </div>
                  )}

                  {Array.isArray(m.accionesPendientes) && m.accionesPendientes.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {m.accionesPendientes.map((acc) => (
                        <button
                          key={acc.id}
                          type="button"
                          onClick={() => ejecutarAccionAutorizada(acc.id)}
                          style={{ backgroundColor: themeColors.amarillo, color: themeColors.negro }}
                          className="w-full font-black py-1.5 px-3 rounded-xl text-[11px] cursor-pointer text-left hover:opacity-90"
                        >
                          ✓ {acc.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="px-3 py-2 bg-white border-t border-slate-100 flex flex-wrap gap-1.5">
              {(sesion.role === 'familia'
                ? ['¿Por qué figura impaga?', '¿Alias para transferir?', '¿Cómo subo comprobante?']
                : sesion.role === 'profe'
                ? ['Ejercicios de definición Infantil', 'Sesión de posesión Juvenil', 'Control orientado 2015']
                : ['Balance cuotas impagas', 'Sugerir actualizaciones', 'Auto-actualizar IA']
              ).map((sug) => (
                <button
                  key={sug}
                  type="button"
                  onClick={() => enviarMensajeAsistente(sug)}
                  style={{ color: themeColors.azul }}
                  className="text-[10px] font-bold bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2.5 py-1 rounded-full cursor-pointer"
                >
                  {sug}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                enviarMensajeAsistente(asistenteInput);
              }}
              className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
            >
              <input
                type="text"
                placeholder={
                  sesion.role === 'familia'
                    ? 'Consultá al Chatbot de Familias...'
                    : sesion.role === 'profe'
                    ? 'Pedí un ejercicio o sesión al Asistente IA...'
                    : 'Consultá al Asistente Ejecutivo...'
                }
                value={asistenteInput}
                onChange={(e) => setAsistenteInput(e.target.value)}
                className="flex-1 text-xs border border-slate-300 rounded-xl px-3 py-2 outline-none focus:border-blue-800"
              />
              <button
                type="submit"
                style={{ backgroundColor: themeColors.azul, color: themeColors.amarillo }}
                className="p-2 rounded-xl cursor-pointer"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setAsistenteAbierto(true)}
            style={{
              backgroundColor: themeColors.negro,
              color: themeColors.amarillo,
              borderColor: themeColors.amarillo
            }}
            className="border-2 shadow-2xl px-4 py-3 rounded-full text-xs font-black flex items-center gap-2 cursor-pointer"
          >
            <Bot className="w-5 h-5" />
            {sesion.role === 'familia'
              ? 'Chatbot Familias IA'
              : sesion.role === 'profe'
              ? 'Asistente Metodológico IA'
              : 'Asistente Ejecutivo IA'}
          </button>
        )}
      </div>
    </div>
  );
}