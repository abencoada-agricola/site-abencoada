import "./style.css";
import "./dark.css";
import "./interface.css";
import "./motion.css";

const menu = document.querySelector(".menu-button");
const nav = document.querySelector("#navigation");
const mobileMenu = matchMedia("(max-width: 800px)");
const header = document.querySelector(".header");
function closeMenu(restoreFocus = false) {
  const focusInside = nav.contains(document.activeElement);
  nav.classList.remove("open");
  header.classList.remove("menu-open");
  nav.inert = mobileMenu.matches;
  menu.setAttribute("aria-expanded", "false");
  menu.setAttribute("aria-label", "Abrir menu");
  if (restoreFocus && focusInside) menu.focus();
}
closeMenu();
mobileMenu.addEventListener("change", () => closeMenu());
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") !== "true";
  nav.classList.toggle("open", open);
  header.classList.toggle("menu-open", open);
  nav.inert = !open && mobileMenu.matches;
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
  if (open)
    requestAnimationFrame(() => {
      if (nav.classList.contains("open")) nav.querySelector("a").focus();
    });
});
nav
  .querySelectorAll("a")
  .forEach((link) => link.addEventListener("click", () => closeMenu()));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeMenu(true);
});
document.addEventListener("click", (event) => {
  if (!event.target.closest(".header")) closeMenu();
});
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
if (!reducedMotion.matches && "IntersectionObserver" in window) {
  document.documentElement.classList.add("js-motion");
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      }
    },
    { threshold: 0.12 },
  );
  document
    .querySelectorAll(".reveal")
    .forEach((element) => observer.observe(element));
}
document.querySelector("#year").textContent = new Date().getFullYear();
const privacy = document.querySelector("#privacy-dialog");
document
  .querySelector("#privacy-open")
  .addEventListener("click", () => privacy.showModal());
document
  .querySelector("#privacy-close")
  .addEventListener("click", () => privacy.close());
privacy.addEventListener("click", (event) => {
  if (event.target === privacy) {
    const bounds = privacy.getBoundingClientRect();
    if (
      event.clientX < bounds.left ||
      event.clientX > bounds.right ||
      event.clientY < bounds.top ||
      event.clientY > bounds.bottom
    )
      privacy.close();
  }
});

const scene = document.querySelector("#landscape");
const motionButton = document.querySelector("#motion-toggle");
import("./landscape.js")
  .then(({ createLandscape }) =>
    createLandscape(scene, motionButton, reducedMotion),
  )
  .catch(() => {
    motionButton.hidden = true;
  });
