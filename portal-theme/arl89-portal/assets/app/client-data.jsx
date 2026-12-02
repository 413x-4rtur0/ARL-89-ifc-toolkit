/* HP-23 Client Portal — content + bilingual (EN/ES) strings.
   Exposes window.CLIENT (client + projects + services) and window.CT (UI strings).
   Projects are the real ones from the CV practice. */
(function () {
  const tone = { active: 'amber', construction: 'amber', permitting: 'info', design: 'info', done: 'success', overdue: 'danger' };

  const CLIENT = {
    user: {
      name: 'María Castillo',
      email: 'maria.castillo@gmail.com',
      company: { en: 'Castillo Family', es: 'Familia Castillo' },
      initials: 'MC',
    },
    manager: { name: 'Alex Gutiérrez Mora', role: { en: 'Lead architect · BIM manager', es: 'Arquitecto líder · BIM manager' }, initials: 'AG' },

    projects: [
      {
        id: 'santa-rita',
        name: 'Casa Santa Rita',
        type: { en: 'Single-family residence · 182 m²', es: 'Residencia unifamiliar · 182 m²' },
        location: { en: 'Santa Rita, David', es: 'Santa Rita, David' },
        icon: 'Home', status: { en: 'In construction', es: 'En construcción' }, statusTone: tone.construction,
        progress: 62,
        phaseLabel: { en: 'Phase 03 — Framing', es: 'Fase 03 — Estructura' },
        ref: 'HP23-2025-014', area: '182 m²', start: '2025-09-08', due: '2026-04-30',
        budget: { total: 148200, spent: 92450, currency: 'USD',
          lines: [
            { label: { en: 'Hand labor', es: 'Mano de obra' }, value: 41500, icon: 'HardHat' },
            { label: { en: 'Materials', es: 'Materiales' }, value: 38000, icon: 'Box' },
            { label: { en: 'Design & BIM', es: 'Diseño y BIM' }, value: 6000, icon: 'PenTool' },
            { label: { en: 'Permits & fees', es: 'Permisos y tasas' }, value: 6950, icon: 'FileText' },
          ],
        },
        phases: [
          { name: { en: 'Design development', es: 'Desarrollo de diseño' }, pct: 100, state: 'done' },
          { name: { en: 'Permitting', es: 'Permisos' }, pct: 100, state: 'done' },
          { name: { en: 'Foundation', es: 'Cimentación' }, pct: 100, state: 'done' },
          { name: { en: 'Framing & structure', es: 'Estructura' }, pct: 70, state: 'active' },
          { name: { en: 'MEP rough-in', es: 'Instalaciones MEP' }, pct: 20, state: 'active' },
          { name: { en: 'Finishes & handover', es: 'Acabados y entrega' }, pct: 0, state: 'todo' },
        ],
        specialties: [
          { name: { en: 'Architecture', es: 'Arquitectura' }, pct: 100, swatch: 'var(--amber-500)' },
          { name: { en: 'Structure', es: 'Estructura' }, pct: 78, swatch: 'var(--ink-700)' },
          { name: { en: 'Electrical', es: 'Eléctrico' }, pct: 42, swatch: 'var(--blueprint-500)' },
          { name: { en: 'Plumbing (MEP)', es: 'Plomería (MEP)' }, pct: 35, swatch: 'var(--status-success)' },
        ],
        designs: [
          {
            id: 'framing-plan', kind: { en: 'Structural plan', es: 'Plano estructural' }, version: 'v3',
            title: { en: 'Framing plan — ground level', es: 'Plano de estructura — planta baja' },
            date: '2026-06-18', status: 'pending', tone: 'amber',
            comments: [
              { id: 'c1', x: 31, y: 38, author: 'AG', name: 'Alex Gutiérrez', resolved: false,
                text: { en: 'Beam B-04 was upsized to 30×45 cm to clear the 5.2 m span over the living room. Confirm the soffit height still works for you.', es: 'La viga B-04 se aumentó a 30×45 cm para librar el claro de 5.2 m sobre la sala. Confirma que la altura de cielo sigue funcionando para ustedes.' } },
              { id: 'c2', x: 68, y: 56, author: 'MC', name: 'María Castillo', resolved: false,
                text: { en: 'Can we keep the column out of this corner? It lands right where the kitchen island goes.', es: '¿Podemos sacar la columna de esta esquina? Cae justo donde va la isla de cocina.' } },
            ],
          },
          {
            id: 'front-render', kind: { en: 'Render', es: 'Render' }, version: 'v2',
            title: { en: 'Front elevation — daylight render', es: 'Fachada frontal — render diurno' },
            date: '2026-05-29', status: 'approved', tone: 'success', comments: [],
          },
          {
            id: 'ground-plan', kind: { en: 'Floor plan', es: 'Planta arquitectónica' }, version: 'v4',
            title: { en: 'Ground floor layout', es: 'Distribución planta baja' },
            date: '2026-06-02', status: 'changes', tone: 'danger',
            comments: [
              { id: 'c3', x: 50, y: 44, author: 'MC', name: 'María Castillo', resolved: false,
                text: { en: 'We decided to widen the laundry by 60 cm. Please update before issuing.', es: 'Decidimos ampliar la lavandería 60 cm. Favor actualizar antes de emitir.' } },
            ],
          },
        ],
        bills: [
          { id: 'INV-0042', concept: { en: 'Phase 03 framing draw', es: 'Avance fase 03 — estructura' }, amount: 28500, status: 'due', date: '2026-06-15', dueDate: '2026-06-30' },
          { id: 'INV-0039', concept: { en: 'Phase 02 progress invoice', es: 'Avance fase 02' }, amount: 24000, status: 'paid', date: '2026-04-20', dueDate: '2026-05-05' },
          { id: 'INV-0031', concept: { en: 'Permit fees — MINSA / Municipio', es: 'Tasas de permiso — MINSA / Municipio' }, amount: 1850, status: 'paid', date: '2026-02-11', dueDate: '2026-02-25' },
          { id: 'INV-0028', concept: { en: 'Design & permit set', es: 'Diseño y juego de permisos' }, amount: 6000, status: 'paid', date: '2026-01-15', dueDate: '2026-01-30' },
        ],
        documents: [
          { name: { en: 'Framing plan — S-101 (v3)', es: 'Plano estructura — S-101 (v3)' }, type: 'PDF', size: '2.4 MB', date: '2026-06-18' },
          { name: { en: 'Soil study report', es: 'Estudio de suelos' }, type: 'PDF', size: '5.1 MB', date: '2025-08-22' },
          { name: { en: 'MINSA permit resolution', es: 'Resolución de permiso MINSA' }, type: 'PDF', size: '880 KB', date: '2025-09-02' },
          { name: { en: 'Budget breakdown', es: 'Desglose de presupuesto' }, type: 'XLSX', size: '120 KB', date: '2026-06-10' },
        ],
        activity: [
          { who: 'AG', name: 'Alex Gutiérrez', when: { en: '2 hours ago', es: 'hace 2 horas' }, kind: 'design', text: { en: 'Uploaded framing plan v3 for your review', es: 'Subió el plano de estructura v3 para tu revisión' } },
          { who: 'system', when: { en: 'Yesterday', es: 'Ayer' }, kind: 'progress', text: { en: 'Framing phase advanced to 70%', es: 'La fase de estructura avanzó al 70%' } },
          { who: 'AG', name: 'Alex Gutiérrez', when: { en: '2 days ago', es: 'hace 2 días' }, kind: 'bill', text: { en: 'Issued invoice INV-0042 — Phase 03 draw', es: 'Emitió la factura INV-0042 — avance fase 03' } },
          { who: 'MC', name: 'María Castillo', when: { en: '4 days ago', es: 'hace 4 días' }, kind: 'comment', text: { en: 'Approved the front elevation render', es: 'Aprobó el render de fachada frontal' } },
        ],
      },
      {
        id: 'minsa-clinic',
        name: { en: 'MINSA Clinic — David', es: 'Clínica MINSA — David' },
        type: { en: 'Healthcare fit-out · 240 m²', es: 'Adecuación de salud · 240 m²' },
        location: { en: 'David, Chiriquí', es: 'David, Chiriquí' },
        icon: 'HardHat', status: { en: 'Permitting', es: 'En permisos' }, statusTone: tone.permitting,
        progress: 28,
        phaseLabel: { en: 'Phase 01 — Health authority review', es: 'Fase 01 — Revisión sanitaria' },
        ref: 'HP23-2026-003', area: '240 m²', start: '2026-03-10', due: '2026-11-15',
        budget: { total: 96000, spent: 14400, currency: 'USD',
          lines: [
            { label: { en: 'Hand labor', es: 'Mano de obra' }, value: 0, icon: 'HardHat' },
            { label: { en: 'Materials', es: 'Materiales' }, value: 0, icon: 'Box' },
            { label: { en: 'Design & BIM', es: 'Diseño y BIM' }, value: 11400, icon: 'PenTool' },
            { label: { en: 'Permits & fees', es: 'Permisos y tasas' }, value: 3000, icon: 'FileText' },
          ],
        },
        phases: [
          { name: { en: 'Design development', es: 'Desarrollo de diseño' }, pct: 100, state: 'done' },
          { name: { en: 'MINSA permitting', es: 'Permiso MINSA' }, pct: 55, state: 'active' },
          { name: { en: 'Construction', es: 'Construcción' }, pct: 0, state: 'todo' },
          { name: { en: 'Handover', es: 'Entrega' }, pct: 0, state: 'todo' },
        ],
        specialties: [
          { name: { en: 'Architecture', es: 'Arquitectura' }, pct: 100, swatch: 'var(--amber-500)' },
          { name: { en: 'Structure', es: 'Estructura' }, pct: 60, swatch: 'var(--ink-700)' },
          { name: { en: 'MEP', es: 'MEP' }, pct: 40, swatch: 'var(--blueprint-500)' },
        ],
        designs: [
          { id: 'minsa-set', kind: { en: 'Permit set', es: 'Juego de permisos' }, version: 'v1',
            title: { en: 'MINSA permit drawings', es: 'Planos de permiso MINSA' },
            date: '2026-05-30', status: 'pending', tone: 'amber',
            comments: [
              { id: 'm1', x: 44, y: 40, author: 'AG', name: 'Alex Gutiérrez', resolved: false,
                text: { en: 'Sterile corridor width set to 2.2 m per MINSA. Awaiting their stamp.', es: 'Ancho de pasillo estéril fijado en 2.2 m según MINSA. Esperando su sello.' } },
            ],
          },
        ],
        bills: [
          { id: 'INV-0051', concept: { en: 'Design & permit set', es: 'Diseño y juego de permisos' }, amount: 11400, status: 'paid', date: '2026-03-18', dueDate: '2026-04-01' },
          { id: 'INV-0058', concept: { en: 'MINSA filing fees', es: 'Tasas de trámite MINSA' }, amount: 3000, status: 'overdue', date: '2026-05-20', dueDate: '2026-06-05' },
        ],
        documents: [
          { name: { en: 'MINSA drawing set A-100', es: 'Juego MINSA A-100' }, type: 'PDF', size: '4.0 MB', date: '2026-05-30' },
          { name: { en: 'Program & area schedule', es: 'Programa y cuadro de áreas' }, type: 'PDF', size: '210 KB', date: '2026-04-12' },
        ],
        activity: [
          { who: 'AG', name: 'Alex Gutiérrez', when: { en: '1 day ago', es: 'hace 1 día' }, kind: 'progress', text: { en: 'MINSA review reached 55%', es: 'La revisión MINSA llegó al 55%' } },
          { who: 'system', when: { en: '3 days ago', es: 'hace 3 días' }, kind: 'bill', text: { en: 'Invoice INV-0058 is overdue', es: 'La factura INV-0058 está vencida' } },
        ],
      },
      {
        id: 'jq-seguros',
        name: { en: 'JQ Seguros Offices', es: 'Oficinas JQ Seguros' },
        type: { en: 'Office remodel · 160 m²', es: 'Remodelación de oficinas · 160 m²' },
        location: { en: 'David, Chiriquí', es: 'David, Chiriquí' },
        icon: 'Briefcase', status: { en: 'Design', es: 'Diseño' }, statusTone: tone.design,
        progress: 45,
        phaseLabel: { en: 'Phase 02 — Design development', es: 'Fase 02 — Desarrollo de diseño' },
        ref: 'HP23-2026-007', area: '160 m²', start: '2026-04-01', due: '2026-10-10',
        budget: { total: 72000, spent: 9000, currency: 'USD',
          lines: [
            { label: { en: 'Hand labor', es: 'Mano de obra' }, value: 0, icon: 'HardHat' },
            { label: { en: 'Materials', es: 'Materiales' }, value: 0, icon: 'Box' },
            { label: { en: 'Design & BIM', es: 'Diseño y BIM' }, value: 9000, icon: 'PenTool' },
            { label: { en: 'Permits & fees', es: 'Permisos y tasas' }, value: 0, icon: 'FileText' },
          ],
        },
        phases: [
          { name: { en: 'Concept', es: 'Concepto' }, pct: 100, state: 'done' },
          { name: { en: 'Design development', es: 'Desarrollo de diseño' }, pct: 60, state: 'active' },
          { name: { en: 'Permitting', es: 'Permisos' }, pct: 0, state: 'todo' },
          { name: { en: 'Construction', es: 'Construcción' }, pct: 0, state: 'todo' },
        ],
        specialties: [
          { name: { en: 'Architecture', es: 'Arquitectura' }, pct: 70, swatch: 'var(--amber-500)' },
          { name: { en: 'Interior', es: 'Interiorismo' }, pct: 55, swatch: 'var(--blueprint-500)' },
          { name: { en: 'Electrical', es: 'Eléctrico' }, pct: 20, swatch: 'var(--status-success)' },
        ],
        designs: [
          { id: 'jq-layout', kind: { en: 'Layout option', es: 'Opción de distribución' }, version: 'v2',
            title: { en: 'Open-plan layout — option B', es: 'Distribución abierta — opción B' },
            date: '2026-06-12', status: 'pending', tone: 'amber',
            comments: [
              { id: 'j1', x: 38, y: 50, author: 'AG', name: 'Alex Gutiérrez', resolved: false,
                text: { en: 'Option B gives 6 more workstations. Reception moves to the north wall.', es: 'La opción B da 6 puestos más. La recepción se mueve al muro norte.' } },
            ],
          },
        ],
        bills: [
          { id: 'INV-0061', concept: { en: 'Design retainer', es: 'Anticipo de diseño' }, amount: 9000, status: 'paid', date: '2026-04-05', dueDate: '2026-04-20' },
        ],
        documents: [
          { name: { en: 'Layout options A–C', es: 'Opciones de distribución A–C' }, type: 'PDF', size: '1.6 MB', date: '2026-06-12' },
        ],
        activity: [
          { who: 'AG', name: 'Alex Gutiérrez', when: { en: '5 hours ago', es: 'hace 5 horas' }, kind: 'design', text: { en: 'Shared open-plan layout option B', es: 'Compartió la distribución abierta opción B' } },
        ],
      },
    ],

    /* services catalog — current engagement + future offerings */
    services: [
      { key: 'arch', name: { en: 'Architecture & Construction', es: 'Arquitectura y Construcción' }, icon: 'Building', state: 'active',
        desc: { en: 'Design-build, permitting, budgets and on-site execution.', es: 'Diseño-construcción, permisos, presupuestos y ejecución en obra.' } },
      { key: 'bim', name: { en: 'BIM Coordination', es: 'Coordinación BIM' }, icon: 'Layers', state: 'active',
        desc: { en: 'Multidisciplinary models, clash detection and CDE.', es: 'Modelos multidisciplinarios, detección de interferencias y CDE.' } },
      { key: 'cv', name: { en: 'Architect CV & Portfolio', es: 'CV y Portafolio del Arquitecto' }, icon: 'User', state: 'link', href: (window.ARL89_URLS&&window.ARL89_URLS.home)||'Alex Gutierrez Mora - CV.html',
        desc: { en: 'See the full résumé, experience and selected projects.', es: 'Mira el currículum completo, experiencia y proyectos seleccionados.' } },
      { key: 'web', name: { en: 'Web Development', es: 'Desarrollo Web' }, icon: 'Code', state: 'available',
        desc: { en: 'Marketing sites and client portals like this one.', es: 'Sitios de marketing y portales de clientes como este.' } },
      { key: 'social', name: { en: 'Social Media Management', es: 'Gestión de Redes Sociales' }, icon: 'Share2', state: 'available',
        desc: { en: 'Content, scheduling and reporting for your project.', es: 'Contenido, calendario y reportes para tu proyecto.' } },
      { key: 'app', name: { en: 'App Development', es: 'Desarrollo de Apps' }, icon: 'Smartphone', state: 'available',
        desc: { en: 'Mobile apps for operations, sales or facilities.', es: 'Apps móviles para operaciones, ventas o instalaciones.' } },
    ],
  };

  /* ---- UI strings ---- */
  const CT = {
    portal: { en: 'Client Portal', es: 'Portal del Cliente' },
    // auth
    signInTitle: { en: 'Sign in to your portal', es: 'Entra a tu portal' },
    signUpTitle: { en: 'Create your client account', es: 'Crea tu cuenta de cliente' },
    authLead: { en: 'Follow your projects, review designs, and keep every invoice in one place.', es: 'Sigue tus proyectos, revisa diseños y mantén cada factura en un solo lugar.' },
    fullName: { en: 'Full name', es: 'Nombre completo' },
    email: { en: 'Email', es: 'Correo' },
    password: { en: 'Password', es: 'Contraseña' },
    company: { en: 'Company (optional)', es: 'Empresa (opcional)' },
    continueGoogle: { en: 'Continue with Google', es: 'Continuar con Google' },
    orEmail: { en: 'or with email', es: 'o con correo' },
    signInBtn: { en: 'Sign in', es: 'Iniciar sesión' },
    createBtn: { en: 'Create account', es: 'Crear cuenta' },
    noAccount: { en: "Don't have an account?", es: '¿No tienes cuenta?' },
    haveAccount: { en: 'Already have an account?', es: '¿Ya tienes cuenta?' },
    createOne: { en: 'Create one', es: 'Créala' },
    signInLink: { en: 'Sign in', es: 'Inicia sesión' },
    forgot: { en: 'Forgot password?', es: '¿Olvidaste tu contraseña?' },
    remember: { en: 'Keep me signed in', es: 'Mantener sesión iniciada' },
    backHome: { en: 'Back to site', es: 'Volver al sitio' },
    agree: { en: 'I agree to the service terms', es: 'Acepto los términos del servicio' },
    secure: { en: 'Private client access · hosted in-house', es: 'Acceso privado de cliente · alojado in-house' },
    // nav
    navProjects: { en: 'Projects', es: 'Proyectos' },
    navBilling: { en: 'Billing', es: 'Facturación' },
    navServices: { en: 'Services', es: 'Servicios' },
    navMessages: { en: 'Messages', es: 'Mensajes' },
    signOut: { en: 'Sign out', es: 'Cerrar sesión' },
    // projects
    yourProjects: { en: 'Your projects', es: 'Tus proyectos' },
    projectsLead: { en: 'Live status across everything we are building for you.', es: 'Estado en vivo de todo lo que construimos para ti.' },
    overall: { en: 'Overall progress', es: 'Avance general' },
    dueLabel: { en: 'Target handover', es: 'Entrega prevista' },
    openProject: { en: 'Open project', es: 'Abrir proyecto' },
    nextDue: { en: 'Next payment due', es: 'Próximo pago' },
    openInvoices: { en: 'Open invoices', es: 'Facturas abiertas' },
    pendingReviews: { en: 'Awaiting your review', es: 'Esperan tu revisión' },
    activeProjects: { en: 'Active projects', es: 'Proyectos activos' },
    // project tabs
    tabOverview: { en: 'Overview', es: 'Resumen' },
    tabDesign: { en: 'Design & blueprints', es: 'Diseño y planos' },
    tabBudget: { en: 'Budget & labor', es: 'Presupuesto y mano de obra' },
    tabBilling: { en: 'Invoices', es: 'Facturas' },
    tabDocs: { en: 'Documents', es: 'Documentos' },
    tabActivity: { en: 'Activity', es: 'Actividad' },
    // overview
    phaseProgress: { en: 'Phase progress', es: 'Avance por fases' },
    specialties: { en: 'Specialties', es: 'Especialidades' },
    keyDates: { en: 'Key data', es: 'Datos clave' },
    started: { en: 'Started', es: 'Inicio' },
    reference: { en: 'Reference', es: 'Referencia' },
    area: { en: 'Built area', es: 'Área construida' },
    manager: { en: 'Your architect', es: 'Tu arquitecto' },
    // design
    designLead: { en: 'Review what we issued. Click a pin to read a note, or drop a new pin to comment.', es: 'Revisa lo que emitimos. Haz clic en un pin para leer una nota, o coloca un pin para comentar.' },
    approve: { en: 'Approve', es: 'Aprobar' },
    requestChanges: { en: 'Request changes', es: 'Solicitar cambios' },
    addComment: { en: 'Add a comment…', es: 'Agrega un comentario…' },
    clickToPin: { en: 'Click the drawing to place your comment', es: 'Haz clic en el plano para colocar tu comentario' },
    comments: { en: 'Comments', es: 'Comentarios' },
    noComments: { en: 'No comments yet. Click the drawing to add one.', es: 'Sin comentarios. Haz clic en el plano para agregar uno.' },
    post: { en: 'Post', es: 'Enviar' },
    cancel: { en: 'Cancel', es: 'Cancelar' },
    version: { en: 'Version', es: 'Versión' },
    statusPending: { en: 'Pending review', es: 'Pendiente de revisión' },
    statusApproved: { en: 'Approved', es: 'Aprobado' },
    statusChanges: { en: 'Changes requested', es: 'Cambios solicitados' },
    // budget
    budgetTitle: { en: 'Budget & hand labor', es: 'Presupuesto y mano de obra' },
    totalBudget: { en: 'Contract value', es: 'Valor del contrato' },
    spent: { en: 'Billed to date', es: 'Facturado a la fecha' },
    remaining: { en: 'Remaining', es: 'Restante' },
    breakdown: { en: 'Cost breakdown', es: 'Desglose de costos' },
    ofTotal: { en: 'of total', es: 'del total' },
    // billing
    billingTitle: { en: 'Invoices & payments', es: 'Facturas y pagos' },
    invoice: { en: 'Invoice', es: 'Factura' },
    concept: { en: 'Concept', es: 'Concepto' },
    issued: { en: 'Issued', es: 'Emitida' },
    due: { en: 'Due', es: 'Vence' },
    amount: { en: 'Amount', es: 'Monto' },
    status: { en: 'Status', es: 'Estado' },
    paid: { en: 'Paid', es: 'Pagada' },
    pendingPay: { en: 'Due', es: 'Por pagar' },
    overdue: { en: 'Overdue', es: 'Vencida' },
    payNow: { en: 'Pay now', es: 'Pagar ahora' },
    download: { en: 'Download', es: 'Descargar' },
    allInvoices: { en: 'All invoices', es: 'Todas las facturas' },
    // docs
    docsTitle: { en: 'Project documents', es: 'Documentos del proyecto' },
    // services
    servicesTitle: { en: 'Services', es: 'Servicios' },
    servicesLead: { en: "What we're delivering today — and what we can add to your account.", es: 'Lo que entregamos hoy — y lo que podemos agregar a tu cuenta.' },
    active: { en: 'Active', es: 'Activo' },
    available: { en: 'Available', es: 'Disponible' },
    requestService: { en: 'Request this service', es: 'Solicitar este servicio' },
    requested: { en: 'Requested — we will reach out', es: 'Solicitado — te contactaremos' },
    viewCv: { en: 'View CV', es: 'Ver CV' },
    // messages
    messagesTitle: { en: 'Messages', es: 'Mensajes' },
    messagesLead: { en: 'Direct line to your project team.', es: 'Línea directa con tu equipo de proyecto.' },
    typeMessage: { en: 'Write a message…', es: 'Escribe un mensaje…' },
    // misc
    viewAll: { en: 'View all', es: 'Ver todo' },
    recentActivity: { en: 'Recent activity', es: 'Actividad reciente' },
    needHelp: { en: 'Need anything?', es: '¿Necesitas algo?' },
    contactTeam: { en: 'Message your team', es: 'Escribe a tu equipo' },
  };

  window.CLIENT = CLIENT;
  window.CT = CT;
})();
