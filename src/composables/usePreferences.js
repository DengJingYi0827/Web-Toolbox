import { ref } from "vue";

// Shared by App.vue (floating buttons on desktop) and NavBar.vue (sidebar
// buttons on mobile), so both always show the same state.
const isDark = ref(false);
const isLiquid = ref(false);
let initialised = false;

function applyTheme() {
  document.documentElement.setAttribute(
    "data-theme",
    isDark.value ? "dark" : "light",
  );
}

function applyGlass() {
  document.documentElement.setAttribute(
    "data-glass",
    isLiquid.value ? "liquid" : "frost",
  );
}

function init() {
  if (initialised) return;
  initialised = true;

  // Theme: saved choice, otherwise the system preference
  const savedTheme = localStorage.getItem("theme");
  isDark.value = savedTheme
    ? savedTheme === "dark"
    : window.matchMedia("(prefers-color-scheme: dark)").matches;
  applyTheme();

  // Glass effect: "frost" (default) or "liquid"
  isLiquid.value = localStorage.getItem("glass") === "liquid";
  applyGlass();

  // Only Chromium browsers can run an SVG filter inside backdrop-filter;
  // elsewhere liquid mode keeps the glossy look without the refraction
  const isChromium = navigator.userAgentData?.brands?.some((b) =>
    /Chromium/.test(b.brand),
  );
  if (isChromium) {
    document.documentElement.setAttribute("data-refraction", "");
  }
}

function toggleTheme() {
  isDark.value = !isDark.value;
  localStorage.setItem("theme", isDark.value ? "dark" : "light");
  applyTheme();
}

function toggleGlass() {
  isLiquid.value = !isLiquid.value;
  localStorage.setItem("glass", isLiquid.value ? "liquid" : "frost");
  applyGlass();
}

export function usePreferences() {
  return { isDark, isLiquid, init, toggleTheme, toggleGlass };
}
