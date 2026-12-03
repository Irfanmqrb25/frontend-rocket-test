import { createRouter, createWebHistory } from "vue-router";
import RocketListView from "@/views/RocketListView.vue";
import RocketDetailView from "@/views/RocketDetailView.vue";

export default createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: "/", name: "rockets", component: RocketListView },
    {
      path: "/rockets/:id",
      name: "rocket-detail",
      component: RocketDetailView,
    },
    { path: "/:pathMatch(.*)*", redirect: "/" },
  ],
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) return savedPosition;
    if (to.path === from.path && to.hash === from.hash) return false;
    if (to.hash === "#catalog") return { el: "#catalog" };
    return { top: 0 };
  },
});
