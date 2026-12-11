import { Routes, Route, Link } from 'react-router-dom';
import { ProtectedRoute, OrgLayout } from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Events from './pages/Events';
import CreateEvent from './pages/CreateEvent';
import EventManage from './pages/event/EventManage';
import OrgSettings from './pages/OrgSettings';
import PublicEvent from './pages/PublicEvent';
import TicketPage from './pages/TicketPage';
import Admin from './pages/Admin';

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-black text-brand-600">404</p>
      <h1 className="mt-3 text-2xl font-bold text-slate-900">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6">Back home</Link>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/event/:slug" element={<PublicEvent />} />
      <Route path="/ticket/:registrationId" element={<TicketPage />} />

      <Route element={<ProtectedRoute role="org" />}>
        <Route path="/app" element={<OrgLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="events" element={<Events />} />
          <Route path="events/new" element={<CreateEvent />} />
          <Route path="events/:id" element={<EventManage />} />
          <Route path="settings" element={<OrgSettings />} />
        </Route>
      </Route>

      <Route element={<ProtectedRoute role="admin" />}>
        <Route path="/admin" element={<Admin />} />
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
