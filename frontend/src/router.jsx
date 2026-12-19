import { BrowserRouter, Routes, Route } from "react-router-dom";

// Páginas públicas
import Home from "./pages/Home";
import NewsDetail from "./pages/NewsDetail";
import ResearchGroups from "./pages/ResearchGroups";
import Papers from "./pages/Papers";
import Investigators from "./pages/Investigators";
import InvestigatorProfile from "./pages/InvestigatorProfile";
import News from "./pages/News";
import Contact from "./pages/Contact";
import PaperProfile from "./pages/PaperProfile";
import Patents from "./pages/Patents";
import PatentProfile from "./pages/PatentProfile";

// Páginas administrativas
import Dashboard from "./admin/pages/Dashboard";
import Login from "./admin/pages/Login";
import AdminInvestigators from "./admin/pages/Investigators";
import AdminPapers from "./admin/pages/Papers";
import AdminNews from "./admin/pages/News";
import AdminResearchGroups from "./admin/pages/ResearchGroups";
import Users from "./admin/pages/Users";
import AdminPatents from "./admin/pages/Patents";

// Autenticación y protección
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";

// Idioma del administrador
import { AdminLanguageProvider } from "./admin/context/AdminLanguageContext";

// Cambio obligatorio de contraseña
import ChangePassword from "./admin/pages/ChangePassword";


function AdminLanguageLayout() {

    return (

        <AdminLanguageProvider>

            <Routes>

                {/* LOGIN */}

                <Route
                    path="/login"
                    element={<Login />}
                />


                {/* CAMBIAR CONTRASEÑA */}

                <Route
                    path="/cambiar-password"
                    element={
                        <ProtectedRoute>
                            <ChangePassword />
                        </ProtectedRoute>
                    }
                />


                {/* =====================================
                    RUTAS EXCLUSIVAS PARA ADMINISTRADORES
                ===================================== */}

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={["Administrador"]}
                        />
                    }
                >

                    <Route
                        path="/admin"
                        element={<Dashboard />}
                    />

                    <Route
                        path="/admin/investigators"
                        element={<AdminInvestigators />}
                    />

                    <Route
                        path="/admin/papers"
                        element={<AdminPapers />}
                    />

                    <Route
                        path="/admin/research-groups"
                        element={<AdminResearchGroups />}
                    />

                    <Route
                        path="/admin/users"
                        element={<Users />}
                    />

                </Route>


                {/* =====================================
                    RUTAS PARA ADMINISTRADORES E INVESTIGADORES
                ===================================== */}

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "Administrador",
                                "Investigador"
                            ]}
                        />
                    }
                >

                    <Route
                        path="/admin/patents"
                        element={<AdminPatents />}
                    />

                </Route>


                {/* =====================================
                    RUTAS PARA ADMINISTRADORES Y EDITORES
                ===================================== */}

                <Route
                    element={
                        <ProtectedRoute
                            allowedRoles={[
                                "Administrador",
                                "Editor"
                            ]}
                        />
                    }
                >

                    <Route
                        path="/admin/news"
                        element={<AdminNews />}
                    />

                </Route>

            </Routes>

        </AdminLanguageProvider>

    );

}


function AppRouter() {

    return (

        <BrowserRouter>

            <Routes>

                {/* PÁGINAS PÚBLICAS */}

                <Route
                    path="/"
                    element={<Home />}
                />

                <Route
                    path="/investigaciones"
                    element={<ResearchGroups />}
                />

                <Route
                    path="/papers"
                    element={<Papers />}
                />

                <Route
                    path="/papers/:slug"
                    element={<PaperProfile />}
                />

                <Route
                    path="/investigadores"
                    element={<Investigators />}
                />

                <Route
                    path="/investigadores/:id"
                    element={<InvestigatorProfile />}
                />

                <Route
                    path="/patentes"
                    element={<Patents />}
                />

                <Route
                    path="/patentes/:id"
                    element={<PatentProfile />}
                />

                <Route
                    path="/noticias"
                    element={<News />}
                />

                <Route
                    path="/noticias/:slug"
                    element={<NewsDetail />}
                />

                <Route
                    path="/contacto"
                    element={<Contact />}
                />


                {/* PANEL ADMINISTRATIVO */}

                <Route
                    path="/*"
                    element={<AdminLanguageLayout />}
                />

            </Routes>

        </BrowserRouter>

    );

}


export default AppRouter;