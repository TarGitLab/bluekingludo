import { platformRoutes, routeForPage, pageForPath } from "./routes.js";

export let currentPage = "catalog";
let initialized = false;
let effects = { beforeNavigate() {}, afterNavigate() {} };

export function routePage(page, push = true) {
  const route = routeForPage(page);
  effects.beforeNavigate(route);
  currentPage = route.page;
  for (const item of platformRoutes()) {
    const view = document.getElementById(item.viewId);
    if (view) view.hidden = item.page !== currentPage;
  }
  for (const link of document.querySelectorAll("[data-platform-page]")) {
    // Play in the header represents the game catalogue and all game views.
    const active = link.id === "navPlay"
      ? currentPage !== "leaderboard"
      : link.dataset.platformPage === currentPage;
    link.classList.toggle("active", active);
    if (active) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (push && location.pathname !== route.path) window.history.pushState(null, "", route.path);
  document.title = route.title;
  effects.afterNavigate(route);
  document.dispatchEvent(new CustomEvent("blueking:navigation", { detail: route }));
  if (push) window.scrollTo({ top: 0, behavior: "instant" });
}

export function initNavigation(options = {}) {
  effects = { ...effects, ...options };
  if (initialized) return;
  initialized = true;
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-platform-page]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.ctrlKey ||
        event.metaKey || event.shiftKey || event.altKey || link.target === "_blank") return;
    event.preventDefault();
    routePage(link.dataset.platformPage);
  });
  window.addEventListener("popstate", () => routePage(pageForPath(location.pathname), false));
}
