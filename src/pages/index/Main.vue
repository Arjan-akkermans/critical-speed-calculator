<script setup lang="ts">
import { computed, ref } from "vue";
import { useQuasar } from "quasar";
import { useI18n } from "vue-i18n";

const duration800 = ref("");
const duration1500 = ref("");
const duration3000 = ref("");
const duration5000 = ref("");
const showTutorial = ref(false);
const selectedZone = ref<"Z1" | "Z2" | "Z3" | "Z4" | "Z5" | null>(null);
const showZoneDialog = ref(false);
const showCriticalSpeedDialog = ref(false);
const $q = useQuasar();
const { t } = useI18n();

const linkCriticalSpeedExplanation =
  "https://geeksonfeet.com/run/critical-speed/";

function openZoneDialog(zoneName: "Z1" | "Z2" | "Z3" | "Z4" | "Z5") {
  selectedZone.value = zoneName;
  showZoneDialog.value = true;
}

function openCriticalSpeedDialog() {
  showCriticalSpeedDialog.value = true;
}

const selectedZoneExplanation = computed(() => {
  if (!selectedZone.value) {
    return "";
  }

  return t(`zoneExplanation.${selectedZone.value}`);
});

const selectedZoneColor = computed(() => {
  switch (selectedZone.value) {
    case "Z1":
      return "zone-light-green";
    case "Z2":
      return "zone-dark-green";
    case "Z3":
      return "zone-yellow";
    case "Z4":
      return "zone-orange";
    case "Z5":
      return "zone-red";
    default:
      return "";
  }
});

function canPredict(current: string) {
  const filledCount = [
    duration800.value,
    duration1500.value,
    duration3000.value,
    duration5000.value
  ].filter(value => value.trim().length > 0).length;

  return current.trim().length > 0 ? filledCount >= 3 : filledCount >= 2;
}

const raceData = computed(() => {
  const entries = [
    { distance: 800, time: parseTime(duration800.value) },
    { distance: 1500, time: parseTime(duration1500.value) },
    { distance: 3000, time: parseTime(duration3000.value) },
    { distance: 5000, time: parseTime(duration5000.value) }
  ];

  return entries.filter(entry => Number.isFinite(entry.time) && entry.time > 0);
});

const regression = computed(() => {
  const data = raceData.value;

  if (data.length < 2) {
    return { criticalSpeed: "—", dValue: "—" };
  }

  const x = data.map(entry => entry.time);
  const y = data.map(entry => entry.distance);

  const n = x.length;
  const xMean = x.reduce((sum, value) => sum + value, 0) / n;
  const yMean = y.reduce((sum, value) => sum + value, 0) / n;

  const numerator = x.reduce((sum, value, index) => {
    const yValue = y[index];
    return sum + (value - xMean) * ((yValue ?? yMean) - yMean);
  }, 0);
  const denominator = x.reduce((sum, value) => sum + (value - xMean) ** 2, 0);

  if (denominator === 0) {
    return { criticalSpeed: "—", dValue: "—" };
  }

  const slope = numerator / denominator;
  const intercept = yMean - slope * xMean;

  return {
    criticalSpeed: slope.toFixed(2),
    dValue: intercept.toFixed(2)
  };
});

// Critical speed in M/S
const criticalSpeed = computed(() => regression.value.criticalSpeed);
const dValue = computed(() => regression.value.dValue);

// convert from m/s to min/km pace
const criticalSpeedPace = computed(() => {
  const speed = Number(criticalSpeed.value);
  if (Number.isNaN(speed) || speed <= 0) {
    return "—";
  }

  const paceInSeconds = 1000 / speed;
  const minutes = Math.floor(paceInSeconds / 60);
  const seconds = Math.round(paceInSeconds % 60);

  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
});

const criticalSpeedSpeed = computed(() => {
  const speed = Number(criticalSpeed.value);
  if (Number.isNaN(speed) || speed <= 0) {
    return "—";
  }

  const kmh = speed * 3.6;
  return `${kmh.toFixed(1)} km/h`;
});

const zoneMode = ref<"pace" | "speed">("pace");
const zoneRangeKey = computed(() =>
  zoneMode.value === "pace" ? "rangePace" : "rangeSpeed"
);

const trainingZones = computed(() => {
  if (criticalSpeed.value === "—") {
    return [
      {
        name: "Z1",
        range: "—",
        rangePace: "—",
        rangeSpeed: "—",
        color: "zone-light-green"
      },
      {
        name: "Z2",
        range: "—",
        rangePace: "—",
        rangeSpeed: "—",
        color: "zone-dark-green"
      },
      {
        name: "Z3",
        range: "—",
        rangePace: "—",
        rangeSpeed: "—",
        color: "zone-yellow"
      },
      {
        name: "Z4",
        range: "—",
        rangePace: "—",
        rangeSpeed: "—",
        color: "zone-orange"
      },
      {
        name: "Z5",
        range: "—",
        rangePace: "—",
        rangeSpeed: "—",
        color: "zone-red"
      }
    ];
  }

  const speed = Number(criticalSpeed.value);

  const formatRange = (factor: number) => {
    const paceSeconds = 1000 / speed / factor;
    const minutes = Math.floor(paceSeconds / 60);
    const seconds = Math.round(paceSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  const formatSpeed = (factor: number) => {
    const kmh = speed * factor * 3.6;
    return `${kmh.toFixed(1)} km/h`;
  };

  return [
    {
      name: "Z1",
      range: `< ${formatRange(0.75)}`,
      rangePace: `< ${formatRange(0.75)}`,
      rangeSpeed: `< ${formatSpeed(0.75)}`,
      color: "zone-light-green"
    },
    {
      name: "Z2",
      range: `${formatRange(0.75)} - ${formatRange(0.85)}`,
      rangePace: `${formatRange(0.75)} - ${formatRange(0.85)}`,
      rangeSpeed: `${formatSpeed(0.75)} - ${formatSpeed(0.85)}`,
      color: "zone-dark-green"
    },
    {
      name: "Z3",
      range: `${formatRange(0.85)} - ${formatRange(0.95)}`,
      rangePace: `${formatRange(0.85)} - ${formatRange(0.95)}`,
      rangeSpeed: `${formatSpeed(0.85)} - ${formatSpeed(0.95)}`,
      color: "zone-yellow"
    },
    {
      name: "Z4",
      range: `${formatRange(0.95)} - ${formatRange(1.05)}`,
      rangePace: `${formatRange(0.95)} - ${formatRange(1.05)}`,
      rangeSpeed: `${formatSpeed(0.95)} - ${formatSpeed(1.05)}`,
      color: "zone-orange"
    },
    {
      name: "Z5",
      range: `> ${formatRange(1.05)}`,
      rangePace: `> ${formatRange(1.05)}`,
      rangeSpeed: `> ${formatSpeed(1.05)}`,
      color: "zone-red"
    }
  ];
});

function parseTime(value: string) {
  if (!value) {
    return Number.NaN;
  }

  const [minutesRaw, secondsRaw] = value.split(":");
  const minutes = Number.parseInt(minutesRaw ?? "0", 10);
  const seconds = Number.parseInt(secondsRaw ?? "0", 10);

  if (Number.isNaN(minutes) || Number.isNaN(seconds)) {
    return Number.NaN;
  }

  return minutes * 60 + seconds;
}

function formatTime(value: string) {
  const digits = value.replace(/\D/g, "").slice(0, 4);

  if (digits.length <= 2) {
    return digits;
  }

  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

function onTimeInput(value: string | number | null) {
  return formatTime(String(value ?? ""));
}
</script>

<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar>
        <q-toolbar-title>{{ t("criticalSpeedCalculator") }}</q-toolbar-title>

        <q-btn
          flat
          round
          dense
          icon="help_outline"
          @click="showTutorial = true"
        />
      </q-toolbar>
    </q-header>

    <q-dialog v-model="showTutorial">
      <q-card style="min-width: 300px; max-width: 500px">
        <q-card-section>
          <div class="text-h6">{{ t("tutorialTitle") }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="q-mb-sm">{{ t("tutorialStep1") }}</div>
          <div class="q-mb-sm">{{ t("tutorialStep2") }}</div>
          <div class="q-mb-sm">{{ t("tutorialStep3") }}</div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            flat
            :label="t('tutorialClose')"
            color="primary"
            @click="showTutorial = false"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showZoneDialog">
      <q-card style="min-width: 300px; max-width: 500px">
        <q-card-section :class="selectedZoneColor" class="q-pa-sm">
          <div class="text-h6">{{ selectedZone }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="q-mb-sm">{{ selectedZoneExplanation }}</div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            flat
            :label="t('tutorialClose')"
            color="primary"
            @click="
              showZoneDialog = false;
              selectedZone = null;
            "
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showCriticalSpeedDialog">
      <q-card style="min-width: 300px; max-width: 500px">
        <q-card-section class="q-pa-sm bg-grey-1">
          <div class="text-h6">{{ t("criticalSpeed") }}</div>
        </q-card-section>

        <q-card-section class="q-pt-none">
          <div class="q-mb-sm">{{ t("criticalSpeedExplanation") }}</div>
          <div class="q-mt-sm">
            <a
              :href="linkCriticalSpeedExplanation"
              target="_blank"
              rel="noreferrer noopener"
            >
              {{ linkCriticalSpeedExplanation }}
            </a>
          </div>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn
            flat
            :label="t('tutorialClose')"
            color="primary"
            @click="showCriticalSpeedDialog = false"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-page-container>
      <q-page class="q-pa-md">
        <div class="column q-gutter-lg">
          <q-card>
            <q-card-section>
              <div class="text-h6">{{ t("raceTimes") }}</div>
              <div class="row q-col-gutter-md">
                <div class="col-6 col-md-6">
                  <div class="text-subtitle2 q-mb-sm">800m</div>
                  <q-input
                    :model-value="duration800"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="
                      value => (duration800 = onTimeInput(value))
                    "
                  />
                </div>

                <div class="col-6 col-md-6">
                  <div class="text-subtitle2 q-mb-sm">1500m</div>
                  <q-input
                    :model-value="duration1500"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="
                      value => (duration1500 = onTimeInput(value))
                    "
                  />
                </div>

                <div class="col-6 col-md-6">
                  <div class="text-subtitle2 q-mb-sm">3000m</div>
                  <q-input
                    :model-value="duration3000"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="
                      value => (duration3000 = onTimeInput(value))
                    "
                  />
                </div>

                <div class="col-6 col-md-6">
                  <div class="text-subtitle2 q-mb-sm">5000m</div>
                  <q-input
                    :model-value="duration5000"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="
                      value => (duration5000 = onTimeInput(value))
                    "
                  />
                </div>
              </div>
            </q-card-section>
            <q-card-section>
              <div class="row items-center justify-between q-mb-sm">
                <div class="text-h6">{{ t("trainingZones") }}</div>
                <q-btn-toggle
                  v-model="zoneMode"
                  dense
                  :options="[
                    { label: t('paceLabel'), value: 'pace' },
                    { label: t('speedLabel'), value: 'speed' }
                  ]"
                />
              </div>
              <div class="column q-gutter-sm">
                <div
                  v-for="zone in trainingZones"
                  :key="zone.name"
                  :class="[
                    `row items-center justify-between q-pa-sm rounded-borders cursor-pointer`,
                    zone.color
                  ]"
                  @click="
                    openZoneDialog(
                      zone.name as 'Z1' | 'Z2' | 'Z3' | 'Z4' | 'Z5'
                    )
                  "
                >
                  <div class="text-subtitle2">{{ zone.name }}</div>
                  <div class="text-body1">{{ zone[zoneRangeKey] }}</div>
                </div>
              </div>
            </q-card-section>
            <q-card-section>
              <div class="column q-gutter-sm">
                <div>
                  <div
                    class="row items-center justify-between q-pa-sm rounded-borders bg-grey-1 cursor-pointer"
                    @click="openCriticalSpeedDialog"
                  >
                    <div class="text-subtitle2">{{ t("criticalSpeed") }}</div>
                    <div class="text-body1">{{
                      (zoneRangeKey === "rangePace"
                        ? criticalSpeedPace
                        : criticalSpeedSpeed) || "—"
                    }}</div>
                  </div>
                </div>
                <!--- div class="col-6 col-md-6">
                  <div
                    class="row items-center justify-between q-pa-sm rounded-borders bg-grey-1"
                  >
                    <div class="text-subtitle2">D`</div>
                    <div class="text-body1">{{ dValue || "—" }}</div>
                  </div>
                </div>
              -->
              </div>
            </q-card-section>
          </q-card>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>

<style scoped>
.zone-light-green {
  background-color: #ecf8ea;
}

.zone-dark-green {
  background-color: #55862e40;
}

.zone-yellow {
  background-color: #fff59d;
}

.zone-orange {
  background-color: #ffcc80;
}

.zone-red {
  background-color: #ff8a80;
}
</style>
