import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.resolve(process.cwd(), "data");
const APPS_FILE = path.join(DATA_DIR, "apps.json");

async function ensureFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(APPS_FILE);
  } catch {
    await fs.writeFile(APPS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export async function loader() {
  await ensureFile();
  try {
    const content = await fs.readFile(APPS_FILE, "utf-8");
    const data = JSON.parse(content);
    return Response.json(data);
  } catch {
    return Response.json([]);
  }
}

export async function action({ request }: { request: Request }) {
  await ensureFile();
  try {
    const body = await request.json();
    if (body && Array.isArray(body.apps)) {
      await fs.writeFile(APPS_FILE, JSON.stringify(body.apps, null, 2), "utf-8");
      return Response.json({ success: true, apps: body.apps });
    }
    return Response.json({ error: "Invalid data" }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error?.message || "Failed to save apps" }, { status: 500 });
  }
}
