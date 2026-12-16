import { Outlet, Link, Form, redirect } from "react-router";
import { checkAuth, authCookie } from "../services/auth.server";

export async function loader({ request }: { request: Request }) {
  await checkAuth(request);
  return null;
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  if (formData.get("_action") === "logout") {
    return redirect("/admin/login", {
      headers: {
        "Set-Cookie": await authCookie.serialize({ authenticated: false }),
      },
    });
  }
  return null;
}

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex">
      <nav className="w-64 bg-gray-800 text-white p-4">
        <h1 className="text-xl font-bold mb-4">Панели Администратор</h1>
        <ul>
          <li>
            <Link to="/admin" className="block p-2 hover:bg-gray-700">Дашборд</Link>
          </li>
          <li>
            <Link to="/admin/apps" className="block p-2 hover:bg-gray-700 font-semibold text-emerald-400">📱💻 Барномаҳо (Компютер / Android)</Link>
          </li>
          <li>
            <Link to="/admin/plans" className="block p-2 hover:bg-gray-700">Нақшаҳо</Link>
          </li>
          <li>
            <Link to="/" className="block p-2 hover:bg-gray-700">Ба сайт</Link>
          </li>
          <li>
            <Form method="post">
              <button name="_action" value="logout" type="submit" className="block w-full text-left p-2 hover:bg-red-700">Баромад (Logout)</button>
            </Form>
          </li>
        </ul>
      </nav>
      <main className="flex-1 p-8">
        <Outlet />
      </main>
    </div>
  );
}
