import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.resolve(process.cwd(), "data");
const ORDERS_FILE = path.join(DATA_DIR, "orders.json");

async function ensureFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(ORDERS_FILE);
  } catch {
    await fs.writeFile(ORDERS_FILE, JSON.stringify([], null, 2), "utf-8");
  }
}

export async function loader() {
  await ensureFile();
  try {
    const content = await fs.readFile(ORDERS_FILE, "utf-8");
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
    if (body && Array.isArray(body.orders)) {
      await fs.writeFile(ORDERS_FILE, JSON.stringify(body.orders, null, 2), "utf-8");
      return Response.json({ success: true, orders: body.orders });
    }
    return Response.json({ error: "Invalid data" }, { status: 400 });
  } catch (error: any) {
    return Response.json({ error: error?.message || "Failed to save orders" }, { status: 500 });
  }
}
