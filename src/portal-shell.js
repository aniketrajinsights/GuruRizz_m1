import { initSidebar } from "/components/sidebar.js";
import { getRoleFromPath } from "/utils/auth.js";

function wrapTables() {
  document.querySelectorAll("table").forEach((table) => {
    const parent = table.parentElement;
    if (!parent || parent.classList.contains("table-scroll")) {
      return;
    }

    const wrapper = document.createElement("div");
    wrapper.className = "table-scroll";
    parent.insertBefore(wrapper, table);
    wrapper.appendChild(table);
  });
}

function ensurePageScaffold(content) {
  let pageHeader = content.querySelector(":scope > .page-header");
  if (!pageHeader) {
    const existingHeader = content.querySelector(":scope > .header");
    if (existingHeader) {
      existingHeader.classList.add("page-header", "ui-surface");
      pageHeader = existingHeader;
    } else {
      pageHeader = document.createElement("header");
      pageHeader.className = "page-header ui-surface";

      const pageTitle = content.querySelector(":scope > h1, :scope > h2");
      if (pageTitle) {
        pageHeader.appendChild(pageTitle);
      }
      content.prepend(pageHeader);
    }
  }

  let pageBody = content.querySelector(":scope > .page-body");
  if (!pageBody) {
    pageBody = document.createElement("main");
    pageBody.className = "page-body";
    content.appendChild(pageBody);
  }

  Array.from(content.children).forEach((child) => {
    if (child === pageHeader || child === pageBody) {
      return;
    }
    pageBody.appendChild(child);
  });

  return { pageHeader, pageBody };
}

function normalizeContentContainers() {
  const content = document.querySelector(".content");
  if (!content) return;

  content.classList.add("dashboard-content");
  const scaffold = ensurePageScaffold(content);
  const pageBody = scaffold?.pageBody || content;

  pageBody.querySelectorAll(".card, .header, .controls, .student-list").forEach((node) => {
    node.classList.add("ui-surface");
  });
}

export function initPortalShell() {
  const role = getRoleFromPath();
  if (!role) return;

  document.body.classList.add("guru-shell", `role-${role}`);

  initSidebar();
  normalizeContentContainers();
  wrapTables();
}
