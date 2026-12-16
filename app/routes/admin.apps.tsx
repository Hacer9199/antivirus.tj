import { data, redirect } from "react-router";
import { useLoaderData, Form } from "react-router";
import { useState } from "react";
import fs from "fs/promises";
import path from "path";

export type AppItem = {
  id: string;
  name: string;
  platform: "pc" | "android";
  version: string;
  size: string;
  fileType: string;
  downloadUrl: string;
  description: string;
  isActive: boolean;
  updatedAt: string;
};

export async function loader() {
  const filePath = path.join(process.cwd(), "app/data/apps.json");
  try {
    const fileContent = await fs.readFile(filePath, "utf-8");
    return data(JSON.parse(fileContent) as AppItem[]);
  } catch {
    return data([] as AppItem[]);
  }
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const actionType = formData.get("_action") as string;
  const filePath = path.join(process.cwd(), "app/data/apps.json");

  let apps: AppItem[] = [];
  try {
    const data = await fs.readFile(filePath, "utf-8");
    apps = JSON.parse(data);
  } catch {
    apps = [];
  }

  if (actionType === "add") {
    let downloadUrl = (formData.get("downloadUrl") as string) || "";
    let fileType = (formData.get("fileType") as string) || ".exe";
    let size = (formData.get("size") as string) || "30 MB";

    const file = formData.get("file") as File | null;
    if (file && typeof file !== "string" && file.size > 0) {
      const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const downloadsDir = path.join(process.cwd(), "public/downloads");
      await fs.mkdir(downloadsDir, { recursive: true });
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      await fs.writeFile(path.join(downloadsDir, safeFileName), buffer);
      downloadUrl = `/downloads/${safeFileName}`;
      fileType = safeFileName.includes(".") ? `.${safeFileName.split(".").pop()}` : fileType;
      size = `${(file.size / (1024 * 1024)).toFixed(1)} MB`;
    }

    if (!downloadUrl) {
      downloadUrl = (formData.get("platform") as string) === "android"
        ? "/downloads/antivirus-mobile.apk"
        : "/downloads/antivirus-pc-setup.exe";
    }

    const newApp: AppItem = {
      id: "app-" + Date.now().toString(),
      name: (formData.get("name") as string) || "Барномаи нав",
      platform: ((formData.get("platform") as string) || "pc") as "pc" | "android",
      version: (formData.get("version") as string) || "v1.0.0",
      size: size,
      fileType: fileType,
      downloadUrl: downloadUrl,
      description: (formData.get("description") as string) || "",
      isActive: formData.get("isActive") === "on",
      updatedAt: new Date().toISOString().split("T")[0],
    };
    apps.unshift(newApp);
  } else if (actionType === "delete") {
    const id = formData.get("id") as string;
    apps = apps.filter((a) => a.id !== id);
  } else if (actionType === "toggle") {
    const id = formData.get("id") as string;
    apps = apps.map((a) => (a.id === id ? { ...a, isActive: !a.isActive } : a));
  } else if (actionType === "raw_save") {
    const rawData = formData.get("rawJson") as string;
    try {
      apps = JSON.parse(rawData);
    } catch {
      // ignore
    }
  }

  await fs.writeFile(filePath, JSON.stringify(apps, null, 2));
  return redirect("/admin/apps");
}

export default function AdminApps() {
  const apps = (useLoaderData<typeof loader>() || []) as AppItem[];
  const [filter, setFilter] = useState<"all" | "pc" | "android">("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [defaultPlatform, setDefaultPlatform] = useState<"pc" | "android">("pc");

  const filteredApps = apps.filter((a: AppItem) => (filter === "all" ? true : a.platform === filter));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-2xl font-black text-slate-900">Идоракунии Барномаҳо (Компютер ва Android)</h2>
          <p className="text-sm text-slate-500 mt-1">
            Илова, таҳрир ва танзими файлҳои насбкунӣ ва истинодҳои боргирӣ
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setDefaultPlatform("pc");
              setIsAddModalOpen(true);
            }}
            className="bg-[#168f63] hover:bg-[#117b54] text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
          >
            <span>💻</span> + Барнома барои Компютер
          </button>
          <button
            onClick={() => {
              setDefaultPlatform("android");
              setIsAddModalOpen(true);
            }}
            className="bg-emerald-800 hover:bg-emerald-900 text-white px-4 py-2.5 rounded-xl font-bold text-sm shadow-md transition flex items-center gap-2 cursor-pointer"
          >
            <span>📱</span> + Барнома барои Android
          </button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer ${
            filter === "all" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          Ҳама ({apps.length})
        </button>
        <button
          onClick={() => setFilter("pc")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filter === "pc" ? "bg-[#168f63] text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>💻</span> Компютер (Windows) ({apps.filter((a: AppItem) => a.platform === "pc").length})
        </button>
        <button
          onClick={() => setFilter("android")}
          className={`px-4 py-2 rounded-xl text-sm font-bold transition cursor-pointer flex items-center gap-1.5 ${
            filter === "android" ? "bg-emerald-800 text-white" : "bg-slate-100 text-slate-600 hover:bg-slate-200"
          }`}
        >
          <span>📱</span> Android ({apps.filter((a: AppItem) => a.platform === "android").length})
        </button>
      </div>

      {/* Apps Grid / List */}
      <div className="grid gap-4 md:grid-cols-2">
        {filteredApps.map((app) => (
          <div
            key={app.id}
            className={`p-5 rounded-2xl border transition bg-white shadow-sm flex flex-col justify-between ${
              app.isActive ? "border-slate-200 hover:border-emerald-300" : "border-slate-200 opacity-60 bg-slate-50"
            }`}
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`grid h-12 w-12 place-items-center rounded-xl text-xl font-bold ${
                      app.platform === "pc" ? "bg-blue-50 text-blue-600" : "bg-emerald-50 text-[#168f63]"
                    }`}
                  >
                    {app.platform === "pc" ? "💻" : "📱"}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-base">{app.name}</h3>
                    <div className="flex items-center gap-2 mt-1">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          app.platform === "pc"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-emerald-100 text-emerald-800"
                        }`}
                      >
                        {app.platform === "pc" ? "Windows / Компютер" : "Android"}
                      </span>
                      <span className="text-xs font-semibold text-slate-500">{app.version}</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-semibold text-slate-500">{app.size}</span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="text-xs font-mono font-bold text-slate-600">{app.fileType}</span>
                    </div>
                  </div>
                </div>

                <Form method="post">
                  <input type="hidden" name="_action" value="toggle" />
                  <input type="hidden" name="id" value={app.id} />
                  <button
                    type="submit"
                    className={`px-2.5 py-1 text-xs font-bold rounded-full transition cursor-pointer ${
                      app.isActive
                        ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                        : "bg-slate-200 text-slate-600 hover:bg-slate-300"
                    }`}
                  >
                    {app.isActive ? "Фаъол" : "Ғайрифаъол"}
                  </button>
                </Form>
              </div>

              <p className="mt-3 text-xs text-slate-600 leading-relaxed">{app.description}</p>

              <div className="mt-3 p-2.5 bg-slate-50 rounded-xl text-xs font-mono text-slate-500 truncate border border-slate-100">
                <span className="text-slate-400 select-none">URL: </span>
                {app.downloadUrl}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-400">Навсозӣ: {app.updatedAt}</span>
              <div className="flex items-center gap-2">
                <a
                  href={app.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-700 font-bold hover:underline"
                >
                  Санҷиши боргирӣ ↗
                </a>
                <span className="text-slate-300">|</span>
                <Form method="post" onSubmit={(e) => !confirm("Шумо мутмаин ҳастед?") && e.preventDefault()}>
                  <input type="hidden" name="_action" value="delete" />
                  <input type="hidden" name="id" value={app.id} />
                  <button type="submit" className="text-red-600 font-semibold hover:text-red-800 cursor-pointer">
                    Нест кардан
                  </button>
                </Form>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredApps.length === 0 && (
        <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 text-slate-400">
          <p className="text-3xl mb-2">📦</p>
          <p className="font-bold">Ҳоло ягон барнома илова нашудааст</p>
          <p className="text-xs mt-1">Барои илова кардани барномаи компютер ё андроид тугмаи болоро пахш кунед.</p>
        </div>
      )}

      {/* Add App Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/60 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setIsAddModalOpen(false)}
              className="absolute right-4 top-4 grid h-8 w-8 place-items-center rounded-full bg-slate-100 text-lg hover:bg-slate-200 cursor-pointer"
            >
              ×
            </button>
            <h3 className="text-xl font-black text-slate-900 mb-1">Илова кардани барномаи нав</h3>
            <p className="text-xs text-slate-500 mb-4">
              Маълумот ва истиноди файли насбкуниро барои компютер ё андроид ворид кунед.
            </p>

            <Form method="post" encType="multipart/form-data" onSubmit={() => setIsAddModalOpen(false)} className="space-y-3.5">
              <input type="hidden" name="_action" value="add" />

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Файли барнома (аз компютер)
                </label>
                <input
                  type="file"
                  name="file"
                  accept=".exe,.msi,.zip,.apk"
                  className="w-full text-xs text-slate-600 file:mr-2 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-emerald-50 file:text-[#168f63] hover:file:bg-emerald-100 cursor-pointer"
                />
                <p className="mt-1 text-[11px] text-slate-400">
                  Файл мустақиман ба папкаи сомона (public/downloads) бор карда мешавад.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Платформа (Дастгоҳ)
                </label>
                <select
                  name="platform"
                  defaultValue={defaultPlatform}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm font-semibold outline-none focus:border-[#168f63]"
                >
                  <option value="pc">💻 Компютер (Windows 11/10/8/7)</option>
                  <option value="android">📱 Android (Телефон ва Планшет)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Номи барнома
                </label>
                <input
                  name="name"
                  required
                  placeholder="Масалан: Antivirus.tj Pro барои Windows"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#168f63]"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Версия
                  </label>
                  <input
                    name="version"
                    defaultValue="v3.5.0"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#168f63]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Андоза
                  </label>
                  <input
                    name="size"
                    defaultValue="45 MB"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#168f63]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                    Формат
                  </label>
                  <input
                    name="fileType"
                    defaultValue=".exe"
                    placeholder=".exe ё .apk"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-[#168f63]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Истиноди боргирӣ (Download URL - ихтиёрӣ, агар файл бор накунед)
                </label>
                <input
                  name="downloadUrl"
                  placeholder="/downloads/antivirus-setup.exe ё истиноди дигар"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#168f63]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1">
                  Тавсифи кӯтоҳ
                </label>
                <textarea
                  name="description"
                  rows={2}
                  placeholder="Имкониятҳо ва хусусиятҳои ин версия..."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm outline-none focus:border-[#168f63]"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input type="checkbox" name="isActive" id="isActive" defaultChecked className="h-4 w-4 accent-[#168f63]" />
                <label htmlFor="isActive" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Барнома дар сайт фаъол ва дастрас бошад
                </label>
              </div>

              <div className="pt-3 flex gap-2">
                <button
                  type="submit"
                  className="flex-1 rounded-xl bg-[#168f63] py-2.5 text-sm font-bold text-white hover:bg-[#117b54] cursor-pointer"
                >
                  Захира ва илова кардан
                </button>
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Бекор кардан
                </button>
              </div>
            </Form>
          </div>
        </div>
      )}
    </div>
  );
}
