<script setup lang="ts">
import { RouterLink } from "vue-router";
import coverPhoto from "@/assets/falcon-heavy-psyche.webp";
</script>

<template>
  <section class="hero container" aria-labelledby="atlas-title">
    <div class="hero-copy">
      <h1 id="atlas-title" class="atlas-title">SpaceX<br />rocket atlas</h1>
      <p class="hero-description">
        Explore the vehicles, first flights, and launch costs of the SpaceX
        fleet.
      </p>
      <RouterLink
        class="feature-link"
        :to="{ name: 'rocket-detail', params: { id: '161' } }"
      >
        Explore Falcon Heavy
      </RouterLink>
    </div>
    <figure class="hero-figure">
      <img
        class="hero-photo"
        :src="coverPhoto"
        alt="Falcon Heavy lifting off on NASA’s Psyche mission"
        fetchpriority="high"
      />
      <figcaption class="photo-caption">
        <span>Psyche launch, 2023</span>
        <a
          href="https://images.nasa.gov/details/KSC-20231013-PH-KED04_0019"
          target="_blank"
          rel="noopener noreferrer"
          >NASA</a
        >
      </figcaption>
    </figure>
  </section>
</template>

<style scoped>
.hero {
  display: grid;
  grid-template-columns: minmax(0, 0.88fr) minmax(0, 1.12fr);
  background: var(--tint);
  margin-block-start: clamp(16px, 2.3vw, 32px);
  border-radius: 20px;
  overflow: hidden;
}
.hero-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
  padding: clamp(28px, 3.65vw, 56px);
}
.atlas-title {
  margin: 0;
  font: 600 clamp(4.3rem, 6.95vw, 7rem)/0.88 var(--display);
  letter-spacing: -0.043em;
  color: var(--ink);
}
.hero-description {
  max-width: 35ch;
  margin: 1.1rem 0 1.25rem;
  color: #405173;
  font-size: clamp(0.96rem, 1.1vw, 1.08rem);
  line-height: 1.48;
}
.feature-link {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: 42px;
  padding: 0.55rem 0.95rem;
  border-radius: 8px;
  border: 1px solid #647aa6;
  color: #1e3480;
  font-weight: 680;
  font-size: 0.88rem;
  text-decoration: none;
}
@media (hover: hover) {
  .feature-link:hover {
    background: #f7f8ff;
    border-color: var(--accent);
  }
}
.hero-figure {
  position: relative;
  margin: 0;
  overflow: hidden;
  border-start-start-radius: clamp(70px, 10vw, 155px);
  background: #b4c7d9;
}
.hero-photo {
  display: block;
  width: 100%;
  height: 100%;
  position: absolute;
  inset: 0;
  object-fit: cover;
  object-position: 54% 50%;
}
.photo-caption {
  position: absolute;
  bottom: 0;
  right: 0;
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  padding: 0.45rem 0.85rem;
  background: #13243be8;
  border-start-start-radius: 7px;
  color: #fff;
  font-size: 0.73rem;
  font-weight: 550;
}
.photo-caption a {
  color: #d7e4ff;
  text-underline-offset: 3px;
}
@media (max-width: 820px) and (min-width: 641px) {
  .hero {
    grid-template-columns: 1fr 1fr;
  }
  .atlas-title {
    font-size: clamp(3.45rem, 7.9vw, 4.15rem);
  }
}
@media (max-width: 640px) {
  .hero {
    grid-template-columns: minmax(0, 1fr);
    border-radius: 15px;
  }
  .hero-copy {
    padding: 25px 24px 23px;
  }
  .atlas-title {
    font-size: clamp(3.4rem, 12.4vw, 4.7rem);
  }
  .hero-description {
    margin: 0.85rem 0 1rem;
    font-size: 0.95rem;
  }
  .hero-figure {
    aspect-ratio: 2.1;
    border-start-start-radius: 50px;
    margin-left: 22px;
  }
}
</style>
