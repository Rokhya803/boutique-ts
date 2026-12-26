import type { Produit, Tri } from "./types";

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