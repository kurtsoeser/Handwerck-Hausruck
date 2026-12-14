# Inhalte verwalten

Die öffentliche Seite bleibt eine schnelle, statische GitHub-Pages-Site. Die Bearbeitung erfolgt über eine eigene deutsche Oberfläche:

**https://kurtsoeser.github.io/Handwerck-Hausruck/admin/**

Bis zur Einrichtung von Supabase zeigt die Seite den deutlichen Hinweis, dass die Verknüpfung noch fehlt. Danach kann eine freigegebene Person mit E-Mail und Passwort die Bereiche `Neuigkeiten`, `Events` und `Galerie` bearbeiten. Im Editor gibt es keine technischen Bearbeitungsbegriffe.

## Einmalige Einrichtung

1. Ein Supabase-Projekt erstellen.
2. Im Supabase SQL Editor die Datei `supabase-schema.sql` vollständig ausführen.
3. Unter **Authentication > Providers** die Anmeldung mit E-Mail/Passwort aktivieren.
4. Die gewünschte Redaktionsperson unter **Authentication > Users** einladen oder anlegen.
5. Die neue Benutzer-ID in `editor_profiles` mit Rolle `editor` oder `admin` eintragen.
   Alternativ die Zuordnung für `kurtsoeser@gmail.com` und `claus.soeser71@gmail.com` einmalig mit `supabase-migration.sql` ausführen.
6. Unter **Storage** den öffentlichen Bucket `gallery` bereitstellen. Das SQL-Schema legt ihn bereit oder aktualisiert ihn.
7. In `supabase-config.js` ausschließlich die öffentliche Projekt-URL und den öffentlichen `anon key` eintragen.
8. Nach dem Login kann „Bestehende Website-Inhalte übernehmen“ die News-, Event- und 17 Galerieeinträge einmalig in Supabase übertragen.

Nie einen Supabase `service_role key`, ein Passwort oder ein persönliches Admin-Geheimnis in `supabase-config.js`, im Browser oder in Git eintragen.

Nach der Einrichtung:

1. Die Admin-Adresse im Browser öffnen.
2. Mit der persönlichen Einladung beziehungsweise E-Mail und dem eigenen Passwort anmelden.
3. Neuigkeiten, Veranstaltungen oder Bilder bearbeiten.
4. Als Entwurf speichern oder direkt veröffentlichen.

## Daten und Sicherheit

- Öffentliche Inhalte werden gezielt lesbar gemacht.
- Entwürfe bleiben für Gäste unsichtbar.
- Bearbeitung und Bild-Uploads verlangen eine authentifizierte Redaktion und werden zusätzlich über RLS geprüft.
- `anon` erhält keinen Upload, Update oder Delete auf den Storage-Bucket `gallery`; öffentliche Bilder sind nur lesbar.
- Bei fehlender oder unvollständiger Supabase-Konfiguration lädt die öffentliche Website weiterhin die vorhandenen JSON-Inhalte in `content/` als Fallback.
- Die vorhandenen Website-Daten können einmalig mit `supabase-migration.sql` in den SQL Editor übertragen werden. Das Skript weist beide Redakteurs-E-Mails den Rollenrechten zu und legt die veröffentlichten News-, Event- und Galerieeinträge idempotent an.
