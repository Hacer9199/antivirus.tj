import { data, redirect, Form } from "react-router";
import { authCookie } from "../services/auth.server";

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const username = formData.get("username");
  const password = formData.get("password");

  // ҲУШДОР: Ин маълумоти содда аст. Дар истеҳсолот (production) инро бояд аз .env хонед!
  if (username === "admin" && password === "admin123") {
    return redirect("/admin", {
      headers: {
        "Set-Cookie": await authCookie.serialize({ authenticated: true }),
      },
    });
  }

  return data({ error: "Номи корбар ё парол нодуруст аст" }, { status: 401 });
}

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Form method="post" className="p-8 bg-white rounded shadow-md w-96">
        <h1 className="text-2xl font-bold mb-4">Воридшавӣ ба админ</h1>
        <input name="username" type="text" placeholder="Логин" className="w-full p-2 mb-2 border rounded" required />
        <input name="password" type="password" placeholder="Парол" className="w-full p-2 mb-4 border rounded" required />
        <button type="submit" className="w-full bg-[#168f63] text-white p-2 rounded">Ворид шудан</button>
      </Form>
    </div>
  );
}
