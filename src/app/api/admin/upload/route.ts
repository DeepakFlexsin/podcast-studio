import { SESSION_COOKIE, verifyToken } from "@/lib/auth-edge";
import { saveStream, UploadError } from "@/lib/uploads";

/**
 * Admin file upload. The browser sends the raw file as the request body
 * (Content-Type = file type), which streams straight to disk: no 1 MB
 * server-action limit, no buffering huge videos in memory.
 */
export async function POST(request: Request) {
  // Same-origin only (blocks cross-site form posts riding on the cookie).
  const origin = request.headers.get("origin");
  const host = request.headers.get("host");
  if (!origin || !host || new URL(origin).host !== host) {
    return Response.json({ error: "Bad origin" }, { status: 403 });
  }

  const cookie = request.headers.get("cookie") ?? "";
  const token = cookie
    .split(";")
    .map((c) => c.trim())
    .find((c) => c.startsWith(`${SESSION_COOKIE}=`))
    ?.slice(SESSION_COOKIE.length + 1);
  if (!(await verifyToken(token))) return Response.json({ error: "Not signed in" }, { status: 401 });

  const mime = (request.headers.get("content-type") ?? "").split(";")[0].trim().toLowerCase();
  if (!request.body) return Response.json({ error: "No file" }, { status: 400 });

  try {
    const saved = await saveStream(request.body, mime);
    return Response.json(saved);
  } catch (e) {
    const message = e instanceof UploadError ? e.message : "Upload failed";
    if (!(e instanceof UploadError)) console.error(e);
    return Response.json({ error: message }, { status: 400 });
  }
}
