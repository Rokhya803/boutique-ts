import type { Produit, Resume } from "./types";

export interface LignePanier {
  produit: Produit;
  quantite: number;
}

// Quantité d'un produit déjà présente dans le panier
export function quantiteDans(
  panier: LignePanier[],
  idProduit: number
): number {
  const ligne = panier.find(
    (ligne) => ligne.produit.id === idProduit
  );

  return ligne ? ligne.quantite : 0;
}

export function ajouterAuPanier(
  panier: LignePanier[],
  produit: Produit
): LignePanier[] {
  const quantite = quantiteDans(panier, produit.id);

  if (quantite >= produit.stock) {
    return panier;
  }

  const existe = panier.some((ligne) => ligne.produit.id === produit.id);

  if (!existe) {
    return [...panier, { produit, quantite: 1 }];
  }

  return panier.map((ligne) =>
    ligne.produit.id === produit.id
      ? { ...ligne, quantite: ligne.quantite + 1 }
      : ligne
  );
}

// 2. Retirer un produit du panier
export function retirerDuPanier(
  panier: LignePanier[],
  id: number
): LignePanier[] {
  return panier.filter((ligne) => ligne.produit.id !== id);
}

// 3. Calculer le nombre d'articles
export function nombreArticles(panier: LignePanier[]): number {
  return panier.reduce((total, ligne) => total + ligne.quantite, 0);
}

// 4. Calculer le prix total du panier
export function totalPanier(panier: LignePanier[]): number {
  return panier.reduce(
    (total, ligne) => total + ligne.produit.prix * ligne.quantite,
    0
  );
}

// 5. Changer la quantité d'un produit
export function changerQuantite(
  panier: LignePanier[],
  idProduit: number,
  ecart: number
): LignePanier[] {
  return panier
    .map((ligne) =>
      ligne.produit.id === idProduit
        ? {
            ...ligne,
            quantite: Math.min(
              ligne.produit.stock,
              ligne.quantite + ecart
            )
          }
        : ligne
    )
    .filter((ligne) => ligne.quantite > 0);
}

export const CODE_PROMO = "TERANGA10";
export const SEUIL_LIVRAISON = 30000;
export const FRAIS_LIVRAISON = 2000;


export const TAUX_REMISE = 10;

export function codeValide(code: string): boolean {
  return code.trim().toUpperCase() === CODE_PROMO;
}

export function resumeCommande(
  panier: LignePanier[],
  code: string
): Resume {
  const sousTotal = panier.reduce(
    (total, ligne) =>
      total + ligne.produit.prix * ligne.quantite,
    0
  );

  const remise = codeValide(code)
    ? Math.round(sousTotal * TAUX_REMISE / 100)
    : 0;

  const apresRemise = sousTotal - remise;

  const livraison =
    sousTotal === 0
      ? 0
      : apresRemise >= SEUIL_LIVRAISON
        ? 0
        : FRAIS_LIVRAISON;

  return {
    sousTotal,
    remise,
    livraison,
    total: apresRemise + livraison
  };
}