import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import http from '../api/http';
import Layout from '../components/Layout';

export default function EventManagePage() {
  const { id } = useParams();
  const [event, setEvent] = useState(null);
  const [registrations, setRegistrations] = useState([]);
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const load = async () => {
    try {
      const [eventResponse, registrationResponse] = await Promise.all([
        http.get(`/events/${id}`), http.get(`/events/${id}/registrations`)
      ]);
      setEvent(eventResponse.data.event);
      setRegistrations(registrationResponse.data.registrations);
    } catch (err) { setError(err.response?.data?.message || 'Unable to load event'); }
  };
  useEffect(() => { load(); }, [id]);

  const closeRegistrations = async () => {
    try { const { data } = await http.patch(`/events/${id}`, { isClosed: true }); setEvent(data.event); }
    catch (err) { setError(err.response?.data?.message || 'Unable to close registrations'); }
  };
  const exportCsv = async () => {
    const response = await http.get(`/events/${id}/registrations/export`, { responseType: 'blob' });
    const url = URL.createObjectURL(response.data);
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'participants.csv'; anchor.click();
    URL.revokeObjectURL(url);
  };
  const filtered = registrations.filter((item) => JSON.stringify(item.responses).toLowerCase().includes(search.toLowerCase()));

  if (!event && !error) return <Layout><p>Loading event…</p></Layout>;
  return <Layout>
    {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
    {event && <>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-sm font-semibold text-indigo-600">EVENT MANAGEMENT</p><h1 className="mt-1 text-3xl font-bold">{event.name}</h1><p className="mt-1 text-slate-500">{new Date(event.date).toLocaleDateString()} · {event.venue || event.mode}</p></div><div className="flex gap-2"><Link className="btn-secondary" to={`/event/${event.slug}`} target="_blank">Public page</Link><button className="btn-secondary" onClick={closeRegistrations}>Close registrations</button></div></div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="card p-5"><p className="text-sm text-slate-500">Total registrations</p><p className="mt-1 text-3xl font-bold">{registrations.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Ticket categories</p><p className="mt-1 text-3xl font-bold">{event.ticketCategories.length}</p></div>
        <div className="card p-5"><p className="text-sm text-slate-500">Status</p><p className="mt-1 text-xl font-bold">{event.isClosed ? 'Closed' : event.isPublished ? 'Published' : 'Draft'}</p></div>
      </div>
      <section className="card mt-6 p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Participants</h2><div className="flex gap-2"><input className="field max-w-xs" placeholder="Search participants…" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="btn-primary" onClick={exportCsv}>Export CSV</button></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-3">Registration ID</th><th className="p-3">Participant</th><th className="p-3">Email</th><th className="p-3">Ticket</th><th className="p-3">Date</th></tr></thead><tbody>{filtered.map((item) => <tr className="border-t" key={item._id}><td className="p-3 font-mono text-xs">{item.registrationId}</td><td className="p-3">{item.responses?.fullName || item.responses?.name || '—'}</td><td className="p-3">{item.responses?.email || '—'}</td><td className="p-3">{item.ticketCategory.name}</td><td className="p-3">{new Date(item.createdAt).toLocaleDateString()}</td></tr>)}</tbody></table></div>
        {filtered.length === 0 && <p className="py-8 text-center text-slate-500">No participants found.</p>}
      </section>
      <section className="card mt-6 p-6"><h2 className="mb-3 text-lg font-bold">Public landing page content</h2>{event.sections.filter((s) => s.visible).map((section, i) => <div className="border-t py-3" key={i}><h3 className="font-semibold">{section.title}</h3><p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">{section.content}</p></div>)}</section>
    </>}
  </Layout>;
}
