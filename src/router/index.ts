import { createRouter, createWebHistory } from 'vue-router'
import UniverseView from '@/views/UniverseView.vue'
import GalleryView from '@/views/GalleryView.vue'
import InspirationDetailView from '@/views/InspirationDetailView.vue'
import FavoritesView from '@/views/FavoritesView.vue'
import CurateView from '@/views/CurateView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(_to, _from, savedPosition) {
    if (savedPosition) return savedPosition
    return { top: 0 }
  },
  routes: [
    {
      path: '/',
      name: 'universe',
      component: UniverseView,
      meta: { title: 'Pix2Prompt | 3D UI Reference & Prompt Observatory' },
    },
    {
      path: '/gallery',
      name: 'gallery',
      component: GalleryView,
      meta: { title: 'Gallery | Pix2Prompt' },
    },
    {
      path: '/categories/:slug',
      name: 'category-detail',
      component: GalleryView,
      meta: { title: 'Category Portal | Pix2Prompt' },
    },
    {
      path: '/inspirations/:slug',
      name: 'inspiration-detail',
      component: InspirationDetailView,
      meta: { title: 'Reference Detail | Pix2Prompt' },
    },
    {
      path: '/favorites',
      name: 'favorites',
      component: FavoritesView,
      meta: { title: 'Saved Favorites | Pix2Prompt' },
    },
    {
      path: '/curate',
      name: 'curate',
      component: CurateView,
      meta: { title: 'Curate Studio | Pix2Prompt' },
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

router.afterEach((to) => {
  if (typeof to.meta.title === 'string') {
    document.title = to.meta.title
  }
})

export default router
