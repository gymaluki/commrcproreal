import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { canWatchCourse, isCourseAdmin, maxVideoBytes, videoTypes } from "@/lib/commerce-access.server";

const input = z.discriminatedUnion("action", [
  z.object({ action: z.literal("upload"), email: z.string().email().max(254), password: z.string().max(256),
    type: z.enum(["video/mp4", "video/webm", "video/quicktime"]), size: z.number().int().positive().max(maxVideoBytes) }),
  z.object({ action: z.literal("watch"), email: z.string().email().max(254), password: z.string().max(256),
    path: z.string().regex(/^lessons\/[a-f0-9-]{36}\.(mp4|webm|mov)$/) }),
]);

export const Route = createFileRoute("/api/public/videos")({
  server: { handlers: { POST: async ({ request }) => {
    const parsed = input.safeParse(await request.json().catch(() => null));
    if (!parsed.success) return Response.json({ error: "Vídeo inválido. Use MP4, WebM ou MOV de até 500 MB." }, { status: 400 });
    const body = parsed.data;
    const allowed = body.action === "upload" ? isCourseAdmin(body.email, body.password) : canWatchCourse(body.email, body.password);
    if (!allowed) return Response.json({ error: "Acesso negado. Entre novamente." }, { status: 401 });
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const bucket = supabaseAdmin.storage.from("course-videos");
    // Signed operations are the only access path: no anon/authenticated object policies.
    const headers = { "cache-control": "no-store" };
    const browserUrl = (import.meta.env["VITE_SUPABASE_URL"] as string).replace(/\/+$/, "");
    const publicUrl = (url: string) => browserUrl + new URL(url).pathname + new URL(url).search;
    if (body.action === "upload") {
      const path = `lessons/${crypto.randomUUID()}.${videoTypes[body.type]}`;
      const { data, error } = await bucket.createSignedUploadUrl(path);
      if (error || !data) return Response.json({ error: "Não foi possível iniciar o envio." }, { status: 500 });
      return Response.json({ path, url: publicUrl(data.signedUrl) }, { headers });
    }
    // Only files attached to a saved lesson can be watched.
    const { data: content, error: contentError } = await supabaseAdmin.from("site_content").select("data").eq("id", 1).maybeSingle();
    const saved = content?.data as { modules?: { lessons?: { videoPath?: string }[] }[] } | null;
    if (contentError) return Response.json({ error: "Não foi possível carregar a aula." }, { status: 500 });
    if (!saved?.modules?.some(m => m.lessons?.some(l => l.videoPath === body.path)))
      return Response.json({ error: "Vídeo não encontrado." }, { status: 404 });
    const { data, error } = await bucket.createSignedUrl(body.path, 14400);
    if (error || !data) return Response.json({ error: "Não foi possível abrir o vídeo." }, { status: 500 });
    return Response.json({ url: publicUrl(data.signedUrl) }, { headers });
  } } },
});