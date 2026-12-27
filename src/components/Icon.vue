<script setup lang="ts">
const paths = {
  people: 'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a7 6 0 0 1 14 0M16 4.5a4 4 0 0 1 0 7.5m2 2.5a6 6 0 0 1 4 5.5',
  terminal: 'm4 5 7 7-7 7m9-1h8',
  down: 'M12 4v15m-6-6 6 6 6-6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  external: 'M6 18 18 6M7 6h11v11',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 4V3H5a2 2 0 0 0-2 2v10h1',
  check: 'm4 12 5 5L20 6',
  plus: 'M5 12h14M12 5v14',
  close: 'm5 5 14 14m0-14L5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sun: 'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 14.2A9.4 9.4 0 0 1 9.8 3a9.4 9.4 0 1 0 11.2 11.2Z',
  globe: 'M22 12A10 10 0 1 0 2 12a10 10 0 0 0 20 0ZM2 12h20m-10 10C6 16 6 8 12 2c6 6 6 14 0 20Z',
}
defineProps<{ name: keyof typeof paths }>()
</script>

<template>
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linejoin="round"
    stroke-linecap="round"
  >
    <path :d="paths[name]" />
  </svg>
</template>
