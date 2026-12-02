import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import SqlAcademy from "./sql-academy";

export const dynamic = "force-dynamic";

export default async function SqlAcademyPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <SqlAcademy />;
}
