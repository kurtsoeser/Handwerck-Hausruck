# CMS-Architektur

## Öffentliche Admin-Adresse

**https://kurtsoeser.github.io/Handwerck-Hausruck/admin/**

Diese Adresse ist für den geschützten CMS-Zugang vorgesehen. Der Login wird erst nutzbar, nachdem Netlify Identity und Git Gateway eingerichtet und Claus persönlich eingeladen wurde. Die Admin-Adresse gehört nicht in die öffentliche Navigation und keine Zugangsdaten werden in Dateien oder HTML gespeichert.

Die Website bleibt eine reine statische GitHub-Pages-Site. Für Inhalte nutzt sie Decap CMS mit dem Netlify Identity-/Git-Gateway-Backend. Dieses Verhalten trennt Anmeldung und Webhosting:

- GitHub Pages stellt ausschließlich HTML, CSS, JavaScript und Medien bereit.
- Netlify Identity verwaltet Benutzeranmeldung und Sitzungen.
- Git Gateway erlaubt autorisierten Benutzern Commits in das GitHub-Repository, ohne dass ein persönliches Zugangs-Token im Browser oder Quelltext liegt.
- Decap CMS schreibt Neuigkeiten, Events und Galerieeinträge als kleine JSON-Dateien unter `content/`.
- Bilder werden unter `assets/uploads/` gespeichert.
- Der redaktionelle Workflow speichert Entwürfe und ermöglicht ein separates Veröffentlichen.

## Zugangsmodell

Echte Zugangsdaten, OAuth-Secrets, Invite-Tokens oder Initialpasswörter dürfen nicht in diesem Repository angelegt werden.

Der erste Benutzer wird erst eingerichtet, nachdem die Netlify-Identitätsseite und Git Gateway für dieses Repository freigeschaltet sind:

1. Einen kurzen Netlify-Site-Namen reservieren, der ausschließlich als CMS-Identitätsdienst dient.
2. In Netlify **Identity** aktivieren.
3. **Registration** auf `Invite only` stellen.
4. Einen GitHub-OAuth-App-Client für Netlify Identity anlegen.
5. Den GitHub-OAuth-Callback der OAuth-App auf `https://api.netlify.com/auth/done` setzen.
6. Client-ID und Client-Secret in den Netlify-Identity-Einstellungen unter dem externen GitHub-Anbieter hinterlegen.
7. **Git Gateway** aktivieren und den Zugriff auf dieses GitHub-Repository autorisieren.
8. Claus über die Netlify-Identity-Oberfläche einladen.
9. Nach Abschluss der Einladung die öffentliche Identity-API-URL in `admin/index.html` im Meta-Tag `cms-identity-url` eintragen.

GitHub OAuth darf nicht über Browser-Geheimnisse oder Commit-Credentials ersetzt werden. Das OAuth-Secret bleibt ausschließlich auf dem Identity-/OAuth-Backend.

## Einmaliges Einrichten

### 1. Netlify Identity aktivieren

In Netlify für die kurze Identity-Site:

- `Identity > Settings and usage > Registration > Invite only`
- `Identity > Settings and usage > External providers > GitHub`
- GitHub OAuth Client-ID und OAuth-Secret eintragen
- `Identity > Services > Git Gateway` aktivieren
- Repository `kurtsoeser/Handwerck-Hausruck` und den Branch `main` autorisieren

### 2. Identity-URL in das Admin eintragen

Nach dem Aktivieren steht eine öffentliche API-Adresse ähnlich dieser zur Verfügung:

`https://CMS-NETLIFY-SITE.netlify.app/.netlify/identity`

Diese Adresse wird in `admin/index.html` in das Meta-Tag eingetragen:

`<meta name="cms-identity-url" content="https://CMS-NETLIFY-SITE.netlify.app/.netlify/identity">`

Das ist keine Zugangsinformation. Die URL darf erst ersetzt werden, nachdem die Identity-Site eingerichtet wurde.

### 3. Ersten Benutzer einladen

Im Netlify-Dashboard:

- `Identity > Invite users`
- Einladung an Claus versenden
- Dem Benutzer beim ersten Login ein eigenes Passwort setzen
- Zusätzliche Benutzer erst dann einladen, wenn sie Redaktionszugriff benötigen

Die konkrete Einladung, E-Mail und das Passwort werden außerhalb des Repositorys verwaltet.

## Inhalte pflegen

Nach dem Login unter `/admin/` sind drei Bereiche vorhanden:

- **Neuigkeiten:** Überschrift, Text, kurzer Abschluss und Bild
- **Events:** Datum, Art der Veranstaltung, Ort/Titel und Link
- **Galerie:** Bild, Alternativtext und Bildunterschrift

Der redaktionelle Workflow bietet Entwurf und Veröffentlichen. Ein veröffentlichter Eintrag wird als Commit auf den konfigurierten Branch geschrieben. GitHub Pages aktualisiert die öffentliche Seite danach über den normalen Static-Site-Prozess.
