# Oracle des Mille Lys — composant intégrable

Le jeu est un Web Component en JavaScript natif, sans bibliothèque ni serveur applicatif. Son style est isolé dans un Shadow DOM pour éviter les conflits avec systeme.io et les PWA. Le composant charge les polices Cinzel et Lora depuis Google Fonts ; une connexion internet côté navigateur est nécessaire pour les afficher, sinon une police de remplacement est utilisée.

## Aperçu local

Dans l’archive GitHub Pages, sers le dossier décompressé en HTTP puis ouvre `/`. L’archive place `index.html`, `oracle-deck.js` et `cards/` à la racine pour que la démo et l’embed aient les mêmes chemins.

## Intégration

Pour GitHub Pages, copie le contenu de l’archive à la racine du dépôt `MLFlux-light` et active Pages sur cette source. La disposition attendue est `index.html`, `oracle-deck.js` et `cards/card-01.jpg` à `cards/card-48.jpg`. Chaque face est demandée individuellement après la sélection d’une carte. Les dos sont dessinés en CSS ; le PDF complet n’est pas chargé.

Dans le bloc HTML de systeme.io ou dans le HTML de ta PWA, copie le contenu de [`embed-example.html`](./embed-example.html). Il suffit d’indiquer l’URL publique du script une seule fois. Par défaut, le composant résout `cards/` depuis le dossier où se trouve ce script, et non depuis l’URL de la page hôte ; les domaines distincts du site et des PWA ne cassent donc pas le chemin des images. L’attribut facultatif `cards-base` peut remplacer ce dossier ; toute valeur relative est elle aussi résolue depuis le script.

Le titre, le sous-titre, le paragraphe de présentation et le nom du paquet sont des éléments HTML avec `slot="title"`, `slot="subtitle"`, `slot="description"` et `slot="deck-label"`. Tu peux les modifier dans `index.html` ou dans le HTML de la page qui intègre le jeu.

## Langues et textes

Il n’est pas nécessaire de créer une version JavaScript du jeu par langue. Conserve le même `oracle-deck.js` et traduis les valeurs du dictionnaire JSON placé dans la balise `<oracle-deck>` avec `slot="translations"`. Les noms de clés doivent rester inchangés ; les valeurs contenant `{{count}}`, `{{limit}}`, `{{used}}` ou `{{id}}` conservent ces variables. Mets aussi `lang="en"`, `lang="de"` ou la langue correspondante sur la balise `<oracle-deck>` et sur la page HTML. Les clés non fournies reprennent le français par défaut. Le dictionnaire complet et modifiable est dans `index.html` et dans `embed-example.html`.

## Apparence et intégration

L’extérieur du composant et son élément hôte ont un fond transparent : le fond du site qui l’intègre transparaît. Le panneau du jeu garde son fond clair légèrement opaque et son espace de tirage sa texture douce. Le fond gris de la page de démonstration a été supprimé ; cette couleur venait de `index.html`, pas du composant embarqué.

Les polices de titre sont Cinzel ; les textes courants et paragraphes utilisent Lora. Le bouton de tirage emploie le dégradé vert demandé. Le curseur de zoom reprend le dégradé des dos de cartes.

Le curseur « Zoom des cartes » va de 50 % au maximum disponible. Sur téléphone, la carte reste dans un cadre d’un tiers de la largeur et de la hauteur du plateau ; sur ordinateur, son maximum correspond à la taille native des images, 269 × 379 px.

## Tirages et protection des images

Le tirage aléatoire est limité à trois utilisations par jour selon la date locale de l’appareil. Le compteur est stocké dans `localStorage`, propre à chaque navigateur ; il peut être réinitialisé en effaçant ses données ou en changeant d’appareil. Ce n’est pas une limite anti-contournement.

Chaque tableau accepte 25 cartes révélées. Le bouton rond « Recommencer » vide le tableau et remélange le paquet sans remettre le compteur quotidien à zéro. Les sélections manuelles ne consomment pas le quota de tirages aléatoires, mais comptent dans la limite de 25 cartes.

Un dépôt GitHub public ou un CDN public expose toujours les images individuelles aux personnes qui connaissent leurs URL. Le chargement à la demande évite de récupérer le PDF et les images non choisies, mais ne peut pas empêcher l’enregistrement d’une carte déjà affichée. Si le PDF original reste dans un dépôt public, il demeure récupérable directement depuis GitHub.
