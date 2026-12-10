import { Suspense } from "react";
import { getAbout } from "@/lib/data";
import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <Suspense fallback={null}>
      <Login />
    </Suspense>
  );
}

async function Login() {
  const about = await getAbout();
  return <LoginForm logo={about.logo_text} />;
}
