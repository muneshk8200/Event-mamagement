import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import http from '../api/http';
import Layout from '../components/Layout';

export default function EventsPage() {
  const [events, setEvents] = useState([]);
  const [error, setError] = useState('');
  const load = () => http.get('/events').then(({ data }) => setEvents(data.events)).catch((err) => setError(err.response?.data?.message || 'Unable to load events'));
  useEffect(() => { load(); }, []);

  const publish = async (event) => {
    try { await http.patch(`/events/${event._id}/publish`, { isPublished: !event.isPublished }); load(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to update publishing status'); }
  };

  const remove = async (event) => {
    if (!window.confirm(`Delete "${event.name}" and all its registrations? This cannot be undone.`)) return;
    try { await http.delete(`/events/${event._id}`); load(); }
    catch (err) { setError(err.response?.data?.message || 'Unable to delete event'); }
  };

  return <Layout>
    
    {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
    <div className="grid gap-4 md:grid-cols-2">
      {events.map((event) => <article className="card p-5" key={event._id}>
        <div className="flex items-start justify-between gap-3"><div><h2 className="font-bold">{event.name}</h2><p className="mt-1 text-sm text-slate-500">{new Date(event.date).toLocaleDateString()} · {event.category}</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs">{event.isPublished ? 'Published' : 'Draft'}</span></div>
        <p className="my-4 line-clamp-2 text-sm text-slate-600">{event.description || 'No description added.'}</p>
        <div className="flex flex-wrap gap-2"><Link className="btn-secondary text-sm" to={`/events/${event._id}`}>Manage</Link><Link className="btn-secondary text-sm" to={`/events/${event._id}/edit`}>Edit</Link><button className="btn-secondary text-sm" onClick={() => publish(event)}>{event.isPublished ? 'Unpublish' : 'Publish'}</button>{event.isPublished && <Link className="btn-secondary text-sm" target="_blank" to={`/event/${event.slug}`}>View public page</Link>}<button className="text-sm font-semibold text-red-600" onClick={() => remove(event)}>Delete</button></div>
      </article>)}
      {events.length === 0 && <div className="card p-8 text-center text-slate-500">No events created yet.</div>}
    </div>
  </Layout>;
}
