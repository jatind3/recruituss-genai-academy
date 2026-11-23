import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import UniversalWorkbench from "./workbench-client";

export const dynamic = "force-dynamic";

export default async function WorkbenchPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <UniversalWorkbench />;
}
