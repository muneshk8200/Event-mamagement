import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import http from '../api/http';
import Layout from '../components/Layout';

const initial = {
  name: '', description: '', category: 'Technology', date: '', startTime: '10:00',
  endTime: '17:00', venue: '', mode: 'offline', organizerName: '',
  contactEmail: '', maxRegistrations: 100,
  theme: { primaryColor: '#4f46e5', font: 'Inter' },
  formFields: [
    { key: 'fullName', label: 'Full name', type: 'text', required: true, options: [] },
    { key: 'email', label: 'Email', type: 'email', required: true, options: [] },
    { key: 'phone', label: 'Phone', type: 'phone', required: false, options: [] }
  ],
  sections: [
    { type: 'about', title: 'About the Event', content: '', visible: true },
    { type: 'schedule', title: 'Event Schedule', content: '', visible: true },
    { type: 'venue', title: 'Venue Details', content: '', visible: true },
    { type: 'faq', title: 'FAQs', content: '', visible: true }
  ],
  ticketCategories: [{ name: 'General', description: 'Free general entry', quantity: 100 }]
};

const JSON_FIELDS = ['formFields', 'sections', 'theme', 'ticketCategories'];
const SCALAR_FIELDS = [
  'name', 'description', 'category', 'date', 'startTime', 'endTime', 'venue', 'mode',
  'organizerName', 'contactEmail', 'maxRegistrations'
];

export default function EventFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [banner, setBanner] = useState(null);
  const [logo, setLogo] = useState(null);
  const [loading, setLoading] = useState(isEdit);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));

  useEffect(() => {
    if (!isEdit) return;
    http.get(`/events/${id}`).then(({ data }) => {
      const event = data.event;
      setForm({
        name: event.name,
        description: event.description || '',
        category: event.category || 'Other',
        date: event.date ? String(event.date).slice(0, 10) : '',
        startTime: event.startTime || '',
        endTime: event.endTime || '',
        venue: event.venue || '',
        mode: event.mode || 'offline',
        organizerName: event.organizerName || '',
        contactEmail: event.contactEmail || '',
        maxRegistrations: event.maxRegistrations ?? 0,
        theme: event.theme || initial.theme,
        formFields: event.formFields?.length ? event.formFields : initial.formFields,
        sections: event.sections?.length ? event.sections : initial.sections,
        ticketCategories: event.ticketCategories?.length ? event.ticketCategories : initial.ticketCategories
      });
    }).catch((err) => setError(err.response?.data?.message || 'Unable to load event'))
      .finally(() => setLoading(false));
  }, [id, isEdit]);

  const addField = () => update('formFields', [...form.formFields, {
    key: `custom_${Date.now()}`, label: 'New field', type: 'text', required: false, options: []
  }]);
  const updateField = (index, key, value) => update('formFields', form.formFields.map((field, i) => i === index ? { ...field, [key]: value } : field));
  const addSection = () => update('sections', [...form.sections, { type: 'custom', title: 'New section', content: '', visible: true }]);
  const updateSection = (index, key, value) => update('sections', form.sections.map((section, i) => i === index ? { ...section, [key]: value } : section));

  const submit = async (event) => {
    event.preventDefault(); setError(''); setSaving(true);
    try {
      const payload = new FormData();
      for (const field of SCALAR_FIELDS) payload.append(field, form[field] ?? '');
      for (const field of JSON_FIELDS) payload.append(field, JSON.stringify(form[field]));
      if (banner) payload.append('banner', banner);
      if (logo) payload.append('logo', logo);
      const { data } = isEdit
        ? await http.patch(`/events/${id}`, payload)
        : await http.post('/events', payload);
      navigate(`/events/${data.event._id}`);
    } catch (err) {
      setError(err.response?.data?.message || `Unable to ${isEdit ? 'update' : 'create'} event`);
    } finally { setSaving(false); }
  };

  if (loading) return <Layout><p>Loading event…</p></Layout>;

  return <Layout>
    <div className="mb-6"><p className="text-sm font-semibold text-indigo-600">EVENT SETUP</p><h1 className="mt-1 text-3xl font-bold">{isEdit ? 'Edit event' : 'Create an event'}</h1><p className="mt-1 text-slate-500">Add the event details, landing page content and registration form.</p></div>
    <form onSubmit={submit} className="space-y-6">
      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-bold">Basic details</h2>
        <div><label className="label">Event name *</label><input className="field" required value={form.name} onChange={(e) => update('name', e.target.value)} /></div>
        <div><label className="label">Description</label><textarea className="field" rows="3" value={form.description} onChange={(e) => update('description', e.target.value)} /></div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Category</label><select className="field" value={form.category} onChange={(e) => update('category', e.target.value)}>{['Technology','Education','Business','Cultural','Sports','Other'].map((x) => <option key={x}>{x}</option>)}</select></div>
          <div><label className="label">Date *</label><input className="field" type="date" required value={form.date} onChange={(e) => update('date', e.target.value)} /></div>
          <div><label className="label">Start time</label><input className="field" type="time" value={form.startTime} onChange={(e) => update('startTime', e.target.value)} /></div>
          <div><label className="label">End time</label><input className="field" type="time" value={form.endTime} onChange={(e) => update('endTime', e.target.value)} /></div>
          <div><label className="label">Venue / Location</label><input className="field" value={form.venue} onChange={(e) => update('venue', e.target.value)} /></div>
          <div><label className="label">Event mode</label><select className="field" value={form.mode} onChange={(e) => update('mode', e.target.value)}><option value="offline">Offline</option><option value="online">Online</option></select></div>
          <div><label className="label">Organizer name</label><input className="field" value={form.organizerName} onChange={(e) => update('organizerName', e.target.value)} /></div>
          <div><label className="label">Contact email</label><input className="field" type="email" value={form.contactEmail} onChange={(e) => update('contactEmail', e.target.value)} /></div>
          <div><label className="label">Maximum registrations (0 = unlimited)</label><input className="field" type="number" min="0" value={form.maxRegistrations} onChange={(e) => update('maxRegistrations', Number(e.target.value))} /></div>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <div><label className="label">Banner image {isEdit ? '' : ''}</label><input className="field" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setBanner(e.target.files[0] || null)} /></div>
          <div><label className="label">Logo image</label><input className="field" type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setLogo(e.target.files[0] || null)} /></div>
        </div>
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Landing page sections</h2><button type="button" className="btn-secondary text-sm" onClick={addSection}>Add section</button></div>
        {form.sections.map((section, index) => <div key={index} className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_2fr_auto]">
          <input className="field" aria-label="Section title" value={section.title} onChange={(e) => updateSection(index, 'title', e.target.value)} />
          <textarea className="field" aria-label="Section content" rows="2" value={section.content} onChange={(e) => updateSection(index, 'content', e.target.value)} placeholder="Write section content…" />
          <button type="button" className="text-sm font-semibold text-red-600" onClick={() => update('sections', form.sections.filter((_, i) => i !== index))}>Remove</button>
        </div>)}
        <p className="text-xs text-slate-500">Sections can be added, edited and removed. Reordering and drag-and-drop can be added as an enhancement.</p>
      </section>

      <section className="card space-y-4 p-6">
        <div className="flex items-center justify-between"><h2 className="text-lg font-bold">Registration form builder</h2><button type="button" className="btn-secondary text-sm" onClick={addField}>Add field</button></div>
        {form.formFields.map((field, index) => <div key={field.key} className="grid gap-3 rounded-xl border border-slate-200 p-4 md:grid-cols-[1fr_1fr_1fr_auto]">
          <input className="field" value={field.label} onChange={(e) => updateField(index, 'label', e.target.value)} aria-label="Field label" />
          <select className="field" value={field.type} onChange={(e) => updateField(index, 'type', e.target.value)}>
            {['text','textarea','email','phone','number','select','radio','checkbox','date'].map((type) => <option key={type} value={type}>{type}</option>)}
          </select>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={field.required} onChange={(e) => updateField(index, 'required', e.target.checked)} /> Required</label>
          <button type="button" className="text-sm font-semibold text-red-600" onClick={() => update('formFields', form.formFields.filter((_, i) => i !== index))}>Remove</button>
          {['select','radio','checkbox'].includes(field.type) && <input className="field md:col-span-3" placeholder="Options separated by commas" value={(field.options || []).join(', ')} onChange={(e) => updateField(index, 'options', e.target.value.split(',').map((v) => v.trim()).filter(Boolean))} />}
        </div>)}
      </section>

      <section className="card space-y-4 p-6">
        <h2 className="text-lg font-bold">Free ticket categories</h2>
        {form.ticketCategories.map((ticket, index) => <div key={ticket._id || index} className="grid gap-3 md:grid-cols-[1fr_2fr_1fr_auto]">
          <input className="field" placeholder="Ticket name" value={ticket.name} onChange={(e) => update('ticketCategories', form.ticketCategories.map((t, i) => i === index ? { ...t, name: e.target.value } : t))} />
          <input className="field" placeholder="Description" value={ticket.description} onChange={(e) => update('ticketCategories', form.ticketCategories.map((t, i) => i === index ? { ...t, description: e.target.value } : t))} />
          <input className="field" type="number" min="1" placeholder="Quantity" value={ticket.quantity} onChange={(e) => update('ticketCategories', form.ticketCategories.map((t, i) => i === index ? { ...t, quantity: Number(e.target.value) } : t))} />
          <button type="button" className="text-sm font-semibold text-red-600" onClick={() => update('ticketCategories', form.ticketCategories.filter((_, i) => i !== index))}>Remove</button>
        </div>)}
        <button type="button" className="btn-secondary text-sm" onClick={() => update('ticketCategories', [...form.ticketCategories, { name: 'Student Pass', description: '', quantity: 50 }])}>Add ticket category</button>
        <p className="text-xs text-slate-500">Existing ticket categories keep their IDs so past registrations stay linked. Removing a category does not delete its registrations.</p>
      </section>
      {error && <p className="rounded-lg bg-red-50 p-3 text-red-700">{error}</p>}
      <div className="flex justify-end gap-3">
        <button type="button" className="btn-secondary" onClick={() => navigate(isEdit ? `/events/${id}` : '/events')}>Cancel</button>
        <button disabled={saving} className="btn-primary">{saving ? 'Saving…' : isEdit ? 'Save changes' : 'Save event draft'}</button>
      </div>
    </form>
  </Layout>;
}
