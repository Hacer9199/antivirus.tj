import { Link, useLoaderData } from "react-router";
import fs from "fs/promises";
import path from "path";

export async function loader() {
  let appsCount = 0;
  let plansCount = 0;

  try {
    const appsPath = path.join(process.cwd(), "app/data/apps.json");
    const appsData = await fs.readFile(appsPath, "utf-8");
    appsCount = JSON.parse(appsData).length;
  } catch {
    appsCount = 2;
  }

  try {
    const plansPath = path.join(process.cwd(), "app/data/plans.json");
    const plansData = await fs.readFile(plansPath, "utf-8");
    plansCount = JSON.parse(plansData).length;
  } catch {
    plansCount = 3;
  }

  return { appsCount, plansCount };
}

export default function AdminDashboard() {
  const { appsCount, plansCount } = useLoaderData<typeof loader>();

  return (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <h2 className="text-2xl font-black text-slate-900">Хуш омадед ба Панели Администратор!</h2>
        <p className="text-slate-500 text-sm mt-1">
          Аз ин ҷо шумо метавонед барномаҳои компютер ва андроид, нақшаҳо ва маълумоти сайтро идора намоед.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xl">💻 📱</span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-bold text-[#168f63] border border-emerald-100">
                Фаъол
              </span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Барномаҳои Компютер ва Android</h3>
            <p className="text-xs text-slate-500 mt-1">Илова ва таҳрири файлҳои насбкунанда (.exe, .apk)</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{appsCount} <span className="text-xs font-normal text-slate-400">барнома</span></p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100">
            <Link
              to="/admin/apps"
              className="inline-flex w-full items-center justify-center rounded-xl bg-[#168f63] py-2.5 text-xs font-bold text-white hover:bg-[#117b54] transition shadow-sm"
            >
              Идоракунии барномаҳо →
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xl">🛡️</span>
              <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-700 border border-blue-100">
                Нархнома
              </span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Нақшаҳо ва Тарофаҳо</h3>
            <p className="text-xs text-slate-500 mt-1">Тағйир додани нархҳо ва имкониятҳои нақшаҳо</p>
            <p className="mt-3 text-3xl font-black text-slate-900">{plansCount} <span className="text-xs font-normal text-slate-400">нақша</span></p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100">
            <Link
              to="/admin/plans"
              className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 py-2.5 text-xs font-bold text-white hover:bg-slate-800 transition"
            >
              Идоракунии нақшаҳо →
            </Link>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-3xl">🌐</span>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                Сайт
              </span>
            </div>
            <h3 className="mt-4 text-lg font-bold text-slate-900">Саҳифаи асосӣ</h3>
            <p className="text-xs text-slate-500 mt-1">Дидани намуди зоҳирии сайт ва блоки боргирии барномаҳо</p>
          </div>
          <div className="mt-5 pt-3 border-t border-slate-100">
            <Link
              to="/"
              className="inline-flex w-full items-center justify-center rounded-xl border border-slate-200 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              Гузариш ба сайт ↗
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
