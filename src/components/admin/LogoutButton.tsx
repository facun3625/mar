import { logout } from "@/app/admin/actions";

export default function LogoutButton() {
  return (
    <form action={logout}>
      <button className="text-sm text-neutral-500 hover:underline">Salir</button>
    </form>
  );
}
