import { data } from "react-router";
import fs from "fs/promises";
import path from "path";

export async function action({ request }: { request: Request }) {
  if (request.method !== "POST") {
    return data({ error: "Метод иҷозат дода нашудааст" }, { status: 405 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file || typeof file === "string" || file.size === 0) {
      return data({ error: "Файл интихоб нашудааст" }, { status: 400 });
    }

    const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const downloadsDir = path.join(process.cwd(), "public/downloads");

    await fs.mkdir(downloadsDir, { recursive: true });

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const destinationPath = path.join(downloadsDir, safeFileName);

    await fs.writeFile(destinationPath, buffer);

    const downloadUrl = `/downloads/${safeFileName}`;

    return data({
      success: true,
      downloadUrl,
      fileName: safeFileName,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
    });
  } catch (err: any) {
    return data({ error: err?.message || "Хатогӣ ҳангоми боргузории файл" }, { status: 500 });
  }
}
