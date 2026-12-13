import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import http from '../api/http';
import Layout from '../components/Layout';

const Detail = ({ label, value }) => (
  <div className="rounded-xl border border-slate-100 p-3">
    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">{label}</p>
    <p className="mt-1 text-sm font-medium text-slate-800">{value || '—'}</p>
  </div>
);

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

  const togglePublish = async () => {
    try { const { data } = await http.patch(`/events/${id}/publish`, { isPublished: !event.isPublished }); setEvent(data.event); }
    catch (err) { setError(err.response?.data?.message || 'Unable to update publishing status'); }
  };
  const closeRegistrations = async () => {
    try { const { data } = await http.patch(`/events/${id}`, { isClosed: !event.isClosed }); setEvent(data.event); }
    catch (err) { setError(err.response?.data?.message || 'Unable to update registration status'); }
  };
  const deleteEvent = async () => {
    if (!window.confirm(`Delete "${event.name}" and all its registrations? This cannot be undone.`)) return;
    try { await http.delete(`/events/${id}`); window.location.href = '/events'; }
    catch (err) { setError(err.response?.data?.message || 'Unable to delete event'); }
  };
  const deleteRegistration = async (item) => {
    if (!window.confirm(`Delete registration ${item.registrationId}?`)) return;
    try { await http.delete(`/events/${id}/registrations/${item._id}`); load(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to delete registration'); }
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
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm font-semibold text-indigo-600">EVENT DETAILS</p>
          <h1 className="mt-1 text-3xl font-bold">{event.name}</h1>
          <p className="mt-1 text-slate-500">{new Date(event.date).toLocaleDateString()} · {event.category}</p>
          <div className="mt-2 flex flex-wrap gap-2">
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${event.isPublished ? 'bg-green-50 text-green-700' : 'bg-amber-50 text-amber-700'}`}>{event.isPublished ? 'Published' : 'Draft'}</span>
            {event.isClosed && <span className="rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-700">Registrations closed</span>}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link className="btn-secondary rounded-lg border border-slate-300" to={`/events/${event._id}/edit`}>Edit details</Link>
          <button className="btn-secondary rounded-lg border border-slate-300" onClick={togglePublish}>{event.isPublished ? 'Unpublish' : 'Publish'}</button>
          <button className="btn-secondary rounded-lg border border-slate-300" onClick={closeRegistrations}>{event.isClosed ? 'Reopen registrations' : 'Close registrations'}</button>
          <Link className="btn-secondary rounded-lg border border-slate-300" to={`/event/${event.slug}`} target="_blank">Public page</Link>
          <button className="btn-secondary rounded-lg border-slate-300 text-sm font-semibold text-red-600" onClick={deleteEvent}>Delete event</button>
        </div>
      </div>

      {(event.banner || event.logo) && <div className="card mb-6 flex items-center gap-4 overflow-hidden p-4">
        {event.banner && <img src={event.banner} alt="Banner" className="h-24 w-full rounded-lg object-cover" />}
        {event.logo && <img src={event.logo} alt="Logo" className="h-16 w-16 rounded-lg object-cover" />}
      </div>}

      <section className="card p-6">
        <h2 className="mb-4 text-lg font-bold">Event information</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Detail label="Date" value={new Date(event.date).toLocaleDateString()} />
          <Detail label="Time" value={event.startTime || event.endTime ? `${event.startTime || '—'} – ${event.endTime || '—'}` : '—'} />
          <Detail label="Venue" value={event.venue} />
          <Detail label="Mode" value={event.mode === 'online' ? 'Online' : 'Offline'} />
          <Detail label="Category" value={event.category} />
          <Detail label="Organizer" value={event.organizerName} />
          <Detail label="Contact email" value={event.contactEmail} />
          <Detail label="Max registrations" value={event.maxRegistrations > 0 ? event.maxRegistrations : 'Unlimited'} />
        </div>
        {event.description && <div className="mt-4"><p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Description</p><p className="mt-1 whitespace-pre-wrap text-sm text-slate-700">{event.description}</p></div>}
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500">
          <span>Theme color: <span className="inline-block h-3 w-3 rounded-full align-middle" style={{ backgroundColor: event.theme?.primaryColor || '#4f46e5' }}></span> {event.theme?.primaryColor}</span>
          <span>Font: {event.theme?.font}</span>
          <span>Slug: /event/{event.slug}</span>
        </div>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <section className="card p-6">
          <h2 className="mb-4 text-lg font-bold">Ticket categories</h2>
          {event.ticketCategories.length === 0 ? <p className="text-sm text-slate-500">No ticket categories.</p> :
            <div className="space-y-3">{event.ticketCategories.map((ticket) => {
              const sold = registrations.filter((r) => String(r.ticketCategory?.id) === String(ticket._id)).length;
              return <div key={ticket._id} className="rounded-xl border border-slate-100 p-4">
                <div className="flex items-center justify-between"><p className="font-semibold">{ticket.name}</p><span className="text-sm text-slate-500">{sold} / {ticket.quantity} registered</span></div>
                {ticket.description && <p className="mt-1 text-sm text-slate-500">{ticket.description}</p>}
              </div>;
            })}</div>}
        </section>
        <section className="card p-6">
          <h2 className="mb-4 text-lg font-bold">Registration form fields</h2>
          {event.formFields.length === 0 ? <p className="text-sm text-slate-500">No form fields.</p> :
            <div className="flex flex-wrap gap-2">{event.formFields.map((field) => <span key={field.key} className="rounded-full bg-slate-100 px-3 py-1 text-sm">{field.label}{field.required ? ' *' : ''} <span className="text-slate-400">({field.type})</span></span>)}</div>}
        </section>
      </div>

      <section className="card mt-6 p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><h2 className="text-lg font-bold">Participants ({registrations.length})</h2><div className="flex gap-2"><input className="field max-w-xs" placeholder="Search participants…" value={search} onChange={(e) => setSearch(e.target.value)} /><button className="btn-primary" onClick={exportCsv}>Export CSV</button></div></div>
        <div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-slate-50 text-slate-500"><tr><th className="p-3">Registration ID</th><th className="p-3">Participant</th><th className="p-3">Email</th><th className="p-3">Ticket</th><th className="p-3">Date</th><th className="p-3"></th></tr></thead><tbody>{filtered.map((item) => <tr className="border-t" key={item._id}><td className="p-3 font-mono text-xs">{item.registrationId}</td><td className="p-3">{item.responses?.fullName || item.responses?.name || '—'}</td><td className="p-3">{item.responses?.email || '—'}</td><td className="p-3">{item.ticketCategory.name}</td><td className="p-3">{new Date(item.createdAt).toLocaleDateString()}</td><td className="p-3"><button className="text-sm font-semibold text-red-600" onClick={() => deleteRegistration(item)}>Delete</button></td></tr>)}</tbody></table></div>
        {filtered.length === 0 && <p className="py-8 text-center text-slate-500">No participants found.</p>}
      </section>
    </>}
  </Layout>;
}
