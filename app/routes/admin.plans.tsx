import { data, redirect } from "react-router";
import { useLoaderData, Form } from "react-router";
import fs from "fs/promises";
import path from "path";

export async function loader() {
  const filePath = path.join(process.cwd(), "app/data/plans.json");
  const fileContent = await fs.readFile(filePath, "utf-8");
  return data(JSON.parse(fileContent));
}

export async function action({ request }: { request: Request }) {
  const formData = await request.formData();
  const plans = JSON.parse(formData.get("plans") as string);
  const filePath = path.join(process.cwd(), "app/data/plans.json");
  await fs.writeFile(filePath, JSON.stringify(plans, null, 2));
  return redirect("/admin/plans");
}

export default function AdminPlans() {
  const plans = useLoaderData<typeof loader>();

  return (
    <div>
      <h2 className="text-2xl font-bold mb-4">Идоракунии нақшаҳо</h2>
      <Form method="post">
        <textarea
          name="plans"
          defaultValue={JSON.stringify(plans, null, 2)}
          className="w-full h-96 p-4 border rounded"
        />
        <button type="submit" className="mt-4 bg-[#168f63] text-white px-4 py-2 rounded">
          Захира кардан
        </button>
      </Form>
    </div>
  );
}
