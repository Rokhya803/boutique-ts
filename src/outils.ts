import type { Produit, Tri } from "./types";
import type { LignePanier } from "./panier";

const formateur = new Intl.NumberFormat("fr-SN", {
  style: "currency",
  currency: "XOF"
});

export function formatPrix(montant: number): string {
  return formateur.format(montant);
}

export function trierProduits(produits: Produit[], tri: Tri): Produit[] {
  switch (tri) {
    case "aucun":
      return produits.toSorted((a, b) => a.id - b.id);

    case "prix-croissant":
      return produits.toSorted((a, b) => a.prix - b.prix);

    case "prix-decroissant":
      return produits.toSorted((a, b) => b.prix - a.prix);

    case "nom":
      return produits.toSorted((a, b) => a.nom.localeCompare(b.nom, "fr"));

    default:
      return produits;
  }
}

export function estTri(valeur: string): valeur is Tri {
  return (
    valeur === "aucun" ||
    valeur === "prix-croissant" ||
    valeur === "prix-decroissant" ||
    valeur === "nom"
  );
}

export function panierVersTexte(panier: LignePanier[]): string {
  const donnees = panier.map((ligne) => ({
    id: ligne.produit.id,
    quantite: ligne.quantite
  }));

  return JSON.stringify(donnees);
}

export function texteVersPanier(
  texte: string | null,
  catalogue: Produit[]
): LignePanier[] {
  if (texte === null) {
    return [];
  }

  try {
    const donnees: unknown = JSON.parse(texte);

    if (!Array.isArray(donnees)) {
      return [];
    }

    const panier: LignePanier[] = [];

    for (const element of donnees) {
      if (
        typeof element !== "object" ||
        element === null ||
        !("id" in element) ||
        !("quantite" in element) ||
        typeof element.id !== "number" ||
        typeof element.quantite !== "number" ||
        !Number.isInteger(element.quantite) ||
        element.quantite <= 0
      ) {
        continue;
      }

      const produit = catalogue.find(
        (p) => p.id === element.id
      );

      if (!produit || produit.stock <= 0) {
        continue;
      }

     const quantite = Math.min(element.quantite, produit.stock);

if (quantite <= 0) {
  continue;
}

      panier.push({
        produit,
        quantite: quantite
      });
    }

    return panier;
  } catch {
    return [];
  }
}