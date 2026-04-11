# Documentation DJI Bridge - Slater Security

Le composant `DJIBridge` (`app/pilote/dji-bridge.tsx`) sert de passerelle technique entre la radio-commande DJI (via sa WebView native) et l'infrastructure Cloud de Slater Security. Il permet de transformer le terminal de pilotage en un nœud de transmission de données en temps réel.

## 🚀 Fonctionnement du Processus

### 1. Initialisation Automatique
Au montage du composant, une tentative de connexion est lancée automatiquement après un délai de **1500ms**. Ce délai est nécessaire pour s'assurer que l'objet `window.djiBridge` a été injecté par le système Android/DJI dans la WebView.

### 2. Séquence de Connexion
Le processus suit les étapes suivantes définies dans `initConnection` :
1.  **Détection de l'API** : Vérifie la présence de `window.djiBridge`.
2.  **Chargement des Modules** : Vérifie si le module `thing` est chargé (`platformIsComponentLoaded`). Si non, il le charge dynamiquement (`platformLoadComponent`).
3.  **Identification** : Récupère le Serial Number de la Radio-Commande (RC) et de l'appareil (Aircraft).
4.  **Vérification de Liaison** : Interroge `thingGetConnectState()` pour confirmer que le drone est bien appairé et communique avec la radio.

### 3. États de Connexion
-   **`disconnected`** : État initial ou drone non appairé.
-   **`connecting`** : Phase d'interrogation de l'API bridge.
-   **`connected`** : Liaison active, transmission des données vers le cloud activée.
-   **`error`** : API introuvable (hors WebView) ou échec critique du chargement des modules.

## 🛠 Intégration Technique (API DJI)

Le composant communique avec le firmware DJI via les méthodes suivantes :

| Fonction | Description |
| :--- | :--- |
| `platformLoadComponent(name, param)` | Charge un module natif (ex: `thing`, `liveshare`). |
| `platformGetRemoteControllerSN()` | Récupère le SN unique de la télécommande. |
| `platformGetAircraftSN()` | Récupère le SN unique du drone connecté. |
| `thingGetConnectState()` | Retourne l'état de la liaison radio Drone-RC. |

## 📊 Télémétrie et Monitoring
Une fois connecté, le composant surveille :
-   **Batterie** : Niveau d'énergie restant du drone.
-   **GPS** : Nombre de satellites verrouillés pour la précision du positionnement.
-   **Altitude & Vitesse** : Données de vol critiques pour le suivi de mission.
-   **État du Flux** : Confirmation visuelle que la passerelle Radio-Cloud est active.

## 🎨 Interface Utilisateur (UX)
-   **Bouton Flottant (FAB)** : Toujours accessible en bas à droite, il change de couleur et d'icône selon l'état (Vert = OK, Rouge = Erreur).
-   **Panneau de Contrôle** : Déplié par clic pour voir les détails techniques (SN, Télémétrie).
-   **Retry Manuel** : En cas d'erreur (`error`), un bouton de repli permet de relancer la séquence d'initialisation sans rafraîchir la page.

## ⚠️ Notes Importantes
-   Le composant utilise `AnimatePresence` et `motion` de **Framer Motion** pour des transitions fluides.
-   Une simulation de mise à jour des données est active en mode `connected` pour maintenir l'interface vivante en l'absence de flux WebSocket réel durant le développement.
-   Les notifications `toast` (Sonner) sont utilisées pour informer le pilote des succès ou échecs de liaison.
