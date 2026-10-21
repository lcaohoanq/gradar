import files from 'virtual:gallery-files'

// Shuffle once per page load so navigation and the viewer share a stable order.
const shuffledFiles = [...files]
for (let i = shuffledFiles.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1))
  ;[shuffledFiles[i], shuffledFiles[j]] = [shuffledFiles[j], shuffledFiles[i]]
}

export const galleryImages = shuffledFiles.map((file, index) => ({
  id: index + 1,
  file,
  // Vite preview preserves encoded commas when resolving static file paths.
  url: `${import.meta.env.BASE_URL}gallery/${file.replace(/%2C/gi, ',')}`,
  title: `Ảnh kỷ niệm ${index + 1}`,
}))
