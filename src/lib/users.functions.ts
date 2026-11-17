import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { loginEmail, loginPassword } from "@/components/serconfer/credentials";

async function assertAdmin(context: { supabase: any; userId: string }) {
  const { data } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
  if (!data) throw new Error("Apenas o administrador pode gerenciar usuários.");
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}

const cleanUsername = (u: string) => {
  const v = (u || "").trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,30}$/.test(v)) throw new Error("Usuário inválido: use letras minúsculas, números, ponto ou traço.");
  return v;
};

export const listUsers = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const admin = await assertAdmin(context);
    const { data, error } = await admin.auth.admin.listUsers({ perPage: 200 });
    if (error) throw new Error(error.message);
    const { data: roles } = await admin.from("user_roles").select("user_id, role");
    const adminIds = new Set((roles || []).filter((r) => r.role === "admin").map((r) => r.user_id));
    return data.users
      .map((u) => ({
        id: u.id,
        username: (u.user_metadata?.["username"] as string) || "",
        name: (u.user_metadata?.["name"] as string) || "",
        isAdmin: adminIds.has(u.id),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  });

export const saveUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id?: string; username: string; name: string; password?: string; isAdmin: boolean }) => input)
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context);
    const username = cleanUsername(data.username);
    const name = (data.name || "").trim() || username;
    if (data.id === context.userId && !data.isAdmin) throw new Error("Você não pode tirar seu próprio acesso de administrador.");
    let id = data.id;
    if (id) {
      const attrs: any = { email: loginEmail(username), email_confirm: true, user_metadata: { username, name } };
      if (data.password) attrs.password = loginPassword(data.password);
      const { error } = await admin.auth.admin.updateUserById(id, attrs);
      if (error) throw new Error(error.message.includes("already") ? "Esse usuário já existe." : error.message);
    } else {
      if (!data.password) throw new Error("Informe uma senha para o novo usuário.");
      const { data: created, error } = await admin.auth.admin.createUser({
        email: loginEmail(username),
        password: loginPassword(data.password),
        email_confirm: true,
        user_metadata: { username, name },
      });
      if (error) throw new Error(error.message.includes("already") ? "Esse usuário já existe." : error.message);
      id = created.user.id;
    }
    await admin.from("user_roles").delete().eq("user_id", id);
    await admin.from("user_roles").insert({ user_id: id, role: data.isAdmin ? "admin" : "user" });
    return { ok: true };
  });

export const deleteUser = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((input: { id: string }) => input)
  .handler(async ({ data, context }) => {
    const admin = await assertAdmin(context);
    if (data.id === context.userId) throw new Error("Você não pode excluir seu próprio usuário.");
    const { error } = await admin.auth.admin.deleteUser(data.id);
    if (error) throw new Error(error.message);
    return { ok: true };
  });
