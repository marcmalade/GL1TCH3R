# GL1TCH3R

<p align="center"><strong>Français</strong> · <a href="README.md">Anglais</a></p>

<p align="center">
  <a href="https://github.com/marcmalade/GL1TCH3R/releases/latest/download/GL1TCH3R-Android.apk"><img src="docs/media/android.svg" width="360" alt="Télécharger le dernier APK Android"></a>
</p>

Générateur minimal de visuels glitch audio-réactifs, pensé pour la projection plein écran en paysage ou en portrait. Le même cœur WebGL 2 tourne comme PWA sur PC et dans une coque Capacitor sur Android.

## Galerie

Clique sur une capture pour l’ouvrir en grand. Les deux premières montrent le même seed avec deux niveaux de signal simulés.

<table>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Un passage calme</strong><br>
      <a href="docs/media/gallery/dipole-quiet.jpg"><img src="docs/media/gallery/dipole-quiet.jpg" width="100%" alt="Boucles bleues et violettes sur fond sombre"></a><br>
      Sur un signal faible, on distingue chaque boucle du dipôle magnétique.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Le même seed sur un impact</strong><br>
      <a href="docs/media/gallery/dipole-impact.jpg"><img src="docs/media/gallery/dipole-impact.jpg" width="100%" alt="Filaments cyan et roses enroulés en vortex"></a><br>
      Une attaque franche resserre les mêmes courbes et en illumine les contours.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Horizon filaire</strong><br>
      <a href="docs/media/gallery/wire-horizon.jpg"><img src="docs/media/gallery/wire-horizon.jpg" width="100%" alt="Grille de rubans multicolores qui plonge vers l’horizon"></a><br>
      Les basses courbent la grille de fils colorés jusqu’à former une vague.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Coupe de gyroïde</strong><br>
      <a href="docs/media/gallery/gyroid.jpg"><img src="docs/media/gallery/gyroid.jpg" width="100%" alt="Mosaïque orange et violette en spirale"></a><br>
      Une coupe dans une surface périodique fait apparaître une spirale de tesselles.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Traînées de particules</strong><br>
      <a href="docs/media/gallery/vectors.jpg"><img src="docs/media/gallery/vectors.jpg" width="100%" alt="Deux courants de particules bleues qui s’enroulent"></a><br>
      Les traînées révèlent le sens des courants. Une pression sur le dé change le motif.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Échos sonar</strong><br>
      <a href="docs/media/gallery/sonar.jpg"><img src="docs/media/gallery/sonar.jpg" width="100%" alt="Ondes jaunes et bleues autour d’un centre sombre"></a><br>
      Les anneaux persistent après la frappe. Le réglage Release détermine leur temps de retour au repos.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Entrées audio et visuelles</strong><br>
      <a href="docs/media/gallery/inputs-fr.jpg"><img src="docs/media/gallery/inputs-fr.jpg" width="100%" alt="Réglages du micro, des sources visuelles et de MIDI Learn"></a><br>
      Choisis une source sonore, ajoute la caméra ou des symboles, puis associe un pad MIDI au dé.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Retrouver un visuel</strong><br>
      <a href="docs/media/gallery/library-fr.jpg"><img src="docs/media/gallery/library-fr.jpg" width="100%" alt="Liste des seeds avec commandes de sauvegarde, de partage et d’import"></a><br>
      Sauvegarde un seed avec ses réglages de réaction et partage-le dans un fichier .gl1tch3r.
    </td>
  </tr>
  <tr>
    <td align="center" width="50%" valign="top">
      <strong>Guide intégré</strong><br>
      <a href="docs/media/gallery/help-fr.jpg"><img src="docs/media/gallery/help-fr.jpg" width="100%" alt="Écran d’aide avec choix de langue et six fiches pratiques"></a><br>
      Six fiches en sept langues te guident du choix de la source à la projection.
    </td>
    <td align="center" width="50%" valign="top">
      <strong>Seventh Moon</strong><br>
      <a href="docs/media/gallery/seventh-moon.jpg"><img src="docs/media/gallery/seventh-moon.jpg" width="100%" alt="Sigil vert lumineux entouré de symboles sur l’écran des crédits"></a><br>
      Dans les crédits, touche Seventh Moon. Chaque pression redistribue le sigil et les symboles qui gravitent autour.
    </td>
  </tr>
</table>

## Ce que contient la V19

- Dès la première visite, la PWA met en cache tous les fichiers nécessaires au démarrage hors ligne. Les playlists HLS imbriquées utilisent les chemins relatifs pour distinguer les segments de même nom quand ces chemins sont disponibles.

- Le premier chargement des familles lourdes est nettement raccourci sur les tablettes modestes : les 66 modèles gardent l’intégralité de leurs champs et espaces, mais ceux-ci sont maintenant regroupés en trois programmes WebGL au lieu de douze. Sur les GPU compatibles, les deux groupes secondaires sont préchauffés en parallèle pendant le rendu ; sur les appareils sans cette fonction, ils sont précompilés derrière l’écran de lancement pour garder le dé instantané.
- Les emplacements d’uniforms WebGL sont mémorisés au premier usage au lieu d’être recherchés à chaque frame. En mode `MAXIMALE`, une cadence durablement inférieure à 43 i/s active automatiquement un allègement discret de 12 % ; la pleine définition revient après plusieurs secondes fluides. Le mode `ÉQUILIBRÉE` reste un choix fixe et prévisible.
- Sur Android 10+, le microphone utilise la source native `VOICE_PERFORMANCE`, prévue par Android pour le traitement en temps réel et un couplage minimal avec la lecture. Les fenêtres FFT sont pré-calculées et les buffers de calcul réutilisés pour réduire les allocations, les pauses mémoire et la charge du thread audio, sans compresser les fichiers ni le son système.
- La perte rare du contexte WebGL (changement d’écran, projection ou pression mémoire Android) est détectée ; le moteur se recharge proprement lors de sa restauration au lieu de rester sur un écran noir.
- Dépendances d’exécution alignées sur Capacitor 7.6.8 et Vite 7.3.6, avec une suite de tests de non-régression dédiée aux performances.

- Le menu possède trois onglets explicites : `RÉGLAGES` pour les entrées et la réponse, `LOAD / SAVE` pour les seeds, et `AIDE` pour la langue, le manuel localisé et les crédits. Sur tablette en paysage, l’onglet Réglages tient sans ascenseur vertical.
- Les entrées sont regroupées par fonction : les trois sources audio sur une ligne, avec le gate directement sous le microphone ; caméra et images/symboles ont la même taille sur une ligne dédiée aux entrées visuelles. Les sliders suivent ensuite le trajet créatif énergie → impacts → présence → densité.
- Sur les pilotes compatibles, les variantes de shaders secondaires se compilent parallèlement et à la demande : la composition bascule brièvement sur une famille légère au lieu de bloquer l’image. Les autres appareils gardent le chargement historique. Aucune des 66 familles, aucun effet et aucune résolution de projection n’ont été retirés.
- Le toggle `DÉ À L’ÉCRAN` choisit entre un dé tactile toujours visible et une scène totalement propre pour le MIDI. Lorsque le dé est masqué, un appui long sur le fond rouvre les réglages.
- Le dé est centré en bas. Une pression change toujours exactement un visuel : les raccourcis cachés 5× et 7× ont été supprimés.
- Le bouton `CRÉDIT / SEVENTH MOON` lance directement l’easter egg, sans timing secret à mémoriser.
- Les fichiers `.m3u8` sont lisibles comme playlists HLS. Pour une playlist locale, sélectionner en une fois le manifeste et tous ses segments (`.ts`, `.m4s`, `.aac`, etc.) ; leurs chemins sont réécrits localement sans upload.
- Une note capturée par MIDI Learn déclenche immédiatement un nouveau seed ; un pad MIDI ne peut ouvrir aucun menu. Le bouton MIDI Learn devient aussi un bouton d’annulation pendant l’écoute.

- 66 familles procédurales internes sans catalogue visible : lignes, points, moiré, champs magnétiques, spirales, polygones, glyphes, tunnels, topographie, oscilloscopes XY, Voronoï, pointclouds, caméra traitée et seize nouvelles géométries mathématiques.
- Géométrie sacrée et technologie-organique : superformule de Gielis, phyllotaxie de Vogel, rapports φ/π et métalliques, tables modulaires, membranes de Chladni/Bessel, gyroides, attracteurs de Clifford et De Jong, Möbius, vesica, Metatron, nœuds de tore, fibres de Hopf, Thue–Morse et cercles de Ford/Farey.
- Générateur combinatoire déterministe en trois passes GPU : 20 espaces de coordonnées, 24 champs de déformation, 12 overlays, 16 feedbacks, 25 post-effets et huit modulateurs de mouvement. Les choix pondérés cachent les trames communes et ouvrent un espace de millions de combinaisons sans empiler des passes coûteuses.
- Chaque tirage reçoit un ID `G8-…` de 64 bits. Le même fichier seed reproduit la configuration graphique, les réglages de réaction et une miniature WebP de la matière visuelle active (symbole ou image caméra); l’onglet `LOAD / SAVE` charge, sauvegarde, importe ou partage un `.gl1tch3r`.
- Deux analyses distinctes : microphone avec gate adaptatif très léger, intensité et hauteur de voix; musique avec normalisation dynamique relative, crêtes et valeurs extrêmes. Le niveau du gate micro se règle de −72 à −24 dB. Son hystérésis, son hold prolongé et son release automatique suivent la stabilité du signal pour préserver les notes tenues sans laisser traîner le silence.
- Une compression montante douce stabilise le corps des voix et instruments au micro, tandis qu’un chemin parallèle non compressé conserve les attaques, changements de hauteur et transients.
- Les fichiers audio et le son système ne passent par aucun compresseur : leurs valeurs brutes sont complétées par un expander de crêtes qui extrait les variations d’un master dense sans aplatir son rapport dynamique.
- Les réglages ont désormais une vraie profondeur : `SENSIBILITÉ`, `IMPACTS` et `VOIX / LEAD` descendent presque jusqu’au silence au minimum et dépassent franchement le point neutre au maximum. `DENSITÉ` couvre une trame clairsemée à très riche (`0.15×` à `1.65×`) et agit aussi sur les overlays et détails secondaires.
- Interface et manuel d’utilisation multilingues mémorisés : français, anglais, allemand, espagnol, chinois, japonais et arabe, avec dates locales, libellés dynamiques et mise en page RTL pour l’arabe.
- Analyse rapide sur 512 échantillons des basses, médiums, aigus, niveau, transients batterie, présence voix/lead, hauteur spectrale et extrêmes.
- Sur Android, le microphone passe désormais par une capture native non traitée à petites lectures de 128 échantillons et trames d’analyse toutes les ~14 ms, au lieu du tampon WebRTC/WebView. Le gate adaptatif reste actif, avec une attaque visuelle micro plus directe.
- Capture Android à faible latence par blocs de 256 échantillons, avec FFT glissante et mises à jour visuelles jusqu’à ~47 Hz.
- Feedback GPU, miroir, kaléidoscope, tiling, plis, lentilles, polarisation, datamosh, blur, tearing, échos et scanlines. Les déchirures horizontales globales ne s’empilent plus : elles ne sont attribuées qu’à ~9 % des combinaisons, sur un seul étage, et apparaissent brièvement sur un impact fort.
- Switch `COLORS` : gris continus ou sept familles VHS/RGB, analogiques, nacrées, vaporwave, spectrales et radiantes, modulées par hue-shift lent, nerveux, continu ou discret. Une couleur fixe reste une exception intentionnelle.
- Huit formes universelles de mouvement combinables avec chaque preset : sinus, triangle, carré, sample & hold, random lissé, paliers binaires, jitter et impulsion. Toutes les formes dérivent, respirent ou zooment légèrement, sauf les rares presets volontairement monolithiques.
- Orientation portrait ou paysage automatique.
- Le son pilote le mouvement, la lumière, les distorsions et les impacts. Les transients déclenchent directement zooms, flashes, sauts temporels et tearing; la voix/lead pilote les balayages et ondulations. Sans signal, la composition reste fixe et très sombre.
- Sources audio : microphone, fichier, partage d’un onglet/écran sur PC et capture du son système Android.
- Caméra arrière en entrée visuelle 640 × 480 à 24–30 i/s : contours, trames, datamosh, oscilloscope et faux pointcloud, combinables avec la source audio active. L’upload vidéo est plafonné à 24 i/s pour préserver la tablette.
- Import de 1 à 8 images ou symboles, convertis localement en niveaux de gris continus sans recadrage destructif. Tant que la banque est chargée, chaque seed la traite comme une matière majeure : image centrale, mosaïque miroir, kaléidoscope, contour déformé, fondu séquentiel ou superposition de deux images. Le motif par défaut est une interférence procédurale neutre, jamais le logo.
- Sortie projection : le bouton `ÉCRAN / PROJECTEUR` ouvre la diffusion Android et signale les écrans de présentation détectés. La Lenovo Tab M9 prend en charge Wi-Fi Display mais son USB-C 2.0 ne fournit pas de sortie vidéo; sur PC, le plein écran fonctionne avec un câble, le mirroring ou un bureau étendu. L’écran reste allumé pendant la performance.
- MIDI Learn du dé avec mémorisation du canal et de la note, via Web MIDI sur PC et MIDI natif sur Android.
- Réglages persistants de langue, sensibilité globale, gate micro, release visuel, impacts, voix/lead, densité, résolution, couleurs et MIDI map. Le gate et le release sont également conservés dans chaque preset sauvegardé.
- Le slider `RELEASE` règle de 40 à 800 ms le retour des mouvements et lumières vers le repos pour toutes les sources. Sa valeur par défaut courte (160 ms) garde les coupures musicales nettes ; le gate micro adapte aussi son hold à ce réglage sans couper une note réellement tenue.
- Le dé génère une nouvelle combinaison et reste affiché en mode tactile; son toggle permet de l’effacer entièrement pour une performance MIDI. L’ID éphémère disparaît après 5 secondes. Aucun titre de preset n’est exposé.
- Easter egg génératif : chaque pression sur `SEVENTH MOON` crée un nouveau seed et redistribue selon une trame heptagonale le logo-sigil irradiant, le 7, la lune, le Cancer, le nombre 39, le pentacle et la signature « made with love by Arthur Lombard · 07/2026 ».
- En mode microphone, une hauteur dominante logarithmique de 50 Hz à 10 kHz pilote explicitement, selon le seed, la forme et le zoom, la distorsion du feedback ou la couleur/iridescence. La dynamique conserve séparément son rôle de vélocité et d’impact.
- Le sigil définitif est construit sur une Lissajous 2:3 : ses six points remplacent exactement les six auto-intersections extérieures, aux rapports `(±A/2, ±A/√2)` et `(±A√3/2, 0)`. Le cadre, les marges, l’icône Android, le splash, la PWA et l’easter egg dérivent tous de cette même source symétrique, sans coins blanchis ni recadrage déséquilibré.
- Appui long sur le dé pour rouvrir les réglages.
- Raccourcis PC : `Espace` randomise, `S` ouvre la source, `F` bascule le plein écran.

## Lancer sur PC

```powershell
npm install
npm run dev
```

Ouvrir ensuite l’adresse affichée par Vite. Pour l’installer comme une petite application autonome sous Windows, utiliser « Installer cette application » depuis Edge ou Chrome. Pour utiliser la PWA hors ligne, lance la version de production et attends la fin du premier chargement en ligne.

Build de production :

```powershell
npm run build
npm run preview
```

## Générer l’APK Android

Prérequis : Android Studio, Android SDK et JDK 21.

```powershell
npm install
npm run android:sync
npm run android:open
```

Dans Android Studio : **Build > Generate App Bundles or APKs > Generate APKs**.

[Télécharger le dernier APK Android](https://github.com/marcmalade/GL1TCH3R/releases/latest/download/GL1TCH3R-Android.apk).

Le mode « son système » Android utilise `AudioPlaybackCapture` dans un service `MediaProjection`. Android demande un consentement à chaque session et affiche une notification tant que la capture est active. Spotify, YouTube et les autres lecteurs ne produiront un signal que si leur politique Android autorise la capture; GL1TCH3R ne tente pas de contourner les flux protégés ou DRM.
