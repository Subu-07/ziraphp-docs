<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{ kind: 'lifecycle' | 'impulse'; compact?: boolean }>()

const lifecycle = [
  { label: 'Entry point', detail: 'public/index.php boots the app and creates a PSR-7 request.' },
  { label: 'Global middleware', detail: 'Runs in the order it was registered.' },
  { label: 'Router', detail: 'Matches the method and path and attaches route parameters.' },
  { label: 'Route middleware', detail: 'Group middleware runs before route middleware.' },
  { label: 'Controller', detail: 'The container resolves arguments and the return value becomes a response.' },
]

const impulse = [
  { title: 'First visit', short: ['Browser', 'HTML', 'Mount Vue'], steps: ['The browser requests the page.', 'The server returns HTML with the page object in data-page.', 'The client loads the named component and mounts Vue with its props.'] },
  { title: 'Later visit', short: ['ZiraLink', 'JSON', 'Swap page'], steps: ['ZiraLink sends a request with X-Zira-Impulse: true.', 'The server returns the JSON page object with the component, props, and URL.', 'The client swaps the component and updates browser history.'] },
]

const lifecycleSteps = computed(() => props.compact
  ? [{ label: 'Request' }, { label: 'Middleware' }, { label: 'Router' }, { label: 'Controller' }]
  : lifecycle)
</script>

<template>
  <figure class="zira-diagram" :class="{ 'is-compact': compact }">
    <figcaption>{{ kind === 'lifecycle' ? 'Request lifecycle' : 'Impulse navigation' }}</figcaption>
    <template v-if="kind === 'lifecycle'">
      <ol class="zira-flow">
        <li v-for="step in lifecycleSteps" :key="step.label">
          <strong>{{ step.label }}</strong>
          <span v-if="'detail' in step">{{ step.detail }}</span>
        </li>
      </ol>
      <p class="zira-return"><span aria-hidden="true">↶</span> <template v-if="compact">Response returns through middleware.</template><template v-else>The response passes back through route middleware, then global middleware, before it is sent.</template></p>
    </template>
    <div v-else class="zira-lanes">
      <div v-for="lane in impulse" :key="lane.title" class="zira-lane">
        <strong>{{ lane.title }}</strong>
        <ol class="zira-flow">
          <li v-for="step in compact ? lane.short : lane.steps" :key="step">{{ step }}</li>
        </ol>
      </div>
    </div>
  </figure>
</template>
