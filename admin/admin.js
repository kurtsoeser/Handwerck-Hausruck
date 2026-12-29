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
const resetPasswordLink = document.querySelector("#reset-password-link");
const resetDialog = document.querySelector("#reset-dialog");
const resetForm = document.querySelector("#reset-form");
const resetEmail = document.querySelector("#reset-email");
const resetDialogStatus = document.querySelector("#reset-dialog-status");
const resetDialogClose = document.querySelector("#reset-dialog-close");
const passwordResetCard = document.querySelector("#password-reset-card");
const passwordResetForm = document.querySelector("#password-reset-card");
const passwordResetStatus = document.querySelector("#password-reset-status");
const newPassword = document.querySelector("#new-password");
const repeatPassword = document.querySelector("#repeat-password");
const loginSubmit = document.querySelector("#login-form button[type=\"submit\"]");
const passwordResetSubmit = passwordResetCard.querySelector("button[type=\"submit\"]");

if (loginSubmit) {
  loginSubmit.style.setProperty("background", "#f2eddf", "important");
  loginSubmit.style.setProperty("color", "#10251d", "important");
  loginSubmit.style.setProperty("border", "1px solid #d2b27f", "important");
}

if (passwordResetSubmit) {
  passwordResetSubmit.style.setProperty("background", "#f2eddf", "important");
  passwordResetSubmit.style.setProperty("color", "#10251d", "important");
  passwordResetSubmit.style.setProperty("border", "1px solid #d2b27f", "important");
}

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

const showPasswordReset = () => {
  loginScreen.hidden = false;
  workspace.hidden = true;
  loginForm.hidden = true;
  passwordResetCard.hidden = false;
  passwordResetStatus.textContent = "";
  newPassword.value = "";
  repeatPassword.value = "";
  stripLoginAddressData();
  window.setTimeout(() => newPassword.focus(), 50);
};

const showLogin = (message = "") => {
  passwordResetCard.hidden = true;
  loginForm.hidden = false;
  loginScreen.hidden = false;
  workspace.hidden = true;
  setLoginStatus(message);
};

const stripLoginAddressData = () => {
  window.history.replaceState(null, "", window.location.pathname);
};

const clearLoginFields = () => {
  const emailInput = document.querySelector("#email");
  const passwordInput = document.querySelector("#password");
  if (passwordInput) passwordInput.value = "";
  if (emailInput) emailInput.value = "";
};

window.addEventListener("pagehide", () => {
  const passwordInput = document.querySelector("#password");
  if (passwordInput) passwordInput.value = "";
  stripLoginAddressData();
});

const isPasswordRecoveryRoute = () => {
  const hash = window.location.hash.startsWith("#")
    ? window.location.hash.slice(1)
    : window.location.hash;
  const hashParams = new URLSearchParams(hash);
  const searchParams = new URLSearchParams(window.location.search);
  return (
    hashParams.get("type") === "recovery" ||
    searchParams.get("type") === "recovery" ||
    window.location.hash.includes("access_token")
  );
};

const initializePasswordRecovery = async () => {
  if (!supabaseClient) {
    stripLoginAddressData();
    return;
  }

  supabaseClient.auth.onAuthStateChange((event) => {
    if (event === "PASSWORD_RECOVERY") {
      showPasswordReset();
    }
  });

  const { data } = await supabaseClient.auth.getSession();
  if (isPasswordRecoveryRoute()) {
    if (data.session) {
      showPasswordReset();
    } else {
      showLogin("Der Link zum Zurücksetzen ist ungültig oder abgelaufen.");
      stripLoginAddressData();
    }
  } else {
    stripLoginAddressData();
  }
};

initializePasswordRecovery();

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
  stripLoginAddressData();
  if (!supabaseClient) return;
  setLoginStatus("Anmeldung läuft...");
  const email = document.querySelector("#email").value.trim();
  const password = document.querySelector("#password").value;
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email, password });
  document.querySelector("#password").value = "";
  if (error) {
    setLoginStatus(error.message);
    clearLoginFields();
    stripLoginAddressData();
    return;
  }
  sessionUser = data.user;
  setLoginStatus("");
  clearLoginFields();
  stripLoginAddressData();
  showWorkspace(true);
  await loadAll();
});

logoutButton.addEventListener("click", async () => {
  if (supabaseClient) await supabaseClient.auth.signOut();
  clearLoginFields();
  stripLoginAddressData();
  showWorkspace(false);
});

resetPasswordLink.addEventListener("click", () => {
  resetDialogStatus.textContent = "";
  resetEmail.value = document.querySelector("#email").value.trim();
  if (typeof resetDialog.showModal === "function") {
    resetDialog.showModal();
  } else {
    resetDialog.setAttribute("open", "");
  }
  window.setTimeout(() => resetEmail.focus(), 50);
});

resetDialogClose.addEventListener("click", () => {
  resetDialogStatus.textContent = "";
  resetDialog.close();
});

resetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    resetDialogStatus.textContent = "Die Verknüpfung ist noch nicht eingerichtet.";
    return;
  }
  const email = resetEmail.value.trim();
  if (!email) {
    resetDialogStatus.textContent = "Bitte die E-Mail-Adresse eingeben.";
    resetEmail.focus();
    return;
  }
  resetDialogStatus.textContent = "E-Mail wird gesendet...";
  const { error } = await supabaseClient.auth.resetPasswordForEmail(email, {
    redirectTo: "https://kurtsoeser.github.io/Handwerck-Hausruck/admin/"
  });
  if (error) {
    resetDialogStatus.textContent = "Die E-Mail konnte nicht gesendet werden. Bitte später erneut versuchen.";
    return;
  }
  resetDialogStatus.textContent = "Die E-Mail zum Zurücksetzen wurde gesendet. Bitte Posteingang und Spam-Ordner prüfen.";
  resetEmail.value = "";
});

passwordResetForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabaseClient) {
    passwordResetStatus.textContent = "Die Verknüpfung ist noch nicht eingerichtet.";
    return;
  }

  const password = newPassword.value;
  const repeat = repeatPassword.value;
  if (password.length < 6) {
    passwordResetStatus.textContent = "Bitte mindestens 6 Zeichen verwenden.";
    newPassword.focus();
    return;
  }
  if (password !== repeat) {
    passwordResetStatus.textContent = "Die beiden Passwörter stimmen nicht überein.";
    repeatPassword.focus();
    return;
  }

  passwordResetStatus.textContent = "Passwort wird geändert...";
  const { error } = await supabaseClient.auth.updateUser({ password });
  if (error) {
    passwordResetStatus.textContent = "Das Passwort konnte nicht geändert werden. Bitte die Vorgaben von Supabase beachten.";
    return;
  }

  await supabaseClient.auth.signOut();
  newPassword.value = "";
  repeatPassword.value = "";
  stripLoginAddressData();
  showLogin("Passwort wurde erfolgreich geändert. Bitte melden Sie sich mit dem neuen Passwort an.");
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

const setUploadStatus = (zone, message, kind = "") => {
  const status = zone?.querySelector(".upload-status");
  if (!status) return;
  status.textContent = message;
  status.classList.toggle("is-error", kind === "error");
  status.classList.toggle("is-success", kind === "success");
};

const validateImageFile = (file) => {
  if (!file) return "Bitte eine Datei auswählen.";
  if (!["image/jpeg", "image/png", "image/webp", "image/gif"].includes(file.type)) {
    return "Nicht unterstützt. Bitte ein JPG-, PNG-, WebP- oder GIF-Bild auswählen.";
  }
  if (file.size > 8 * 1024 * 1024) {
    return "Die Datei ist zu groß. Bitte ein Bild unter 8 MB auswählen.";
  }
  return "";
};

const setupDropZone = ({
  zone,
  input,
  button,
  preview,
  onFile
}) => {
  if (!zone || !input || !button) return;

  button.addEventListener("click", () => {
    input.click();
  });

  input.addEventListener("change", () => {
    const file = input.files?.[0];
    if (!file) return;
    const error = validateImageFile(file);
    if (error) {
      input.value = "";
      setUploadStatus(zone, error, "error");
      if (preview) {
        preview.hidden = true;
      }
      return;
    }
    setUploadStatus(zone, `${file.name} ausgewählt.`, "success");
    if (preview) {
      preview.src = URL.createObjectURL(file);
      preview.hidden = false;
    }
    if (onFile) onFile(file);
  });

  ["dragenter", "dragover"].forEach((eventName) => {
    zone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      zone.classList.add("is-dragging");
    });
  });

  ["dragleave", "drop"].forEach((eventName) => {
    zone.addEventListener(eventName, (event) => {
      event.preventDefault();
      event.stopPropagation();
      zone.classList.remove("is-dragging");
    });
  });

  zone.addEventListener("drop", (event) => {
    const file = event.dataTransfer?.files?.[0];
    if (!file) return;
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    input.dispatchEvent(new Event("change", { bubbles: true }));
  });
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

const newsUploadZone = document.querySelector("#news-upload-zone");
setupDropZone({
  zone: newsUploadZone,
  input: document.querySelector("#news-file"),
  button: document.querySelector("#news-file-button"),
  preview: document.querySelector("#news-preview")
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

let draggedGalleryCard = null;

const persistGalleryPositions = async () => {
  if (!(await ensureEditor())) return;
  const cards = Array.from(galleryList.querySelectorAll(".gallery-sort-card"));
  const updates = cards
    .filter((card) => card.dataset.id)
    .map((card, position) => ({
      id: card.dataset.id,
      position,
      updated_at: new Date().toISOString()
    }));

  for (const update of updates) {
    const { error } = await supabaseClient
      .from("gallery_items")
      .update({ position: update.position, updated_at: update.updated_at })
      .eq("id", update.id);
    if (error) {
      showToast(error.message);
      return;
    }
  }
  showToast("Reihenfolge gespeichert.");
};

const setupGallerySorting = () => {
  const cards = Array.from(galleryList.querySelectorAll(".gallery-sort-card"));

  cards.forEach((card) => {
    if (card.dataset.sortBound === "true") return;
    card.dataset.sortBound = "true";
    card.draggable = true;
    card.setAttribute("aria-grabbed", "false");

    card.addEventListener("dragstart", (event) => {
      draggedGalleryCard = card;
      card.classList.add("is-dragging");
      card.setAttribute("aria-grabbed", "true");
      if (event.dataTransfer) {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", card.dataset.id || "");
      }
    });

    card.addEventListener("dragend", () => {
      card.classList.remove("is-dragging");
      card.setAttribute("aria-grabbed", "false");
      galleryList.querySelectorAll(".is-drag-over").forEach((item) => item.classList.remove("is-drag-over"));
      draggedGalleryCard = null;
    });

    card.addEventListener("dragenter", (event) => {
      event.preventDefault();
    });

    card.addEventListener("dragover", (event) => {
      event.preventDefault();
      if (draggedGalleryCard && draggedGalleryCard !== card) {
        card.classList.add("is-drag-over");
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
      }
    });

    card.addEventListener("dragleave", () => {
      card.classList.remove("is-drag-over");
    });

    card.addEventListener("drop", (event) => {
      event.preventDefault();
      card.classList.remove("is-drag-over");
      if (!draggedGalleryCard || draggedGalleryCard === card) return;
      const rect = card.getBoundingClientRect();
      const placeAfter = event.clientX > rect.left + rect.width / 2;
      if (placeAfter) {
        card.after(draggedGalleryCard);
      } else {
        card.before(draggedGalleryCard);
      }
      persistGalleryPositions();
    });
  });
};

const moveGalleryCard = (card, direction) => {
  if (direction < 0) {
    const previous = card.previousElementSibling;
    if (previous) galleryList.insertBefore(card, previous);
  } else {
    const next = card.nextElementSibling;
    if (next) next.after(card);
  }
  persistGalleryPositions();
};

const galleryTemplate = (item = {}) => {
  const card = document.createElement("article");
  card.className = "item-card gallery-sort-card";
  card.dataset.id = item.id || "";
  card.innerHTML = `
    <div class="gallery-sort-header">
      <span class="gallery-sort-grip">Zum Verschieben ziehen</span>
      <div class="gallery-sort-arrows" aria-label="Position verändern">
        <button type="button" class="gallery-sort-arrow" data-gallery-left aria-label="Nach links verschieben">←</button>
        <button type="button" class="gallery-sort-arrow" data-gallery-right aria-label="Nach rechts verschieben">→</button>
      </div>
    </div>
    <div class="item-card-grid">
      <div>
        <img class="item-card-preview" alt="" src="${escapeHtml(item.image || "")}" ${item.image ? "" : "hidden"}>
        <div class="upload-zone" data-gallery-dropzone>
          <input class="upload-input" name="file" type="file" accept="image/jpeg,image/png,image/webp,image/gif" hidden>
          <button class="primary-button" type="button" data-gallery-file-button>Bild hochladen</button>
          <p>Oder JPG-, PNG-, WebP- oder GIF-Datei hier ablegen.</p>
          <p class="upload-status" role="status"></p>
        </div>
        <input name="image" type="hidden" value="${escapeHtml(item.image || "")}">
        <div class="field"><label>Alternativtext <input name="alt" value="${escapeHtml(item.alt || "")}"></label></div>
        <div class="field"><label>Bildunterschrift <input name="caption" value="${escapeHtml(item.caption || "")}"></label></div>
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
  setupDropZone({
    zone: card.querySelector("[data-gallery-dropzone]"),
    input: fileInput,
    button: card.querySelector("[data-gallery-file-button]"),
    preview
  });
  card.querySelector("[data-gallery-draft]").addEventListener("click", () => saveGalleryItem(card, "draft"));
  card.querySelector("[data-gallery-publish]").addEventListener("click", () => saveGalleryItem(card, "published"));
  card.querySelector("[data-gallery-delete]").addEventListener("click", () => deleteGalleryItem(card));
  card.querySelector("[data-gallery-left]").addEventListener("click", () => moveGalleryCard(card, -1));
  card.querySelector("[data-gallery-right]").addEventListener("click", () => moveGalleryCard(card, 1));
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
  setupGallerySorting();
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
    position: Array.from(galleryList.querySelectorAll(".gallery-sort-card")).indexOf(card),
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
  setupGallerySorting();
  await persistGalleryPositions();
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
  await persistGalleryPositions();
  showToast("Galeriebild gelöscht.");
};

document.querySelector("#add-gallery").addEventListener("click", () => {
  galleryList.prepend(galleryTemplate());
  setupGallerySorting();
});

const migrationData = {
  news: {
    title: "Eine neue Kleinserie entsteht.",
    text: "Derzeit wird eine Kleinserie eines einfachen Gebrauchsmessers erstellt.",
    teaser: "Näheres in Kürze!",
    image: "https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/news.webp",
    image_alt: "Mehrere Messerblätter als Werkstücke einer neuen Kleinserie",
    status: "published"
  },
  events: [
    {
      date: "30.01.2027",
      type: "Löffelschnitzkurs",
      title: "Werkschule Neumühle / Lambach",
      url: "https://www.werkschule.at/programm/",
      status: "published",
      position: 0
    },
    {
      date: "01.05.2027",
      type: "Kunsthandwerksmarkt",
      title: "Krapfenkirtag Kohlgrube",
      url: "https://bergknappenkapelle-kohlgrube.at/termine",
      status: "published",
      position: 1
    }
  ],
  gallery: [
    ["work-09.webp", "Holzlöffel in verschiedenen Formen auf rustikaler Holzbodenfläche", "Holz · Form · Gebrauch"],
    ["work-05.webp", "Eine Auswahl handgeschnitzter Holzlöffel", "Löffel"],
    ["work-04.webp", "Holzlöffel mit breiten und schmalen Formen", "Regionalholz"],
    ["work-06.webp", "Mehrere handgefertigte Löffelformen nebeneinander", "Handarbeit"],
    ["work-11.webp", "Viele kleine geschnitzte Holzstücke in einer Sammlung", "Werkstücke"],
    ["work-14.webp", "Messer mit Stahlklinge und Holzgriff auf rustikaler Oberfläche", "Messer"],
    ["work-15.webp", "Mehrere Messerblätter mit Holzgriffen in einer Werkstatt", "Messer · in Arbeit"],
    ["work-13.webp", "Stahlmesser mit Holzgriff", "Klinge · Griff"],
    ["work-12.webp", "Ausgehöhltes Holzgefäß mit sichtbarer Maserung", "Anderes Handwerk"],
    ["work-03.webp", "Geschnitzte Holzwerkzeuge und Griffformen", "Werkzeug"],
    ["work-08.webp", "Mehrere Holzlöffel mit unterschiedlichen Maserungen", "Maserung"],
    ["work-01.webp", "Beil und Messer bei Holzwerkstücken", "Säge · Beil · Messer"],
    ["work-02.webp", "Mehrere Handwerksstücke aus hellem und dunklem Holz", "Handgearbeitete Holzformen"],
    ["work-07.webp", "Geschnitzte Holzformen in verschiedenen Größen", "Geschnitzte Holzformen"],
    ["work-10.webp", "Kleine Holzstücke aus der Werkstatt", "Werkstattstücke"],
    ["work-16.webp", "Mehrere Messer und Messerformen auf Holz", "Messerformen"],
    ["work-17.webp", "Handgearbeitete Werkstücke aus Holz", "Holzarbeiten"]
  ].map(([file, alt, caption], position) => ({
    image: `https://kurtsoeser.github.io/Handwerck-Hausruck/assets/images/optimized/${file}`,
    alt,
    caption,
    status: "published",
    position
  }))
};

document.querySelector("#migrate-existing-data").addEventListener("click", async () => {
  if (!(await ensureEditor())) return;
  const migrationButton = document.querySelector("#migrate-existing-data");
  migrationButton.disabled = true;
  migrationButton.textContent = "Inhalte werden übernommen...";
  try {
    const newsDelete = await supabaseClient
      .from("news")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (newsDelete.error) throw newsDelete.error;
    const newsInsert = await supabaseClient.from("news").insert(migrationData.news);
    if (newsInsert.error) throw newsInsert.error;

    const eventDelete = await supabaseClient
      .from("events")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (eventDelete.error) throw eventDelete.error;
    const eventInsert = await supabaseClient.from("events").insert(migrationData.events);
    if (eventInsert.error) throw eventInsert.error;

    const galleryDelete = await supabaseClient
      .from("gallery_items")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (galleryDelete.error) throw galleryDelete.error;
    const galleryInsert = await supabaseClient.from("gallery_items").insert(migrationData.gallery);
    if (galleryInsert.error) throw galleryInsert.error;

    await loadAll();
    showToast("Bestehende Website-Inhalte wurden übernommen.");
  } catch (error) {
    showToast(error.message);
  } finally {
    migrationButton.disabled = false;
    migrationButton.textContent = "Bestehende Website-Inhalte übernehmen";
  }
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
