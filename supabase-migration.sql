-- Run once in the Supabase SQL editor with project-owner privileges.
-- It seeds the existing public website content and grants both editor accounts.

insert into public.editor_profiles (user_id, email, role)
select id, email, 'admin'
from auth.users
where lower(email) in (
  'kurtsoeser@gmail.com',
  'claus.soeser71@gmail.com'
)
on conflict (user_id) do update
set email = excluded.email,
    role = 'admin';

delete from public.news;
insert into public.news (
  title,
  text,
  teaser,
  image,
  image_alt,
  status,
  updated_at
) values (
  'Eine neue Kleinserie entsteht.',
  'Derzeit wird eine Kleinserie eines einfachen Gebrauchsmessers erstellt.',
  'Näheres in Kürze!',
  'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/news.webp',
  'Mehrere Messerblätter als Werkstücke einer neuen Kleinserie',
  'published',
  now()
);

delete from public.events;
insert into public.events (date, type, title, url, status, position, updated_at) values
  (
    '30.01.2027',
    'Löffelschnitzkurs',
    'Werkschule Neumühle / Lambach',
    'https://www.werkschule.at/programm/',
    'published',
    0,
    now()
  ),
  (
    '01.05.2027',
    'Kunsthandwerksmarkt',
    'Krapfenkirtag Kohlgrube',
    'https://bergknappenkapelle-kohlgrube.at/termine',
    'published',
    1,
    now()
  );

delete from public.gallery_items;
insert into public.gallery_items (image, alt, caption, status, position, updated_at) values
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-09.webp',
    'Holzlöffel in verschiedenen Formen auf rustikaler Holzbodenfläche',
    'Holz · Form · Gebrauch',
    'published',
    0,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-05.webp',
    'Eine Auswahl handgeschnitzter Holzlöffel',
    'Löffel',
    'published',
    1,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-04.webp',
    'Holzlöffel mit breiten und schmalen Formen',
    'Regionalholz',
    'published',
    2,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-06.webp',
    'Mehrere handgefertigte Löffelformen nebeneinander',
    'Handarbeit',
    'published',
    3,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-11.webp',
    'Viele kleine geschnitzte Holzstücke in einer Sammlung',
    'Werkstücke',
    'published',
    4,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-14.webp',
    'Messer mit Stahlklinge und Holzgriff auf rustikaler Oberfläche',
    'Messer',
    'published',
    5,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-15.webp',
    'Mehrere Messerblätter mit Holzgriffen in einer Werkstatt',
    'Messer · in Arbeit',
    'published',
    6,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-13.webp',
    'Stahlmesser mit Holzgriff',
    'Klinge · Griff',
    'published',
    7,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-12.webp',
    'Ausgehöhltes Holzgefäß mit sichtbarer Maserung',
    'Anderes Handwerk',
    'published',
    8,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-03.webp',
    'Geschnitzte Holzwerkzeuge und Griffformen',
    'Werkzeug',
    'published',
    9,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-08.webp',
    'Mehrere Holzlöffel mit unterschiedlichen Maserungen',
    'Maserung',
    'published',
    10,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-01.webp',
    'Beil und Messer bei Holzwerkstücken',
    'Säge · Beil · Messer',
    'published',
    11,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-02.webp',
    'Mehrere Handwerksstücke aus hellem und dunklem Holz',
    'Handgearbeitete Holzformen',
    'published',
    12,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-07.webp',
    'Geschnitzte Holzformen in verschiedenen Größen',
    'Geschnitzte Holzformen',
    'published',
    13,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-10.webp',
    'Kleine Holzstücke aus der Werkstatt',
    'Werkstattstücke',
    'published',
    14,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-16.webp',
    'Mehrere Messer und Messerformen auf Holz',
    'Messerformen',
    'published',
    15,
    now()
  ),
  (
    'https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/work-17.webp',
    'Handgearbeitete Werkstücke aus Holz',
    'Holzarbeiten',
    'published',
    16,
    now()
  );
