// Supplied art and newly generated paintings have separate provenance manifests.
const root = '/images/storybook-refresh/'
export const storyArtwork = {
  hunter: root + 'hunter-animals-supplied-v1.webp',
  hare: root + 'hare-house-supplied-v1.webp',
  monkey: root + 'monkey-shark-supplied-v1.webp',
  hareOutside: root + 'hare-house-outside-ai-v1.webp',
  mountain: root + 'mountain-peaks-ai-v1.webp',
  river: root + 'boat-river-ai-v1.webp',
  boat: root + 'boat-traveler-ai-v1.webp',
  tree: root + 'riverbank-tree-ai-v1.webp',
  boatRecap: root + 'boat-sword-model-ai-v1.webp',
  shadow: root + 'shadow-meadow-ai-v1.webp',
  paper: root + 'reader-paper-ai-v1.webp',
}
export const animalArtwork = Object.fromEntries(['ape', 'snake', 'lion'].map(id => [id, root + id + '-ai-v1.webp']))
