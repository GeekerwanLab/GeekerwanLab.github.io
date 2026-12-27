<script setup lang="ts">
const paths = {
  people: 'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM2 20a7 6 0 0 1 14 0M16 4.5a4 4 0 0 1 0 7.5m2 2.5a6 6 0 0 1 4 5.5',
  terminal: 'm4 5 7 7-7 7m9-1h8',
  down: 'M12 4v15m-6-6 6 6 6-6',
  download: 'M12 3v12m-5-5 5 5 5-5M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4',
  external: 'M6 18 18 6M7 6h11v11',
  copy: 'M10 8h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2ZM15 4V3H5a2 2 0 0 0-2 2v10h1',
  check: 'm4 12 5 5L20 6',
  expand: 'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  right: 'm9 5 7 7-7 7',
  left: 'm15 5-7 7 7 7',
  plus: 'M5 12h14M12 5v14',
  close: 'm5 5 14 14m0-14L5 19',
  menu: 'M3 6h18M3 12h18M3 18h18',
  sun: 'M16.5 12a4.5 4.5 0 1 1-9 0 4.5 4.5 0 1 1 9 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
  moon: 'M21 14.2A9.4 9.4 0 0 1 9.8 3a9.4 9.4 0 1 0 11.2 11.2Z',
  globe: 'M22 12A10 10 0 1 0 2 12a10 10 0 0 0 20 0ZM2 12h20m-10 10C6 16 6 8 12 2c6 6 6 14 0 20Z',
  search: 'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
  controller: 'M8 5h8c3 0 5 2 6 9s-3 6-5 3l-1-1H8l-1 1c-2 3-6 4-5-3S5 5 8 5Zm-3 6h5m-2.5-2.5v5M15 12h.5M18 10h.5',
  books: 'M4 4v16m4-16v16m4-16v16m4-16 5 16',
  house: 'M3 10 12 3l9 7v10h-7v-7h-4v7H3Z',
  bag: 'M4 8h16l1 13H3L4 8Zm4 1V7a4 4 0 1 1 8 0v2',
  sliders: 'M3 6h6m4 0h8M3 12h11m4 0h3M3 18h3m4 0h11M9 4v4m9 2v4M6 16v4',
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
