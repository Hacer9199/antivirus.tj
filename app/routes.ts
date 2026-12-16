import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("api/apps", "routes/api.apps.ts"),
  route("api/orders", "routes/api.orders.ts"),
  route("api/upload-app", "routes/api.upload-app.ts"),
  route("api/video-auth", "routes/api.video-auth.ts"),
  route("api/videos", "routes/api.videos.ts"),
  route("api/videos/:id", "routes/api.videos.$id.ts"),
  layout("routes/admin.tsx", [
    route("admin", "routes/admin._index.tsx"),
    route("admin/plans", "routes/admin.plans.tsx"),
    route("admin/apps", "routes/admin.apps.tsx"),
  ]),
] satisfies RouteConfig;
