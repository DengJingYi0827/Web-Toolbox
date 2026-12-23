<template>
  <div class="home-scene">
    <!-- The pictures are decoration: hidden from screen readers -->
    <div ref="stage" class="scene-stage" aria-hidden="true"></div>

    <!-- Entry: its own corner, apart from the settings buttons -->
    <Transition name="fade">
      <button
        v-if="!exploring"
        ref="enterBtn"
        type="button"
        class="explore-enter glass-surface"
        @click="setExploring(true)"
      >
        <span class="material-symbols-outlined" aria-hidden="true"
          >explore</span
        >
        {{ $t("scene.explore") }}
      </button>
    </Transition>

    <!-- Explore mode: every control in one panel -->
    <Transition name="dock">
      <section
        v-if="exploring"
        class="explore-dock glass-surface"
        :aria-label="$t('scene.explore')"
      >
        <div class="dock-head">
          <span class="dock-title">
            <span class="material-symbols-outlined" aria-hidden="true">{{
              isNight ? "dark_mode" : "light_mode"
            }}</span>
            <span class="dock-time">{{ hourText }}</span>
          </span>

          <div
            v-if="scene === 'train'"
            class="segmented"
            role="group"
            :aria-label="$t('scene.views')"
          >
            <button
              v-for="v in ['cloud', 'peak']"
              :key="v"
              type="button"
              :aria-pressed="trainView === v"
              @click="setTrainView(v)"
            >
              {{ $t(`scene.view.${v}`) }}
            </button>
          </div>

          <button
            ref="closeBtn"
            type="button"
            class="dock-close"
            :aria-label="$t('scene.exploreOff')"
            @click="setExploring(false)"
          >
            <span class="material-symbols-outlined" aria-hidden="true"
              >close</span
            >
          </button>
        </div>

        <input
          class="dock-slider"
          type="range"
          min="0"
          max="24"
          step="0.1"
          :value="hour"
          :style="{ '--track': trackGradient }"
          :aria-label="$t('scene.time')"
          :aria-valuetext="hourText"
          @input="onDrag"
        />
        <div class="dock-ticks" aria-hidden="true">
          <span>0:00</span><span>6:00</span><span>12:00</span><span>18:00</span
          ><span>24:00</span>
        </div>
      </section>
    </Transition>
  </div>
</template>

<script setup>
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from "vue";
import { useScene } from "../composables/useScene";

// One folder per picture: each module fills an element and returns
// { track, setHour(h), show(on, still), setView?(v) }
const LOADERS = {
  train: () => import("../scenes/train/index.js"),
  door: () => import("../scenes/door/index.js"),
  river: () => import("../scenes/river/index.js"),
};

const { scene, exploring, setExploring } = useScene();
const stage = ref(null);
const enterBtn = ref(null);
const closeBtn = ref(null);
const hour = ref(clock());
const trainView = ref("cloud");
const trackGradient = ref("transparent");
const ready = {};
let shown = null;
let timer = 0;
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function clock() {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
}

const hourText = computed(() => {
  const m = Math.round(hour.value * 60) % 1440;
  return `${String((m / 60) | 0).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
});
const isNight = computed(() => hour.value < 6 || hour.value >= 18);

// The slider's track shows the picture's sky through the day
function updateTrack(s) {
  trackGradient.value =
    "linear-gradient(to right," +
    s.track.map(([h, c]) => `${c} ${(h / 24) * 100}%`).join(",") +
    ")";
}

function paint() {
  if (shown) ready[shown].setHour(hour.value);
}

async function open(name) {
  if (!ready[name]) {
    const make = (await LOADERS[name]()).default;
    if (!ready[name]) {
      const el = document.createElement("div");
      el.className = "scene";
      stage.value.append(el);
      ready[name] = { el, ...make(el) };
    }
  }
  // Another choice may have been made while this one was loading
  if (scene.value !== name || shown === name) return;
  if (shown) {
    ready[shown].show(false, calm);
    ready[shown].el.classList.remove("on");
  }
  shown = name;
  const s = ready[name];
  updateTrack(s);
  if (s.setView) s.setView(trainView.value);
  s.setHour(hour.value);
  s.el.classList.add("on");
  s.show(true, calm);
}

function onDrag(e) {
  hour.value = +e.target.value;
  paint();
}

function setTrainView(v) {
  trainView.value = v;
  ready.train?.setView(v);
}

function onKey(e) {
  if (e.key === "Escape" && exploring.value) setExploring(false);
}

watch(scene, open);

// Move focus with the controls so keyboard users don't lose their place;
// leaving explore mode goes back to the clock and the default window view.
watch(exploring, async (on) => {
  if (!on) {
    hour.value = clock();
    paint();
    setTrainView("cloud");
  }
  await nextTick();
  (on ? closeBtn : enterBtn).value?.focus({ preventScroll: true });
});

onMounted(() => {
  open(scene.value);
  document.addEventListener("keydown", onKey);
  timer = setInterval(() => {
    if (!exploring.value) {
      hour.value = clock();
      paint();
    }
  }, 10000);
});

onUnmounted(() => {
  clearInterval(timer);
  document.removeEventListener("keydown", onKey);
  if (shown) ready[shown].show(false, calm);
  setExploring(false);
});
</script>

<style scoped>
.home-scene,
.scene-stage {
  position: absolute;
  inset: 0;
}

.scene-stage :deep(.scene) {
  display: none;
  width: 100%;
  height: 100%;
}
.scene-stage :deep(.scene.on) {
  display: block;
}
.scene-stage :deep(.scene > svg),
.scene-stage :deep(.scene > canvas) {
  display: block;
  width: 100%;
  height: 100%;
}
.scene-stage :deep(.scene > canvas) {
  object-fit: cover;
  image-rendering: pixelated;
}

/* ----- Entry pill (bottom right) ----- */
.explore-enter {
  position: absolute;
  right: var(--space-5);
  bottom: var(--space-5);
  bottom: max(var(--space-5), env(safe-area-inset-bottom));
  z-index: 3;
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  height: 48px;
  padding: 0 var(--space-5) 0 var(--space-4);
  border-radius: var(--radius-pill);
  border: 1px solid rgba(255, 255, 255, 0.35);
  background: rgba(255, 255, 255, 0.16);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  color: #fff;
  font-size: var(--fs-md);
  font-weight: 600;
  text-shadow: 0 1px 2px rgba(0, 0, 0, 0.35);
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
  cursor: pointer;
  transition:
    background 0.2s ease,
    transform 0.2s ease;
}
.explore-enter:hover {
  background: rgba(255, 255, 255, 0.26);
  transform: translateY(-2px);
}
.explore-enter .material-symbols-outlined {
  font-size: 22px;
}

/* ----- Control panel (bottom centre) ----- */
.explore-dock {
  position: absolute;
  left: 50%;
  bottom: var(--space-5);
  bottom: max(var(--space-5), env(safe-area-inset-bottom));
  z-index: 3;
  transform: translateX(-50%);
  box-sizing: border-box;
  width: min(560px, calc(100% - 2 * var(--space-4)));
  padding: var(--space-3) var(--space-4) var(--space-4);
  border-radius: var(--radius-md);
  border: 1px solid rgba(255, 255, 255, 0.3);
  background: rgba(20, 28, 48, 0.42);
  backdrop-filter: blur(14px) saturate(140%);
  -webkit-backdrop-filter: blur(14px) saturate(140%);
  color: #fff;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
}

.dock-head {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}
.dock-title {
  display: inline-flex;
  align-items: center;
  gap: var(--space-2);
  margin-right: auto;
}
.dock-title .material-symbols-outlined {
  font-size: 22px;
  opacity: 0.9;
}
.dock-time {
  font-size: var(--fs-lg);
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.02em;
}

/* 雲海 / 群山 */
.segmented {
  display: inline-flex;
  padding: 3px;
  border-radius: var(--radius-pill);
  background: rgba(255, 255, 255, 0.14);
}
.segmented button {
  min-height: 38px;
  padding: 0 var(--space-4);
  border: 0;
  border-radius: var(--radius-pill);
  background: transparent;
  color: rgba(255, 255, 255, 0.85);
  font-size: var(--fs-sm);
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;
}
.segmented button:hover {
  color: #fff;
}
.segmented button[aria-pressed="true"] {
  background: #fff;
  color: #1a2233;
  font-weight: 700;
}

.dock-close {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-right: calc(-1 * var(--space-2));
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: #fff;
  cursor: pointer;
}
.dock-close:hover {
  background: rgba(255, 255, 255, 0.16);
}

/* Time slider: the track is the day's sky, left = midnight */
.dock-slider {
  -webkit-appearance: none;
  appearance: none;
  display: block;
  width: 100%;
  height: 44px; /* touch area; the visible track is thinner */
  margin: var(--space-1) 0 0;
  background: transparent;
  cursor: pointer;
  touch-action: pan-y;
}
.dock-slider::-webkit-slider-runnable-track {
  height: 10px;
  border-radius: var(--radius-pill);
  background: var(--track);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}
.dock-slider::-moz-range-track {
  height: 10px;
  border-radius: var(--radius-pill);
  background: var(--track);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.35);
}
.dock-slider::-webkit-slider-thumb {
  -webkit-appearance: none;
  width: 24px;
  height: 24px;
  margin-top: -7px;
  border-radius: 50%;
  border: 3px solid #fff;
  background: #f2c94c;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
  transition: transform 0.15s ease;
}
.dock-slider::-moz-range-thumb {
  box-sizing: border-box;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  border: 3px solid #fff;
  background: #f2c94c;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.35);
}
.dock-slider:active::-webkit-slider-thumb {
  transform: scale(1.15);
}
.dock-slider:focus-visible {
  outline: none;
}
.dock-slider:focus-visible::-webkit-slider-thumb {
  box-shadow:
    0 0 0 3px rgba(0, 0, 0, 0.5),
    0 0 0 6px #fff;
}
.dock-slider:focus-visible::-moz-range-thumb {
  box-shadow:
    0 0 0 3px rgba(0, 0, 0, 0.5),
    0 0 0 6px #fff;
}

.dock-ticks {
  display: flex;
  justify-content: space-between;
  margin-top: calc(-1 * var(--space-2));
  font-size: var(--fs-xs);
  font-variant-numeric: tabular-nums;
  color: rgba(255, 255, 255, 0.75);
}

.segmented button:focus-visible,
.dock-close:focus-visible,
.explore-enter:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

/* ----- Motion ----- */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
.dock-enter-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s cubic-bezier(0.2, 0.8, 0.2, 1);
}
.dock-leave-active {
  transition:
    opacity 0.15s ease,
    transform 0.15s ease;
}
.dock-enter-from,
.dock-leave-to {
  opacity: 0;
  transform: translate(-50%, 12px);
}
@media (prefers-reduced-motion: reduce) {
  .dock-enter-active,
  .dock-leave-active,
  .fade-enter-active,
  .fade-leave-active {
    transition: none;
  }
}

@media (max-width: 480px) {
  .segmented button {
    padding: 0 var(--space-3);
  }
}
</style>
