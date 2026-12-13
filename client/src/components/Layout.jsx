import { Link, useNavigate } from 'react-router-dom';
import { CalendarDays, LogOut, PlusCircle } from 'lucide-react';

export default function Layout({ children }) {
  const navigate = useNavigate();
  const logout = () => {
    localStorage.removeItem('eventflow_token');
    navigate('/login');
  };

  return (
    <div className="min-h-screen">
      <header className="border-b border-slate-200 bg-white">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/dashboard" className="flex items-center gap-2 text-lg font-extrabold text-slate-900">
            <span className="rounded-lg bg-indigo-600 p-2 text-white"><CalendarDays size={18} /></span>
            EventFlow
          </Link>
          <nav className="flex items-center gap-3">
            <Link to="/events/new" className="btn-secondary rounded-lg border border-slate-300 text-sm"><PlusCircle size={16} className="mr-2" /> Create event</Link>
            <button onClick={logout} className="btn-secondary text-sm rounded-lg border border-slate-300"><LogOut size={16} className="mr-2" /> Logout</button>
          </nav>
        </div>
      </header>
      <main className="container-page py-8">{children}</main>
    </div>
  );
}
