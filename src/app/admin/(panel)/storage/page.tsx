"use client";

import { useEffect, useState } from "react";
import { disconnectStorage, getStorageAdmin, saveStorage, testStorage, type StorageForm } from "@/app/admin/actions";
import { btnCls, btnGhost, Field, inputCls } from "@/components/admin/ui";

const STATUS = {
  panel: { dot: "bg-emerald-500", text: "Configurado: las imágenes nuevas se suben a Cloudflare R2. Usá «Probar conexión» para verificarlo." },
  env: { dot: "bg-emerald-500", text: "Configurado mediante el archivo .env del servidor." },
  none: { dot: "bg-amber-400", text: "Sin configurar: las imágenes se guardan en el disco del servidor." },
} as const;

export default function StorageAdmin() {
  const [f, setF] = useState<StorageForm | null>(null);
  const [secret, setSecret] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  const load = async () => setF(await getStorageAdmin());
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load();
  }, []);

  if (!f) return <p className="text-neutral-500">Cargando…</p>;
  const set = <K extends keyof StorageForm>(k: K, v: StorageForm[K]) => setF((x) => (x ? { ...x, [k]: v } : x));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    const r = await saveStorage({ account_id: f!.account_id, access_key_id: f!.access_key_id, secret, bucket: f!.bucket, public_url: f!.public_url });
    if (!r.ok) {
      setMsg({ ok: false, text: r.error });
    } else {
      setSecret("");
      const t = await testStorage();
      setMsg(t.ok ? { ok: true, text: "Guardado y conexión verificada ✓" } : { ok: false, text: `Guardado, pero ${t.error}` });
    }
    await load();
    setBusy(false);
  }

  async function test() {
    setBusy(true);
    const t = await testStorage();
    setMsg(t.ok ? { ok: true, text: "Conexión correcta ✓ (se subió y borró un archivo de prueba)" } : { ok: false, text: t.error });
    setBusy(false);
  }

  async function disconnect() {
    if (!confirm("¿Desconectar R2? Las imágenes nuevas volverán a guardarse en el disco del servidor. Las ya subidas a R2 siguen viéndose.")) return;
    await disconnectStorage();
    setMsg(null);
    await load();
  }

  const st = STATUS[f.source];

  return (
    <form onSubmit={save} className="max-w-2xl space-y-8">
      <h1 className="font-display text-4xl font-medium tracking-tight">Almacenamiento</h1>

      <div className="flex items-center gap-3 rounded-2xl border border-neutral-200/80 bg-white px-5 py-4 shadow-[0_1px_3px_rgba(17,17,17,0.04)]">
        <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${st.dot}`} />
        <p className="text-sm">{st.text}</p>
      </div>

      <section className="space-y-4">
        <div>
          <h2 className="border-b border-neutral-200/70 pb-2 text-[0.95rem] font-medium">Cloudflare R2</h2>
          <p className="mt-3 text-sm text-neutral-600">
            Dónde se guardan las fotos. Los datos salen del panel de Cloudflare: R2 → tu bucket y R2 → Manage API tokens.
          </p>
        </div>
        <Field label="Account ID" hint="Cloudflare → R2 → Overview, a la derecha.">
          <input className={inputCls} value={f.account_id} onChange={(e) => set("account_id", e.target.value)} autoComplete="off" />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Access Key ID">
            <input className={inputCls} value={f.access_key_id} onChange={(e) => set("access_key_id", e.target.value)} autoComplete="off" />
          </Field>
          <Field label="Secret Access Key" hint={f.has_secret ? "Ya hay una guardada. Dejalo vacío para conservarla." : "Se muestra una sola vez al crear el token."}>
            <input
              type="password"
              className={inputCls}
              value={secret}
              placeholder={f.has_secret ? "••••••••••••••••" : ""}
              onChange={(e) => setSecret(e.target.value)}
              autoComplete="new-password"
            />
          </Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nombre del bucket" hint="Ej: mar-media">
            <input className={inputCls} value={f.bucket} onChange={(e) => set("bucket", e.target.value)} autoComplete="off" />
          </Field>
          <Field label="URL pública" hint="Dominio propio o r2.dev, con https://. Sin barra final.">
            <input className={inputCls} placeholder="https://media.tudominio.com" value={f.public_url} onChange={(e) => set("public_url", e.target.value)} autoComplete="off" />
          </Field>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <button className={btnCls} disabled={busy}>{busy ? "Verificando…" : "Guardar y probar"}</button>
        {f.source !== "none" && (
          <button type="button" className={btnGhost} disabled={busy} onClick={test}>Probar conexión</button>
        )}
        {f.source === "panel" && (
          <button type="button" className={`${btnGhost} text-red-600`} disabled={busy} onClick={disconnect}>Desconectar</button>
        )}
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}

      <p className="text-xs leading-relaxed text-neutral-500">
        El secreto se guarda cifrado en la base de datos y nunca vuelve a mostrarse. Las imágenes que ya estaban en el disco del
        servidor siguen funcionando: se pueden mezclar con las de R2.
      </p>
    </form>
  );
}
