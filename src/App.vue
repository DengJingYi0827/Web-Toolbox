<template>
  <!-- 過場動畫容器 -->
  <header>
    <NavBar />
    <!-- <NavBar2 /> -->
  </header>
  <main>
    <router-view></router-view>
  </main>

  <!-- Liquid-glass refraction filter (used by backdrop-filter in Chromium) -->
  <svg class="glass-defs" aria-hidden="true" width="0" height="0">
    <filter
      id="liquid-glass"
      x="0%"
      y="0%"
      width="100%"
      height="100%"
      color-interpolation-filters="sRGB"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.008 0.012"
        numOctaves="2"
        seed="7"
        result="noise"
      />
      <feGaussianBlur in="noise" stdDeviation="2" result="softNoise" />
      <feDisplacementMap
        in="SourceGraphic"
        in2="softNoise"
        scale="55"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>

  <!-- Floating buttons: [scene on the homepage], language, glass effect,
       theme (top to bottom).
       Desktop only: on smaller screens they live at the bottom of the sidebar -->
  <template v-if="route.name === 'HomePage'">
    <button
      ref="sceneBtn"
      class="theme-toggler scene-toggler"
      :class="{ open: sceneMenuOpen }"
      @click="sceneMenuOpen = !sceneMenuOpen"
      aria-haspopup="true"
      :aria-expanded="sceneMenuOpen"
      aria-controls="scene-menu"
      :aria-label="$t('scene.pick')"
      :data-tooltip="$t('scene.pick')"
    >
      <span class="material-symbols-outlined">landscape</span>
    </button>
    <Transition name="pop">
      <div
        v-if="sceneMenuOpen"
        id="scene-menu"
        ref="sceneMenu"
        class="scene-menu glass-surface"
        role="group"
        :aria-label="$t('scene.pick')"
      >
        <button
          v-for="name in SCENE_NAMES"
          :key="name"
          type="button"
          class="scene-option"
          :aria-pressed="scene === name"
          @click="pickScene(name)"
        >
          <span class="material-symbols-outlined" aria-hidden="true">{{
            SCENE_ICONS[name]
          }}</span>
          {{ $t("scene.name." + name) }}
          <span
            v-if="scene === name"
            class="material-symbols-outlined scene-check"
            aria-hidden="true"
            >check</span
          >
        </button>
      </div>
    </Transition>
  </template>
  <button
    class="theme-toggler lang-toggler"
    @click="toggleLocale"
    :aria-label="$t('lang.label')"
    :data-tooltip="$t('lang.label')"
  >
    {{ $t("lang.switchTo") }}
  </button>
  <button
    class="theme-toggler glass-toggler"
    @click="toggleGlass"
    :aria-label="isLiquid ? $t('glass.toFrost') : $t('glass.toLiquid')"
    :data-tooltip="isLiquid ? $t('glass.toFrost') : $t('glass.toLiquid')"
  >
    <span v-if="isLiquid" class="material-symbols-outlined">blur_on</span>
    <span v-else class="material-symbols-outlined">water_drop</span>
  </button>
  <button
    class="theme-toggler"
    @click="toggleTheme"
    :aria-label="isDark ? $t('theme.toLight') : $t('theme.toDark')"
    :data-tooltip="isDark ? $t('theme.toLight') : $t('theme.toDark')"
  >
    <span v-if="isDark" class="material-symbols-outlined">wb_sunny</span>
    <span v-else class="material-symbols-outlined">dark_mode</span>
  </button>
</template>

<script setup>
import { onMounted, onUnmounted, ref, watch } from "vue";
import "./assets/reset.css";
import NavBar from "./components/NavBar.vue";
import { toggleLocale } from "./i18n";
import { usePreferences } from "./composables/usePreferences";
import { SCENE_NAMES, useScene } from "./composables/useScene";
import { useRoute } from "vue-router";

const { isDark, isLiquid, init, toggleTheme, toggleGlass } = usePreferences();

// Scene picker (homepage, desktop)
const SCENE_ICONS = { train: "train", door: "door_front", river: "forest" };
const { scene, setScene } = useScene();
const route = useRoute();
const sceneMenuOpen = ref(false);
const sceneBtn = ref(null);
const sceneMenu = ref(null);

function pickScene(name) {
  setScene(name);
  sceneMenuOpen.value = false;
  sceneBtn.value?.focus();
}
// Close on a click elsewhere or Escape
function onPointerDown(e) {
  if (
    sceneMenuOpen.value &&
    !sceneMenu.value?.contains(e.target) &&
    !sceneBtn.value?.contains(e.target)
  )
    sceneMenuOpen.value = false;
}
function onKeyDown(e) {
  if (e.key === "Escape" && sceneMenuOpen.value) {
    sceneMenuOpen.value = false;
    sceneBtn.value?.focus();
  }
}
watch(
  () => route.name,
  () => (sceneMenuOpen.value = false),
);

onMounted(() => {
  init();
  document.addEventListener("pointerdown", onPointerDown);
  document.addEventListener("keydown", onKeyDown);
});
onUnmounted(() => {
  document.removeEventListener("pointerdown", onPointerDown);
  document.removeEventListener("keydown", onKeyDown);
});
</script>

<style>
@import url("https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap");
@import url("https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0");

:root {
  /* Global Light Mode Tokens */
  --bg-color: #f7f9fc;
  --text-primary: #213547;
  --text-secondary: #5a6c7d;
  --card-bg: #ffffff;
  --card-border: rgba(0, 0, 0, 0.05);
  --card-shadow: 0 4px 6px rgba(0, 0, 0, 0.05), 0 1px 3px rgba(0, 0, 0, 0.03);
  --card-shadow-hover:
    0 15px 30px rgba(0, 0, 0, 0.1), 0 5px 15px rgba(0, 0, 0, 0.05);
  --nav-bg: rgba(255, 255, 255, 0.95);
  --nav-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  --nav-border: rgba(0, 0, 0, 0.05);
  --group-title: #2c3e50;
  --button-hover-bg: #f9f9f9;
  --on-brand: #ffffff;

  /* Brand Variable (Unified Teal) */
  --brand-color: #277988;
  --brand-color-transparent: rgba(39, 121, 136, 0.9);
  --brand-color-hover: rgba(39, 121, 136, 0.1);

  --fs-xs: 12px;
  --fs-sm: 14px;
  --fs-md: 16px;
  --fs-lg: 20px;
  --fs-xl: 24px;
  --fs-2xl: 32px;
  /* 圓角 */
  --radius-sm: 8px;
  --radius-md: 16px;
  --radius-pill: 999px;

  /* 間距（8 的倍數） */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 32px;
  --space-6: 48px;
  --space-7: 64px;
}

html[data-theme="dark"] {
  color-scheme: dark;
  /* Global Dark Mode Tokens */
  --bg-color: #121212;
  --text-primary: #e4e6eb;
  --text-secondary: #b0b3b8;
  --card-bg: #1e1e1e;
  --card-border: rgba(255, 255, 255, 0.08);
  --card-shadow: 0 4px 10px rgba(0, 0, 0, 0.4);
  --card-shadow-hover: 0 15px 30px rgba(0, 0, 0, 0.6);
  --nav-bg: rgba(18, 18, 18, 0.85); /* Frosty dark */
  --nav-shadow: 0 4px 20px rgba(0, 0, 0, 0.5);
  --nav-border: rgba(255, 255, 255, 0.08);
  --group-title: #ffffff;
  --button-hover-bg: #333333;
  --on-brand: #1a1a1a;

  /* Brand Variable (Orange) */
  --brand-color: #fc9e79;
  --brand-color-transparent: rgba(252, 158, 121, 0.9);
  --brand-color-hover: rgba(252, 158, 121, 0.15);
}

body {
  font-family:
    "Inter", "PingFang TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif;
  line-height: 1.6;
  background-color: var(--bg-color);
  color: var(--text-primary);
  transition:
    background-color 0.4s ease,
    color 0.4s ease;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}
button,
input,
select,
textarea {
  font: inherit;
}
*:focus-visible {
  outline: 2px solid var(--brand-color);
  outline-offset: 2px;
}

/* Theme Toggler Button */
.theme-toggler {
  position: fixed;
  bottom: var(--space-5);
  left: var(--space-5);
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: var(--card-bg);
  color: var(--text-primary);
  border: 1px solid var(--card-border);
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  cursor: pointer;
  z-index: 900; /* below the header (1000) so the mobile menu backdrop covers it */
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.theme-toggler:hover {
  transform: scale(1.1);
  box-shadow: 0 10px 20px rgba(0, 0, 0, 0.2);
}

/* Tooltip to the right of each floating button (hover or keyboard focus).
   Colors are inverted from the page so it reads in both light and dark mode. */
.theme-toggler[data-tooltip]::after {
  content: attr(data-tooltip);
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translate(-4px, -50%);
  padding: 6px var(--space-2);
  border-radius: var(--radius-sm);
  background-color: var(--text-primary);
  color: var(--bg-color);
  font-family: inherit;
  font-size: var(--fs-sm);
  font-weight: 600;
  line-height: 1.4;
  white-space: nowrap;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  opacity: 0;
  pointer-events: none;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.theme-toggler[data-tooltip]:hover::after,
.theme-toggler[data-tooltip]:focus-visible::after {
  opacity: 1;
  transform: translate(0, -50%);
}

/* Stack: theme (bottom), glass effect, language, scene (top);
   50px buttons, 12px apart */
.glass-toggler {
  bottom: calc(var(--space-5) + 62px);
}
.lang-toggler {
  bottom: calc(var(--space-5) + 124px);
  font-size: var(--fs-md);
  font-weight: 700;
}
.scene-toggler {
  bottom: calc(var(--space-5) + 186px);
}
/* Scene menu: opens to the right of its button */
.scene-toggler.open {
  background: var(--brand-color);
  color: var(--on-brand);
}
.scene-toggler.open::after {
  display: none; /* no tooltip over the open menu */
}
.scene-menu {
  position: fixed;
  left: calc(var(--space-5) + 62px);
  bottom: calc(var(--space-5) + 186px);
  z-index: 900;
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  min-width: 200px;
  padding: var(--space-2);
  border-radius: var(--radius-md);
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.2);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}
.scene-option {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: 44px;
  padding: 0 var(--space-3);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--text-primary);
  font-size: var(--fs-sm);
  text-align: left;
  cursor: pointer;
  transition: background 0.15s ease;
}
.scene-option:hover {
  background: rgba(127, 127, 127, 0.14);
}
.scene-option[aria-pressed="true"] {
  color: var(--brand-color);
  font-weight: 700;
}
.scene-option .material-symbols-outlined {
  font-size: 20px;
}
.scene-check {
  margin-left: auto;
}
.pop-enter-active,
.pop-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.pop-enter-from,
.pop-leave-to {
  opacity: 0;
  transform: translateX(-6px);
}

.glass-defs {
  position: absolute;
  width: 0;
  height: 0;
  overflow: hidden;
}

/* ===== Liquid glass mode =====
   Overrides the frosted look of every .glass-surface. Less blur so the
   background stays visible, boosted saturation, and a glossy rim of light.
   !important beats each component's own (scoped, sometimes :hover) styles. */
html[data-glass="liquid"] .glass-surface {
  backdrop-filter: blur(2px) saturate(180%) brightness(1.08) !important;
  -webkit-backdrop-filter: blur(2px) saturate(180%) brightness(1.08) !important;
  border-color: rgba(255, 255, 255, 0.5) !important;
  box-shadow:
    inset 1px 1px 0 rgba(255, 255, 255, 0.6),
    inset -1px -1px 0 rgba(255, 255, 255, 0.2),
    inset 0 0 24px rgba(255, 255, 255, 0.15),
    0 8px 24px rgba(0, 0, 0, 0.18) !important;
}

/* Chromium: add the refraction (background bends through the glass) */
html[data-glass="liquid"][data-refraction] .glass-surface {
  backdrop-filter: url(#liquid-glass) blur(1px) saturate(180%) brightness(1.08) !important;
}

/* Surfaces that carry text need more blur behind them to stay readable */
html[data-glass="liquid"]
  :is(
    .header,
    .ItemDrop,
    .hameSidebar,
    .card-typeitem2,
    .explore-dock
  ).glass-surface {
  backdrop-filter: blur(8px) saturate(180%) brightness(1.08) !important;
  -webkit-backdrop-filter: blur(8px) saturate(180%) brightness(1.08) !important;
}
html[data-glass="liquid"][data-refraction]
  :is(
    .header,
    .ItemDrop,
    .hameSidebar,
    .card-typeitem2,
    .explore-dock
  ).glass-surface {
  backdrop-filter: url(#liquid-glass) blur(8px) saturate(180%) brightness(1.08) !important;
}

/* Same breakpoint as the hamburger menu (NavBar): the sidebar has them there */
@media (max-width: 75em) {
  .theme-toggler,
  .scene-menu {
    display: none;
  }
}
</style>
