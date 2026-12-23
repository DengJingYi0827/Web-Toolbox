<template>
  <div class="HomeBox" :class="{ exploring }">
    <HomeScene />
    <Transition name="intro">
      <div v-show="!exploring" class="home-intro">
        <h1 class="home-title">{{ $t("site.title") }}</h1>
        <p class="home-subtitle">{{ $t("site.subtitle") }}</p>
      </div>
    </Transition>
    <Transition name="intro">
      <div v-show="!exploring" class="card-container">
        <div
          v-for="(item, index) in filteredWebData"
          :key="index"
          class="card2 glass-surface"
          @mouseenter="showTooltip(index)"
          @mouseleave="hideTooltip(index)"
          @mousemove="updateTooltipPosition($event, index)"
          ref="cardElements"
        >
          <div
            v-show="item.isTooltipVisible"
            class="tooltip"
            :style="{ top: item.tooltipY + 'px', left: item.tooltipX + 'px' }"
          >
            <span class="tooltip-name">{{ item.name }}</span>
            <span class="tooltip-info">{{ localizedField(item, "info") }}</span>
          </div>
          <a
            :href="item.url"
            target="_blank"
            rel="noopener noreferrer"
            :aria-label="item.name"
          >
            <component :is="item.svg" class="SVGclore" aria-hidden="true" />
          </a>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from "vue";
import HomeScene from "../components/HomeScene.vue";
import { useScene } from "../composables/useScene";
import { localizedField } from "../i18n";
import SvgFimga from "../assets/SVG/figma.svg?component";
import SvgGithub from "../assets/SVG/github.svg?component";
import HackMD from "../assets/SVG/hackmd.svg?component";
import SvgHahow from "../assets/SVG/hahow.svg?component";
import SvgNotion from "../assets/SVG/notion.svg?component";
import SvgUdemy from "../assets/SVG/udemy.svg?component";

// SVG 字串名稱 → 實際元件對應表
// webdata.json 裡 svg 欄位存的是字串（如 "SvgFimga"），需要在這裡對應成元件
const svgMap = { SvgFimga, SvgGithub, HackMD, SvgHahow, SvgNotion, SvgUdemy };

const webData = ref([]);
const { exploring } = useScene();
const cardElements = ref([]);

const filteredWebData = computed(() =>
  webData.value.filter((item) => item.Bigtype.includes("辦公")),
);

function showTooltip(index) {
  filteredWebData.value[index].isTooltipVisible = true;
}
function hideTooltip(index) {
  filteredWebData.value[index].isTooltipVisible = false;
}
function updateTooltipPosition(event, index) {
  const card = cardElements.value[index];
  if (!card) return;
  const rect = card.getBoundingClientRect();
  filteredWebData.value[index].tooltipX = event.clientX - rect.left;
  filteredWebData.value[index].tooltipY = event.clientY - rect.top - 10;
}

async function fetchWebData() {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}webdata.json`);
    const data = await res.json();
    webData.value = data.map((item) => ({
      ...item,
      svg: svgMap[item.svg] ?? null,
      isTooltipVisible: false,
      tooltipX: 0,
      tooltipY: 0,
    }));
  } catch (error) {
    console.error("Error fetching web data:", error);
  }
}

onMounted(fetchWebData);
</script>

<style scoped>
.HomeBox {
  width: 100%;
  height: 100vh;
  height: 100dvh;
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: var(--space-5);
}
/* Light overlay so the white title and icons stay readable on bright skies.
   It sits above the scene (z-index 0) and below the content (z-index 2). */
.HomeBox::before {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 1;
  background: linear-gradient(rgba(0, 0, 0, 0.2), rgba(0, 0, 0, 0.35));
  pointer-events: none;
  transition: opacity 0.4s ease;
}
/* Explore mode: show the picture in its true colours */
.HomeBox.exploring::before {
  opacity: 0;
}
.home-intro,
.card-container {
  position: relative;
  z-index: 2;
}
.intro-enter-active,
.intro-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s ease;
}
.intro-enter-from,
.intro-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
.home-intro {
  text-align: center;
  color: #ffffff;
  padding: 0 var(--space-3);
}
.home-title {
  font-size: var(--fs-2xl);
  font-weight: 700;
  line-height: 1.2;
  margin: 0 0 var(--space-2);
  text-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
}
.home-subtitle {
  font-size: var(--fs-md);
  margin: 0;
  opacity: 0.9;
  text-shadow: 0 1px 4px rgba(0, 0, 0, 0.4);
}
.card-container {
  display: flex;
  flex-wrap: wrap;
  width: 80vw;
  margin: 0 auto;
  justify-content: space-around;
}
.card2 {
  position: relative;
  width: 150px;
  padding: var(--space-5);
  margin: var(--space-4);
  border-radius: var(--radius-md);
  cursor: pointer;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  transition:
    background 0.3s ease,
    border-color 0.3s ease,
    transform 0.3s ease,
    box-shadow 0.3s ease;
  animation: cardIn 2s forwards;
}
.card2 a {
  width: 100%;
  height: 100%;
  display: block;
}
.card2:hover {
  background: rgba(255, 255, 255, 0.22);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
  border-color: rgba(255, 255, 255, 0.45);
  transform: scale(1.06) translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
}
.card2:hover .SVGclore {
  filter: none;
  opacity: 1;
}

.SVGclore {
  opacity: 0.75;
  filter: brightness(0) invert(1);
  transition:
    opacity 0.3s ease,
    filter 0.3s ease;
}

@keyframes cardIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.tooltip {
  position: absolute;
  pointer-events: none;
  background-color: rgba(0, 0, 0, 0.7);
  padding: 6px var(--space-2);
  border-radius: var(--radius-sm);
  /* Fixed width: otherwise the tooltip shrinks (and rewraps) as the cursor nears the card's right edge */
  width: max-content;
  max-width: 240px;
  transform: translate(16px, -100%);
  z-index: 9999;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.tooltip-name {
  color: #ffffff;
  font-size: var(--fs-md);
  font-weight: 700;
}
.tooltip-info {
  color: #dddddd;
  font-size: var(--fs-xs);
  line-height: 1.5;
}

@media (max-width: 1440px) {
  .card-container {
    width: 100vw;
  }
}
/* Desktop widths with the floating buttons: keep the cards clear of them
   (padding on both sides to stay centred) */
@media (min-width: 75.0625em) and (max-width: 1440px) {
  .card-container {
    box-sizing: border-box;
    padding-inline: 88px;
  }
  /* 6 x 172px still fits on one row down to ~1210px wide */
  .card2 {
    width: 140px;
    margin: var(--space-3);
  }
}
@media (max-width: 767px) {
  .HomeBox {
    padding-top: 100px;
    height: 100vh;
    height: 100dvh;
  }
  .card-container {
    width: 90%;
    margin-top: var(--space-4);
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: var(--space-3);
  }
  .home-title {
    font-size: var(--fs-xl);
  }
  .card2 {
    width: 100%;
    margin: 0;
    padding: var(--space-3);
    display: flex;
    justify-content: center;
    align-items: center;
  }
  .card2 a {
    display: flex;
    flex-direction: column;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
  }
  .SVGclore {
    width: 100%;
    height: auto;
    aspect-ratio: 1;
    max-width: 40px;
    max-height: 40px;
    filter: brightness(0) invert(1);
  }
}

/* Touch screens have no hover: show icons at full strength */
@media (hover: none) {
  .SVGclore {
    opacity: 1;
  }
}
</style>
