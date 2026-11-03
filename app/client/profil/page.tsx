import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import ProfilForm from "@/components/client/ProfilForm";

export default async function ProfilPage() {
  const session = await getSession();
  if (!session) return null;
  
  const user = await prisma.user.findUnique({ 
    where: { id: session.userId } 
  });

  if (!user) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Mon Profil</h2>
        <p className="mt-1 text-sm text-gray-600">
          Gérez vos informations personnelles et votre adresse de livraison.
        </p>
      </div>

      <ProfilForm initialUser={user} />
    </div>
  );
}