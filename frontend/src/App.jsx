import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import LandingPage      from './pages/LandingPage';
import LoginPage        from './pages/LoginPage';
import SignupPage       from './pages/SignupPage';
import DashboardPage    from './pages/DashboardPage';
import ProtectedRoute   from './components/ProtectedRoute';
import FeaturesPage     from './pages/FeaturesPage';
import PricingPage      from './pages/PricingPage';
import IntegrationsPage from './pages/IntegrationsPage';
import ChangelogPage    from './pages/ChangelogPage';
import DocsPage         from './pages/DocsPage';
import APIPage          from './pages/APIPage';
import GuidesPage       from './pages/GuidesPage';
import BlogPage         from './pages/BlogPage';
import AboutPage        from './pages/AboutPage';
import ContactPage      from './pages/ContactPage';
import ReportsPage from './pages/ReportsPage';
import { AuthProvider } from './context/AuthContext';
// ...
<AuthProvider>
  <App />
</AuthProvider>
const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 10000 } },
});

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <Routes>
          <Route path="/"             element={<LandingPage />} />
          <Route path="/login"        element={<LoginPage />} />
          <Route path="/signup"       element={<SignupPage />} />
          <Route path="/dashboard"    element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
          <Route path="/features"     element={<FeaturesPage />} />
          <Route path="/pricing"      element={<PricingPage />} />
          <Route path="/integrations" element={<IntegrationsPage />} />
          <Route path="/changelog"    element={<ChangelogPage />} />
          <Route path="/docs"         element={<DocsPage />} />
          <Route path="/api"          element={<APIPage />} />
          <Route path="/guides"       element={<GuidesPage />} />
          <Route path="/blog"         element={<BlogPage />} />
          <Route path="/about"        element={<AboutPage />} />
          <Route path="/contact"      element={<ContactPage />} />
          <Route path="/reports" element={<ReportsPage />} />
          <Route path="*"             element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </QueryClientProvider>
  );
}