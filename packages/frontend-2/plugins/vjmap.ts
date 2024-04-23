import vjmap, { GeoBounds, Map, GeoPoint, DivOverlay } from 'vjmap'

export default defineNuxtPlugin(() => {
  return {
    provide: {
      vjmap,
      GeoBounds,
      Map,
      GeoPoint,
      DivOverlay
    }
  }
})
