import { getSession } from "@/lib/session";
import AccountForm from "@/components/admin/AccountForm";

export default async function AccountPage() {
  const session = await getSession();
  return <AccountForm email={session?.email ?? ""} />;
}
