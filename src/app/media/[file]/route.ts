// Uploads are now served directly from Cloudinary.
// This route is kept as a fallback for any old /media/* URLs.
export async function GET() {
  return new Response("Not found", { status: 404 });
}
