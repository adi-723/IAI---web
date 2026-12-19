const en = {

    sidebar: {
        administration: "Administration",
        dashboard: "Dashboard",
        investigators: "Researchers",
        papers: "Papers",
        news: "News",
        research: "Research",
        users: "Users",
        patents: "Patents",
        exit: "Exit panel"
    },

    topbar: {
        title: "Administration Panel",
        administrator: "Administrator",
        account: "Administrative account"
    },

    dashboard: {
        label: "ADMINISTRATION PANEL",
        title: "Dashboard",
        welcome: "Welcome to the IAI administration panel. From here you can manage the site's content.",

        summary: "Summary",
        summaryDescription: "Current status of the site's content.",

        researchers: "Researchers",
        researchersRegistered: "Registered researchers",

        papers: "Papers",
        papersRegistered: "Registered publications",

        news: "News",
        newsPublished: "Published news",

        quickActions: "Quick actions",
        quickActionsDescription: "Quickly access the main functions.",

        addResearcher: "Add researcher",
        addResearcherDescription: "Register a new researcher",

        addPaper: "Add paper",
        addPaperDescription: "Register a new publication",

        createNews: "Create news",
        createNewsDescription: "Publish a new news article"
    },

    investigators: {
        title: "Researchers",
        description: "Manage the researchers belonging to the Institute.",
        add: "Add researcher",

        name: "Name",
        degree: "Academic degree",
        area: "Area",
        status: "Status",
        actions: "Actions",

        active: "Active",
        edit: "Edit",
        delete: "Delete"
    },

    papers: {

        title: "Papers",

        description: "Manage the Institute's scientific publications.",

        add: "Add paper",

        titleColumn: "Title",

        researchers: "Researchers",

        year: "Year",

        status: "Status",

        actions: "Actions",

        published: "Published",

        edit: "Edit",

        delete: "Delete",


        // PDF upload

        uploadDescription:
            "Select the publication PDF. The paper information will be analyzed automatically.",

        pdfFile:
            "PDF file",

        pdfHelp:
            "Only PDF files up to 20 MB are allowed.",

        selectedFile:
            "Selected file:",

        requiredPdf:
            "You must select a PDF file.",

        invalidPdf:
            "The selected file must be a PDF.",

        pdfTooLarge:
            "The PDF cannot exceed 20 MB.",

        upload:
            "Upload PDF",

        uploading:
            "Uploading PDF...",

        uploadSuccess:
            "PDF uploaded successfully.",

        uploadError:
            "The PDF could not be uploaded.",

        cancel:
            "Cancel"

    },

    news: {
        title: "News",
        description: "Manage the Institute's news and updates.",
        add: "Add news",

        titleColumn: "Title",
        date: "Date",
        status: "Status",
        actions: "Actions",
        published: "Published",
        scheduled: "Scheduled",
        edit: "Edit",
        delete: "Delete",

        newNews: "New article",
        editNews: "Edit article",
        currentLanguageDescription: "Write the news article in the current language.",

        generalInformation: "General information",

        image: "Image",
        searchImage: "Browse image",
        imageHelp: "You can enter a path manually or select an image from your PC.",

        publishDate: "Publication date",

        content: "Content",

        currentLanguage: "Current language",
        otherLanguageNotice: "The version in the other language will be generated automatically.",

        titleField: "News",
        summary: "Summary",
        contentField: "Content",

        cancel: "Cancel",
        saveNews: "Save article",

        uploadingImage: "Uploading image...",

        noNews: "No news articles registered.",
        editComingSoon: "Editing will be implemented later.",

        confirmDelete: "Are you sure you want to delete this article?",

        loading: "Loading news...",

        loadError: "The news could not be loaded.",

        invalidImage: "Please select an image file.",

        uploadError: "The image could not be uploaded.",

        requiredTitle: "You must enter a title.",

        requiredSummary: "You must enter a summary.",

        requiredContent: "You must enter the content.",

        requiredDate: "You must select a date.",

        createError: "The news article could not be created.",

        createdSuccess: "News article created successfully.",

        confirmDelete: "Are you sure you want to delete this news article?",

        deleteError: "The news article could not be deleted.",

        deletedSuccess: "News article deleted successfully.",

        noDate: "No date",

        published: "Published",

        scheduled: "Scheduled",

        fileSelected: "Selected file:",

        otherLanguageNotice: "The version in the other language will be generated automatically."
    },

    research: {
        title: "Research",
        description: "Manage the Institute's research lines.",
        add: "Add research",

        name: "Name",
        researchers: "Researchers",
        papers: "Papers",
        status: "Status",
        actions: "Actions",

        active: "Active",
        edit: "Edit",
        delete: "Delete"
    },

    users: {
        title: "Users",
        description: "Manage accounts with administrative access.",
        add: "Add user",

        name: "Name",
        email: "Email",
        role: "Role",
        status: "Status",
        actions: "Actions",

        administrator: "Administrator",
        active: "Active",
        edit: "Edit",
        delete: "Delete"
    },

    login: {
        back: "Back to home",
        title: "Institutional Login",
        description: "Institute for Advanced Research",

        email: "Email address",
        emailPlaceholder: "admin@academicos.uta.cl",

        password: "Password",

        submit: "Sign in",
        loading: "Signing in...",

        errors: {
            invalidCredentials: "Incorrect email or password.",
            disabledAccount: "This account is disabled.",
            verifyEmail: "You must verify your institutional email.",
            unauthorizedRole: "This account role is not authorized."
        }
    }

};

export default en;