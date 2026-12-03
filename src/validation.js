const { z } = require("zod");
const { ValidationError } = require("./error");

// Les schémas décrivent la forme attendue de chaque requête.
const creerCarteSchema = z.object({
  column: z.string().trim().min(1, "colonne obligatoire"),
  title: z
    .string()
    .trim()
    .min(1, "titre obligatoire")
    .max(100, "titre trop long (100 max)"),
});

const deplacerCarteSchema = z.object({
  // à toi : la colonne d'arrivée "to" est du texte non vide
  to: z.string().trim().min(1, "texte obligatoire"),
});

const idSchema = z.object({
  // à toi : "id" vient de l'URL donc c'est du texte à convertir en nombre
  // indice : z.coerce.number().int().positive()
  id: z
    .string()
    .regex(/^\d+$/, "Format Invalide présence de lettre")
    .transform(Number)
    .refine((val) => val > 0, "le nombre doit être positif"),
});

// Fabrique un middleware qui valide req[source] ("body" ou "params").
function validate(schema, source) {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});

    if (!result.success) {
      const message = result.error.issues
        .map((issue) => `${issue.path.join(".")} : ${issue.message}`)
        .join(" ; ");
      throw new ValidationError(message);
    }

    req[source] = result.data; // les données nettoyées (trim, nombre converti)
    next();
  };
}

module.exports = { validate, creerCarteSchema, deplacerCarteSchema, idSchema };
