const searchInput = document.querySelector("#searchInput");
const toolsGrid = document.querySelector("#toolsGrid");
const emptyState = document.querySelector("#emptyState");
const toolCount = document.querySelector("#toolCount");
const categoryTabs = document.querySelector("#categoryTabs");
const dataAlert = document.querySelector("#dataAlert");

let activeCategory = "all";

const preferredCategoryOrder = ["英语学习", "其他工具"];
const recentStorageKey = "clay-web-tools.recent-services";
const recentLimit = 4;
const normalizedServices = services.map(normalizeService);

// 把文字统一转成小写，搜索时就不用区分大小写。
function normalizeText(value) {
  return String(value).trim().toLowerCase();
}

function getSearchKeyword() {
  return normalizeText(searchInput.value);
}

function normalizeTags(tags) {
  if (Array.isArray(tags)) {
    return tags;
  }

  if (typeof tags === "string" && tags.trim()) {
    return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  }

  return [];
}

function createInitials(name) {
  const cleanName = String(name || "工具").trim();
  const latinWords = cleanName.match(/[a-z0-9]+/gi);

  if (latinWords) {
    return latinWords.map((word) => word[0]).join("").slice(0, 2).toUpperCase();
  }

  return cleanName.slice(0, 2);
}

function createServiceId(service, index) {
  const source = `${service.name || ""}-${service.url || ""}`.toLowerCase();
  const simpleId = source.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  return service.id || simpleId || `tool-${index}`;
}

function normalizeService(service, index) {
  const name = service.name || "未命名工具";

  return {
    id: createServiceId(service, index),
    name,
    url: service.url || "#",
    category: service.category || "其他工具",
    description: service.description || "这个工具还没有说明。",
    tags: normalizeTags(service.tags),
    icon: service.icon || "",
    initials: service.initials || createInitials(name),
    featured: Boolean(service.featured)
  };
}

function isValidUrl(url) {
  if (!url || url === "#") {
    return false;
  }

  try {
    const parsedUrl = new URL(url);
    return ["http:", "https:"].includes(parsedUrl.protocol);
  } catch {
    return false;
  }
}

function getDataIssues() {
  const issues = [];
  const idCounts = new Map();

  normalizedServices.forEach((service) => {
    idCounts.set(service.id, (idCounts.get(service.id) || 0) + 1);
  });

  normalizedServices.forEach((service, index) => {
    const label = service.name || `第 ${index + 1} 个工具`;

    if (!services[index].name) {
      issues.push(`${label} 缺少 name`);
    }

    if (!services[index].url) {
      issues.push(`${label} 缺少 url`);
    } else if (!isValidUrl(service.url)) {
      issues.push(`${label} 的 url 格式不正确`);
    }

    if (idCounts.get(service.id) > 1) {
      issues.push(`${label} 的 id 重复：${service.id}`);
    }
  });

  return [...new Set(issues)];
}

function renderDataAlert() {
  if (!dataAlert) {
    return;
  }

  const issues = getDataIssues();

  dataAlert.classList.toggle("hidden", issues.length === 0);

  if (issues.length === 0) {
    dataAlert.innerHTML = "";
    return;
  }

  dataAlert.innerHTML = `
    <div>
      <strong>services.js 需要检查</strong>
      <p>${issues.map(escapeHtml).join("；")}</p>
    </div>
  `;
}

function readRecentServiceIds() {
  try {
    const value = JSON.parse(localStorage.getItem(recentStorageKey));
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function saveRecentServiceIds(serviceIds) {
  try {
    localStorage.setItem(
      recentStorageKey,
      JSON.stringify(serviceIds.slice(0, recentLimit))
    );
  } catch {
    // 浏览器不允许写入时，忽略最近打开记录，不影响主功能。
  }
}

function clearRecentServices() {
  try {
    localStorage.removeItem(recentStorageKey);
  } catch {
    // 浏览器不允许写入时，忽略清空操作，不影响主功能。
  }
}

function recordRecentService(serviceId) {
  if (!serviceId) {
    return;
  }

  const serviceIds = readRecentServiceIds().filter((id) => id !== serviceId);
  saveRecentServiceIds([serviceId, ...serviceIds]);
}

function getRecentServices() {
  const serviceById = new Map(
    normalizedServices.map((service) => [service.id, service])
  );

  return readRecentServiceIds()
    .map((serviceId) => serviceById.get(serviceId))
    .filter(Boolean);
}

function serviceMatchesSearch(service, keyword) {
  if (!keyword) {
    return true;
  }

  const searchableText = [
    service.name,
    service.category,
    service.description,
    ...service.tags
  ]
    .join(" ")
    .toLowerCase();

  return searchableText.includes(keyword);
}

function serviceMatchesCategory(service) {
  return activeCategory === "all" || service.category === activeCategory;
}

function getAllCategories() {
  const serviceCategories = [
    ...new Set(normalizedServices.map((service) => service.category))
  ];
  const preferredCategories = preferredCategoryOrder.filter((category) =>
    serviceCategories.includes(category)
  );
  const newCategories = serviceCategories
    .filter((category) => !preferredCategoryOrder.includes(category))
    .sort((first, second) => first.localeCompare(second));

  return [...preferredCategories, ...newCategories];
}

function getVisibleServices() {
  const keyword = getSearchKeyword();

  return normalizedServices
    .filter(serviceMatchesCategory)
    .filter((service) => serviceMatchesSearch(service, keyword));
}

function sortServices(serviceList) {
  return [...serviceList]
    .sort((first, second) => {
      if (first.featured === second.featured) {
        return first.name.localeCompare(second.name);
      }

      return first.featured ? -1 : 1;
    });
}

function getVisibleCategories(visibleServices) {
  if (activeCategory !== "all") {
    return [activeCategory];
  }

  return getAllCategories().filter((category) =>
    visibleServices.some((service) => service.category === category)
  );
}

function createTagList(tags) {
  return tags.map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`).join("");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function createServiceMark(service, className) {
  const iconImage = service.icon
    ? `<img src="${escapeHtml(service.icon)}" alt="" loading="lazy" onerror="this.hidden = true; this.nextElementSibling.hidden = false;" />`
    : "";
  const fallbackHidden = service.icon ? " hidden" : "";

  return `
    <span class="${className}" aria-hidden="true">
      ${iconImage}
      <span class="mark-fallback"${fallbackHidden}>${escapeHtml(service.initials)}</span>
    </span>
  `;
}

function createToolCard(service) {
  return `
    <a class="tool-card" href="${escapeHtml(service.url)}" target="_blank" rel="noopener noreferrer" data-service-id="${escapeHtml(service.id)}">
      <div class="card-head">
        ${createServiceMark(service, "service-mark")}
        <div>
          <p class="category-name">${escapeHtml(service.category)}</p>
          <h2>${escapeHtml(service.name)}</h2>
        </div>
      </div>
      <p class="description">${escapeHtml(service.description)}</p>
      <div class="tag-row">${createTagList(service.tags)}</div>
      <span class="open-link">
        打开网站
        <span aria-hidden="true">↗</span>
      </span>
    </a>
  `;
}

function createQuickLink(service) {
  return `
    <a class="quick-link" href="${escapeHtml(service.url)}" target="_blank" rel="noopener noreferrer" data-service-id="${escapeHtml(service.id)}">
      ${createServiceMark(service, "quick-mark")}
      <span>
        <strong>${escapeHtml(service.name)}</strong>
        <small>${escapeHtml(service.category)}</small>
      </span>
    </a>
  `;
}

function createRecentSection() {
  const recentServices = getRecentServices();

  if (activeCategory !== "all" || getSearchKeyword() || recentServices.length === 0) {
    return "";
  }

  return `
    <section class="recent-section" aria-label="最近打开">
      <div class="section-heading">
        <h2>最近打开</h2>
        <div class="section-actions">
          <span>${recentServices.length} 个</span>
          <button class="clear-recent-button" type="button" data-clear-recent>
            清空
          </button>
        </div>
      </div>
      <div class="quick-grid">
        ${recentServices.map(createQuickLink).join("")}
      </div>
    </section>
  `;
}

function createFeaturedSection(visibleServices) {
  const featuredServices = sortServices(
    visibleServices.filter((service) => service.featured)
  );

  if (activeCategory !== "all" || getSearchKeyword() || featuredServices.length === 0) {
    return "";
  }

  return `
    <section class="featured-section" aria-label="常用入口">
      <div class="section-heading">
        <h2>常用入口</h2>
        <span>${featuredServices.length} 个</span>
      </div>
      <div class="quick-grid">
        ${featuredServices.map(createQuickLink).join("")}
      </div>
    </section>
  `;
}

function createToolSection(category, visibleServices) {
  const categoryServices = sortServices(
    visibleServices.filter((service) => service.category === category)
  );

  if (categoryServices.length === 0) {
    return "";
  }

  return `
    <section class="tool-section" aria-label="${escapeHtml(category)}">
      <div class="section-heading">
        <h2>${escapeHtml(category)}</h2>
        <span>${categoryServices.length} 个</span>
      </div>
      <div class="section-grid">
        ${categoryServices.map(createToolCard).join("")}
      </div>
    </section>
  `;
}

function renderTools() {
  const visibleServices = getVisibleServices();
  const visibleCategories = getVisibleCategories(visibleServices);

  toolsGrid.innerHTML = [
    createRecentSection(),
    createFeaturedSection(visibleServices),
    ...visibleCategories.map((category) => createToolSection(category, visibleServices))
  ].join("");
  toolCount.textContent = `${visibleServices.length} 个工具`;

  const hasResults = visibleServices.length > 0;
  toolsGrid.classList.toggle("hidden", !hasResults);
  emptyState.classList.toggle("hidden", hasResults);
}

function createCategoryButton(category) {
  const isActive = category === activeCategory;

  return `
    <button
      class="tab-button${isActive ? " active" : ""}"
      type="button"
      data-category="${escapeHtml(category)}"
      aria-selected="${isActive}"
    >
      ${category === "all" ? "全部" : escapeHtml(category)}
    </button>
  `;
}

function renderCategoryTabs() {
  const categories = ["all", ...getAllCategories()];

  categoryTabs.innerHTML = categories.map(createCategoryButton).join("");
}

function startApp() {
  renderDataAlert();
  renderCategoryTabs();
  renderTools();
}

function resetToAllTools() {
  activeCategory = "all";
  searchInput.value = "";
  renderCategoryTabs();
  renderTools();
}

categoryTabs.addEventListener("click", (event) => {
  const button = event.target.closest(".tab-button");

  if (!button) {
    return;
  }

  if (activeCategory === button.dataset.category) {
    return;
  }

  activeCategory = button.dataset.category;
  renderCategoryTabs();
  renderTools();
});

searchInput.addEventListener("input", renderTools);

document.addEventListener("keydown", (event) => {
  const activeElement = document.activeElement;
  const isTyping = ["INPUT", "TEXTAREA", "SELECT"].includes(activeElement.tagName);

  if (event.key === "/" && !isTyping) {
    event.preventDefault();
    searchInput.focus();
    return;
  }

  if (event.key === "Escape") {
    event.preventDefault();
    resetToAllTools();
    searchInput.blur();
  }
});

toolsGrid.addEventListener("click", (event) => {
  const clearButton = event.target.closest("[data-clear-recent]");

  if (clearButton) {
    clearRecentServices();
    renderTools();
    return;
  }

  const link = event.target.closest("[data-service-id]");

  if (!link) {
    return;
  }

  recordRecentService(link.dataset.serviceId);
  renderTools();
});

startApp();
