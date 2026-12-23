<template>
  <!-- :class="[scrollPosition >= 120 ? 'shrink' : 'isTop']" -->
  <div class="header_bg">
    <div
      class="header glass-surface"
      :class="[navClass, scrollPosition >= 120 ? 'shrink' : 'isTop']"
    >
      <div class="wrap">
        <div class="logo">
          <router-link to="/" :aria-label="$t('nav.goHome')">
            <img
              class="meow-logo"
              src="/ToolIcon.png"
              :alt="$t('site.title')"
              :class="[scrollPosition >= 120 ? 'header-logo' : 'logoHigh']"
            />
          </router-link>
        </div>
        <nav>
          <ul class="menu">
            <li>
              <div>
                <router-link class="nbFont" to="/">{{
                  $t("nav.home")
                }}</router-link>
              </div>
            </li>
            <li>
              <div>
                <router-link class="nbFont" to="/page/美編">{{
                  $t("nav.design")
                }}</router-link>
              </div>
            </li>
            <li>
              <div>
                <router-link class="nbFont" to="/page/CSS">{{
                  $t("nav.css")
                }}</router-link>
              </div>
            </li>
            <li>
              <div>
                <router-link class="nbFont" to="/page/靈感">{{
                  $t("nav.inspiration")
                }}</router-link>
              </div>
            </li>
            <li
              @mouseenter="dropdown1Open = true"
              @mouseleave="dropdown1Open = false"
              class="dropdownItem"
            >
              <div>
                <button
                  type="button"
                  class="nbFont"
                  aria-haspopup="true"
                  :aria-expanded="dropdown1Open"
                >
                  {{ $t("nav.webdev") }}
                </button>
              </div>
              <!-- v-show="dropdown1Open" -->
              <div class="ItemDrop glass-surface">
                <router-link to="/page/Angular">Angular</router-link>
                <router-link to="/page/Vue">Vue</router-link>
                <router-link to="/page/React">React</router-link>
                <router-link to="/page/Wordpress">Wordpress</router-link>
                <router-link to="/page/工具">{{ $t("nav.tools") }}</router-link>
              </div>
            </li>
            <li>
              <a
                class="suggest-link"
                :href="suggestUrl || undefined"
                target="_blank"
                rel="noopener noreferrer"
                >{{ $t("nav.suggest") }}</a
              >
            </li>
          </ul>
        </nav>
        <button
          type="button"
          class="menuOpenBtn"
          :class="{ open: hamOpen }"
          :aria-label="hamOpen ? $t('nav.closeMenu') : $t('nav.openMenu')"
          :aria-expanded="hamOpen"
          @click="hamOpen = !hamOpen"
        >
          <span></span>
        </button>
      </div>
      <div v-if="hamOpen" class="sidebar-backdrop" @click="closeSidebar"></div>
      <div v-if="hamOpen" class="hameSidebar glass-surface">
        <ul>
          <li>
            <router-link class="nbFont" @click="closeSidebar" to="/">{{
              $t("nav.home")
            }}</router-link>
          </li>
          <li>
            <router-link class="nbFont" @click="closeSidebar" to="/page/美編">{{
              $t("nav.design")
            }}</router-link>
          </li>
          <li>
            <router-link class="nbFont" @click="closeSidebar" to="/page/CSS">{{
              $t("nav.css")
            }}</router-link>
          </li>
          <li>
            <router-link class="nbFont" @click="closeSidebar" to="/page/靈感">{{
              $t("nav.inspiration")
            }}</router-link>
          </li>
          <li>
            <button
              type="button"
              class="nbFont"
              :class="{ expanded: MorebtnClick }"
              :aria-expanded="MorebtnClick"
              @click="MorebtnClick = !MorebtnClick"
            >
              {{ $t("nav.webdev") }}
            </button>
            <div v-if="MorebtnClick === true" class="SideItemDrop">
              <router-link to="/page/Angular" @click="closeSidebar"
                >Angular</router-link
              >
              <router-link to="/page/Vue" @click="closeSidebar"
                >Vue</router-link
              >
              <router-link to="/page/React" @click="closeSidebar"
                >React</router-link
              >
              <router-link to="/page/Wordpress" @click="closeSidebar"
                >Wordpress</router-link
              >
              <router-link to="/page/工具" @click="closeSidebar">{{
                $t("nav.tools")
              }}</router-link>
            </div>
          </li>
          <li class="side-suggest">
            <a
              class="suggest-link"
              :href="suggestUrl || undefined"
              target="_blank"
              rel="noopener noreferrer"
              @click="closeSidebar"
              >{{ $t("nav.suggest") }}</a
            >
          </li>
        </ul>
        <!-- Same three switches as the desktop floating buttons -->
        <!-- Homepage background scene -->
        <div
          v-if="$route.name === 'HomePage'"
          class="side-scenes"
          role="group"
          :aria-label="$t('scene.pick')"
        >
          <span class="side-scenes-label" aria-hidden="true">{{
            $t("scene.pick")
          }}</span>
          <div class="side-scenes-row">
            <button
              v-for="name in sceneNames"
              :key="name"
              type="button"
              class="scene-chip"
              :aria-pressed="scene === name"
              @click="setScene(name)"
            >
              <span class="material-symbols-outlined" aria-hidden="true">{{
                sceneIcons[name]
              }}</span>
              {{ $t("scene.name." + name) }}
            </button>
          </div>
        </div>
        <div class="side-prefs">
          <button
            type="button"
            class="pref-btn pref-lang"
            :aria-label="$t('lang.label')"
            @click="toggleLocale"
          >
            {{ $t("lang.switchTo") }}
          </button>
          <button
            type="button"
            class="pref-btn"
            :aria-label="isLiquid ? $t('glass.toFrost') : $t('glass.toLiquid')"
            @click="toggleGlass"
          >
            <span class="material-symbols-outlined">{{
              isLiquid ? "blur_on" : "water_drop"
            }}</span>
          </button>
          <button
            type="button"
            class="pref-btn"
            :aria-label="isDark ? $t('theme.toLight') : $t('theme.toDark')"
            @click="toggleTheme"
          >
            <span class="material-symbols-outlined">{{
              isDark ? "wb_sunny" : "dark_mode"
            }}</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { SUGGEST_FORM_URL, toggleLocale } from "../i18n";
import { usePreferences } from "../composables/usePreferences";
import { SCENE_NAMES, useScene } from "../composables/useScene";

export default {
  setup() {
    const { isDark, isLiquid, toggleTheme, toggleGlass } = usePreferences();
    const { scene, setScene } = useScene();
    return {
      isDark,
      isLiquid,
      toggleTheme,
      toggleGlass,
      toggleLocale,
      scene,
      setScene,
      sceneNames: SCENE_NAMES,
      sceneIcons: { train: "train", door: "door_front", river: "forest" },
    };
  },
  data() {
    return {
      hamOpen: false,
      dropdown1Open: false,
      navClass: "default-nav", // 默认样式
      scrollPosition: 0, // 初始化滚动位置为 0
      MorebtnClick: false,
      suggestUrl: SUGGEST_FORM_URL,
    };
  },
  watch: {
    $route() {
      this.updateNavClass();
    },
  },
  destroyed() {
    window.removeEventListener("resize", this.handleResize);
  },
  created() {
    this.updateNavClass();
    window.addEventListener("resize", this.handleResize);
  },
  methods: {
    closeSidebar() {
      this.hamOpen = false;
      this.MorebtnClick = false;
    },
    handleResize() {
      // 获取视口宽度
      const windowWidth = window.innerWidth;
      // 假设在小于 768px 的视口宽度下将 open 设置为 false
      if (windowWidth >= 768) {
        this.hamOpen = false;
      }
    },
    updateNavClass() {
      // 根据当前路由路径更新导航栏样式
      if (this.$route.path === "/") {
        this.navClass = "page1-nav";
      } else {
        this.navClass = "default-nav";
      }
    },
    updateScroll() {
      this.scrollPosition = window.scrollY;
    },
    scrollToSection(sectionId) {
      const section = document.getElementById(sectionId);
      if (section) {
        const offset = 100;
        window.scrollTo({
          top: section.offsetTop - offset,
          behavior: "smooth",
        });
      }
    },
  },
  mounted() {
    // run the function when the component's mount
    window.addEventListener("scroll", this.updateScroll);
  },
};
</script>

<style scoped>
.header_bg {
  position: fixed;
  width: 100vw;
  top: 0;
  left: 0;
  z-index: 1000;
}

.menuOpenBtn:after,
.menuOpenBtn:before,
.menuOpenBtn span,
.menu a:before,
.header,
.meow-logo,
.nbFont,
.header .wrap,
.ItemDrop,
.hameSidebar,
.SideItemDrop {
  transition: all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1);
}

.wrap {
  max-width: 68.75em;
  position: relative;
  width: 100%;
  margin: 0 auto;
}

/* Always keep side padding: .header .wrap widens max-width to 111.25em,
   so the old 68.75em breakpoint never applied on tablet/laptop widths */
.wrap {
  padding-left: var(--space-5);
  padding-right: var(--space-5);
}
@media (max-width: 768px) {
  .wrap {
    padding-left: var(--space-3);
    padding-right: var(--space-3);
  }
}

body a {
  text-decoration: none;
}

.header {
  position: relative;
  width: 100%;
}

.header.isTop {
  background-color: transparent;
  box-shadow: none;
}

.header.isTop .wrap {
  height: 100px;
}

@media (max-width: 64em) {
  .header.isTop .wrap {
    height: 70px;
  }
}

.header.shrink {
  background: var(--nav-bg) !important;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: var(--nav-shadow);
  border-bottom: 1px solid var(--nav-border);
}

.header.shrink .wrap {
  height: 70px;
}

@media (max-width: 64em) {
  .header.shrink .wrap {
    height: 60px;
  }
}

.header.page1-nav.isTop {
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
}

.header.default-nav {
  background-color: var(--nav-bg);
  box-shadow: var(--nav-shadow);
  border-bottom: 1px solid var(--nav-border);
}

.header .wrap {
  display: flex;
  justify-content: space-between;
  align-items: center;
  max-width: 111.25em;
}

.header-logo {
  height: 40px;
  width: auto;
}

.logoHigh {
  height: 60px;
  width: auto;
}

@media (max-width: 768px) {
  .logoHigh,
  .header-logo {
    height: 40px;
  }
}

header nav {
  flex-grow: 1;
  display: flex;
  justify-content: flex-end;
  align-items: center;
}

.menu {
  display: flex;
  justify-content: center;
  list-style: none;
  padding: 0;
  margin: 0;
}

@media (max-width: 75em) {
  .menu {
    display: none;
  }
}

.menu > li {
  position: relative;
  display: flex;
  align-items: center;
  margin: 0 var(--space-3);
  /* Don't let items shrink when the bar gets tight: CJK text can break
     between any two characters, so a shrunk <li> becomes narrower than its
     button and the right-aligned dropdown drifts left */
  flex-shrink: 0;
  white-space: nowrap;
}

.menu a {
  position: relative;
  display: block;
  padding: 8px 12px;
  font-size: var(--fs-md);
  font-weight: 500;
  color: #fff;
  cursor: pointer;
}

.header.shrink .menu a,
.header.default-nav .menu a,
.header.shrink .dropdownItem > div > .nbFont,
.header.default-nav .dropdownItem > div > .nbFont {
  color: var(--text-primary);
}

.menu a:before {
  content: "";
  position: absolute;
  left: 0;
  bottom: 0;
  width: 0%;
  height: 3px;
  background-color: var(--brand-color);
  transition: width 0.3s ease;
  border-radius: 2px;
}

.menu a:hover:before,
a.router-link-exact-active:before {
  width: 100%;
}

.menu a:hover,
a.router-link-exact-active {
  color: var(--brand-color) !important;
}

/* Dropdown trigger: looks like the other menu items, plus an arrow */
.dropdownItem > div > .nbFont {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-2) 12px;
  font-size: var(--fs-md);
  font-weight: 500;
  color: #fff;
  background: none;
  border: none;
  cursor: pointer;
  z-index: 20;
}

.dropdownItem > div > .nbFont::after {
  content: "▾";
  font-size: var(--fs-sm);
  transition: transform 0.3s ease;
}

.dropdownItem:hover > div > .nbFont,
.dropdownItem:focus-within > div > .nbFont {
  color: var(--brand-color) !important;
}

.dropdownItem:hover > div > .nbFont::after,
.dropdownItem:focus-within > div > .nbFont::after {
  transform: rotate(180deg);
}

.dropdownItem {
  position: relative;
  padding: var(--space-2) 0;
}

/* The Detached Premium Glass Stub/Tongue */
.dropdownItem .ItemDrop {
  position: absolute;
  top: 56px; /* Transparent gap below the button */
  /* Right-aligned to the trigger: it is the last menu item, so centering would overflow the viewport */
  right: 0;
  width: 140px; /* Same visual width as button */
  background: var(--brand-color-transparent); /* Dynamic Brand Glass */
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: var(--radius-md);
  box-shadow: 0 10px 30px var(--brand-color-hover); /* Tinted shadow */
  overflow: hidden;
  box-sizing: border-box;
  padding: var(--space-2) 0;

  /* Hidden until hover / keyboard focus */
  opacity: 0;
  visibility: hidden;
  transform: translateY(-8px);
  transition:
    opacity 0.25s ease,
    transform 0.25s ease,
    visibility 0.25s;
  pointer-events: none;
  z-index: 10;
}

.dropdownItem:hover .ItemDrop,
.dropdownItem:focus-within .ItemDrop {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  pointer-events: auto;
}

.ItemDrop a {
  padding: 12px var(--space-4);
  color: var(--on-brand) !important;
  font-size: var(--fs-md);
  font-weight: 600;
  display: block;
  transition: all 0.2s;
  text-align: center;
}

.ItemDrop a:hover {
  background-color: rgba(255, 255, 255, 0.15); /* White glassy hover */
  color: var(--on-brand) !important;
}

.ItemDrop a:before {
  display: none !important;
}

.menuOpenBtn {
  position: relative;
  width: 40px;
  height: 40px;
  padding: 0;
  border: none;
  cursor: pointer;
  background-color: transparent;
  z-index: 2000;
}

@media (min-width: 75em) {
  .menuOpenBtn {
    display: none;
  }
}

.menuOpenBtn span,
.menuOpenBtn:before,
.menuOpenBtn:after {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 24px;
  height: 2px;
  margin-left: -12px;
  margin-top: -1px;
  background-color: #ffffff;
  content: "";
}

.header.shrink .menuOpenBtn span,
.header.shrink .menuOpenBtn:before,
.header.shrink .menuOpenBtn:after,
.header.default-nav .menuOpenBtn span,
.header.default-nav .menuOpenBtn:before,
.header.default-nav .menuOpenBtn:after {
  background-color: var(--text-primary);
}

.menuOpenBtn:before {
  transform: translateY(-8px);
}
.menuOpenBtn:after {
  transform: translateY(8px);
}

.menuOpenBtn.open span {
  width: 0;
}
.menuOpenBtn.open:before {
  transform: rotate(-45deg);
  background-color: var(--text-primary) !important;
}
.menuOpenBtn.open:after {
  transform: rotate(45deg);
  background-color: var(--text-primary) !important;
}

/* "Suggest a tool": outlined pill CTA at the end of the menu */
.menu a.suggest-link {
  padding: 6px var(--space-3);
  margin-left: var(--space-2);
  border: 1px solid currentColor;
  border-radius: var(--radius-pill);
}

.menu a.suggest-link:before {
  display: none;
}

.menu a.suggest-link:hover {
  color: var(--on-brand) !important;
  background-color: var(--brand-color);
  border-color: var(--brand-color);
}

/* Language / glass / theme switches pinned to the bottom of the sidebar */
.side-scenes {
  margin-top: auto;
  padding: var(--space-4) var(--space-4) 0;
  border-top: 1px solid var(--card-border);
}
.side-scenes-label {
  display: block;
  margin-bottom: var(--space-2);
  font-size: var(--fs-xs);
  font-weight: 600;
  color: var(--text-secondary);
}
.side-scenes-row {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: var(--space-2);
}
.scene-chip {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-height: 56px;
  padding: var(--space-2) var(--space-1);
  border-radius: var(--radius-sm);
  border: 1px solid var(--card-border);
  background-color: var(--card-bg);
  color: var(--text-primary);
  font-size: var(--fs-xs);
  line-height: 1.3;
  text-align: center;
  cursor: pointer;
}
.scene-chip .material-symbols-outlined {
  font-size: 20px;
}
.scene-chip[aria-pressed="true"] {
  border-color: var(--brand-color);
  background-color: var(--brand-color);
  color: var(--on-brand);
  font-weight: 700;
}
.side-scenes + .side-prefs {
  margin-top: 0;
  border-top: 0;
}
.side-prefs {
  margin-top: auto;
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-2);
  padding: var(--space-4);
  padding-bottom: max(var(--space-5), env(safe-area-inset-bottom));
  border-top: 1px solid var(--card-border);
}

.pref-btn {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: var(--card-bg);
  color: var(--text-primary);
  border: 1px solid var(--card-border);
  box-shadow: 0 2px 6px rgba(0, 0, 0, 0.1);
  font-size: 20px;
  cursor: pointer;
  transition:
    transform 0.2s ease,
    color 0.2s ease;
}

.pref-btn:hover {
  transform: scale(1.08);
  color: var(--brand-color);
}

.pref-btn.pref-lang {
  font-size: var(--fs-sm);
  font-weight: 700;
}

.hameSidebar .side-suggest {
  margin-top: var(--space-5);
}

.hameSidebar a.suggest-link {
  display: block;
  width: 100%;
  padding: var(--space-2) var(--space-3);
  font-size: var(--fs-md);
  text-align: center;
  color: var(--brand-color);
  border: 1px solid var(--brand-color);
  border-radius: var(--radius-pill);
}

/* Dims the page behind the mobile menu; tap it to close */
.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.4);
  z-index: 999;
  animation: fadeIn 0.3s ease forwards;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

/* Expandable item: label on the left, thin chevron on the right */
.hameSidebar button.nbFont {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.hameSidebar button.nbFont::after {
  content: "";
  width: 8px;
  height: 8px;
  margin-right: var(--space-1);
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: translateY(-2px) rotate(45deg);
  transition: transform 0.3s ease;
}

.hameSidebar button.nbFont.expanded::after {
  transform: translateY(2px) rotate(-135deg);
}

.hameSidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: min(300px, 85vw);
  height: 100vh;
  height: 100dvh; /* mobile: stay within the visible area so the bottom buttons show */
  display: flex;
  flex-direction: column;
  background: var(--nav-bg);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  box-shadow: -10px 0 30px rgba(0, 0, 0, 0.2);
  text-align: left;
  z-index: 1000;
  padding-top: 100px;
  overflow-y: auto;
  animation: rightIn 0.4s cubic-bezier(0.25, 0.8, 0.25, 1) forwards;
}

@keyframes rightIn {
  from {
    transform: translateX(100%);
  }
  to {
    transform: translateX(0);
  }
}

.hameSidebar ul {
  list-style-type: none;
  padding: 0 var(--space-5);
}

.hameSidebar li {
  margin-bottom: var(--space-4);
}

.hameSidebar .nbFont,
.hameSidebar a {
  display: block;
  color: var(--text-primary);
  cursor: pointer;
  transition: color 0.2s;
  text-decoration: none;
  background: none;
  border: none;
  padding: 0;
  text-align: left;
  width: 100%;
  font: inherit;
  font-size: var(--fs-lg);
  font-weight: 600;
}

.hameSidebar .nbFont:hover,
.hameSidebar a:hover,
.hameSidebar .router-link-exact-active {
  color: var(--brand-color) !important;
}

/* Sub-items: indented list with a thin guide line, no card */
.SideItemDrop {
  margin-top: var(--space-2);
  margin-left: var(--space-1);
  padding-left: var(--space-3);
  border-left: 2px solid var(--card-border);
  animation: slideDown 0.25s ease forwards;
}

@keyframes slideDown {
  from {
    transform: translateY(-4px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.hameSidebar .SideItemDrop a {
  padding: var(--space-2) 0;
  font-size: var(--fs-md);
  color: var(--text-secondary);
  font-weight: 500;
  text-decoration: none;
  display: block;
}

.SideItemDrop a:hover {
  filter: brightness(0.8);
}
</style>
