<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="masthead">
    <div class="container masthead-inner">
      <RouterLink class="wordmark" :to="{ name: 'rockets' }" aria-label="Orbit Atlas home">
        <img src="/orbit.svg" alt="" width="35" height="35">
        <span>Orbit Atlas</span>
      </RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink class="catalog-nav" :to="{ name: 'rockets', hash: '#catalog' }">Catalog</RouterLink>
        <a class="source-nav" href="https://thespacedevs.com/llapi" target="_blank" rel="noopener noreferrer">
          Data source <span aria-hidden="true">↗</span>
        </a>
      </nav>
    </div>
  </header>
  <main id="main-content" tabindex="-1">
    <RouterView />
  </main>
  <footer>
    <div class="container colophon">
      <span class="footer-name">Orbit Atlas</span>
      <span>Rocket data by <a href="https://thespacedevs.com/llapi">The Space Devs</a></span>
    </div>
  </footer>
</template>

<style scoped>
.masthead { border-bottom: 1px solid var(--line); }
.masthead-inner, nav, .wordmark, .colophon { display: flex; align-items: center; }
.masthead-inner, .colophon { justify-content: space-between; }
.masthead-inner { min-height: 71px; }
.wordmark { gap: 10px; color: var(--ink); text-decoration: none; font-size: 1.33rem; font-weight: 710; letter-spacing: -.06em; }
nav { gap: clamp(20px, 4vw, 48px); }
nav a { display: inline-flex; align-items: center; gap: 6px; padding: 10px 0; text-decoration: none; font-size: .87rem; font-weight: 590; }
.source-nav { color: var(--muted); }
.catalog-nav.router-link-active { text-decoration: underline; text-underline-offset: 5px; text-decoration-color: #b9832c; text-decoration-thickness: 2px; }
footer { margin-top: auto; border-top: 1px solid var(--line); }
.colophon { min-height: 74px; gap: 16px; color: var(--muted); font-size: .77rem; }
.footer-name { font-size: .96rem; font-weight: 700; color: var(--ink); letter-spacing: -.045em; }
@media (max-width: 480px) {
  .masthead-inner { min-height: 60px; }
  .wordmark { font-size: 1.15rem; gap: 7px; }
  .wordmark img { width: 30px; height: 30px; }
  nav { gap: 14px; }
  nav a { font-size: .8rem; }
}
</style>
