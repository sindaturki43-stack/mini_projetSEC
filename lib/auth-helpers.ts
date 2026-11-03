import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

/**
 * Vérifie que l'utilisateur est connecté ET a le rôle ADMIN.
 * Sinon redirige vers /login ou /dashboard.
 */
export async function requireAdmin() {
  const session = await getSession();
  if (!session) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.userId },
    select: { id: true, name: true, email: true, role: true },
  });

  if (!user) redirect("/login");
  if (user.role !== "ADMIN") redirect("/dashboard");

  return user;
}