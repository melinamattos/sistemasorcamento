// @ts-nocheck
import { useEffect, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { listUsers, saveUser, deleteUser } from "@/lib/users.functions";

const empty = { id: "", username: "", name: "", password: "", isAdmin: false };

export function UsersCard({ currentUser }) {
  const list = useServerFn(listUsers);
  const save = useServerFn(saveUser);
  const remove = useServerFn(deleteUser);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = async () => {
    try { setUsers(await list()); } catch (e) { setMsg({ type: "error", text: e.message }); }
  };
  useEffect(() => { load(); }, []);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true); setMsg(null);
    try {
      await save({ data: { ...form, id: form.id || undefined, password: form.password || undefined } });
      setForm(null);
      setMsg({ type: "ok", text: "Usuário salvo!" });
      await load();
    } catch (e) { setMsg({ type: "error", text: e.message }); }
    setBusy(false);
  };

  const del = async (u) => {
    if (!confirm(`Excluir o usuário ${u.name || u.username}?`)) return;
    setMsg(null);
    try { await remove({ data: { id: u.id } }); setMsg({ type: "ok", text: "Usuário excluído." }); await load(); }
    catch (e) { setMsg({ type: "error", text: e.message }); }
  };

  const input = "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#9B2C2C]";
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-bold text-slate-900">Usuários do Sistema</h2>
          <p className="text-xs text-slate-500">Cadastre, edite ou exclua quem pode entrar no sistema.</p>
        </div>
        <button type="button" onClick={() => setForm({ ...empty })} className="px-4 py-2 rounded-xl bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold">
          + Novo usuário
        </button>
      </div>

      {msg && (
        <div className={`text-xs font-medium px-3.5 py-2.5 rounded-xl border ${msg.type === "ok" ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-rose-600 bg-rose-50 border-rose-200"}`}>{msg.text}</div>
      )}

      <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl">
        {users.map((u) => (
          <div key={u.id} className="flex items-center justify-between px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                {u.name || u.username}
                {u.isAdmin && <span className="ml-2 px-1.5 py-0.5 rounded-md bg-red-50 border border-red-200 text-[10px] font-bold text-[#9B2C2C] uppercase">Admin</span>}
              </p>
              <p className="text-xs text-slate-500">Usuário: {u.username}</p>
            </div>
            <div className="flex gap-2">
              <button type="button" onClick={() => setForm({ ...u, password: "" })} className="px-3 py-1.5 rounded-lg border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50">Editar</button>
              {u.id !== currentUser.id && (
                <button type="button" onClick={() => del(u)} className="px-3 py-1.5 rounded-lg border border-rose-200 text-xs font-semibold text-rose-600 hover:bg-rose-50">Excluir</button>
              )}
            </div>
          </div>
        ))}
        {users.length === 0 && <p className="px-4 py-6 text-center text-sm text-slate-400">Carregando…</p>}
      </div>

      {form && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <form onSubmit={submit} className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-md p-6 space-y-4">
            <h3 className="text-lg font-bold text-slate-900">{form.id ? "Editar usuário" : "Novo usuário"}</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Nome *</label>
              <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Usuário (para entrar) *</label>
              <input required value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value.toLowerCase() })} placeholder="ex: joao" className={input} />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">{form.id ? "Nova senha (deixe vazio para manter)" : "Senha *"}</label>
              <input type="password" required={!form.id} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className={input} />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={form.isAdmin} onChange={(e) => setForm({ ...form, isAdmin: e.target.checked })} />
              Administrador (acessa Configurações)
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setForm(null)} className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-semibold text-slate-700">Cancelar</button>
              <button disabled={busy} type="submit" className="px-4 py-2 rounded-xl bg-[#9B2C2C] text-white text-sm font-semibold disabled:opacity-60">{busy ? "Salvando…" : "Salvar"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
