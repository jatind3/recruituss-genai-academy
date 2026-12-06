import { notFound } from "next/navigation";
import MotionSystemDemo from "./motion-system-demo";

export default function MotionSystemPage() {
  if (process.env.VERCEL_ENV === "production") notFound();
  return <MotionSystemDemo />;
}
