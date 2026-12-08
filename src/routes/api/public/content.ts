import { createFileRoute } from "@tanstack/react-router";
import { isCourseAdmin } from "@/lib/commerce-access.server";

export const Route = createFileRoute("/api/public/content")({
  server: {
    handlers: {
      GET: async () => {
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data, error } = await supabaseAdmin
          .from("site_content")
          .select("data")
          .eq("id", 1)
          .maybeSingle();
        if (error) return Response.json({ error: "Falha ao carregar" }, { status: 500 });
        return Response.json({ data: data?.data ?? null }, { headers: { "cache-control": "no-store" } });
      },
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => null)) as
          | { action?: string; email?: string; password?: string; data?: unknown }
          | null;
        if (!body || !isCourseAdmin(body.email, body.password)) {
          return Response.json({ error: "Acesso negado" }, { status: 401 });
        }
        if (body.action === "check") return Response.json({ ok: true });
        if (!body.data || typeof body.data !== "object") {
          return Response.json({ error: "Dados inválidos" }, { status: 400 });
        }
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { error } = await supabaseAdmin
          .from("site_content")
          .upsert({ id: 1, data: body.data as never, updated_at: new Date().toISOString() });
        if (error) return Response.json({ error: "Falha ao salvar" }, { status: 500 });
        return Response.json({ ok: true });
      },
    },
  },
});
