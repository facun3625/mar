import { NextResponse } from "next/server";
import { getSession } from "@/lib/session";
import { saveImage, UploadError } from "@/lib/storage";

export async function POST(request: Request) {
  const session = await getSession();
  if (!session?.adminId) return NextResponse.json({ error: "No autorizado" }, { status: 401 });

  const file = (await request.formData()).get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Falta el archivo" }, { status: 400 });

  try {
    return NextResponse.json({ url: await saveImage(file) });
  } catch (e) {
    if (e instanceof UploadError) return NextResponse.json({ error: e.message }, { status: 400 });
    console.error("upload error", e);
    return NextResponse.json({ error: "No se pudo guardar la imagen" }, { status: 500 });
  }
}
