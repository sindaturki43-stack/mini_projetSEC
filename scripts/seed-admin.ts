import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  // 👇 Modifiez ces valeurs si vous voulez
  const email = "admin@sec.tn";
  const password = "admin12345";
  const name = "Administrateur S.E.C.";

  const hash = await bcrypt.hash(password, 10);

  const admin = await prisma.user.upsert({
    where: { email },
    update: {
      role: "ADMIN",
      password: hash, // met à jour le mot de passe aussi
      name,
    },
    create: {
      email,
      name,
      password: hash,
      role: "ADMIN",
    },
  });

  console.log("✅ Admin prêt !");
  console.log("   Email    :", admin.email);
  console.log("   Mot passe:", password);
  console.log("   Rôle     :", admin.role);
}

main()
  .catch((e) => {
    console.error("❌ Erreur :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });