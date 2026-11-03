import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Nom : 2 caractères minimum"),
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(8, "Mot de passe : 8 caractères minimum"),
  
  // Nouveaux champs
  phone: z.string().trim().min(8, "Numéro de téléphone invalide").optional().or(z.literal("")),
  address: z.string().trim().optional().or(z.literal("")),
  cin: z.string().trim().optional().or(z.literal("")),
  birthDate: z.string().optional().or(z.literal("")),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Email invalide"),
  password: z.string().min(1, "Mot de passe requis"),
});