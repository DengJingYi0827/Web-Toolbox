import { createI18n } from "vue-i18n";

// 「推薦工具」按鈕連到的表單網址：建好 Google 表單後貼在這裡
export const SUGGEST_FORM_URL = "https://forms.gle/JbiMsuxfsSELr32Q6";

const messages = {
  "zh-TW": {
    site: {
      title: "網頁工具區",
      subtitle: "常用的辦公與學習工具，點一下直接開啟",
    },
    nav: {
      home: "首頁",
      design: "平面美編",
      css: "CSS樣式",
      inspiration: "靈感",
      webdev: "網頁製作",
      tools: "網頁工具",
      goHome: "回首頁",
      openMenu: "開啟選單",
      closeMenu: "關閉選單",
      suggest: "推薦工具",
    },
    lang: {
      switchTo: "EN",
      label: "英文",
    },
    theme: {
      toLight: "淺色模式",
      toDark: "深色模式",
    },
    glass: {
      toLiquid: "液態玻璃效果",
      toFrost: "毛玻璃效果",
    },
    show: {
      list: "列表",
      group: "分組",
      toggleLayout: "切換列表／分組顯示",
      clearAll: "清除全部",
      noData: "這個分類還沒有資料",
    },
  },
  en: {
    site: {
      title: "Web Toolbox",
      subtitle: "Everyday tools for work and learning",
    },
    nav: {
      home: "Home",
      design: "Graphic Design",
      css: "CSS",
      inspiration: "Inspiration",
      webdev: "Web Dev",
      tools: "Web Tools",
      goHome: "Back to home",
      openMenu: "Open menu",
      closeMenu: "Close menu",
      suggest: "Suggest a tool",
    },
    lang: {
      switchTo: "繁",
      label: "Traditional Chinese",
    },
    theme: {
      toLight: "Light mode",
      toDark: "Dark mode",
    },
    glass: {
      toLiquid: "Liquid glass",
      toFrost: "Frosted glass",
    },
    show: {
      list: "List",
      group: "Grouped",
      toggleLayout: "Toggle list / grouped view",
      clearAll: "Clear all",
      noData: "No tools in this category yet",
    },
  },
};

const SUPPORTED = ["zh-TW", "en"];

function initialLocale() {
  const saved = localStorage.getItem("lang");
  if (SUPPORTED.includes(saved)) return saved;
  return navigator.language.toLowerCase().startsWith("zh") ? "zh-TW" : "en";
}

export const i18n = createI18n({
  legacy: false,
  locale: initialLocale(),
  fallbackLocale: "zh-TW",
  messages,
});

// Keep <html lang> and the tab title in step with the chosen language
function applyLocale(locale) {
  document.documentElement.setAttribute(
    "lang",
    locale === "en" ? "en" : "zh-Hant-TW",
  );
  document.title = i18n.global.t("site.title");
}

export function setLocale(locale) {
  i18n.global.locale.value = locale;
  localStorage.setItem("lang", locale);
  applyLocale(locale);
}

export function toggleLocale() {
  setLocale(i18n.global.locale.value === "en" ? "zh-TW" : "en");
}

// Data in webdata.json is Chinese; an optional `<field>_en` overrides it in English
export function localizedField(item, field) {
  if (i18n.global.locale.value === "en" && item[`${field}_en`]) {
    return item[`${field}_en`];
  }
  return item[field];
}

applyLocale(i18n.global.locale.value);
