import "./style.css"
import { catalogue } from "./catalogue.ts";
import { formatPrix, trierProduits, estTri, panierVersTexte, texteVersPanier} from "./outils.ts";
import type { Produit, Tri, Resume } from "./types.ts";

console.log("La boutique démarre");
import {
  ajouterAuPanier,
  changerQuantite,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  quantiteDans,
  codeValide,
  resumeCommande,
  type LignePanier
} from "./panier";

let panier: LignePanier[] = texteVersPanier(
  localStorage.getItem("boutique-panier"),
  catalogue
);
let tri: Tri ="aucun"

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  const boutonMoins = document.createElement("button");
  boutonMoins.textContent = "-";

  boutonMoins.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, -1);
    afficherPanier();
    afficherCatalogue();
  });

  const quantite = document.createElement("span");
  quantite.textContent = String(ligne.quantite);

  const boutonPlus = document.createElement("button");
  boutonPlus.textContent = "+";
  boutonPlus.disabled = ligne.quantite >= ligne.produit.stock;

  boutonPlus.addEventListener("click", () => {
    panier = changerQuantite(panier, ligne.produit.id, 1);
    afficherPanier();
    afficherCatalogue();
  });

  const nom = document.createElement("span");
  nom.textContent = ligne.produit.nom;

  const prix = document.createElement("span");
  prix.textContent = formatPrix(
    ligne.produit.prix * ligne.quantite
  );

  const boutonRetirer = document.createElement("button");
  boutonRetirer.textContent = "Retirer";

  boutonRetirer.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
    afficherCatalogue();
  });

  li.append(
    boutonMoins,
    quantite,
    boutonPlus,
    nom,
    prix,
    boutonRetirer
  );

  return li;
}

function afficherPanier(): void {
  listePanier.innerHTML = "";
localStorage.setItem(
  "boutique-panier",
  panierVersTexte(panier)
);
  panier.forEach((ligne) => {
    listePanier.appendChild(creerLignePanier(ligne));
  });

  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));

  const panierEstVide = panier.length === 0;

  messagePanierVide.hidden = !panierEstVide;
  boutonVider.disabled = panierEstVide;
  afficherResume()
}

function afficherResume(): void {
  const resume: Resume = resumeCommande(panier, codePromo);

  affichageSousTotal.textContent = formatPrix(resume.sousTotal);
  affichageRemise.textContent = formatPrix(resume.remise);

  affichageLivraison.textContent =
    resume.livraison === 0
      ? "Offerte"
      : formatPrix(resume.livraison);

  affichageTotalCommande.textContent = formatPrix(resume.total);
}


function trouver<T extends HTMLElement>(selecteur: string): T {
  const element = document.querySelector<T>(selecteur);

  if (!element) {
    throw new Error(`Élément ${selecteur} introuvable : vérifiez index.html`);
  }

  return element;
}
const zoneCatalogue = trouver<HTMLDivElement>("#catalogue");

const listePanier = trouver<HTMLUListElement>("#lignes-panier");

const zoneTotal = trouver<HTMLElement>("#total");

const compteur = trouver<HTMLSpanElement>("#compteur");

const messagePanierVide = trouver<HTMLParagraphElement>("#panier-vide");

const boutonVider = trouver<HTMLButtonElement>("#vider-panier");
boutonVider.addEventListener("click", () => {
  const confirmation = confirm("Voulez-vous vraiment vider le panier ?");

  if (confirmation) {
    panier = [];
    afficherPanier();
  }
});


const champRecherche = trouver<HTMLInputElement>("#recherche");

const filtreCategorie = trouver<HTMLSelectElement>("#filtre-categorie");
const choixTri = trouver<HTMLSelectElement>("#tri");

const formulairePromo = trouver<HTMLFormElement>("#form-promo");
const champPromo = trouver<HTMLInputElement>("#code-promo");
const messagePromo = trouver<HTMLParagraphElement>("#message-promo");

const affichageSousTotal = trouver<HTMLSpanElement>("#sous-total");
const affichageRemise = trouver<HTMLSpanElement>("#remise");
const affichageLivraison = trouver<HTMLSpanElement>("#livraison");
const affichageTotalCommande = trouver<HTMLSpanElement>("#total-commande");

let codePromo = "";

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

 const produits = catalogue.filter((produit) => {
  const bonneCategorie =
    categorie === "toutes" || produit.categorie === categorie;

  const bonNom = produit.nom.toLowerCase().includes(recherche);

  return bonneCategorie && bonNom;
});

return trierProduits(produits, tri);

}

function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const stock = document.createElement("p");
  const quantite = quantiteDans(panier, produit.id);
  const reste = produit.stock - quantite;

  const bouton = document.createElement("button");
  bouton.type = "button";

  if (produit.stock === 0) {
    stock.textContent = "Rupture de stock";
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else if (reste === 0) {
    stock.textContent = "Tout le stock est dans votre panier";
    bouton.textContent = "Stock atteint";
    bouton.disabled = true;
  } else if (reste <= 3) {
    stock.textContent = `Plus que ${reste} disponible(s)`;
    bouton.textContent = "Ajouter au panier";
  } else {
    stock.textContent = `En stock : ${reste}`;
    bouton.textContent = "Ajouter au panier";
  }

  bouton.addEventListener("click", () => {
    panier = ajouterAuPanier(panier, produit);
    afficherPanier();
    afficherCatalogue();
  });

  article.append(titre, prix, stock, bouton);

  return article;
}

function afficherCatalogue(): void {
  const produits = produitsAffiches();

  if (produits.length === 0) {
    zoneCatalogue.textContent = "Aucun produit ne correspond à votre recherche.";
    return;
  }

  zoneCatalogue.replaceChildren(...produits.map(creerCarte));
}
champRecherche.addEventListener("input", afficherCatalogue);

filtreCategorie.addEventListener("change", afficherCatalogue);

choixTri.addEventListener("change", () => {
  const valeur = choixTri.value;

  if (estTri(valeur)) {
    tri = valeur;
    afficherCatalogue();
  }
});
afficherCatalogue();
afficherPanier();

formulairePromo.addEventListener("submit", (event) => {
  event.preventDefault();

  const code = champPromo.value;

  if (codeValide(code)) {
    codePromo = code;
    messagePromo.textContent =
      "Code TERANGA10 appliqué : 10 % de remise.";
  } else {
    codePromo = "";
    messagePromo.textContent = "Code inconnu.";
  }

  afficherResume();
});

void listePanier;
void listePanier;
void zoneTotal;
void compteur;
void champRecherche;
void filtreCategorie;