<script setup lang="ts">
import { RouterLink, RouterView } from "vue-router";
</script>

<template>
  <a class="skip-link" href="#main-content">Skip to content</a>
  <header class="masthead">
    <div class="container masthead-inner">
      <RouterLink
        class="wordmark"
        :to="{ name: 'rockets' }"
        aria-label="Orbit Atlas home"
      >
        <img src="/orbit.svg" alt="" width="38" height="38" />
        Orbit Atlas
      </RouterLink>
      <nav class="navigation" aria-label="Main navigation">
        <RouterLink
          class="catalog-nav"
          :to="{ name: 'rockets', hash: '#catalog' }"
          >Catalog</RouterLink
        >
        <a
          class="source-nav"
          href="https://thespacedevs.com/llapi"
          target="_blank"
          rel="noopener noreferrer"
        >
          Launch Library
          <svg
            aria-hidden="true"
            width="14"
            height="14"
            viewBox="0 0 16 16"
            fill="none"
          >
            <path
              d="M9 2.5h4.5V7m-.3-4.2L7.6 8.4M7 3.5H3v9.6h9.6V9"
              stroke="currentColor"
              stroke-width="1.4"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
          </svg>
        </a>
      </nav>
    </div>
  </header>
  <main id="main-content" tabindex="-1">
    <RouterView />
  </main>
  <footer class="footer">
    <div class="container colophon">
      <span class="footer-name">Orbit Atlas</span>
      <span
        >Data from
        <a href="https://thespacedevs.com/llapi">The Space Devs</a></span
      >
    </div>
  </footer>
</template>

<style scoped>
.masthead {
  background: var(--surface);
  border-bottom: 1px solid var(--line);
}
.masthead-inner,
.navigation,
.wordmark,
.colophon {
  display: flex;
  align-items: center;
}
.masthead-inner,
.colophon {
  justify-content: space-between;
}
.masthead-inner {
  min-height: 72px;
  gap: 1rem;
}
.wordmark {
  gap: 0.63rem;
  flex-shrink: 0;
  color: var(--ink);
  text-decoration: none;
  font-size: 1.38rem;
  font-weight: 750;
  letter-spacing: -0.065em;
}
.navigation {
  gap: clamp(16px, 3.5vw, 42px);
}
.navigation a {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  text-decoration: none;
  font-size: 0.89rem;
  font-weight: 650;
}
.source-nav {
  color: var(--muted);
}
.catalog-nav.router-link-active {
  color: var(--accent);
  text-decoration: underline;
  text-underline-offset: 0.38rem;
  text-decoration-thickness: 2px;
}
@media (hover: hover) {
  .navigation a:hover {
    color: var(--accent);
  }
}
.footer {
  border-top: 1px solid var(--line);
}
.colophon {
  min-height: 72px;
  gap: 1rem;
  color: var(--muted);
  font-size: 0.8rem;
}
.footer-name {
  color: var(--ink);
  font-size: 0.98rem;
  font-weight: 700;
  letter-spacing: -0.045em;
}
@media (max-width: 480px) {
  .masthead-inner {
    min-height: 60px;
    gap: 0.5rem;
  }
  .wordmark {
    gap: 0.4rem;
    font-size: 1.12rem;
  }
  .wordmark img {
    width: 29px;
    height: 29px;
  }
  .navigation {
    gap: 14px;
  }
  .navigation a {
    font-size: 0.8rem;
  }
}
</style>
