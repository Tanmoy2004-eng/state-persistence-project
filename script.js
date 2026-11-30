(() => {
  "use strict";

  const STORAGE_KEYS = {
    filters: "statekeeper.filters.v1",
    bookmarks: "statekeeper.bookmarks.v1",
    note: "statekeeper.note.v1"
  };
  const SESSION_KEYS = { message: "statekeeper.session.message.v1" };

  const resources = [
    { id: "guide-start", title: "Getting started guide", category: "Guide", description: "A short introduction to organizing your workspace.", date: "2026-11-18" },
    { id: "tool-search", title: "Search and filter toolkit", category: "Tool", description: "Patterns for finding the information you need.", date: "2026-11-24" },
    { id: "ref-storage", title: "Browser storage reference", category: "Reference", description: "Understand localStorage and sessionStorage.", date: "2026-11-27" },
    { id: "guide-backup", title: "Backup best practices", category: "Guide", description: "Simple ways to export and restore local data.", date: "2026-11-20" },
    { id: "tool-accessibility", title: "Accessible interface checklist", category: "Tool", description: "Keyboard and screen-reader friendly UI tips.", date: "2026-11-29" },
    { id: "ref-security", title: "Client-side data notes", category: "Reference", description: "Know what should and should not be stored in a browser.", date: "2026-11-22" }
  ];

  const $ = (id) => document.getElementById(id);
  const elements = {
    search: $("searchInput"), category: $("categoryFilter"), sort: $("sortFilter"),
    bookmarksOnly: $("bookmarksOnly"), list: $("resourceList"), empty: $("emptyState"),
    visibleCount: $("visibleCount"), bookmarkCount: $("bookmarkCount"),
    title: $("noteTitle"), priority: $("notePriority"), body: $("noteBody"),
    savedPill: $("savedPill"), saveStatus: $("saveStatus"), session: $("sessionInput"),
    sessionMessage: $("sessionMessage"), toast: $("toast")
  };

  let bookmarks = new Set();
  let toastTimer;

  function safeRead(storage, key, fallback) {
    try {
      const raw = storage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (error) {
      console.warn(`Could not read ${key}:`, error);
      return fallback;
    }
  }

  function safeWrite(storage, key, value) {
    try {
      storage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Could not save ${key}:`, error);
      showToast("Storage is unavailable or full. Your change may not persist.");
      return false;
    }
  }

  function showToast(message) {
    elements.toast.textContent = message;
    elements.toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => elements.toast.classList.remove("show"), 2600);
  }

  function readFilters() {
    const saved = safeRead(localStorage, STORAGE_KEYS.filters, {});
    elements.search.value = typeof saved.search === "string" ? saved.search : "";
    elements.category.value = ["all", "Guide", "Tool", "Reference"].includes(saved.category) ? saved.category : "all";
    elements.sort.value = ["name", "newest"].includes(saved.sort) ? saved.sort : "name";
    elements.bookmarksOnly.checked = Boolean(saved.bookmarksOnly);
  }

  function saveFilters() {
    safeWrite(localStorage, STORAGE_KEYS.filters, {
      search: elements.search.value,
      category: elements.category.value,
      sort: elements.sort.value,
      bookmarksOnly: elements.bookmarksOnly.checked
    });
  }

  function readBookmarks() {
    const saved = safeRead(localStorage, STORAGE_KEYS.bookmarks, []);
    bookmarks = new Set(Array.isArray(saved) ? saved.filter(id => resources.some(item => item.id === id)) : []);
  }

  function saveBookmarks() {
    safeWrite(localStorage, STORAGE_KEYS.bookmarks, [...bookmarks]);
    updateStats();
  }

  function renderResources() {
    const query = elements.search.value.trim().toLowerCase();
    let filtered = resources.filter(item => {
      const matchesSearch = `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(query);
      const matchesCategory = elements.category.value === "all" || item.category === elements.category.value;
      const matchesBookmark = !elements.bookmarksOnly.checked || bookmarks.has(item.id);
      return matchesSearch && matchesCategory && matchesBookmark;
    });

    filtered.sort((a, b) => elements.sort.value === "newest"
      ? b.date.localeCompare(a.date)
      : a.title.localeCompare(b.title));

    elements.list.replaceChildren();
    filtered.forEach(item => {
      const card = document.createElement("article");
      card.className = "resource-card";

      const info = document.createElement("div");
      const heading = document.createElement("h3");
      heading.textContent = item.title;
      const description = document.createElement("p");
      description.textContent = item.description;
      const meta = document.createElement("div");
      meta.className = "resource-meta";
      const tag = document.createElement("span");
      tag.className = "tag";
      tag.textContent = item.category;
      const date = document.createElement("small");
      date.textContent = new Date(`${item.date}T00:00:00`).toLocaleDateString();
      meta.append(tag, date);
      info.append(heading, description, meta);

      const button = document.createElement("button");
      button.type = "button";
      button.className = `bookmark${bookmarks.has(item.id) ? " active" : ""}`;
      button.textContent = bookmarks.has(item.id) ? "★" : "☆";
      button.setAttribute("aria-label", `${bookmarks.has(item.id) ? "Remove" : "Add"} bookmark: ${item.title}`);
      button.setAttribute("aria-pressed", String(bookmarks.has(item.id)));
      button.addEventListener("click", () => {
        if (bookmarks.has(item.id)) bookmarks.delete(item.id);
        else bookmarks.add(item.id);
        saveBookmarks();
        renderResources();
      });

      card.append(info, button);
      elements.list.append(card);
    });

    elements.empty.hidden = filtered.length !== 0;
    elements.visibleCount.textContent = String(filtered.length);
    updateStats();
  }

  function updateStats() {
    elements.bookmarkCount.textContent = String(bookmarks.size);
  }

  function loadNote() {
    const saved = safeRead(localStorage, STORAGE_KEYS.note, {});
    elements.title.value = typeof saved.title === "string" ? saved.title : "";
    elements.priority.value = ["Normal", "High", "Low"].includes(saved.priority) ? saved.priority : "Normal";
    elements.body.value = typeof saved.body === "string" ? saved.body : "";
  }

  function saveNote(showMessage = false) {
    const ok = safeWrite(localStorage, STORAGE_KEYS.note, {
      title: elements.title.value,
      priority: elements.priority.value,
      body: elements.body.value,
      updatedAt: new Date().toISOString()
    });
    elements.savedPill.textContent = ok ? "● Saved locally" : "● Not saved";
    elements.savedPill.style.color = ok ? "var(--green)" : "var(--red)";
    elements.saveStatus.textContent = ok ? "Saved" : "Error";
    if (showMessage && ok) showToast("Note saved in this browser.");
  }

  function restoreSession() {
    try {
      const message = sessionStorage.getItem(SESSION_KEYS.message) || "";
      elements.session.value = message;
      elements.sessionMessage.textContent = message ? "Restored for this tab." : "No session message saved.";
    } catch (error) {
      elements.sessionMessage.textContent = "Session storage is unavailable.";
    }
  }

  function saveSession() {
    try {
      sessionStorage.setItem(SESSION_KEYS.message, elements.session.value);
      elements.sessionMessage.textContent = elements.session.value ? "Saved for this tab." : "No session message saved.";
    } catch (error) {
      showToast("Session storage is unavailable in this browser.");
    }
  }

  function resetFilters() {
    elements.search.value = "";
    elements.category.value = "all";
    elements.sort.value = "name";
    elements.bookmarksOnly.checked = false;
    saveFilters();
    renderResources();
    showToast("Filters have been reset. Bookmarks are unchanged.");
  }

  function exportBackup() {
    const backup = {
      app: "StateKeeper",
      version: 1,
      exportedAt: new Date().toISOString(),
      filters: safeRead(localStorage, STORAGE_KEYS.filters, {}),
      bookmarks: [...bookmarks],
      note: safeRead(localStorage, STORAGE_KEYS.note, {})
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `statekeeper-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Backup exported.");
  }

  function clearAllData() {
    if (!window.confirm("Delete all StateKeeper filters, bookmarks, notes and session message? This cannot be undone.")) return;
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key));
    Object.values(SESSION_KEYS).forEach(key => sessionStorage.removeItem(key));
    bookmarks.clear();
    readFilters();
    loadNote();
    elements.session.value = "";
    elements.sessionMessage.textContent = "No session message saved.";
    renderResources();
    elements.saveStatus.textContent = "Ready";
    elements.savedPill.textContent = "● Cleared";
    showToast("All StateKeeper data has been cleared.");
  }

  [elements.search, elements.category, elements.sort, elements.bookmarksOnly].forEach(control => {
    control.addEventListener("input", () => { saveFilters(); renderResources(); });
    control.addEventListener("change", () => { saveFilters(); renderResources(); });
  });
  [elements.title, elements.priority, elements.body].forEach(control => {
    control.addEventListener("input", () => saveNote(false));
    control.addEventListener("change", () => saveNote(false));
  });
  elements.session.addEventListener("input", saveSession);

  $("resetFilters").addEventListener("click", resetFilters);
  $("noteForm").addEventListener("submit", event => { event.preventDefault(); saveNote(true); });
  $("clearNote").addEventListener("click", () => {
    elements.title.value = "";
    elements.priority.value = "Normal";
    elements.body.value = "";
    saveNote(true);
  });
  $("exportData").addEventListener("click", exportBackup);
  $("clearAll").addEventListener("click", clearAllData);

  // Restore persistent and session state before the first render.
  readFilters();
  readBookmarks();
  loadNote();
  restoreSession();
  renderResources();
  saveNote(false);
})();