import { Suspense } from "react";
import ProjectForm from "@/components/admin/ProjectForm";

export default function EditProject({ params }: PageProps<"/admin/projects/[id]">) {
  return (
    <Suspense fallback={<p className="text-neutral-500">Cargando…</p>}>
      <Loader params={params} />
    </Suspense>
  );
}

async function Loader({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProjectForm id={id === "new" ? null : id} />;
}
