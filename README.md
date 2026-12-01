# 24 jours de nous

Une expérience de calendrier de l’Avent romantique, immersive et entièrement statique, pensée d’abord pour mobile.

## Fonctionnement

- À partir du 1er décembre 2026, la personne choisit librement un tiroir encore fermé.
- Un seul nouveau tiroir peut être ouvert par date, selon le fuseau `Europe/Brussels`.
- Un tiroir ouvert ne s’ouvre jamais une seconde fois depuis le calendrier.
- Le cadeau reste consultable dans **Mes surprises** et peut ensuite être marqué comme utilisé.
- La progression est conservée localement dans le navigateur.
- Les onglets d’un même navigateur synchronisent leur choix pour empêcher une double ouverture le même jour.
- Le 24e cadeau déclenche une célébration finale dédiée.
- Chaque interaction possède un accompagnement sonore distinct : accueil, navigation, tiroir, carte, confirmation, fermeture et finale.

Le son est activé par défaut. Si le navigateur bloque la lecture automatique à l’arrivée, le premier geste déverrouille le carillon d’accueil puis laisse jouer normalement les sons suivants.

## Développement

```bash
npm install --legacy-peer-deps
npm run dev
```

Le mode de démonstration local `?preview=1` rend les 24 tiroirs testables sans limite quotidienne. Il est désactivé dans le build de production. `?finale=1` permet de vérifier localement la célébration finale. `?reset=1` remet la progression locale à zéro et réactive le son pour une nouvelle validation.

## Validation

```bash
npm run lint
npm test
npm run build
npm run test:e2e
```

## GitHub Pages

Le build Vite utilise des URLs relatives et fonctionne sous un chemin de projet GitHub Pages. Le workflow de déploiement est volontairement **manuel** (`workflow_dispatch`) : il ne doit être lancé qu’après approbation visuelle.

Pour rendre cette approbation techniquement obligatoire, configurer un reviewer requis sur l’environnement GitHub `github-pages` lors de la création du dépôt.

## Confidentialité

`localStorage` conserve la progression sur un appareil, mais ne protège pas des médias privés. Ne jamais ajouter de photos intimes à un dépôt public ou aux assets GitHub Pages. Une future version contenant des médias privés devra utiliser une authentification réelle et un stockage privé à URLs temporaires.
