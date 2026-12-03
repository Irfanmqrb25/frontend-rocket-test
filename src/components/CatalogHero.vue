<script setup lang="ts">
import launchPhoto from '@/assets/crew-1.webp'
</script>

<template>
  <section class="hero" aria-labelledby="atlas-title">
    <img class="hero-photo" :src="launchPhoto" alt="" fetchpriority="high" width="1280" height="676">
    <div class="hero-shade" aria-hidden="true"></div>
    <div class="container hero-inner">
      <div class="hero-copy">
        <h1 id="atlas-title">SpaceX<br><em>rocket atlas.</em></h1>
        <p>Explore launch vehicles, first flights, and the cost of reaching orbit.</p>
        <a href="#catalog" class="hero-link">Browse rockets <span aria-hidden="true">↓</span></a>
      </div>
      <a class="photo-credit" href="https://images.nasa.gov/details/NHQ202011150031" target="_blank" rel="noopener noreferrer">
        Falcon 9 · Crew-1 <span>/</span> NASA <span aria-hidden="true">↗</span>
      </a>
    </div>
  </section>
</template>

<style scoped>
.hero { position: relative; isolation: isolate; overflow: hidden; color: #fffaf1; background: #0c0e0d; }
.hero-photo, .hero-shade { position: absolute; z-index: -1; inset-block: 0; height: 100%; }
.hero-photo { right: 0; width: 75%; object-fit: cover; object-position: 50% 3%; }
.hero-shade { inset-inline: 0; background: linear-gradient(90deg, #0c0e0d 6%, #0c0e0df5 25%, #0c0e0d80 47%, transparent 70%), linear-gradient(0deg, #0c0e0d60, transparent 23%); }
.hero-inner { position: relative; min-height: clamp(360px, 33vw, 440px); display: flex; align-items: center; padding-block: 32px 44px; }
.hero-copy { max-width: 49%; }
h1 { margin: 0; font-size: clamp(4.05rem, 6.2vw, 6.3rem); font-weight: 520; letter-spacing: -.072em; line-height: .95; }
h1 em { color: #ffd491; font: italic 400 1.12em/.9 'Instrument Serif', Georgia, serif; letter-spacing: -.045em; }
p { max-width: 320px; margin: 19px 0; color: #e3dfd6; font-size: .98rem; line-height: 1.5; }
.hero-link { display: inline-flex; gap: 13px; align-items: center; font-weight: 630; font-size: .85rem; text-decoration: none; border-bottom: 1px solid #e1b877; padding: 5px 1px; }
.hero-link span { color: var(--accent); font-size: 1.05rem; }
.photo-credit { position: absolute; bottom: 17px; right: 0; font: 500 .68rem/1.4 'DM Sans', sans-serif; color: #ece7df; text-underline-offset: 3px; text-decoration: none; text-shadow: 0 1px 4px #000; }
.photo-credit span { margin-inline: 3px; }
@media (hover: hover) { .photo-credit:hover, .hero-link:hover { text-decoration: underline; } }
@media (max-width: 660px) {
  .hero-photo { width: 100%; object-position: 0% 25%; }
  .hero-shade { background: linear-gradient(90deg, #0c0e0df2, #0c0e0db5 44%, #0c0e0d18 90%), linear-gradient(0deg, #0c0e0d78, transparent 30%); }
  .hero-inner { min-height: 347px; padding-block: 32px 50px; }
  .hero-copy { max-width: 84%; }
  h1 { font-size: clamp(3.5rem, 12vw, 4.5rem); }
  p { max-width: 245px; font-size: .9rem; }
}
</style>
