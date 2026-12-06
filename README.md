# GetQR Alpha

**Générateur local de QR codes et de codes-barres.** Composez un contenu, personnalisez son apparence, exportez en PNG ou SVG — sans compte, sans serveur, sans filigrane.

[![CI](https://github.com/diandidigital/getqralpha/actions/workflows/ci.yml/badge.svg)](https://github.com/diandidigital/getqralpha/actions/workflows/ci.yml)
[![Déploiement](https://github.com/diandidigital/getqralpha/actions/workflows/deploy.yml/badge.svg)](https://github.com/diandidigital/getqralpha/actions/workflows/deploy.yml)
[![Licence : MIT](https://img.shields.io/badge/licence-MIT-171814.svg)](LICENSE)

[**Ouvrir l’application**](https://diandidigital.github.io/getqralpha/) · [Signaler un problème](https://github.com/diandidigital/getqralpha/issues)

![Aperçu de GetQR Alpha](docs/screenshot-desktop.png)

## Pourquoi GetQR Alpha

La plupart des générateurs en ligne envoient vos contenus à un serveur, ajoutent un filigrane ou limitent les formats. GetQR Alpha fait tout dans le navigateur : les données saisies ne quittent jamais l’appareil.

- **9 usages QR** : texte, lien, Wi-Fi, e-mail, téléphone, SMS, carte de visite, coordonnées GPS et événement iCalendar.
- **12 symbologies** : Code 128, Code 39, EAN-13, EAN-8, UPC-A, UPC-E, ITF-14, ITF/I2of5, Codabar, Data Matrix, PDF417 et Aztec.
- **Personnalisation réelle** : modules carrés, arrondis ou en points, trois styles d’yeux, couleurs, dégradé, logo central et niveau de correction d’erreur.
- **Exports propres** : PNG jusqu’à 4096 px, SVG vectoriel, copie directe dans le presse-papiers.
- **Contrôles de qualité** : validation des clés EAN/UPC, zone de silence, avertissements de contraste et correction automatique en H lors de l’ajout d’un logo.
- **Vie privée par défaut** : aucun réseau, aucun cookie, aucun stockage persistant. L’historique de session disparaît à la fermeture de l’onglet.
- **Interface accessible** : navigation clavier, libellés ARIA, contrastes soignés et mise en page responsive.

## Démarrage

Prérequis : Node.js **22.12 ou supérieur** et npm.

```bash
git clone https://github.com/diandidigital/getqralpha.git
cd getqralpha
npm ci
npm run dev
```

L’application est servie sur `http://localhost:5173`.

### Scripts

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | Prévisualisation du build de production |
| `npm run check` | Vérification TypeScript seule |
| `npm test` | Tests unitaires Vitest |

## Formats pris en charge

### QR codes

| Contenu | Ce qui est encodé |
| --- | --- |
| Texte | Texte libre UTF-8 |
| Lien | URL `http` ou `https` normalisée |
| Wi-Fi | `WIFI:T:…;S:…;P:…;;` avec échappement des caractères réservés |
| E-mail | `mailto:` avec objet et corps préremplis |
| Téléphone | `tel:` |
| SMS | `SMSTO:` |
| Contact | vCard 3.0 |
| Lieu | `geo:latitude,longitude` |
| Événement | iCalendar (`VEVENT`) compatible agenda |

### Codes-barres

| Format | Famille | Particularité |
| --- | --- | --- |
| Code 128 | 1D | ASCII imprimable, jusqu’à 80 caractères |
| Code 39 | 1D | Majuscules, chiffres et symboles limités |
| EAN-13 | 1D | 12 chiffres + clé calculée |
| EAN-8 | 1D | 7 chiffres + clé calculée |
| UPC-A | 1D | 11 chiffres + clé calculée |
| UPC-E | 1D | 6 à 8 chiffres |
| ITF-14 | 1D | 13 chiffres + clé calculée |
| ITF / I2of5 | 1D | Nombre pair de chiffres |
| Codabar | 1D | Délimiteurs A à D |
| Data Matrix | 2D | Jusqu’à 1 200 caractères |
| PDF417 | 2D | Jusqu’à 1 500 caractères |
| Aztec | 2D | Jusqu’à 1 000 caractères |

Le rendu des codes-barres s’appuie sur [BWIPP](https://github.com/bwipp/postscriptbarcode) via [bwip-js](https://github.com/metafloor/bwip-js). Les QR codes sont produits par [node-qrcode](https://github.com/soldair/node-qrcode), puis dessinés par un moteur maison pour gérer les styles et le logo.

## Vérifications

La suite couvre les payloads QR (Wi-Fi, vCard, iCalendar, mailto, validation GPS), les clés de contrôle EAN/UPC, les contraintes de chaque symbologie et les options de rendu.

```bash
npm test
```

Les exports ont également été relus avec des décodeurs indépendants (ZXing, zxing-cpp et jsQR) pendant le développement, notamment pour les styles décoratifs et les codes avec logo.

## Architecture

```text
src/
├── components/       Interface React (ateliers, champs, aperçu, historique)
├── lib/
│   ├── qr.ts         Construction et validation des contenus QR
│   ├── qr-render.ts  Rendu canvas/SVG, styles et logo
│   ├── barcode.ts    Formats, validation et options BWIPP
│   ├── color.ts      Contraste et luminance
│   ├── download.ts   Téléchargement et presse-papiers
│   └── history.ts    Historique de session en mémoire
├── App.tsx
└── styles.css
```

Le code-barres est chargé à la demande : l’atelier QR reste léger et le moteur BWIPP n’est téléchargé qu’à l’ouverture de l’onglet « Code-barres ».

## Déploiement

Chaque push sur `main` déclenche :

1. `CI` — tests et build ;
2. `Deploy to GitHub Pages` — publication du dossier `dist/` sur GitHub Pages.

Pour activer la publication sur un fork : **Settings → Pages → Build and deployment → Source : GitHub Actions**, puis pousser sur `main`.

## Confidentialité

Aucune requête réseau n’est effectuée par l’application après le chargement des ressources. Les contenus, logos et préférences restent dans le navigateur. L’historique est conservé en mémoire uniquement et n’est jamais écrit dans `localStorage`.

## Contribuer

Les issues et pull requests sont bienvenues. Pour une contribution :

```bash
git checkout -b feat/ma-fonctionnalite
npm ci
npm test
npm run build
```

Merci de garder l’interface en français, les composants accessibles et les tests à jour.

## Licence

[MIT](LICENSE) © 2026 GetQR Alpha
