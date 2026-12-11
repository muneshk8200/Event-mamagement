import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import http from '../api/http';

export default function PublicEventPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [ticketId, setTicketId] = useState('');
  const [responses, setResponses] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    http.get(`/public/events/${slug}`).then(({ data }) => {
      setData(data);
      if (data.tickets[0]) setTicketId(data.tickets[0]._id);
    }).catch((err) => setError(err.response?.data?.message || 'Event is unavailable'));
  }, [slug]);

  const submit = async (event) => {
    event.preventDefault(); setError(''); setSubmitting(true);
    try {
      const { data } = await http.post(`/public/events/${slug}/register`, { ticketCategoryId: ticketId, responses });
      setResult(data);
    } catch (err) { setError(err.response?.data?.message || 'Registration failed'); }
    finally { setSubmitting(false); }
  };

  if (error && !data) return <main className="container-page py-20 text-center"><h1 className="text-2xl font-bold">Event unavailable</h1><p className="mt-2 text-slate-500">{error}</p></main>;
  if (!data) return <main className="container-page py-20">Loading event…</main>;
  const { event: item, tickets } = data;

  if (result) return <main className="container-page py-20"><div className="card mx-auto max-w-xl p-8 text-center"><div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700">✓</div><h1 className="text-2xl font-bold">Registration confirmed</h1><p className="mt-2 text-slate-600">Your registration for {item.name} is successful.</p><p className="mt-5 rounded-xl bg-slate-50 p-4 font-mono text-lg">{result.registrationId}</p></div></main>;

  const remaining = tickets.reduce((sum, ticket) => sum + ticket.remaining, 0);
  return <main className="min-h-screen pb-16">
    <header className="bg-slate-950 py-16 text-white" style={{ borderBottom: `5px solid ${item.theme?.primaryColor || '#4f46e5'}` }}>
      <div className="container-page">
        <p className="text-sm font-semibold uppercase tracking-widest text-indigo-300">{item.category}</p>
        <h1 className="mt-3 max-w-3xl text-4xl font-extrabold md:text-5xl">{item.name}</h1>
        <p className="mt-4 max-w-2xl text-lg text-slate-300">{item.description}</p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm text-slate-300"><span>{new Date(item.date).toLocaleDateString()}</span><span>{item.startTime} – {item.endTime}</span><span>{item.venue || item.mode}</span><span>{remaining} seats remaining</span></div>
      </div>
    </header>
    <div className="container-page grid gap-8 py-10 lg:grid-cols-[1.2fr_.8fr]">
      <div className="space-y-5">{item.sections.filter((section) => section.visible).map((section, index) => <section className="card p-6" key={index}><h2 className="text-xl font-bold">{section.title}</h2><p className="mt-3 whitespace-pre-wrap leading-7 text-slate-600">{section.content}</p></section>)}</div>
      <form onSubmit={submit} className="card h-fit space-y-4 p-6">
        <div><p className="text-sm font-semibold text-indigo-600">FREE REGISTRATION</p><h2 className="mt-1 text-2xl font-bold">Reserve your spot</h2></div>
        <div><label className="label">Ticket category</label><select className="field" required value={ticketId} onChange={(e) => setTicketId(e.target.value)}>{tickets.map((ticket) => <option key={ticket._id} value={ticket._id} disabled={ticket.remaining <= 0}>{ticket.name} · {ticket.remaining} left</option>)}</select></div>
        {item.formFields.map((field) => <div key={field.key}><label className="label">{field.label}{field.required ? ' *' : ''}</label>
          {['select','radio'].includes(field.type) ? <select className="field" required={field.required} value={responses[field.key] || ''} onChange={(e) => setResponses({ ...responses, [field.key]: e.target.value })}><option value="">Choose…</option>{(field.options || []).map((option) => <option key={option}>{option}</option>)}</select> :
            field.type === 'textarea' ? <textarea className="field" required={field.required} value={responses[field.key] || ''} onChange={(e) => setResponses({ ...responses, [field.key]: e.target.value })} /> :
            field.type === 'checkbox' ? <input type="checkbox" required={field.required} checked={Boolean(responses[field.key])} onChange={(e) => setResponses({ ...responses, [field.key]: e.target.checked })} /> :
            <input className="field" type={field.type === 'phone' ? 'tel' : field.type} required={field.required} value={responses[field.key] || ''} onChange={(e) => setResponses({ ...responses, [field.key]: e.target.value })} />}
        </div>)}
        {error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
        <button disabled={submitting || !tickets.some((ticket) => ticket.remaining > 0)} className="btn-primary w-full">{submitting ? 'Submitting…' : 'Complete free registration'}</button>
        <p className="text-center text-xs text-slate-500">No payment required.</p>
      </form>
    </div>
  </main>;
}
