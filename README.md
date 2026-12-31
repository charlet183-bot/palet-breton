# Palet breton

Jeu mobile de palet breton en 3D : on lance en glissant le doigt, avec les vraies règles et des matchs classés en ligne.

Jouer : https://charlet183-bot.github.io/palet-breton/

## Fichiers

- `index.html` : le jeu, pour tous les modes (`?mode=carriere`, `train`, `ligne`, `match`, `duo`, `defi`, `coupe`, `fonte`)
- `carriere/` : le stade (menu), le concours, le calendrier et le vestiaire
- `carriere/joueur.js` : les adversaires, leur visage, leur maillot et leurs gestes
- `carriere/perso.js` : le générateur de personnage
- `carriere/lieux/` : les panoramas de Carentan, Bayeux et Caen, calculés avec Blender (scènes dans `outils/decors/`)
- `carriere/humain.bin`, `visage-a.webp`, `visage-b.webp` : corps, habits et visages, fabriqués par `outils/humain/cuit.py` à partir du corps MakeHuman (CC0, libre de droits)
- `phys.js` : la physique des palets, la même partout
- `main.js` : la main du joueur
- `planche.js` : la planche en peuplier et ses entailles
- `carriere/salle.js` : les concours de carrière en salle ou au stade, avec tous les matchs du tour en direct (`stade.js` : décor du stade ; `salle-sim.js` : calcul des autres matchs dans un fil à part ; `foule.js` + `foule.bin` : les 128 joueurs, cuits par `outils/humain/foule/`)
- `fete.js` : le décor vivant et les effets (points, confettis, ardoise)
- `net.js`, `ligue.js` : les matchs en ligne et le classement
- `sw.js` : le jeu hors connexion
- `config.js` : l'adresse du serveur et sa clé publique (ne jamais y mettre la clé secrète)
- `tex/`, `lib/` : textures, polices et bibliothèques (three.js, supabase-js)
- `confidentialite.html`, `licences.html` : pages demandées par Google Play
- `appli/` : l'application Android, fabriquée automatiquement à chaque changement (onglets « Actions » et « Releases »)
