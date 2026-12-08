// @ts-nocheck
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Pencil, Plus, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { completedEvents, serviceReference } from "./quoteRules";

const dateLabel = (date = "") => date.split("T")[0].split("-").reverse().join("/");
export function AgendaServices({ events, quotes, initialSection, onSaveEvent, onUpdateEventStatus, onDeleteEvent }) {
  const [form, setForm] = useState(null);
  const finished = useRef(null);
  useEffect(() => { if (initialSection === "concluidos") finished.current?.scrollIntoView({ behavior: "smooth" }); }, [initialSection]);
  const active = [...events].filter(e => e.status !== "Concluído").sort((a,b) => (a.date + a.time).localeCompare(b.date + b.time));
  const complete = completedEvents(events);
  const table = (rows, readonly) => (
    <div className="overflow-x-auto border border-border rounded-lg bg-card">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted text-muted-foreground text-xs uppercase"><tr>
          {["Data / Hora", "Tipo", "Descrição do Serviço", "Cliente / Obra", "Orçamento", "Status", "Ações"].map(label => <th key={label} className="px-4 py-3">{label}</th>)}
        </tr></thead>
        <tbody>{rows.length === 0 ? <tr><td colSpan={7} className="py-8 text-center text-muted-foreground">{readonly ? "Nenhum serviço concluído." : "Nenhum evento agendado."}</td></tr> : rows.map(ev => <tr key={ev.id} className="border-t border-border">
          <td className="px-4 py-3 whitespace-nowrap">{dateLabel(ev.date)} • {ev.time}</td>
          <td className="px-4 py-3">{ev.type}</td>
          <td className="px-4 py-3 font-medium">{serviceReference(ev.title)}</td>
          <td className="px-4 py-3">{ev.client}</td>
          <td className="px-4 py-3 font-semibold">{ev.quoteNumber || "-"}</td>
          <td className="px-4 py-3">{readonly ? <span>Concluído</span> : <select aria-label={`Status do serviço ${serviceReference(ev.title)}`} value={ev.status} onChange={e => onUpdateEventStatus(ev.id, e.target.value)} className="border border-input bg-background rounded-md px-2 py-1 text-xs">
            {["Agendado", "Em Andamento", "Concluído"].map(status => <option key={status}>{status}</option>)}
          </select>}</td>
          <td className="px-4 py-3"><div className="flex gap-1">
            <Button variant="ghost" size="icon" title="Editar data e serviço" aria-label={`Editar serviço ${serviceReference(ev.title)}`} onClick={() => setForm({ ...ev, title: serviceReference(ev.title) })}><Pencil /></Button>
            {!readonly && <Button variant="ghost" size="icon" title="Excluir evento" aria-label={`Excluir serviço ${serviceReference(ev.title)}`} onClick={() => onDeleteEvent(ev.id)}><Trash2 /></Button>}
          </div></td>
        </tr>)}</tbody>
      </table>
    </div>
  );
  const field = (name, label, type = "text") => <div><label htmlFor={`event-${name}`} className="block text-xs font-semibold text-muted-foreground mb-1">{label}</label><input id={`event-${name}`} type={type} required value={form?.[name] || ""} onChange={e => setForm({ ...form, [name]: e.target.value })} className="w-full border border-input bg-background rounded-lg px-3 py-2 text-sm" /></div>;
  return <div className="space-y-6">
    <div className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-bold">Agenda & Serviços</h1><Button variant="destructive" onClick={() => setForm({ id: `ev-${Date.now()}`, date: new Date().toLocaleDateString("en-CA"), time: "08:00", type: "Instalação", title: "", client: "", quoteNumber: "", status: "Agendado" })}><Plus />Novo evento</Button></div>
    {table(active, false)}
    <section ref={finished} id="concluidos" className="space-y-3 scroll-mt-6"><h2 className="text-lg font-bold">Concluídos</h2>{table(complete, true)}</section>
    {form && <div className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4"><form role="dialog" aria-label="Editar evento" onSubmit={e => { e.preventDefault(); onSaveEvent(form); setForm(null); }} className="bg-card border border-border rounded-lg p-6 max-w-md w-full space-y-4">
      <div className="flex items-center justify-between"><h2 className="font-bold flex items-center gap-2"><CalendarDays />Evento na Agenda</h2><Button type="button" variant="ghost" size="icon" aria-label="Fechar" onClick={() => setForm(null)}><X /></Button></div>
      <div className="grid grid-cols-2 gap-3">{field("date", "Data", "date")}{field("time", "Horário", "time")}</div>
      <div><label htmlFor="event-type" className="block text-xs font-semibold text-muted-foreground mb-1">Tipo</label><select id="event-type" value={form.type} onChange={e => setForm({ ...form, type: e.target.value })} className="w-full px-3 py-2 border border-input rounded-lg bg-background">{["Instalação", "Entrega", "Medição", "Manutenção"].map(t => <option key={t}>{t}</option>)}</select></div>
      {field("title", "Referência da obra")}{field("client", "Cliente")}
      <div><label htmlFor="event-quote" className="block text-xs font-semibold text-muted-foreground mb-1">Orçamento</label><select id="event-quote" value={form.quoteNumber || ""} onChange={e => setForm({ ...form, quoteNumber: e.target.value })} className="w-full px-3 py-2 border border-input rounded-lg bg-background"><option value="">Sem vínculo</option>{quotes.map(q => <option key={q.id} value={q.number}>{q.number} — {q.clientName}</option>)}</select></div>
      <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={() => setForm(null)}>Cancelar</Button><Button type="submit" variant="destructive">Salvar</Button></div>
    </form></div>}
  </div>;
}