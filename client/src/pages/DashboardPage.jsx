import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck, CalendarDays, Users } from 'lucide-react';
import http from '../api/http';
import Layout from '../components/Layout';

const Stat = ({ label, value, icon: Icon }) => (
  <div className="card flex items-center gap-4 p-5">
    <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600"><Icon size={22} /></div>
    <div><p className="text-sm text-slate-500">{label}</p><p className="text-2xl font-bold">{value ?? '—'}</p></div>
  </div>
);

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { http.get('/events/dashboard').then(({ data }) => setData(data)).catch((err) => setError(err.response?.data?.message || 'Could not load dashboard')); }, []);

  return <Layout>
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div><p className="text-sm font-semibold text-indigo-600">OVERVIEW</p><h1 className="mt-1 text-3xl font-bold">Organization dashboard</h1><p className="mt-1 text-slate-500">Track your events and registrations.</p></div>
      <Link to="/events/new" className="btn-secondary rounded-lg border border-slate-300">+ Create new event</Link>
    </div>
    {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
    <div className="grid gap-4 md:grid-cols-3">
      <Stat label="Total events" value={data?.stats.totalEvents} icon={CalendarDays} />
      <Stat label="Active events" value={data?.stats.activeEvents} icon={CalendarCheck} />
      <Stat label="Total registrations" value={data?.stats.totalRegistrations} icon={Users} />
    </div>
    <section className="card mt-7 p-6">
      <div className="mb-4 flex items-center justify-between"><h2 className="text-lg font-bold">Upcoming events</h2><Link className="text-sm font-semibold text-indigo-600" to="/events">All events</Link></div>
      {!data ? <p className="text-slate-500">Loading events…</p> : data.upcomingEvents.length === 0 ? <p className="text-slate-500">No upcoming events yet. Create your first event.</p> :
        <div className="divide-y divide-slate-100">{data.upcomingEvents.map((event) => <div key={event._id} className="flex flex-wrap items-center justify-between gap-3 py-3">
          <div><p className="font-semibold">{event.name}</p><p className="text-sm text-slate-500">{new Date(event.date).toLocaleDateString()}</p></div>
          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${event.isPublished ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{event.isPublished ? 'Published' : 'Draft'}</span>
        </div>)}</div>}
    </section>
    <section className="card mt-5 p-6">
      <h2 className="mb-3 text-lg font-bold">Recent registrations</h2>
      {!data ? <p className="text-slate-500">Loading…</p> : data.recentRegistrations.length === 0 ? <p className="text-slate-500">No registrations yet.</p> :
        <div className="space-y-3">{data.recentRegistrations.map((item) => <div key={item._id} className="flex justify-between border-b border-slate-100 pb-3 text-sm">
          <span>{item.responses?.fullName || item.responses?.name || item.responses?.email || 'Participant'}</span><span className="text-slate-500">{item.eventId?.name || 'Event'}</span>
        </div>)}</div>}
    </section>
  </Layout>;
}
