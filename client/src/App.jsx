import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import EventFormPage from './pages/EventFormPage';
import EventsPage from './pages/EventsPage';
import EventManagePage from './pages/EventManagePage';
import PublicEventPage from './pages/PublicEventPage';

export default function App() {
  return <Routes>
    <Route path="/" element={<Navigate to="/dashboard" replace />} />
    <Route path="/login" element={<AuthPage mode="login" />} />
    <Route path="/register" element={<AuthPage mode="register" />} />
    <Route path="/event/:slug" element={<PublicEventPage />} />
    <Route element={<ProtectedRoute />}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/new" element={<EventFormPage />} />
      <Route path="/events/:id/edit" element={<EventFormPage />} />
      <Route path="/events/:id" element={<EventManagePage />} />
    </Route>
    <Route path="*" element={<Navigate to="/dashboard" replace />} />
  </Routes>;
}
