const modules = import.meta.glob('./*Game.vue')
export function getGameLoader(component) {
  return modules['./' + component + '.vue']
}
