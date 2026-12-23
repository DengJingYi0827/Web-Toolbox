import { ref } from "vue";

// Homepage background scenes (src/scenes/<name>/index.js, loaded on demand).
// Shared by HomeScene.vue (draws them), the scene menu in App.vue (desktop)
// and the scene chips in NavBar.vue (mobile sidebar).
export const SCENE_NAMES = ["train", "door", "river"];

const saved = (() => {
  try {
    return localStorage.getItem("scene");
  } catch {
    return null;
  }
})();

const scene = ref(SCENE_NAMES.includes(saved) ? saved : SCENE_NAMES[0]);
// Explore mode: hides the homepage title and icons and shows the control
// panel (time slider, train window view). Leaving it follows the clock again.
const exploring = ref(false);

function setScene(name) {
  if (!SCENE_NAMES.includes(name)) return;
  scene.value = name;
  try {
    localStorage.setItem("scene", name);
  } catch {}
}

function setExploring(on) {
  exploring.value = on;
}

export function useScene() {
  return { scene, exploring, setScene, setExploring };
}
