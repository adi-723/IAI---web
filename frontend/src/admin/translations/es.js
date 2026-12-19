const es = {

    sidebar: {
        administration: "Administración",
        dashboard: "Dashboard",
        investigators: "Investigadores",
        papers: "Papers",
        news: "Noticias",
        research: "Investigaciones",
        users: "Usuarios",
        patents: "Patentes",
        exit: "Salir del panel"
    },

    topbar: {
        title: "Panel de Administración",
        administrator: "Administrador",
        account: "Cuenta administrativa"
    },

    dashboard: {
        label: "PANEL DE ADMINISTRACIÓN",
        title: "Dashboard",
        welcome: "Bienvenido al panel de administración del IAI. Desde aquí puedes gestionar el contenido del sitio.",

        summary: "Resumen",
        summaryDescription: "Estado actual del contenido del sitio.",

        researchers: "Investigadores",
        researchersRegistered: "Investigadores registrados",

        papers: "Papers",
        papersRegistered: "Publicaciones registradas",

        news: "Noticias",
        newsPublished: "Noticias publicadas",

        quickActions: "Acciones rápidas",
        quickActionsDescription: "Accede rápidamente a las principales funciones.",

        addResearcher: "Agregar investigador",
        addResearcherDescription: "Registrar un nuevo investigador",

        addPaper: "Agregar paper",
        addPaperDescription: "Registrar una nueva publicación",

        createNews: "Crear noticia",
        createNewsDescription: "Publicar una nueva noticia"
    },

    investigators: {
        title: "Investigadores",
        description: "Gestiona los investigadores pertenecientes al Instituto.",
        add: "Agregar investigador",

        name: "Nombre",
        degree: "Grado académico",
        area: "Área",
        status: "Estado",
        actions: "Acciones",

        active: "Activo",
        edit: "Editar",
        delete: "Eliminar"
    },

    papers: {

        title: "Papers",

        description: "Gestiona las publicaciones científicas del Instituto.",

        add: "Agregar paper",

        titleColumn: "Título",

        researchers: "Investigadores",

        year: "Año",

        status: "Estado",

        actions: "Acciones",

        published: "Publicado",

        edit: "Editar",

        delete: "Eliminar",


    // Subida de PDF

        uploadDescription:
            "Selecciona el PDF de la publicación. El sistema analizará automáticamente su información.",

        pdfFile:
            "Archivo PDF",

        pdfHelp:
            "Solo se permiten archivos PDF de hasta 20 MB.",

        selectedFile:
            "Archivo seleccionado:",

        requiredPdf:
            "Debes seleccionar un archivo PDF.",

        invalidPdf:
            "El archivo seleccionado debe ser un PDF.",

        pdfTooLarge:
            "El PDF no puede superar los 20 MB.",

        upload:
            "Subir PDF",

        uploading:
            "Subiendo PDF...",

        analysisSuccess:
            "El PDF fue analizado correctamente.",

        analysisError:
            "No se pudo analizar el PDF.",

        analyzing:
            "Analizando PDF con inteligencia artificial...",

        process:
            "Subir y analizar",

        analysisResult:
            "Información detectada",

        authors:
            "Autores",

        abstract:
            "Resumen",

        keywords:
            "Palabras clave",

        journal:
            "Revista",

        date:
            "Fecha de publicación",

        doi:
            "DOI",

        notAvailable:
            "No disponible",

        cancel:
            "Cancelar"

    },

    news: {
        title: "Noticias",
        description: "Gestiona las noticias y novedades del Instituto.",
        add: "Agregar noticia",

        // Tabla
        titleColumn: "Título",
        date: "Fecha",
        status: "Estado",
        actions: "Acciones",
        published: "Publicada",
        scheduled: "Programada",
        edit: "Editar",
        delete: "Eliminar",

        // Modal
        newNews: "Nueva noticia",
        editNews: "Editar noticia",
        currentLanguageDescription: "Escribe la noticia en el idioma actual.",

        generalInformation: "Información general",

        image: "Imagen",
        searchImage: "Buscar imagen",
        imageHelp: "Puedes escribir una ruta manualmente o seleccionar una imagen desde tu PC.",

        publishDate: "Fecha de publicación",

        content: "Contenido",

        currentLanguage: "Idioma actual",
        otherLanguageNotice: "La versión en el otro idioma será generada automáticamente.",

        title: "Noticias",
        summary: "Resumen",
        contentField: "Contenido",

        cancel: "Cancelar",
        saveNews: "Guardar noticia",

        uploadingImage: "Subiendo imagen...",

        noNews: "No hay noticias registradas.",
        editComingSoon: "La edición la implementaremos después.",

        confirmDelete: "¿Estás seguro de que deseas eliminar esta noticia?",

        loading: "Cargando noticias...",

        loadError: "No se pudieron cargar las noticias.",

        invalidImage: "Por favor selecciona un archivo de imagen.",

        uploadError: "No se pudo subir la imagen.",

        requiredTitle: "Debes ingresar un título.",

        requiredSummary: "Debes ingresar un resumen.",

        requiredContent: "Debes ingresar el contenido.",

        requiredDate: "Debes seleccionar una fecha.",

        createError: "No se pudo crear la noticia.",

        createdSuccess: "Noticia creada correctamente.",

        confirmDelete: "¿Estás seguro de que quieres eliminar esta noticia?",

        deleteError: "No se pudo eliminar la noticia.",

        deletedSuccess: "Noticia eliminada correctamente.",

        noDate: "Sin fecha",

        published: "Publicada",

        scheduled: "Programada",

        fileSelected: "Archivo seleccionado:",

        otherLanguageNotice: "La versión en el otro idioma será generada automáticamente."
    },

    research: {
        title: "Investigaciones",
        description: "Gestiona las líneas de investigación del Instituto.",
        add: "Agregar investigación",

        name: "Nombre",
        researchers: "Investigadores",
        papers: "Papers",
        status: "Estado",
        actions: "Acciones",

        active: "Activa",
        edit: "Editar",
        delete: "Eliminar"
    },

    users: {
        title: "Usuarios",
        description: "Gestiona las cuentas con acceso administrativo.",
        add: "Agregar usuario",

        name: "Nombre",
        email: "Correo",
        role: "Rol",
        status: "Estado",
        actions: "Acciones",

        administrator: "Administrador",
        active: "Activo",
        edit: "Editar",
        delete: "Eliminar"
    },

    login: {
        back: "Volver al inicio",
        title: "Acceso institucional",
        description: "Instituto de Alta Investigación",

        email: "Correo electrónico",
        emailPlaceholder: "admin@academicos.uta.cl",

        password: "Contraseña",

        submit: "Iniciar sesión",
        loading: "Ingresando...",

        errors: {
            invalidCredentials: "Correo o contraseña incorrectos.",
            disabledAccount: "Esta cuenta se encuentra deshabilitada.",
            verifyEmail: "Debes verificar tu correo institucional.",
            unauthorizedRole: "El rol de esta cuenta no está autorizado."
        }
    }

};

export default es;