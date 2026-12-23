import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AppLayout from './assets/components/AppLayout';
import ProtectedRoute from './assets/components/ProtectedRoute';
import Home from './pages/home/Home';
import AuthPage from './pages/auth/AuthPage';
import TemplateGallery from './pages/templateGallery/TemplateGallery';
import Account from './pages/account/Account';
import EditorPage from './pages/editor/EditorPage';

export default function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route element={<AppLayout />}>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<AuthPage key="login" mode="login" />} />
                        <Route path="/register" element={<AuthPage key="register" mode="register" />} />
                        <Route path="/templates" element={<TemplateGallery />} />
                        <Route path="/account" element={<ProtectedRoute><Account /></ProtectedRoute>} />
                    </Route>
                    <Route path="/editor/:id" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
                    <Route path="/editor/new/:templateKey" element={<ProtectedRoute><EditorPage /></ProtectedRoute>} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}
