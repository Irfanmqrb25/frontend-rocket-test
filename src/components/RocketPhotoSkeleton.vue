<template>
  <div class="photo-skeleton" aria-hidden="true" />
</template>

<style scoped>
.photo-skeleton {
  position: relative;
  overflow: hidden;
  background: var(--tint);
}

@media (prefers-reduced-motion: no-preference) {
  .photo-skeleton::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      105deg,
      transparent 20%,
      rgb(255 255 255 / 50%),
      transparent 80%
    );
    animation: photo-sweep 2s ease-in-out infinite;
  }

  @keyframes photo-sweep {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(100%);
    }
  }
}
</style>
