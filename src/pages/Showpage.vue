<template>
  <div class="showpage" v-if="filteredWebData.length !== 0">
    <div class="btn_box">
      <div class="checkbox-wrapper-63">
        <label class="switch">
          <input
            type="checkbox"
            :aria-label="$t('show.toggleLayout')"
            @change="layout = !layout"
          />
          <span class="slider"></span>
        </label>
      </div>
      <div class="layout-label">
        <p v-if="layout === true">{{ $t("show.list") }}</p>
        <p v-if="layout === false">{{ $t("show.group") }}</p>
      </div>
    </div>

    <div v-show="layout === true">
      <div class="tag-filter-container">
        <button
          v-for="tag in allTags"
          :key="tag"
          type="button"
          :class="['tag-item', { active: selectedTags.includes(tag) }]"
          :aria-pressed="selectedTags.includes(tag)"
          @click="toggleTag(tag)"
        >
          {{ tagLabels[tag] }}
        </button>
        <button
          v-if="selectedTags.length > 0"
          @click="selectedTags = []"
          class="clear-btn"
        >
          {{ $t("show.clearAll") }}
        </button>
      </div>
      <div class="card-container">
        <div v-for="(item, index) in displayedCards" :key="index" class="card">
          <a :href="item.url" target="_blank" rel="noopener noreferrer">
            <div class="card-imgbox">
              <img
                :src="item.img"
                alt=""
                class="card-img"
                referrerpolicy="no-referrer"
              />
              <p class="card-typeitem2 glass-surface">{{ item.subTypeLabel }}</p>
            </div>

            <div class="card-intrbox2">
              <h2 class="card-title2">{{ item.name }}</h2>
              <p class="card-info" :title="item.info">{{ item.info }}</p>
            </div>
          </a>
        </div>
      </div>
    </div>
    <div v-show="layout === false">
      <div
        v-for="(group, subType, index) in groupedData"
        :key="subType"
        class="group"
      >
        <h2 v-if="index % 2 === 0" class="group_title groupmove">
          {{ tagLabels[subType] }}
        </h2>
        <h2 v-else class="group_title groupmove2">
          {{ tagLabels[subType] }}
        </h2>
        <swiper
          :slidesPerView="slidesPerView"
          :spaceBetween="swiperGap"
          :pagination="{
            clickable: true,
          }"
          :modules="modules"
          class="mySwiper"
        >
          <swiper-slide
            v-for="(item, index) in group"
            :key="index"
            class="card"
          >
            <a :href="item.url" target="_blank" rel="noopener noreferrer">
              <div class="card-imgbox">
                <img
                  :src="item.img"
                  alt=""
                  class="card-img"
                  referrerpolicy="no-referrer"
                />
                <p class="card-typeitem2 glass-surface">{{ item.subTypeLabel }}</p>
              </div>

              <div class="card-intrbox2">
                <h2 class="card-title2">{{ item.name }}</h2>
                <p class="card-info" :title="item.info">{{ item.info }}</p>
              </div>
            </a>
          </swiper-slide>
        </swiper>
      </div>
    </div>
  </div>
  <div class="noData_bg" v-if="filteredWebData.length === 0">
    <img src="/images/NoData.png" alt="" />
    <p class="noData_text">{{ $t("show.noData") }}</p>
  </div>
</template>

<script>
import { Swiper, SwiperSlide } from "swiper/vue";
// Import Swiper styles
import axios from "axios";
import "swiper/css";
import "swiper/css/pagination";
import { Pagination } from "swiper/modules";
import { localizedField } from "../i18n";
import { cardImage, loadScreenshotList } from "../utils/screenshot";

export default {
  data() {
    return {
      webData: [],
      screenshots: new Set(),
      layout: true,
      selectedTags: [],
      slidesPerView: 3,
      swiperGap: 32,
    };
  },

  components: {
    Swiper,
    SwiperSlide,
  },
  created() {
    this.updateSlidesPerView();
    window.addEventListener("resize", this.updateSlidesPerView);
  },
  beforeDestroy() {
    window.removeEventListener("resize", this.updateSlidesPerView);
  },
  setup() {
    return {
      modules: [Pagination],
    };
  },
  computed: {
    // 1. 獲取當前大類下所有的子標籤 (用於渲染按鈕)
    allTags() {
      const tags = this.filteredWebData.map((item) => item.subType);
      return [...new Set(tags)]; // 去重
    },

    // 2. 這是最終渲染在 Single Layout 上的資料
    displayedCards() {
      if (this.selectedTags.length === 0) {
        return this.filteredWebData;
      }
      return this.filteredWebData.filter((item) =>
        this.selectedTags.includes(item.subType),
      );
    },
    // 子分類 key（中文）→ 目前語言的顯示名稱
    tagLabels() {
      const labels = {};
      this.filteredWebData.forEach((item) => {
        labels[item.subType] = item.subTypeLabel;
      });
      return labels;
    },
    groupedData() {
      const grouped = {};
      this.filteredWebData.forEach((item) => {
        if (!grouped[item.subType]) {
          grouped[item.subType] = [];
        }
        grouped[item.subType].push(item);
      });
      return grouped;
    },
    filteredWebData() {
      const type = this.$route.params.type;

      return this.webData
        .filter((item) => item.Bigtype.includes(type))
        .map((item) => ({
          url: item.url,
          name: item.name,
          img: cardImage(item, this.screenshots),
          info: localizedField(item, "info"),
          subType: item.Smalltype,
          subTypeLabel: localizedField(item, "Smalltype"),
        }));
    },
  },
  watch: {
    "$route.params.type": "fetchWebData",
    "$route.params.type"() {
      this.selectedTags = []; // 切換大類時清空選中標籤
      this.fetchWebData();
    },
  },
  mounted() {
    this.fetchWebData();
  },
  methods: {
    toggleTag(tag) {
      const index = this.selectedTags.indexOf(tag);
      if (index > -1) {
        this.selectedTags.splice(index, 1); // 如果已選中，則移除
      } else {
        this.selectedTags.push(tag); // 如果未選中，則加入
      }
    },
    updateSlidesPerView() {
      const w = window.innerWidth;
      let containerWidth, minItemWidth, gap;

      if (w <= 800) {
        containerWidth = w * 0.9; // matches .swiper { width: 90vw }
        minItemWidth = 280;
        gap = 16;
      } else {
        containerWidth = w * 0.8; // matches .swiper { width: 80vw }
        minItemWidth = 300;
        gap = 32;
      }

      // Exact mathematical formula mirroring CSS grid auto-fill logic
      let columns = Math.floor((containerWidth + gap) / (minItemWidth + gap));
      if (columns < 1) columns = 1;

      this.slidesPerView = columns;
      this.swiperGap = gap;
    },
    async fetchWebData() {
      try {
        const [response, screenshots] = await Promise.all([
          axios.get(`${import.meta.env.BASE_URL}webdata.json`),
          loadScreenshotList(),
        ]);
        this.screenshots = screenshots;
        this.webData = response.data;
      } catch (error) {
        console.error("Error fetching web data:", error);
      }
    },
    showLayout(data) {
      this.layout = data;
    },
  },
};
</script>

<style scoped>
.noData_bg {
  margin-top: 160px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-3);
}
.noData_bg img {
  width: min(720px, 90vw);
  height: auto;
}
.noData_text {
  color: var(--text-secondary);
  font-size: var(--fs-md);
}
.btn_box {
  width: 80vw;
  display: flex;
  box-sizing: border-box;
  align-items: center;
  margin: 0 auto var(--space-5) auto;
  padding: 0;
  button {
    width: 50px;
    height: 50px;
    margin: 0 var(--space-3);
  }
}
.showpage {
  margin-top: 200px;
}
.layout-label {
  margin-left: var(--space-3);
}
.group {
  width: 80vw;
  margin: 0 auto;
  margin-bottom: var(--space-7);
  text-align: center;

  .group_title {
    color: var(--group-title);
    font-size: clamp(var(--fs-xl), 4vw, var(--fs-2xl));
    line-height: 1.2;
    font-weight: 700;
    margin-top: var(--space-4);
    margin-bottom: 40px;
    position: relative;
    display: inline-block;

    &::after {
      content: "";
      position: absolute;
      bottom: -12px;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 4px;
      background-color: var(--brand-color);
      border-radius: 4px;
    }
  }
}

.groupmove,
.groupmove2 {
  animation: fadeUp 1s ease forwards;
  opacity: 0;
}

@keyframes fadeUp {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-container {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: var(--space-5);
  width: 80vw;
  margin: 0 auto;
}

.swiper {
  width: 80vw;
  height: 100%;
  margin: 0 auto;
  padding-top: var(--space-3);
  padding-bottom: var(--space-7);
}

:deep(.swiper-wrapper) {
  align-items: stretch;
}

:deep(.swiper-slide) {
  height: auto;
}

:deep(.swiper-pagination-bullets) {
  bottom: 0px !important;
}

.card {
  width: 100%;
  margin: 0;
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
  background-color: var(--card-bg);
  overflow: hidden;
  transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
  box-shadow: var(--card-shadow);
  animation: card 0.8s forwards;

  a {
    color: var(--text-primary);
    text-decoration: none;
    outline: none;
    display: flex;
    flex-direction: column;
    height: 100%;
  }

  &:hover {
    transform: translateY(-8px);
    box-shadow: var(--card-shadow-hover);

    .card-img {
      transform: scale(1.05);
    }
  }
}

@keyframes card {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.card-imgbox {
  width: 100%;
  position: relative;
  overflow: hidden;
  border-bottom: 1px solid var(--card-border);

  .card-img {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    display: block;
    transition: transform 0.5s ease;
  }

  .card-typeitem2 {
    position: absolute;
    bottom: 12px;
    right: 12px;
    font-weight: 500;
    color: var(--on-brand);
    background-color: var(--brand-color-transparent);
    backdrop-filter: blur(4px);
    font-size: var(--fs-sm);
    padding: 6px 14px;
    border-radius: var(--radius-pill);
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  }
}

.card-intrbox2 {
  padding: 24px;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  background-color: var(--card-bg);

  .card-title2 {
    font-size: var(--fs-lg);
    font-weight: 700;
    color: var(--text-primary);
    margin-bottom: 12px;
    line-height: 1.4;
  }

  .card-info {
    font-size: var(--fs-md);
    line-height: 1.6;
    color: var(--text-secondary);
    margin: 0;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
}

/* Mobile queries moved to bottom of file */

.checkbox-wrapper-63 input[type="checkbox"] {
  position: absolute;
  opacity: 0;
  width: 1px;
  height: 1px;
}
.checkbox-wrapper-63 input:focus-visible + .slider {
  outline: 2px solid var(--brand-color);
  outline-offset: 2px;
}

.checkbox-wrapper-63 *,
.checkbox-wrapper-63 ::after,
.checkbox-wrapper-63 ::before {
  box-sizing: border-box;
}

/* The switch - the box around the slider */
.checkbox-wrapper-63 .switch {
  font-size: 1rem;
  position: relative;
  display: inline-block;
  width: 4em;
  height: 2em;
}

/* The slider */
.checkbox-wrapper-63 .slider {
  position: absolute;
  cursor: pointer;
  inset: 0;
  background-color: var(--card-border);
  transition: 0.4s;
  border-radius: 0.5em;
  box-shadow: 0 0.2em rgba(0, 0, 0, 0.1);
}

.checkbox-wrapper-63 .slider:before {
  position: absolute;
  content: "";
  height: 1.5em;
  width: 1.4em;
  border-radius: 0.3em;
  left: 0.3em;
  bottom: 0.7em;
  background-color: var(--text-secondary);
  transition: 0.4s;
  box-shadow: 0 0.4em rgba(0, 0, 0, 0.2);
}

.checkbox-wrapper-63 .slider:hover::before {
  box-shadow: 0 0.2em rgba(0, 0, 0, 0.2);
  bottom: 0.5em;
}

.checkbox-wrapper-63 input:checked + .slider::before {
  transform: translateX(2em);
  background: var(--brand-color);
}
.tag-filter-container {
  width: 80vw;
  margin: 0 auto var(--space-4) auto;
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
  align-items: center;
}

.tag-item {
  padding: 6px var(--space-3);
  border: 1px solid var(--brand-color);
  border-radius: var(--radius-pill);
  cursor: pointer;
  color: var(--brand-color);
  transition: all 0.3s;
  font-weight: 600;
  user-select: none;
  background: transparent;
  font: inherit;
  font-weight: 600;
}

.tag-item:hover {
  background-color: var(--brand-color-hover);
}

.tag-item.active {
  background-color: var(--brand-color);
  color: var(--on-brand);
}

.clear-btn {
  background: none;
  border: none;
  color: var(--text-secondary);
  text-decoration: underline;
  cursor: pointer;
  font-size: var(--fs-sm);
}

@media (max-width: 800px) {
  .showpage {
    margin-top: 96px;
    padding-bottom: var(--space-7); /* room for the floating theme button */
  }
  .btn_box {
    margin-bottom: var(--space-3);
  }
  .card-container,
  .swiper,
  .group,
  .btn_box,
  .tag-filter-container {
    width: 90vw;
  }
  .card-container {
    grid-template-columns: repeat(auto-fill, minmax(min(280px, 100%), 1fr));
    gap: var(--space-3);
  }
  .card-intrbox2 {
    padding: 16px;
  }
  .tag-filter-container {
    flex-wrap: nowrap;
    overflow-x: auto;
    -webkit-overflow-scrolling: touch;
    padding-bottom: var(--space-1);
    /* Hide the scrollbar; a fade on the right edge hints there are more tags */
    scrollbar-width: none;
    -webkit-mask-image: linear-gradient(to right, #000 85%, transparent);
    mask-image: linear-gradient(to right, #000 85%, transparent);
  }
  .tag-filter-container::-webkit-scrollbar {
    display: none;
  }
  .tag-item {
    white-space: nowrap;
    flex-shrink: 0;
  }
}
</style>
