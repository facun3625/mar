"use client";

import { useActionState } from "react";
import { changeAccount } from "@/app/admin/actions";
import { btnCls, Field, inputCls } from "./ui";

export default function AccountForm({ email }: { email: string }) {
  const [state, action, pending] = useActionState(changeAccount, null);

  return (
    <form action={action} className="max-w-md space-y-6">
      <h1 className="font-display text-4xl font-medium tracking-tight">Mi cuenta</h1>

      <Field label="Email de acceso">
        <input name="email" type="email" required autoComplete="username" defaultValue={email} className={inputCls} />
      </Field>

      <div className="space-y-4 rounded-2xl border border-neutral-200/80 bg-white shadow-[0_1px_3px_rgba(17,17,17,0.04)] p-6">
        <p className="text-sm text-neutral-600">Para cambiar la contraseña completá los tres campos. Si solo querés cambiar el email, dejá los dos de abajo vacíos.</p>
        <Field label="Contraseña nueva" hint="Mínimo 8 caracteres.">
          <input name="next" type="password" autoComplete="new-password" className={inputCls} />
        </Field>
        <Field label="Repetir contraseña nueva">
          <input name="repeat" type="password" autoComplete="new-password" className={inputCls} />
        </Field>
      </div>

      <Field label="Contraseña actual" hint="Siempre se pide para confirmar los cambios.">
        <input name="current" type="password" required autoComplete="current-password" className={inputCls} />
      </Field>

      {state && <p className={`text-sm ${state.ok ? "text-green-700" : "text-red-600"}`}>{state.message}</p>}

      <button className={btnCls} disabled={pending}>
        {pending ? "Guardando…" : "Guardar cambios"}
      </button>
    </form>
  );
}
