<script setup lang="ts">
import { computed, ref } from "vue";

const duration1500 = ref("");
const duration3000 = ref("");
const duration5000 = ref("");

const raceData = computed(() => {
  const entries = [
    { distance: 1500, time: parseTime(duration1500.value) },
    { distance: 3000, time: parseTime(duration3000.value) },
    { distance: 5000, time: parseTime(duration5000.value) },
  ];

  return entries.filter((entry) => Number.isFinite(entry.time) && entry.time > 0);
});

const regression = computed(() => {
  const data = raceData.value;

  if (data.length < 2) {
    return { criticalSpeed: "—", dValue: "—" };
  }

  const x = data.map((entry) => entry.time);
  const y = data.map((entry) => entry.distance);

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
    dValue: intercept.toFixed(2),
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

const trainingZones = computed(() => {
  if (criticalSpeed.value === "—") {
    return [
      { name: "Z1", range: "—" },
      { name: "Z2", range: "—" },
      { name: "Z3", range: "—" },
      { name: "Z4", range: "—" },
      { name: "Z5", range: "—" },
    ];
  }

  const formatRange = (factor: number) => {
    const paceSeconds = 1000 / Number(criticalSpeed.value) / factor;
    const minutes = Math.floor(paceSeconds / 60);
    const seconds = Math.round(paceSeconds % 60);
    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  return [
    { name: "Z1", range: `< ${formatRange(0.75)}` },
    { name: "Z2", range: `${formatRange(0.75)} - ${formatRange(0.85)}` },
    { name: "Z3", range: `${formatRange(0.85)} - ${formatRange(0.95)}` },
    { name: "Z4", range: `${formatRange(0.95)} - ${formatRange(1.05)}` },
    { name: "Z5", range: `> ${formatRange(1.05)}` },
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
        <q-toolbar-title>Critical Speed Calculator</q-toolbar-title>
      </q-toolbar>
    </q-header>

    <q-page-container>
      <q-page class="q-pa-md">
        <div class="column q-gutter-lg full-width">
          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6">Race times</div>
            </q-card-section>

            <q-card-section>
              <div class="row q-col-gutter-md">
                <div class="col-12 col-md-4">
                  <div class="text-subtitle2 q-mb-sm">1500m</div>
                  <q-input
                    :model-value="duration1500"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="(value) => (duration1500 = onTimeInput(value))"
                  />
                </div>

                <div class="col-12 col-md-4">
                  <div class="text-subtitle2 q-mb-sm">3000m</div>
                  <q-input
                    :model-value="duration3000"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="(value) => (duration3000 = onTimeInput(value))"
                  />
                </div>

                <div class="col-12 col-md-4">
                  <div class="text-subtitle2 q-mb-sm">5000m</div>
                  <q-input
                    :model-value="duration5000"
                    label="mm:ss"
                    outlined
                    type="text"
                    inputmode="numeric"
                    maxlength="5"
                    placeholder="mm:ss"
                    @update:model-value="(value) => (duration5000 = onTimeInput(value))"
                  />
                </div>
              </div>
            </q-card-section>
          </q-card>

          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6">Results</div>
            </q-card-section>

            <q-card-section>
              <div class="row q-col-gutter-md">
                <div class="col-12 col-md-6">
                  <div class="row items-center justify-between q-pa-sm rounded-borders bg-grey-1">
                    <div class="text-subtitle2">Critical Speed (pace)</div>
                    <div class="text-body1">{{ criticalSpeedPace || "—" }} min/km</div>
                  </div>
                </div>

                <div class="col-12 col-md-6">
                  <div class="row items-center justify-between q-pa-sm rounded-borders bg-grey-1">
                    <div class="text-subtitle2">D`</div>
                    <div class="text-body1">{{ dValue || "—" }}</div>
                  </div>
                </div>
              </div>
            </q-card-section>
          </q-card>

          <q-card flat bordered>
            <q-card-section>
              <div class="text-h6">Training zones</div>
            </q-card-section>

            <q-card-section>
              <div class="column q-gutter-sm">
                <div
                  v-for="zone in trainingZones"
                  :key="zone.name"
                  class="row items-center justify-between q-pa-sm rounded-borders bg-grey-1"
                >
                  <div class="text-subtitle2">{{ zone.name }}</div>
                  <div class="text-body1">{{ zone.range }} min/km</div>
                </div>
              </div>
            </q-card-section>
          </q-card>
        </div>
      </q-page>
    </q-page-container>
  </q-layout>
</template>
