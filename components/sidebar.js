import { ROLE_NAV_ITEMS, ACTIVE_ALIAS } from "/pages/portal-routes.js";
import { getRoleFromPath, logout } from "/utils/auth.js";

function normalizePage(page) {
  if (!page || page === "/") return "dashboard.html";
  return page.split("/").pop() || "dashboard.html";
}

function resolveActivePage(role, currentPage) {
  const aliases = ACTIVE_ALIAS[role] || {};
  return aliases[currentPage] || currentPage;
}

function getSidebarMarkup(role) {
  const roleConfig = ROLE_NAV_ITEMS[role];
  const currentPage = normalizePage(window.location.pathname);
  const activePage = resolveActivePage(role, currentPage);

  const navItems = roleConfig.items
    .map((item) => {
      const activeClass = item.href === activePage ? "active" : "";
      return `
        <a class="sidebar-link ${activeClass}" href="${item.href}" data-page="${item.href}">
          <span class="sidebar-icon">${item.icon}</span>
          <span class="sidebar-label">${item.label}</span>
        </a>
      `;
    })
    .join("");

  return `
    <div class="sidebar-brand">
      <span class="brand-mark">GR</span>
      <div class="brand-copy">
        <strong>GuruRizz</strong>
        <small>${roleConfig.title.replace("GuruRizz ", "")}</small>
      </div>
    </div>
    <nav class="sidebar-nav">${navItems}</nav>
    <button type="button" class="sidebar-logout">Logout</button>
  `;
}

function ensureMobileControls() {
  let toggle = document.querySelector(".sidebar-toggle");
  if (!toggle) {
    toggle = document.createElement("button");
    toggle.type = "button";
    toggle.className = "sidebar-toggle";
    toggle.setAttribute("aria-label", "Open navigation");
    toggle.setAttribute("aria-expanded", "false");
    toggle.innerHTML = "<span></span><span></span><span></span>";
    document.body.prepend(toggle);
  }

  let overlay = document.querySelector(".sidebar-overlay");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.className = "sidebar-overlay";
    overlay.setAttribute("aria-hidden", "true");
    document.body.appendChild(overlay);
  }

  const closeSidebar = () => {
    document.body.classList.remove("sidebar-open");
    toggle.setAttribute("aria-expanded", "false");
  };

  toggle.addEventListener("click", () => {
    const isOpen = document.body.classList.toggle("sidebar-open");
    toggle.setAttribute("aria-expanded", String(isOpen));
  });

  overlay.addEventListener("click", closeSidebar);

  return closeSidebar;
}

export function initSidebar() {
  const sidebar = document.querySelector(".sidebar");
  const role = getRoleFromPath();

  if (!sidebar || !role || !ROLE_NAV_ITEMS[role]) {
    return;
  }

  document.body.classList.add("guru-shell");
  sidebar.classList.add("app-sidebar");
  sidebar.innerHTML = getSidebarMarkup(role);

  const closeSidebar = ensureMobileControls();

  sidebar.querySelector(".sidebar-logout")?.addEventListener("click", logout);

  sidebar.querySelectorAll(".sidebar-link").forEach((link) => {
    link.addEventListener("click", () => {
      if (window.matchMedia("(max-width: 1024px)").matches) {
        closeSidebar();
      }
    });
  });
}
