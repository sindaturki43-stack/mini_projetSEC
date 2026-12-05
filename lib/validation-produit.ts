import { z } from "zod";

export const produitSchema = z.object({
  nom: z.string().trim().min(2, "Nom : 2 caractères minimum"),
  reference: z.string().trim().min(1, "Référence obligatoire"),
  code: z.string().trim().optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  prix: z
    .union([z.string(), z.number()])
    .optional()
    .transform((v) => {
      if (v === "" || v === undefined) return null;
      const n = typeof v === "string" ? parseFloat(v) : v;
      return isNaN(n) ? null : n;
    }),
  image: z.string().trim().optional().or(z.literal("")),
  images: z.string().optional().or(z.literal("")),
  couleurs: z.string().trim().optional().or(z.literal("")),
  dimensions: z.string().trim().optional().or(z.literal("")),
  stock: z.union([z.string(), z.number()])
    .optional()
    .transform((v) => {
      if (v === "" || v === undefined) return 0;
      const n = typeof v === "string" ? parseInt(v, 10) : v;
      return isNaN(n) ? 0 : n;
    }),
  disponible: z.boolean().optional().default(true),
  actif: z.boolean().optional().default(true),
  
  
  categorieId: z.union([z.string(), z.number()])
    .optional()
    .nullable()
    .transform((v) => {
      if (v === "" || v === undefined || v === null) return null;
      const n = typeof v === "string" ? parseInt(v, 10) : v;
      return isNaN(n) ? null : n;
    }),
});