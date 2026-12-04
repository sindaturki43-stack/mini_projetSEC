const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const prisma = new PrismaClient();

async function main() {
  const commandes = await prisma.commande.findMany({
    include: { lignes: { include: { produit: true } } },
  });

  console.log(`📦 ${commandes.length} commandes trouvées.`);

  let csv = "Product,Order Quantity,Order Date,Unit Price\n";
  commandes.forEach(cmd => {
    cmd.lignes.forEach(l => {
      const date = cmd.createdAt.toISOString().split("T")[0];
      csv += `"${l.produit.nom}",${l.quantite},${date},${l.prixUnitaire}\n`;
    });
  });

  fs.writeFileSync('mes_ventes.csv', csv);
  console.log(`✅ Fichier mes_ventes.csv généré.`);
}

main().finally(() => prisma.$disconnect());