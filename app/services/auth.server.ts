import { createCookie, redirect } from "react-router";

export const authCookie = createCookie("admin-auth", {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 7, // 1 week
  secrets: ["s3cr3t-k3y"], // Дар оянда инро бояд тағйир диҳед!
});

export async function checkAuth(request: Request) {
  const cookieHeader = request.headers.get("Cookie");
  const cookie = await authCookie.parse(cookieHeader);
  if (!cookie?.authenticated) {
    throw redirect("/admin/login");
  }
  return cookie;
}
