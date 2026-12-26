import "./style.css"
import { catalogue } from "./catalogue.ts";
import { formatPrix } from "./outils.ts";
import type { Produit } from "./types.ts";

console.log("La boutique démarre");
import {
  ajouterAuPanier,
  retirerDuPanier,
  nombreArticles,
  totalPanier,
  type LignePanier
} from "./panier";

let panier: LignePanier[] = [];

function creerLignePanier(ligne: LignePanier): HTMLLIElement {
  const li = document.createElement("li");

  li.textContent = `${ligne.quantite} x ${ligne.produit.nom} : ${formatPrix(ligne.produit.prix * ligne.quantite)} `;

  const bouton = document.createElement("button");
  bouton.textContent = "Retirer";

  bouton.addEventListener("click", () => {
    panier = retirerDuPanier(panier, ligne.produit.id);
    afficherPanier();
  });

  li.appendChild(bouton);

  return li;
}
function afficherPanier(): void {
  listePanier.innerHTML = "";

  panier.forEach((ligne) => {
    listePanier.appendChild(creerLignePanier(ligne));
  });

  zoneTotal.textContent = formatPrix(totalPanier(panier));
  compteur.textContent = String(nombreArticles(panier));

  const panierEstVide = panier.length === 0;

  messagePanierVide.hidden = !panierEstVide;
  boutonVider.disabled = panierEstVide;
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

function produitsAffiches(): Produit[] {
  const recherche = champRecherche.value.trim().toLowerCase();
  const categorie = filtreCategorie.value;

  return catalogue.filter((produit) => {
    const bonneCategorie =
      categorie === "toutes" || produit.categorie === categorie;

    const bonNom = produit.nom.toLowerCase().includes(recherche);

    return bonneCategorie && bonNom;
  });
}

function creerCarte(produit: Produit): HTMLElement {
  const article = document.createElement("article");
  article.className = "carte";

  const titre = document.createElement("h3");
  titre.textContent = produit.nom;

  const prix = document.createElement("p");
  prix.className = "prix";
  prix.textContent = formatPrix(produit.prix);

  const bouton = document.createElement("button");
  bouton.type = "button";

  bouton.addEventListener("click", () => {
  panier = ajouterAuPanier(panier, produit);
  afficherPanier();
});
  if (produit.stock === 0) {
    bouton.textContent = "Épuisé";
    bouton.disabled = true;
  } else {
    bouton.textContent = "Ajouter au panier";
  }

  article.append(titre, prix, bouton);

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
afficherCatalogue();
afficherPanier();
void listePanier;
void zoneTotal;
void compteur;
void champRecherche;
void filtreCategorie;