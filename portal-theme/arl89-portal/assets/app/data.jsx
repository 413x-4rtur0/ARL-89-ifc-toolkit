/* HP-23 CV — content + bilingual (EN/ES) strings.
   Exposes window.CV (structured résumé) and window.T (UI string dictionary). */
(function () {
  const CV = {
    profile: {
      name: 'Alex Arturo Gutiérrez Mora',
      title: {
        en: 'Licensed Structural Architect · BIM Manager',
        es: 'Arquitecto Estructural Colegiado · BIM Manager',
      },
      tagline: {
        en: 'Design, construction & GIS specialist',
        es: 'Especialista en diseño, construcción y SIG',
      },
      location: { en: 'Chiriquí, Panama', es: 'Chiriquí, Panamá' },
      email: 'a2gutierrezmora@gmail.com',
      email2: 'aag76ra@gmail.com',
      phone: '(+507) 6483-4873',
      linkedin: 'linkedin.com/in/a2gutierrezmora',
      linkedinUrl: 'https://linkedin.com/in/a2gutierrezmora',
      license: '2019-057-046',
      summary: {
        en: 'Licensed Structural Architect and Revit-certified BIM Manager with 15+ years delivering architectural design, construction coordination, and BIM/VDC implementation across healthcare, airport, retail, commercial, and residential projects in Panama and Latin America. Proven record standing up Common Data Environments (CDE), leading multidisciplinary BIM coordination (architecture, structure, MEP), and turning design intent into permit-ready, buildable documentation through as-built delivery. Currently running an independent design-build practice in Chiriquí covering design, permitting, budgeting, public bids, and on-site execution.',
        es: 'Arquitecto Estructural colegiado y BIM Manager certificado en Revit con más de 15 años entregando diseño arquitectónico, coordinación de construcción e implementación BIM/VDC en proyectos de salud, aeroportuarios, retail, comerciales y residenciales en Panamá y Latinoamérica. Experiencia comprobada montando Entornos Comunes de Datos (CDE), liderando coordinación BIM multidisciplinaria (arquitectura, estructura, MEP) y convirtiendo la intención de diseño en documentación construible y lista para permisos hasta la entrega de planos as-built. Actualmente dirige una práctica independiente de diseño-construcción en Chiriquí que cubre diseño, permisos, presupuestos, licitaciones públicas y ejecución en obra.',
      },
      langs: { en: 'Spanish (native) · English (fluent)', es: 'Español (nativo) · Inglés (fluido)' },
    },

    stats: [
      { value: '15+', label: { en: 'Years in practice', es: 'Años de ejercicio' } },
      { value: '8', label: { en: 'Firms & sectors', es: 'Firmas y sectores' } },
      { value: '2018', label: { en: 'Revit certified', es: 'Certificado Revit' } },
      { value: 'No. 2019-057-046', label: { en: 'Panama license', es: 'Licencia Panamá' }, mono: true },
    ],

    competencies: [
      { en: 'BIM management, VDC & CDE implementation', es: 'Gestión BIM, VDC e implementación de CDE', icon: 'Server' },
      { en: 'Permitting, public bids, budgets & quantity takeoffs', es: 'Permisos, licitaciones públicas, presupuestos y cómputos', icon: 'FileText' },
      { en: 'Architectural & structural design development', es: 'Desarrollo de diseño arquitectónico y estructural', icon: 'Ruler' },
      { en: 'GIS, cadastral, topographic & point-cloud data', es: 'SIG, datos catastrales, topográficos y nubes de puntos', icon: 'Map' },
      { en: 'Multidisciplinary coordination & clash detection (Arch / Str / MEP)', es: 'Coordinación multidisciplinaria y detección de interferencias (Arq / Estr / MEP)', icon: 'Layout' },
      { en: 'Renders, animations & design presentations', es: 'Renders, animaciones y presentaciones de diseño', icon: 'Eye' },
      { en: 'Construction documents, shop drawings & as-builts', es: 'Documentos de construcción, planos de taller y as-builts', icon: 'Building' },
      { en: 'Workflow automation basics (Python, JavaScript)', es: 'Automatización de flujos de trabajo (Python, JavaScript)', icon: 'Cpu' },
    ],

    experience: [
      {
        company: 'Independent / Contracting Architect',
        dates: '2024 – Present',
        current: true,
        role: { en: 'Licensed Structural Architect — Design, Construction & Permitting', es: 'Arquitecto Estructural — Diseño, Construcción y Permisos' },
        location: { en: 'Chiriquí, Panama', es: 'Chiriquí, Panamá' },
        bullets: [
          { en: 'Run an end-to-end design-build practice serving residential, educational, commercial, and healthcare clients: design, permitting, budgeting, technical coordination, public-bid support, and construction follow-through.', es: 'Dirijo una práctica de diseño-construcción integral para clientes residenciales, educativos, comerciales y de salud: diseño, permisos, presupuestos, coordinación técnica, apoyo a licitaciones y seguimiento de obra.' },
          { en: 'Designed and documented residential projects including two houses in Alto del Terronal (140 m² and 135 m²), a 182 m² residence in Santa Rita, a 35 m² remodel in Boquete, and a terrace/laundry addition.', es: 'Diseñé y documenté proyectos residenciales incluyendo dos casas en Alto del Terronal (140 m² y 135 m²), una residencia de 182 m² en Santa Rita, una remodelación de 35 m² en Boquete y una ampliación de terraza/lavandería.' },
          { en: 'Produced MINSA health-authority permit drawings for a clinic in David and led the JQ Seguros office remodel (David), integrating layout, finishes, technical criteria, and approval documentation.', es: 'Elaboré planos de permiso MINSA para una clínica en David y lideré la remodelación de oficinas JQ Seguros (David), integrando distribución, acabados, criterios técnicos y documentación de aprobación.' },
          { en: 'Delivered outdoor construction scopes: a 70 m² pool deck, a 35 m² polycarbonate-roof pergola with tile installation, and an 18 m² exterior gazebo.', es: 'Entregué alcances de construcción exterior: un deck de piscina de 70 m², una pérgola de 35 m² con techo de policarbonato e instalación de cerámica, y un gazebo exterior de 18 m².' },
          { en: 'Prepared commercial and education fit-outs: a 300 m² Unitek showroom (Urb. La Feria, David), the La Esperanza School remodel (two new classrooms plus administrative areas), and works at Federal Mall, Luryx, Calle Urbana, and a computer-lab adaptation.', es: 'Preparé adecuaciones comerciales y educativas: un showroom Unitek de 300 m² (Urb. La Feria, David), la remodelación de la Escuela La Esperanza (dos aulas nuevas y áreas administrativas), y trabajos en Federal Mall, Luryx, Calle Urbana y la adaptación de un laboratorio de cómputo.' },
          { en: 'Developed estimates, technical calculations, and public-bid packages, including a MEDUCA scope for 250 m² of non-slip tile installation.', es: 'Desarrollé estimaciones, cálculos técnicos y paquetes de licitación pública, incluyendo un alcance MEDUCA para 250 m² de instalación de cerámica antideslizante.' },
        ],
      },
      {
        company: 'Arango +',
        dates: '2023',
        role: { en: 'BIM Design & Calculation Support', es: 'Apoyo en Diseño BIM y Cálculo' },
        location: { en: 'Panama', es: 'Panamá' },
        bullets: [
          { en: 'Delivered BIM design and calculation workflows for the Santamaría Business District and residential projects including Casa Garmar, Casa Garuz, Aura Duplex Houses, and Cavarosa.', es: 'Entregué flujos de diseño BIM y cálculo para el Santamaría Business District y proyectos residenciales como Casa Garmar, Casa Garuz, Aura Duplex Houses y Cavarosa.' },
        ],
      },
      {
        company: 'Riga Services S.A.',
        dates: '2021 – 2022',
        role: { en: 'Structural Architect — BIM Manager', es: 'Arquitecto Estructural — BIM Manager' },
        location: { en: 'Panama', es: 'Panamá' },
        bullets: [
          { en: 'Directed BIM infrastructure, coordination, and digital project controls for the City of Health / Chivo Chivo Camp hospital project.', es: 'Dirigí la infraestructura BIM, coordinación y controles digitales del proyecto hospitalario Ciudad de la Salud / Campamento Chivo Chivo.' },
          { en: "Established the project's Common Data Environment (CDE) and managed cloud storage and server-client workflows, improving BIM information exchange across stakeholders.", es: 'Establecí el Entorno Común de Datos (CDE) del proyecto y gestioné el almacenamiento en la nube y los flujos servidor-cliente, mejorando el intercambio de información BIM entre los interesados.' },
        ],
      },
      {
        company: 'Aprocosa',
        dates: '2020 – 2021',
        role: { en: 'Structural Architect — BIM Manager', es: 'Arquitecto Estructural — BIM Manager' },
        location: { en: 'Panama', es: 'Panamá' },
        bullets: [
          { en: 'Coordinated architectural, structural, and MEP BIM processes for the City of Health / Obarrio / Calle Celso Carbonell healthcare project, driving model integration and documentation control.', es: 'Coordiné los procesos BIM de arquitectura, estructura y MEP del proyecto de salud Ciudad de la Salud / Obarrio / Calle Celso Carbonell, impulsando la integración de modelos y el control documental.' },
        ],
      },
      {
        company: 'Regency Real Estate Developers — ARK Group',
        dates: '2017 – 2020',
        role: { en: 'Structural Architect — BIM Manager', es: 'Arquitecto Estructural — BIM Manager' },
        location: { en: 'Torre de las Américas, Panama', es: 'Torre de las Américas, Panamá' },
        bullets: [
          { en: 'Led design development, BIM coordination, shop-drawing management, municipal permitting, construction supervision support, contractor/supplier coordination, and budget tracking for retail and commercial projects.', es: 'Lideré el desarrollo de diseño, coordinación BIM, gestión de planos de taller, permisos municipales, apoyo a la supervisión de obra, coordinación de contratistas/proveedores y seguimiento de presupuesto para proyectos de retail y comerciales.' },
          { en: 'Managed design, visualizations, technical drawings, and rollout coordination for duty-free stores in Colón and multiple retail stores across Latin America and the Caribbean.', es: 'Gestioné el diseño, visualizaciones, planos técnicos y coordinación de despliegue para tiendas duty-free en Colón y múltiples tiendas de retail en Latinoamérica y el Caribe.' },
        ],
      },
      {
        company: 'Ventura & Asociados Arquitectos',
        dates: '2017',
        role: { en: 'Architect — BIM Coordinator', es: 'Arquitecto — Coordinador BIM' },
        location: { en: 'Panama City, Panama', es: 'Ciudad de Panamá, Panamá' },
        bullets: [
          { en: 'Coordinated BIM deliverables across architecture, infrastructure, structural, and MEP disciplines for Galería Towers and Plaza; supported technical documentation for the ASSA decorative fountain.', es: 'Coordiné entregables BIM en arquitectura, infraestructura, estructura y MEP para Galería Towers and Plaza; apoyé la documentación técnica de la fuente decorativa ASSA.' },
        ],
      },
      {
        company: 'Fire Protection Panama',
        dates: '2016',
        role: { en: 'Architect — BIM Coordinator', es: 'Arquitecto — Coordinador BIM' },
        location: { en: 'Panama', es: 'Panamá' },
        bullets: [
          { en: 'Supported the Tocumen International Airport expansion with MEP coordination, clash detection, and technical/shop/construction/as-built drawing production while leading a small drafting team.', es: 'Apoyé la ampliación del Aeropuerto Internacional de Tocumen con coordinación MEP, detección de interferencias y producción de planos técnicos/de taller/construcción/as-built liderando un pequeño equipo de dibujo.' },
        ],
      },
      {
        company: 'Early Career',
        dates: '2007 – 2012',
        role: { en: 'GIS, CAD & Design Roles', es: 'Roles en SIG, CAD y Diseño' },
        location: { en: 'Panama / Chiriquí', es: 'Panamá / Chiriquí' },
        bullets: [
          { en: 'FURSYS S.A.: produced office furniture layouts in AutoCAD with digital renders and client presentations.', es: 'FURSYS S.A.: elaboré distribuciones de mobiliario de oficina en AutoCAD con renders digitales y presentaciones a clientes.' },
          { en: 'Arquimuebles / Euro-Studios Topo-Equipos Consortium: developed furniture drawings in TurboCAD; performed cadastral surveys and managed ArcGIS/AutoCAD data using Leica Total Station and Trimble GPS equipment.', es: 'Consorcio Arquimuebles / Euro-Studios Topo-Equipos: desarrollé planos de mobiliario en TurboCAD; realicé levantamientos catastrales y gestioné datos ArcGIS/AutoCAD con estación total Leica y equipos GPS Trimble.' },
        ],
      },
    ],

    education: [
      { degree: { en: "Master's in Advanced Architecture & Sustainable Environmental Urbanism", es: 'Máster en Arquitectura Avanzada y Urbanismo Ambiental Sostenible' }, school: 'UDIMA & EADIC', years: '2022 – Present' },
      { degree: { en: "Master's in Construction Management", es: 'Máster en Gestión de la Construcción' }, school: 'Universidad Católica Santa María La Antigua (USMA)', years: '2019 – Present' },
      { degree: { en: "Bachelor's Degree in Structural Architecture", es: 'Licenciatura en Arquitectura Estructural' }, school: 'Universidad Católica Santa María La Antigua (USMA)', years: '2019' },
      { degree: { en: 'Postgraduate Specialization in Higher Education; Diplomas in Online Teaching Management & Business Innovation', es: 'Especialización en Docencia Superior; Diplomados en Gestión de Docencia Online e Innovación Empresarial' }, school: 'UDI / UNACHI', years: '2020 – 2021' },
    ],

    certs: [
      { en: 'Revit Architecture Certified Professional (2018)', es: 'Profesional Certificado en Revit Architecture (2018)' },
      { en: 'Winner — Pedestrian Bridge Design Contest, Andromeda Beach Club, Pedasí (2017)', es: 'Ganador — Concurso de Diseño de Puente Peatonal, Andromeda Beach Club, Pedasí (2017)' },
      { en: 'Urban Regeneration through Public Space Projects workshop, Fundació Enric Miralles (2015)', es: 'Taller de Regeneración Urbana mediante Proyectos de Espacio Público, Fundació Enric Miralles (2015)' },
      { en: 'Ergonomics Applied to the Office & Integral Design training, FURSYS (2011)', es: 'Capacitación en Ergonomía Aplicada a la Oficina y Diseño Integral, FURSYS (2011)' },
    ],

    toolGroups: [
      { label: { en: 'BIM / CAD / VDC', es: 'BIM / CAD / VDC' }, items: ['Autodesk Revit Suite', 'AutoCAD', 'Civil 3D', 'Bentley OpenBuildings Designer', 'SketchUp'] },
      { label: { en: 'GIS / Survey', es: 'SIG / Topografía' }, items: ['Esri ArcGIS', 'Bentley MicroStation', 'Leica Total Station', 'Trimble GPS'] },
      { label: { en: 'Design / Graphics / Mgmt', es: 'Diseño / Gráficos / Gestión' }, items: ['Adobe Photoshop', 'Adobe Illustrator', 'CorelDRAW', 'MS Project', 'MS Office'] },
      { label: { en: 'Programming', es: 'Programación' }, items: ['Python', 'JavaScript'] },
    ],

    memberships: [
      { en: 'Panamanian Society of Engineers and Architects (SPIA)', es: 'Sociedad Panameña de Ingenieros y Arquitectos (SPIA)' },
      { en: 'Panamanian Association of Architecture Students (APEA)', es: 'Asociación Panameña de Estudiantes de Arquitectura (APEA)' },
    ],

    portfolio: [
      { name: 'Panorama Bellagio', location: 'Multiplaza Pacific, Panama', type: { en: '360° architectural visualization', es: 'Visualización arquitectónica 360°' }, icon: 'Compass', tag: { en: 'Commercial', es: 'Comercial' } },
      { name: 'Jesús Alra Studio', location: 'Obarrio, Panama', type: { en: '360° interior visualization', es: 'Visualización interior 360°' }, icon: 'Compass', tag: { en: 'Interior', es: 'Interior' } },
      { name: 'Guayaquil–Durán Cable Car', location: 'Ecuador', type: { en: 'Urban infrastructure video', es: 'Video de infraestructura urbana' }, icon: 'PlayCircle', tag: { en: 'Infrastructure', es: 'Infraestructura' } },
      { name: 'City of Health Hospital', location: 'Panama', type: { en: 'BIM coordination & CDE', es: 'Coordinación BIM y CDE' }, icon: 'HardHat', tag: { en: 'Healthcare', es: 'Salud' } },
      { name: 'Tocumen Airport Expansion', location: 'Panama', type: { en: 'MEP coordination & as-builts', es: 'Coordinación MEP y as-builts' }, icon: 'Map', tag: { en: 'Airport', es: 'Aeropuerto' } },
      { name: 'Duty-Free Retail Rollout', location: 'LATAM & Caribbean', type: { en: 'Design & rollout coordination', es: 'Diseño y coordinación de despliegue' }, icon: 'Box', tag: { en: 'Retail', es: 'Retail' } },
    ],

    services: [
      { key: 'wordpress', name: 'WordPress', port: 8095, icon: 'Globe', exposure: 'public',
        desc: { en: 'Website / CV / project portal', es: 'Sitio web / CV / portal de proyectos' } },
      { key: 'redmine', name: 'Redmine', port: 8050, icon: 'HardHat', exposure: 'private',
        desc: { en: 'Construction PM · RFI · Gantt · wiki', es: 'Gestión de obra · RFI · Gantt · wiki' } },
      { key: 'kanboard', name: 'Kanboard', port: 8060, icon: 'Layout', exposure: 'private',
        desc: { en: 'Visual site board · punch list', es: 'Tablero de obra · lista de pendientes' } },
      { key: 'dolibarr', name: 'Dolibarr', port: 8070, icon: 'Receipt', exposure: 'private',
        desc: { en: 'ERP · CRM · quotes · invoices', es: 'ERP · CRM · cotizaciones · facturas' } },
      { key: 'panamacompra', name: 'PanamaCompra Monitor', port: 8766, icon: 'Calendar', exposure: 'private',
        desc: { en: 'Opportunities monitor · alerts · calendar', es: 'Monitor de oportunidades · alertas · calendario' } },
    ],
  };

  const T = {
    nav: { about: { en: 'About', es: 'Perfil' }, experience: { en: 'Experience', es: 'Experiencia' }, work: { en: 'Portfolio', es: 'Portafolio' }, tools: { en: 'Tools', es: 'Herramientas' }, contact: { en: 'Contact', es: 'Contacto' } },
    signin: { en: 'Sign in', es: 'Iniciar sesión' },
    downloadCv: { en: 'Download CV', es: 'Descargar CV' },
    viewWork: { en: 'View portfolio', es: 'Ver portafolio' },
    openPortal: { en: 'Tools Portal', es: 'Portal de Herramientas' },
    clientArea: { en: 'Client area', es: 'Área de clientes' },
    myTools: { en: 'My tools', es: 'Mis herramientas' },
    accessLabel: { en: 'Access', es: 'Acceso' },
    accessTitle: { en: 'Two ways in', es: 'Dos formas de entrar' },
    clientAreaIntro: { en: 'If you are a client, track your project progress, review designs, comment on the plans and see every invoice.', es: 'Si eres cliente, sigue el avance de tu proyecto, revisa diseños, comenta los planos y ve cada factura.' },
    toolsAccessIntro: { en: 'My self-hosted stack — PM, site board and ERP behind Tailscale. For my own operations.', es: 'Mi stack autoalojado — gestión, tablero de obra y ERP detrás de Tailscale. Para mi operación.' },
    enterClient: { en: 'Enter client area', es: 'Entrar al área de clientes' },
    summaryLabel: { en: 'Professional summary', es: 'Resumen profesional' },
    compLabel: { en: 'Core competencies', es: 'Competencias clave' },
    compTitle: { en: 'What I do', es: 'Lo que hago' },
    expLabel: { en: 'Professional experience', es: 'Experiencia profesional' },
    expTitle: { en: '15+ years, end to end', es: '15+ años, de principio a fin' },
    eduLabel: { en: 'Education', es: 'Formación' },
    certLabel: { en: 'Certifications & awards', es: 'Certificaciones y premios' },
    toolsLabel: { en: 'Technical tools', es: 'Herramientas técnicas' },
    toolsTitle: { en: 'Software & survey stack', es: 'Software y equipo topográfico' },
    workLabel: { en: 'Selected portfolio', es: 'Portafolio seleccionado' },
    workTitle: { en: 'Selected projects', es: 'Proyectos seleccionados' },
    portalLabel: { en: 'Self-hosted stack', es: 'Stack autoalojado' },
    portalTitle: { en: 'Project tools', es: 'Herramientas de proyecto' },
    portalIntro: { en: 'Every project is managed on infrastructure I control — PM, site board, and ERP run on-prem behind Tailscale. Sign in to reach the portal.', es: 'Cada proyecto se gestiona en infraestructura que controlo — gestión, tablero de obra y ERP corren on-prem detrás de Tailscale. Inicia sesión para acceder al portal.' },
    membersLabel: { en: 'Memberships', es: 'Afiliaciones' },
    ctaTitle: { en: "Let's build something", es: 'Construyamos algo' },
    ctaBody: { en: 'Design-build, BIM coordination, permitting or public bids — tell me about the scope and timeline. I reply within two working days.', es: 'Diseño-construcción, coordinación BIM, permisos o licitaciones — cuéntame el alcance y el plazo. Respondo en dos días hábiles.' },
    emailMe: { en: 'Email me', es: 'Escríbeme' },
    callMe: { en: 'Call', es: 'Llamar' },
    licenseLabel: { en: 'Panama license', es: 'Licencia Panamá' },
    public: { en: 'Public', es: 'Público' },
    private: { en: 'Private', es: 'Privado' },
    footerNote: { en: 'Built & hosted in-house', es: 'Construido y alojado in-house' },
    // login page
    loginTitle: { en: 'Sign in', es: 'Iniciar sesión' },
    loginIntro: { en: 'Access to the ARL-89 tools portal. Use LAN inside the network; switch to Tailscale from outside when your device is on the tailnet.', es: 'Acceso al portal de herramientas ARL-89. Usa LAN dentro de la red; cambia a Tailscale desde fuera cuando tu dispositivo esté en el tailnet.' },
    userLabel: { en: 'Username', es: 'Usuario' },
    passLabel: { en: 'Password', es: 'Contraseña' },
    remember: { en: 'Keep me signed in', es: 'Mantener sesión iniciada' },
    signInBtn: { en: 'Sign in to portal', es: 'Entrar al portal' },
    backHome: { en: 'Back to site', es: 'Volver al sitio' },
    accessVia: { en: 'Access network', es: 'Red de acceso' },
    needAccess: { en: 'Need access? Contact the site office.', es: '¿Necesitas acceso? Contacta la oficina de obra.' },
    welcome: { en: 'Signed in', es: 'Sesión iniciada' },
    portalHeading: { en: 'Tools Portal', es: 'Portal de Herramientas' },
    open: { en: 'Open', es: 'Abrir' },
    signOut: { en: 'Sign out', es: 'Cerrar sesión' },
    servicesUp: { en: 'services up', es: 'servicios activos' },
    // admin / access control
    adminBadge: { en: 'Administrator', es: 'Administrador' },
    tabTools: { en: 'Tools', es: 'Herramientas' },
    tabAccess: { en: 'Client access', es: 'Acceso del cliente' },
    accessHeading: { en: 'Client dashboard access', es: 'Acceso al panel del cliente' },
    accessLead: { en: 'One administrator sign-in unlocks every tool below — no separate login per service. Use these switches to control exactly what your client sees in their portal.', es: 'Un solo inicio de sesión de administrador desbloquea todas las herramientas — sin usuario y contraseña por separado en cada una. Usa estos interruptores para controlar exactamente qué ve tu cliente en su portal.' },
    dashSections: { en: 'Dashboard sections', es: 'Secciones del panel' },
    projectTabsLabel: { en: 'Project detail tabs', es: 'Pestañas del proyecto' },
    savedHint: { en: 'Saved — applies next time the client opens their portal.', es: 'Guardado — se aplica la próxima vez que el cliente abra su portal.' },
    tabUsers: { en: 'Users', es: 'Usuarios' },
    invalidLogin: { en: 'Wrong username or password.', es: 'Usuario o contraseña incorrectos.' },
    ownerRole: { en: 'Owner', es: 'Propietario' },
    managerRole: { en: 'Manager', es: 'Gerente' },
    usersHeading: { en: 'Users & access levels', es: 'Usuarios y niveles de acceso' },
    usersLead: { en: 'The owner controls which tools and admin panels each teammate can reach. Managers sign in with their own username and password.', es: 'El propietario controla qué herramientas y paneles puede alcanzar cada persona. Los gerentes inician sesión con su propio usuario y contraseña.' },
    allowedTools: { en: 'Allowed tools', es: 'Herramientas permitidas' },
    canManageAccessLabel: { en: 'Can edit client dashboard access', es: 'Puede editar el acceso del panel del cliente' },
    addUser: { en: 'Add user', es: 'Agregar usuario' },
    userExists: { en: 'That username already exists.', es: 'Ese usuario ya existe.' },
    needUserPass: { en: 'Username and password required.', es: 'Usuario y contraseña requeridos.' },
    noToolsNote: { en: 'No tools assigned yet — pick at least one below.', es: 'Sin herramientas asignadas — elige al menos una abajo.' },
  };

  window.CV = CV;
  window.T = T;
})();
