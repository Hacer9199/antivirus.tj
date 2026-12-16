import { authorizeMutation, listVideos, uploadVideo } from "../services/videos.server";

export async function loader() {
  return Response.json(await listVideos());
}

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") return new Response(null, { status: 405, headers: { Allow: "GET, POST" } });
  if (!await authorizeMutation(request)) return Response.json({ error: "Forbidden" }, { status: 403 });
  return uploadVideo(request);
}