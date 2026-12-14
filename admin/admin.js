const config = window.HANDWERCK_SUPABASE_CONFIG || {};
const hasConfig =
  typeof config.url === "string" &&
  typeof config.anonKey === "string" &&
  config.url.startsWith("https://") &&
  config.anonKey.length > 20 &&
  !config.url.includes("DEINE") &&
  !config.anonKey.includes("DEIN");

const loginScreen = document.querySelector("#login-screen");
const workspace = document.querySelector("#workspace");
const loginForm = document.querySelector("#login-form");
const loginStatus = document.querySelector("#login-status");
const setupNote = document.querySelector("#setup-note");
const logoutButton = document.querySelector("#logout-button");
const toast = document.querySelector("#toast");

let supabaseClient = null;
let sessionUser = null;

const showToast = (message) => {
  toast.textContent = message;
  toast.hidden = false;
  window.setTimeout(() => {
    toast.hidden = true;
  }, 3500);
};

const setLoginStatus = (message) => {
  loginStatus.textContent = message || "";
};

if (!hasConfig) {
  setupNote.classList.add("is-visible");
  setupNote.textContent = "Die Verknüpfung ist noch nicht eingerichtet. Bitte zuerst die Supabase-Zugangsdaten ergänzen.";
  loginForm.querySelector("button").disabled = true;
} else {
  supabaseClient = window.supabase.createClient(config.url, config.anonKey);
}

const showWorkspace = (visible) => {
  loginScreen.hidden = visible;
  workspace.hidden = !visible;
};

const activateSection = (name) => {
  document.querySelectorAll(".workspace-tab").forEach((tab) => {
    tab.classList.toggle("is-active", tab.dataset.section === name);
  });
  document.querySelectorAll(".workspace-section").forEach((section) => {
    section.classList.toggle("is-active", section.id === `${name}-section`);
  });
};

document.querySelectorAll(".workspace-tab").forEach((tab) => {
  tab.addEventListener("click", () => activateSection(tab.dataset.section));
});

loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) return;
  setLoginStatus("Anmeldung läuft...");
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  if (error) {
    setLoginStatus(error.message);
    return;
  }
  sessionUser = data.user;
  setLoginStatus("");
  showWorkspace(true);
  await loadAll();
});

logoutButton.addEventListener("click", async () => {
  if (supabaseClient) await supabaseClient.auth.signOut();
  showWorkspace(false);
});

const ensureEditor = async () => {
  if (!supabaseClient || !sessionUser) return false;
  const { data, error } = await supabaseClient
    .from("editor_profiles")
    .select("role")
    .eq("user_id", sessionUser.id)
    .maybeSingle();
  if (error || !data) {
    showToast("Für diesen Zugang ist keine Bearbeitung freigeschaltet.");
    await supabaseClient.auth.signOut();
    showWorkspace(false);
    return false;
  }
  return true;
};

const uploadImage = async (file, prefix = "gallery") => {
  if (!file) return null;
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
    throw new Error("Bitte ein JPG-, PNG-, WebP- oder GIF-Bild auswählen.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Das Bild darf höchstens 8 MB groß sein.");
  }
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const path = `${prefix}/${crypto.randomUUID()}.${extension}`;
  const { error } = await supabaseClient.storage.from("gallery").upload(path, file, {
    cacheControl: "3600",
    upsert: false
  });
  if (error) throw error;
  const { data } = supabaseClient.storage.from("gallery").getPublicUrl(path);
  return data.publicUrl;
};

const loadNews = async () => {
  const { data, error } = await supabaseClient
    .from("news")
    .select("*")
    .order("updated_at", { ascending: false })
    .limit(1);
  if (error) throw error;
  const item = data?.[0] || null;
  document.querySelector("#news-id").value = item?.id || "";
  document.querySelector("#news-title").value = item?.title || "";
  document.querySelector("#news-text").value = item?.text || "";
  document.querySelector("#news-teaser").value = item?.teaser || "";
  document.querySelector("#news-image").value = item?.image || "";
  document.querySelector("#news-alt").value = item?.image_alt || "";
  document.querySelector("#news-preview").src = item?.image || "";
  document.querySelector("#news-preview").hidden = !item?.image;
};

document.querySelector("#news-file").addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (!file) return;
  const preview = document.querySelector("#news-preview");
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;
});

const saveNews = async (status) => {
  if (!(await ensureEditor())) return;
  const file = document.querySelector("#news-file").files?.[0];
  let image = document.querySelector("#news-image").value.trim();
  try {
    if (file) image = await uploadImage(file, "news");
  } catch (error) {
    showToast(error.message);
    return;
  }
  const record = {
    id: document.querySelector("#news-id").value || undefined,
    title: document.querySelector("#news-title").value.trim(),
    text: document.querySelector("#news-text").value.trim(),
    teaser: document.querySelector("#news-teaser").value.trim(),
    image,
    image_alt: document.querySelector("#news-alt").value.trim(),
    status,
    updated_at: new Date().toISOString()
  };
  if (!record.title) {
    showToast("Bitte eine Überschrift eingeben.");
    return;
  }
  const { data, error } = await supabaseClient
    .from("news")
    .upsert(record)
    .select()
    .maybeSingle();
  if (error) {
    showToast(error.message);
    return;
  }
  document.querySelector("#news-id").value = data.id;
  document.querySelector("#news-image").value = data.image || "";
  showToast(status === "published" ? "Neuigkeit veröffentlicht." : "Entwurf gespeichert.");
};

document.querySelector("#news-draft").addEventListener("click", () => saveNews("draft"));
document.querySelector("#news-publish").addEventListener("click", () => saveNews("published"));

const eventList = document.querySelector("#event-list");

const eventTemplate = (item = {}) => {
  const card = document.createElement("article");
  card.className = "item-card";
  card.dataset.id = item.id || "";
  card.innerHTML = `
    <div class="field"><label>Datum <input name="date" value="${escapeHtml(item.date || "")}" placeholder="30.01.2027"></label></div>
    <div class="field"><label>Art <input name="type" value="${escapeHtml(item.type || "")}" placeholder="Löffelschnitzkurs"></label></div>
    <div class="field"><label>Ort oder Titel <input name="title" value="${escapeHtml(item.title || "")}" placeholder="Werkschule Neumühle / Lambach"></label></div>
    <div class="field"><label>Link <input name="url" type="url" value="${escapeHtml(item.url || "")}" placeholder="https://"></label></div>
    <div class="field"><label>Reihenfolge <input name="position" type="number" min="0" value="${Number.isFinite(item.position) ? item.position : 0}"></label></div>
    <div class="editor-actions">
      <button type="button" class="secondary-button" data-event-draft>Als Entwurf speichern</button>
      <button type="button" class="primary-button" data-event-publish>Veröffentlichen</button>
      <button type="button" class="danger-button" data-event-delete>Löschen</button>
    </div>
  `;
  card.querySelector("[data-event-draft]").addEventListener("click", () => saveEvent(card, "draft"));
  card.querySelector("[data-event-publish]").addEventListener("click", () => saveEvent(card, "published"));
  card.querySelector("[data-event-delete]").addEventListener("click", () => deleteEvent(card));
  return card;
};

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

const loadEvents = async () => {
  const { data, error } = await supabaseClient
    .from("events")
    .select("*")
    .order("position", { ascending: true })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  eventList.replaceChildren();
  (data || []).forEach((item) => eventList.append(eventTemplate(item)));
};

const saveEvent = async (card, status) => {
  if (!(await ensureEditor())) return;
  const record = {
    id: card.dataset.id || undefined,
    date: card.querySelector('[name="date"]').value.trim(),
    type: card.querySelector('[name="type"]').value.trim(),
    title: card.querySelector('[name="title"]').value.trim(),
    url: card.querySelector('[name="url"]').value.trim(),
    position: Number(card.querySelector('[name="position"]').value) || 0,
    status,
    updated_at: new Date().toISOString()
  };
  if (!record.date || !record.title) {
    showToast("Bitte Datum und Titel eingeben.");
    return;
  }
  const { data, error } = await supabaseClient
    .from("events")
    .upsert(record)
    .select()
    .maybeSingle();
  if (error) {
    showToast(error.message);
    return;
  }
  card.dataset.id = data.id;
  showToast(status === "published" ? "Veranstaltung veröffentlicht." : "Entwurf gespeichert.");
};

const deleteEvent = async (card) => {
  if (!(await ensureEditor())) return;
  if (!card.dataset.id) {
    card.remove();
    return;
  }
  if (!window.confirm("Diese Veranstaltung löschen?")) return;
  const { error } = await supabaseClient.from("events").delete().eq("id", card.dataset.id);
  if (error) {
    showToast(error.message);
    return;
  }
  card.remove();
  showToast("Veranstaltung gelöscht.");
};

document.querySelector("#add-event").addEventListener("click", () => {
  eventList.prepend(eventTemplate());
});

const galleryList = document.querySelector("#gallery-list");

const galleryTemplate = (item = {}) => {
  const card = document.createElement("article");
  card.className = "item-card";
  card.dataset.id = item.id || "";
  card.innerHTML = `
    <div class="item-card-grid">
      <div>
        <img class="item-card-preview" alt="" src="${escapeHtml(item.image || "")}" ${item.image ? "" : "hidden"}>
        <div class="field"><label>Bild auswählen <input name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif"></label></div>
        <input name="image" type="hidden" value="${escapeHtml(item.image || "")}">
      </div>
      <div>
        <div class="field"><label>Alternativtext <input name="alt" value="${escapeHtml(item.alt || "")}"></label></div>
        <div class="field"><label>Bildunterschrift <input name="caption" value="${escapeHtml(item.caption || "")}"></label></div>
        <div class="field"><label>Reihenfolge <input name="position" type="number" min="0" value="${Number.isFinite(item.position) ? item.position : 0}"></label></div>
        <div class="editor-actions">
          <button type="button" class="secondary-button" data-gallery-draft>Als Entwurf speichern</button>
          <button type="button" class="primary-button" data-gallery-publish>Veröffentlichen</button>
          <button type="button" class="danger-button" data-gallery-delete>Löschen</button>
        </div>
      </div>
    </div>
  `;
  const fileInput = card.querySelector('[name="file"]');
  const preview = card.querySelector(".item-card-preview");
  fileInput.addEventListener("change", () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    preview.src = URL.createObjectURL(file);
    preview.hidden = false;
  });
  card.querySelector("[data-gallery-draft]").addEventListener("click", () => saveGalleryItem(card, "draft"));
  card.querySelector("[data-gallery-publish]").addEventListener("click", () => saveGalleryItem(card, "published"));
  card.querySelector("[data-gallery-delete]").addEventListener("click", () => deleteGalleryItem(card));
  return card;
};

const loadGallery = async () => {
  const { data, error } = await supabaseClient
    .from("gallery_items")
    .select("*")
    .order("position", { ascending: true })
    .order("updated_at", { ascending: false });
  if (error) throw error;
  galleryList.replaceChildren();
  (data || []).forEach((item) => galleryList.append(galleryTemplate(item)));
};

const saveGalleryItem = async (card, status) => {
  if (!(await ensureEditor())) return;
  let image = card.querySelector('[name="image"]').value.trim();
  const file = card.querySelector('[name="file"]').files?.[0];
  try {
    if (file) image = await uploadImage(file, "gallery");
  } catch (error) {
    showToast(error.message);
    return;
  }
  if (!image) {
    showToast("Bitte ein Bild auswählen.");
    return;
  }
  const record = {
    id: card.dataset.id || undefined,
    image,
    alt: card.querySelector('[name="alt"]').value.trim(),
    caption: card.querySelector('[name="caption"]').value.trim(),
    position: Number(card.querySelector('[name="position"]').value) || 0,
    status,
    updated_at: new Date().toISOString()
  };
  const { data, error } = await supabaseClient
    .from("gallery_items")
    .upsert(record)
    .select()
    .maybeSingle();
  if (error) {
    showToast(error.message);
    return;
  }
  card.dataset.id = data.id;
  card.querySelector('[name="image"]').value = data.image;
  showToast(status === "published" ? "Galeriebild veröffentlicht." : "Entwurf gespeichert.");
};

const deleteGalleryItem = async (card) => {
  if (!(await ensureEditor())) return;
  if (!card.dataset.id) {
    card.remove();
    return;
  }
  if (!window.confirm("Dieses Galeriebild löschen?")) return;
  const { error } = await supabaseClient.from("gallery_items").delete().eq("id", card.dataset.id);
  if (error) {
    showToast(error.message);
    return;
  }
  card.remove();
  showToast("Galeriebild gelöscht.");
};

document.querySelector("#add-gallery").addEventListener("click", () => {
  galleryList.prepend(galleryTemplate());
});

const loadAll = async () => {
  try {
    if (!(await ensureEditor())) return;
    await Promise.all([loadNews(), loadEvents(), loadGallery()]);
  } catch (error) {
    showToast(error.message);
  }
};

if (hasConfig) {
  supabaseClient.auth.getSession().then(({ data }) => {
    if (data.session?.user) {
      sessionUser = data.session.user;
      showWorkspace(true);
      loadAll();
    }
  });
}
