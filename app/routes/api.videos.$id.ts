import { videoResponse } from "../services/videos.server";

export async function loader({ request, params }: { request: Request; params: { id?: string } }) {
  return videoResponse(request, params.id);
}

export async function action({ request, params }: { request: Request; params: { id?: string } }) {
  if (request.method !== "DELETE") return new Response(null, { status: 405, headers: { Allow: "GET, DELETE" } });
  return videoResponse(request, params.id);
}