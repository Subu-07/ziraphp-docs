<script setup lang="ts">
import { withBase } from 'vitepress'
import FrameworkDiagram from './FrameworkDiagram.vue'

const features = [
  { mark: '#[ ]', title: 'Routing', detail: 'Declare routes on controller methods with PHP attributes.', link: '/docs/routing' },
  { mark: 'SQL', title: 'Database', detail: 'Query with Active Record, define relations, and run migrations.', link: '/docs/models' },
  { mark: '{{ }}', title: 'Twig views', detail: 'Render templates with helpers for route and asset URLs.', link: '/docs/views' },
  { mark: 'Vue', title: 'Impulse', detail: 'Build Vue pages with server-side routing and data loading.', link: '/docs/impulse' },
  { mark: '$_', title: 'Security', detail: 'Protect forms with CSRF tokens and hash passwords with Argon2 or bcrypt.', link: '/docs/csrf' },
  { mark: '>_', title: 'Console', detail: 'Generate code, run migrations, and manage caches from the CLI.', link: '/docs/console' },
]
</script>

<template>
  <section class="zira-hero" aria-labelledby="home-title">
    <div class="zira-hero-copy">
      <p class="zira-eyebrow">ZiraPHP · PHP 8.2+</p>
      <h1 id="home-title">The PHP framework that stays out of your way.</h1>
      <p>A small, PSR-first core with routing, Twig, an ORM, and Vue pages. Use the whole stack or install the packages you need.</p>
      <div class="zira-actions">
        <a class="zira-button primary" :href="withBase('/docs/first-app')">Build your first app <span aria-hidden="true">↗</span></a>
        <a class="zira-button" :href="withBase('/docs/introduction')">Read the docs</a>
      </div>
    </div>
    <div class="zira-hero-art">
      <img :src="withBase('/framework-illustration.svg')" alt="" width="640" height="510" fetchpriority="high">
    </div>
  </section>

  <section class="zira-section" aria-labelledby="tools-title">
    <div class="zira-section-head">
      <h2 id="tools-title">Build with the tools you need</h2>
      <a :href="withBase('/docs/packages')">Explore packages <span aria-hidden="true">↗</span></a>
    </div>
    <div class="zira-feature-grid">
      <a v-for="feature in features" :key="feature.title" :href="withBase(feature.link)" class="zira-feature">
        <span class="zira-feature-mark" aria-hidden="true">{{ feature.mark }}</span>
        <h3>{{ feature.title }}</h3>
        <p>{{ feature.detail }}</p>
        <span class="zira-feature-arrow" aria-hidden="true">↗</span>
      </a>
    </div>
  </section>

  <section class="zira-section" aria-labelledby="architecture-title">
    <div class="zira-section-head">
      <h2 id="architecture-title">Follow a request through ZiraPHP</h2>
    </div>
    <div class="zira-preview-grid">
      <article class="zira-preview">
        <FrameworkDiagram kind="lifecycle" compact />
        <a :href="withBase('/docs/lifecycle#request-and-response')">Read the request lifecycle guide <span aria-hidden="true">↗</span></a>
      </article>
      <article class="zira-preview">
        <FrameworkDiagram kind="impulse" compact />
        <a :href="withBase('/docs/impulse#how-it-works')">Read the Impulse guide <span aria-hidden="true">↗</span></a>
      </article>
    </div>
  </section>
</template>
