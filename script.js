const header = document.querySelector("[data-header]");
const navToggle = document.querySelector(".nav-toggle");
const nav = document.querySelector("#site-nav");
const heroSlides = Array.from(document.querySelectorAll("[data-hero-slide]"));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroSlides.length > 1 && !prefersReducedMotion.matches) {
  let activeHeroIndex = 0;
  window.setInterval(() => {
    heroSlides[activeHeroIndex].classList.remove("is-active");
    activeHeroIndex = (activeHeroIndex + 1) % heroSlides.length;
    heroSlides[activeHeroIndex].classList.add("is-active");
  }, 9000);
}

const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 80);
};

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

navToggle.addEventListener("click", () => {
  const isOpen = navToggle.getAttribute("aria-expanded") === "true";
  navToggle.setAttribute("aria-expanded", String(!isOpen));
  nav.classList.toggle("is-open", !isOpen);
});

nav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    navToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && nav.classList.contains("is-open")) {
    navToggle.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    navToggle.focus();
  }
});

const processTabs = Array.from(document.querySelectorAll("[data-process-tab]"));
const processPanels = Array.from(document.querySelectorAll("[data-process-panel]"));

const activateProcessTab = (tab) => {
  const name = tab.dataset.processTab;

  processTabs.forEach((item) => {
    const active = item === tab;
    item.setAttribute("aria-selected", String(active));
    item.tabIndex = active ? 0 : -1;
  });

  processPanels.forEach((panel) => {
    const active = panel.dataset.processPanel === name;
    panel.hidden = !active;
    panel.classList.toggle("is-active", active);
  });
};

processTabs.forEach((tab, index) => {
  tab.addEventListener("click", () => activateProcessTab(tab));
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowHome", "ArrowEnd"].includes(event.key)) return;
    event.preventDefault();
    let nextIndex = index;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + processTabs.length) % processTabs.length;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % processTabs.length;
    if (event.key === "ArrowHome") nextIndex = 0;
    if (event.key === "ArrowEnd") nextIndex = processTabs.length - 1;
    activateProcessTab(processTabs[nextIndex]);
    processTabs[nextIndex].focus();
  });
});

const lightbox = document.querySelector("[data-lightbox]");
const lightboxImage = document.querySelector("[data-lightbox-image]");
const lightboxCaption = document.querySelector("[data-lightbox-caption]");
let galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
let activeGalleryIndex = 0;

const showGalleryItem = (index) => {
  activeGalleryIndex = (index + galleryItems.length) % galleryItems.length;
  const item = galleryItems[activeGalleryIndex];
  const img = item.querySelector("img");
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = img.alt;
  lightboxCaption.textContent = item.dataset.caption || img.alt;
};

const refreshGalleryItems = () => {
  galleryItems = Array.from(document.querySelectorAll(".gallery-item"));
  galleryItems.forEach((item, index) => {
    item.addEventListener("click", () => {
      showGalleryItem(index);
      lightbox.showModal();
    });
  });
};

refreshGalleryItems();

document.querySelector("[data-lightbox-close]").addEventListener("click", () => lightbox.close());
document.querySelector("[data-lightbox-prev]").addEventListener("click", () => showGalleryItem(activeGalleryIndex - 1));
document.querySelector("[data-lightbox-next]").addEventListener("click", () => showGalleryItem(activeGalleryIndex + 1));

lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) lightbox.close();
});

lightbox.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") showGalleryItem(activeGalleryIndex - 1);
  if (event.key === "ArrowRight") showGalleryItem(activeGalleryIndex + 1);
});

const fetchCmsJson = async (path) => {
  try {
    const response = await fetch(path, { cache: "no-store" });
    if (!response.ok) throw new Error(`CMS content unavailable: ${response.status}`);
    return await response.json();
  } catch (error) {
    console.warn(error);
    return null;
  }
};

const loadNews = async () => {
  const data = await fetchCmsJson("./content/news.json");
  if (!data) return;
  document.querySelector("#news-title").textContent = data.title || "";
  document.querySelector("#news-text").textContent = data.text || "";
  document.querySelector("#news-teaser").textContent = data.teaser || "";

  if (data.image) {
    const source = document.querySelector("#news-source");
    const image = document.querySelector("#news-image");
    source.srcset = data.image;
    source.removeAttribute("type");
    image.src = data.image;
    image.alt = data.image_alt || "";
  }
};

const loadEvents = async () => {
  const data = await fetchCmsJson("./content/events.json");
  if (!data || !Array.isArray(data.events)) return;
  const grid = document.querySelector("#event-grid");
  grid.replaceChildren();

  data.events.forEach((event) => {
    const parts = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(event.date || "");
    const article = document.createElement("article");
    article.className = "event-card";

    const date = document.createElement("p");
    date.className = "event-date";
    const day = document.createElement("span");
    day.textContent = parts ? parts[1] : "";
    const monthYear = document.createElement("small");
    monthYear.textContent = parts ? `${parts[2]}\n${parts[3]}` : event.date || "";
    monthYear.style.whiteSpace = "pre-line";
    date.append(day, monthYear);

    const copy = document.createElement("div");
    copy.className = "event-copy";
    const type = document.createElement("p");
    type.className = "eyebrow dark";
    type.textContent = event.type || "";
    const title = document.createElement("h3");
    title.textContent = event.title || "";
    const link = document.createElement("a");
    link.href = event.url || "#";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.append(document.createTextNode("Zum Programm "));
    const arrow = document.createElement("span");
    arrow.setAttribute("aria-hidden", "true");
    arrow.textContent = "↗";
    link.append(arrow);

    copy.append(type, title, link);
    article.append(date, copy);
    grid.append(article);
  });
};

const loadGallery = async () => {
  const data = await fetchCmsJson("./content/gallery.json");
  if (!data || !Array.isArray(data.items)) return;
  const grid = document.querySelector("#gallery-grid");
  grid.replaceChildren();

  data.items.forEach((item, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "gallery-item";
    button.dataset.full = item.image || "";
    button.dataset.caption = item.caption || item.alt || "";

    const picture = document.createElement("picture");
    const image = document.createElement("img");
    image.src = item.image || "";
    image.alt = item.alt || "";
    picture.append(image);

    const label = document.createElement("span");
    label.textContent = item.caption || "";
    button.append(picture, label);
    grid.append(button);
  });

  refreshGalleryItems();
};

const publicConfig = window.HANDWERCK_SUPABASE_CONFIG || {};
const publicConfigReady =
  typeof publicConfig.url === "string" &&
  typeof publicConfig.anonKey === "string" &&
  publicConfig.url.startsWith("https://") &&
  publicConfig.anonKey.length > 20 &&
  !publicConfig.url.includes("DEINE") &&
  !publicConfig.anonKey.includes("DEIN");

const loadPublishedSupabaseContent = async () => {
  if (!publicConfigReady || !window.supabase) {
    await Promise.all([loadNews(), loadEvents(), loadGallery()]);
    return;
  }
  const client = window.supabase.createClient(publicConfig.url, publicConfig.anonKey);

  const { data: newsItems, error: newsError } = await client
    .from("news")
    .select("*")
    .eq("status", "published")
    .order("updated_at", { ascending: false })
    .limit(1);
  if (!newsError && newsItems?.[0]) {
    const item = newsItems[0];
    document.querySelector("#news-title").textContent = item.title || "";
    document.querySelector("#news-text").textContent = item.text || "";
    document.querySelector("#news-teaser").textContent = item.teaser || "";
    if (item.image) {
      const source = document.querySelector("#news-source");
      const image = document.querySelector("#news-image");
      source.srcset = item.image;
      source.removeAttribute("type");
      image.src = item.image;
      image.alt = item.image_alt || "";
    }
  } else {
    await loadNews();
  }

  const { data: events, error: eventsError } = await client
    .from("events")
    .select("*")
    .eq("status", "published")
    .order("position", { ascending: true })
    .order("updated_at", { ascending: false });
  if (!eventsError && Array.isArray(events) && events.length > 0) {
    const grid = document.querySelector("#event-grid");
    grid.replaceChildren();
    events.forEach((event) => {
      const parts = /^(\d{2})\.(\d{2})\.(\d{4})$/.exec(event.date || "");
      const article = document.createElement("article");
      article.className = "event-card";
      const date = document.createElement("p");
      date.className = "event-date";
      const day = document.createElement("span");
      day.textContent = parts ? parts[1] : "";
      const monthYear = document.createElement("small");
      monthYear.textContent = parts ? `${parts[2]}\n${parts[3]}` : event.date || "";
      monthYear.style.whiteSpace = "pre-line";
      date.append(day, monthYear);
      const copy = document.createElement("div");
      copy.className = "event-copy";
      const type = document.createElement("p");
      type.className = "eyebrow dark";
      type.textContent = event.type || "";
      const title = document.createElement("h3");
      title.textContent = event.title || "";
      const link = document.createElement("a");
      link.href = event.url || "#";
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.append(document.createTextNode("Veranstaltung "));
      const arrow = document.createElement("span");
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";
      link.append(arrow);
      copy.append(type, title, link);
      article.append(date, copy);
      grid.append(article);
    });
  } else {
    await loadEvents();
  }

  const { data: galleryItems, error: galleryError } = await client
    .from("gallery_items")
    .select("*")
    .eq("status", "published")
    .order("position", { ascending: true })
    .order("updated_at", { ascending: false });
  if (!galleryError && Array.isArray(galleryItems) && galleryItems.length > 0) {
    const grid = document.querySelector("#gallery-grid");
    grid.replaceChildren();
    galleryItems.forEach((item) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "gallery-item";
      button.dataset.full = item.image || "";
      button.dataset.caption = item.caption || item.alt || "";
      const picture = document.createElement("picture");
      const image = document.createElement("img");
      image.src = item.image || "";
      image.alt = item.alt || "";
      picture.append(image);
      const label = document.createElement("span");
      label.textContent = item.caption || "";
      button.append(picture, label);
      grid.append(button);
    });
    refreshGalleryItems();
  } else {
    await loadGallery();
  }
};

loadPublishedSupabaseContent();
