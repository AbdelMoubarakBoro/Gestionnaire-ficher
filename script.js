// ========================================
// 1. RÉCUPÉRATION DES ÉLÉMENTS HTML
// ========================================

const btnNouveauDossier = document.getElementById("btnNouveauDossier");
const btnAccueil = document.getElementById("btnAccueil");

const inputFichier = document.getElementById("inputFichier");
const rechercheFichier = document.getElementById("rechercheFichier");

const listeFichiers = document.getElementById("listeFichiers");
const messageVide = document.getElementById("messageVide");

const totalElements = document.getElementById("totalElements");
const totalFichiers = document.getElementById("totalFichiers");
const totalDossiers = document.getElementById("totalDossiers");

const cheminDossier = document.getElementById("cheminDossier");


// ========================================
// 2. INITIALISATION DES DONNÉES
// ========================================

// Chaque élément possède un identifiant unique.
// Les dossiers contiennent leurs propres éléments.

const racine = {
    id: "racine",
    nom: "Mes fichiers",
    type: "dossier",
    parentId: null,
    enfants: []
};

let elements = [racine];

let dossierActuel = "racine";


// ========================================
// 3. FONCTIONS UTILITAIRES
// ========================================

// Rechercher un élément par son identifiant

function trouverElement(id) {
    return elements.find(element => element.id === id);
}


// Obtenir les éléments d'un dossier

function obtenirEnfants(idDossier) {
    const dossier = trouverElement(idDossier);

    if (!dossier || dossier.type !== "dossier") {
        return [];
    }

    return dossier.enfants
        .map(id => trouverElement(id))
        .filter(Boolean);
}


// Formater la taille d'un fichier

function formaterTaille(taille) {

    if (taille < 1024) {
        return taille + " octets";
    }

    if (taille < 1024 * 1024) {
        return (taille / 1024).toFixed(2) + " Ko";
    }

    return (taille / (1024 * 1024)).toFixed(2) + " Mo";
}


// Choisir une icône selon le type

function obtenirIcone(element) {

    if (element.type === "dossier") {
        return "📁";
    }

    const extension = element.nom.split(".").pop().toLowerCase();

    const icones = {
        pdf: "📕",
        doc: "📘",
        docx: "📘",
        txt: "📄",
        jpg: "🖼️",
        jpeg: "🖼️",
        png: "🖼️",
        mp3: "🎵",
        mp4: "🎬",
        zip: "📦",
        xlsx: "📗",
        xls: "📗"
    };

    return icones[extension] || "📄";
}


// ========================================
// 4. AFFICHAGE DES ÉLÉMENTS
// ========================================

function afficherElements() {

    listeFichiers.innerHTML = "";

    const recherche = rechercheFichier.value.trim().toLowerCase();

    let elementsAffiches = obtenirEnfants(dossierActuel);

    // Recherche dans le dossier actuellement ouvert

    if (recherche !== "") {
        elementsAffiches = elementsAffiches.filter(element =>
            element.nom.toLowerCase().includes(recherche)
        );
    }

    // Affichage du message si aucun élément

    messageVide.style.display =
        elementsAffiches.length === 0 ? "block" : "none";

    // Création des cartes

    elementsAffiches.forEach(element => {

        const carte = document.createElement("div");
        carte.className = "fichier";

        const icone = document.createElement("div");
        icone.className = "icone";
        icone.textContent = obtenirIcone(element);

        const nom = document.createElement("div");
        nom.className = "nomFichier";
        nom.textContent = element.nom;

        const informations = document.createElement("div");
        informations.className = "informations";

        if (element.type === "dossier") {
            informations.textContent =
                element.enfants.length + " élément(s)";
        } else {
            informations.textContent =
                element.typeFichier + " | " +
                formaterTaille(element.taille);
        }

        const actions = document.createElement("div");
        actions.className = "actionsFichier";

        // Bouton Ouvrir

        if (element.type === "dossier") {

            const btnOuvrir = document.createElement("button");
            btnOuvrir.className = "btnOuvrir";
            btnOuvrir.textContent = "Ouvrir";

            btnOuvrir.addEventListener("click", function() {
                ouvrirDossier(element.id);
            });

            actions.appendChild(btnOuvrir);
        }

        // Bouton Renommer

        const btnRenommer = document.createElement("button");
        btnRenommer.className = "btnRenommer";
        btnRenommer.textContent = "Renommer";

        btnRenommer.addEventListener("click", function() {
            renommerElement(element.id);
        });

        actions.appendChild(btnRenommer);

        // Bouton Supprimer

        const btnSupprimer = document.createElement("button");
        btnSupprimer.className = "btnSupprimer";
        btnSupprimer.textContent = "Supprimer";

        btnSupprimer.addEventListener("click", function() {
            supprimerElement(element.id);
        });

        actions.appendChild(btnSupprimer);

        // Bouton Télécharger pour les fichiers

        if (element.type === "fichier") {

            const btnTelecharger = document.createElement("button");
            btnTelecharger.className = "btnTelecharger";
            btnTelecharger.textContent = "Télécharger";

            btnTelecharger.addEventListener("click", function() {
                telechargerFichier(element.id);
            });

            actions.appendChild(btnTelecharger);
        }

        carte.append(icone, nom, informations, actions);

        listeFichiers.appendChild(carte);

    });

    afficherStatistiques();
    afficherChemin();
}


// ========================================
// 5. AFFICHER LES STATISTIQUES
// ========================================

function afficherStatistiques() {

    const enfants = obtenirEnfants(dossierActuel);

    const nombreFichiers = enfants.filter(
        element => element.type === "fichier"
    ).length;

    const nombreDossiers = enfants.filter(
        element => element.type === "dossier"
    ).length;

    totalElements.textContent = enfants.length;
    totalFichiers.textContent = nombreFichiers;
    totalDossiers.textContent = nombreDossiers;
}


// ========================================
// 6. AFFICHER LE CHEMIN DU DOSSIER
// ========================================

function afficherChemin() {

    const dossier = trouverElement(dossierActuel);

    cheminDossier.textContent = " / " + dossier.nom;
}


// ========================================
// 7. CRÉER UN DOSSIER
// ========================================

function creerDossier() {

    const nom = prompt("Nom du nouveau dossier :");

    if (nom === null) {
        return;
    }

    const nomPropre = nom.trim();

    if (nomPropre === "") {
        alert("Le nom du dossier est obligatoire.");
        return;
    }

    const parent = trouverElement(dossierActuel);

    const doublon = obtenirEnfants(dossierActuel).some(
        element => element.nom.toLowerCase() === nomPropre.toLowerCase()
    );

    if (doublon) {
        alert("Un élément portant ce nom existe déjà.");
        return;
    }

    const nouveauDossier = {
        id: Date.now().toString() + Math.random().toString(16).slice(2),
        nom: nomPropre,
        type: "dossier",
        parentId: dossierActuel,
        enfants: []
    };

    elements.push(nouveauDossier);

    parent.enfants.push(nouveauDossier.id);

    afficherElements();
}


// ========================================
// 8. AJOUTER DES FICHIERS
// ========================================

function ajouterFichiers(fichiers) {

    const parent = trouverElement(dossierActuel);

    Array.from(fichiers).forEach(fichier => {

        const doublon = obtenirEnfants(dossierActuel).some(
            element => element.nom.toLowerCase() === fichier.name.toLowerCase()
        );

        if (doublon) {
            alert("Le fichier " + fichier.name + " existe déjà.");
            return;
        }

        const nouvelElement = {
            id: Date.now().toString() + Math.random().toString(16).slice(2),
            nom: fichier.name,
            type: "fichier",
            typeFichier: fichier.type || "Type inconnu",
            taille: fichier.size,
            parentId: dossierActuel,
            fichier: fichier
        };

        elements.push(nouvelElement);

        parent.enfants.push(nouvelElement.id);

    });

    afficherElements();

    inputFichier.value = "";
}


// ========================================
// 9. OUVRIR UN DOSSIER
// ========================================

function ouvrirDossier(id) {

    const dossier = trouverElement(id);

    if (!dossier || dossier.type !== "dossier") {
        return;
    }

    dossierActuel = id;

    afficherElements();
}


// ========================================
// 10. REVENIR À L'ACCUEIL
// ========================================

function revenirAccueil() {

    dossierActuel = "racine";

    rechercheFichier.value = "";

    afficherElements();
}


// ========================================
// 11. RENOMMER UN ÉLÉMENT
// ========================================

function renommerElement(id) {

    const element = trouverElement(id);

    const nouveauNom = prompt(
        "Nouveau nom :",
        element.nom
    );

    if (nouveauNom === null) {
        return;
    }

    const nomPropre = nouveauNom.trim();

    if (nomPropre === "") {
        alert("Le nom ne peut pas être vide.");
        return;
    }

    const doublon = obtenirEnfants(element.parentId).some(
        autre => autre.id !== id &&
        autre.nom.toLowerCase() === nomPropre.toLowerCase()
    );

    if (doublon) {
        alert("Un élément portant ce nom existe déjà.");
        return;
    }

    element.nom = nomPropre;

    afficherElements();
}


// ========================================
// 12. SUPPRIMER UN ÉLÉMENT
// ========================================

function supprimerElement(id) {

    const element = trouverElement(id);

    if (!element || element.id === "racine") {
        return;
    }

    const confirmation = confirm(
        "Voulez-vous vraiment supprimer " + element.nom + " ?"
    );

    if (!confirmation) {
        return;
    }

    // Supprimer aussi les éléments contenus dans un dossier

    function supprimerRecursivement(idElement) {

        const elementASupprimer = trouverElement(idElement);

        if (!elementASupprimer) {
            return;
        }

        if (elementASupprimer.type === "dossier") {
            [...elementASupprimer.enfants].forEach(supprimerRecursivement);
        }

        elements = elements.filter(
            autre => autre.id !== idElement
        );
    }

    supprimerRecursivement(id);

    // Retirer l'identifiant du dossier parent

    const parent = trouverElement(element.parentId);

    if (parent) {
        parent.enfants = parent.enfants.filter(
            identifiant => identifiant !== id
        );
    }

    afficherElements();
}


// ========================================
// 13. TÉLÉCHARGER UN FICHIER
// ========================================

function telechargerFichier(id) {

    const element = trouverElement(id);

    if (!element || element.type !== "fichier") {
        return;
    }

    const url = URL.createObjectURL(element.fichier);

    const lien = document.createElement("a");

    lien.href = url;
    lien.download = element.nom;

    document.body.appendChild(lien);

    lien.click();

    lien.remove();

    URL.revokeObjectURL(url);
}


// ========================================
// 14. GESTION DES ÉVÉNEMENTS
// ========================================

// Créer un dossier

btnNouveauDossier.addEventListener("click", creerDossier);


// Ajouter des fichiers

inputFichier.addEventListener("change", function() {

    ajouterFichiers(inputFichier.files);

});


// Rechercher un fichier

rechercheFichier.addEventListener("input", afficherElements);


// Revenir à l'accueil

btnAccueil.addEventListener("click", revenirAccueil);


// ========================================
// 15. AFFICHAGE INITIAL
// ========================================

afficherElements();