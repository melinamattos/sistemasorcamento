// @ts-nocheck
import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { loginEmail, loginPassword } from "./credentials";

const COLLECTIONS = ["companies", "quotes", "clients", "products", "events", "commissions", "costs", "cost_categories"];
const emptyData = () => Object.fromEntries(COLLECTIONS.map((c) => [c, []]));

export function useSerconferBackend() {
  const [currentUser, setCurrentUser] = useState(undefined);
  const [data, setData] = useState({ ...emptyData(), loaded: false });
  const dataRef = useRef(data);
  dataRef.current = data;

  const loadUser = useCallback(async () => {
    const { data: u } = await supabase.auth.getUser();
    const user = u?.user;
    if (!user) return setCurrentUser(null);
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    const isAdmin = (roles || []).some((r) => r.role === "admin");
    const meta = user.user_metadata || {};
    setCurrentUser({
      id: user.id,
      username: meta.username || "",
      name: meta.name || meta.username || "Usuário",
      role: isAdmin ? "Administrador Geral" : "Comercial",
      isAdmin,
    });
  }, []);

  const loadData = useCallback(async () => {
    const { data: rows, error } = await supabase.from("app_data").select("collection,id,data,updated_at").order("updated_at");
    if (error) return;
    const next = emptyData();
    for (const r of rows || []) if (next[r.collection]) next[r.collection].push(r.data);
    setData({ ...next, loaded: true });
  }, []);

  useEffect(() => {
    loadUser();
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "SIGNED_IN" || event === "SIGNED_OUT" || event === "USER_UPDATED") loadUser();
    });
    return () => sub.subscription.unsubscribe();
  }, [loadUser]);

  useEffect(() => {
    if (!currentUser) return;
    loadData();
    let t;
    const channel = supabase
      .channel(`app-data-${Math.random().toString(36).slice(2)}`)
      .on("postgres_changes", { event: "*", schema: "public", table: "app_data" }, () => {
        clearTimeout(t);
        t = setTimeout(loadData, 400);
      })
      .subscribe();
    return () => {
      clearTimeout(t);
      supabase.removeChannel(channel);
    };
  }, [currentUser?.id, loadData]);

  const handleLogin = async (username, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail(username),
      password: loginPassword(password),
    });
    return !error;
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setData({ ...emptyData(), loaded: false });
  };

  const persist = async (collection, prev, next, toast) => {
    setData((d) => ({ ...d, [collection]: next }));
    const prevMap = new Map(prev.map((x) => [String(x.id), JSON.stringify(x)]));
    const nextIds = new Set(next.map((x) => String(x.id)));
    const upserts = next
      .filter((x) => prevMap.get(String(x.id)) !== JSON.stringify(x))
      .map((x) => ({ collection, id: String(x.id), data: x, updated_at: new Date().toISOString() }));
    const deletes = prev.map((x) => String(x.id)).filter((id) => !nextIds.has(id));
    let error = null;
    if (upserts.length) ({ error } = await supabase.from("app_data").upsert(upserts));
    if (!error && deletes.length)
      ({ error } = await supabase.from("app_data").delete().eq("collection", collection).in("id", deletes));
    if (error) {
      toast?.("Não foi possível salvar. Verifique sua permissão ou conexão.", "error");
      loadData();
    }
  };

  return { currentUser, handleLogin, handleLogout, data, persist };
}

export function ChangePasswordCard() {
  const [current, setCurrent] = useState("");
  const [pw, setPw] = useState("");
  const [pw2, setPw2] = useState("");
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (!pw.trim()) return setMsg({ type: "error", text: "Digite a nova senha." });
    if (pw !== pw2) return setMsg({ type: "error", text: "As senhas não conferem." });
    setBusy(true);
    const { error } = await supabase.auth.updateUser({
      password: loginPassword(pw),
      current_password: loginPassword(current),
    });
    setBusy(false);
    if (error) return setMsg({ type: "error", text: "Senha atual incorreta ou não foi possível alterar." });
    setCurrent(""); setPw(""); setPw2("");
    setMsg({ type: "ok", text: "Senha alterada com sucesso!" });
  };

  const input = "w-full px-3 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:border-[#9B2C2C]";
  return (
    <form onSubmit={submit} className="bg-white rounded-2xl border border-slate-200/90 p-6 shadow-2xs space-y-4">
      <div>
        <h2 className="text-base font-bold text-slate-900">Alterar minha senha</h2>
        <p className="text-xs text-slate-500">Cada usuário pode trocar a própria senha a qualquer momento.</p>
      </div>
      <div className="grid sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Senha atual</label>
          <input type="password" required value={current} onChange={(e) => setCurrent(e.target.value)} className={input} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Nova senha</label>
          <input type="password" required value={pw} onChange={(e) => setPw(e.target.value)} className={input} />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Repetir nova senha</label>
          <input type="password" required value={pw2} onChange={(e) => setPw2(e.target.value)} className={input} />
        </div>
      </div>
      {msg && (
        <div className={`text-xs font-medium px-3.5 py-2.5 rounded-xl border ${msg.type === "ok" ? "text-emerald-700 bg-emerald-50 border-emerald-200" : "text-rose-600 bg-rose-50 border-rose-200"}`}>
          {msg.text}
        </div>
      )}
      <div className="flex justify-end">
        <button disabled={busy} type="submit" className="px-5 py-2.5 rounded-xl bg-[#9B2C2C] hover:bg-[#822020] text-white text-sm font-semibold disabled:opacity-60">
          {busy ? "Salvando…" : "Salvar nova senha"}
        </button>
      </div>
    </form>
  );
}
