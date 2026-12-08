import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import AdminNav from "./AdminNav";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = getSession();
  if (!session || session.role !== "ADMIN") {
    redirect("/login");
  }

  return (
    <div className="dash container-page flex flex-col gap-6 py-6 md:flex-row md:gap-10 md:py-10">
      <AdminNav />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
