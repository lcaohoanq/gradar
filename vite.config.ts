import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { existsSync, readdirSync } from 'node:fs'

function galleryFolder(): Plugin {
  const moduleId = 'virtual:gallery-files'
  const resolvedId = `\0${moduleId}`
  const imageExtension = /\.(avif|gif|jpe?g|png|webp)$/i
  let directory: string

  return {
    name: 'gallery-folder',
    configResolved(config) {
      directory = path.join(config.publicDir, 'gallery')
    },
    resolveId(id) {
      if (id === moduleId) return resolvedId
    },
    load(id) {
      if (id !== resolvedId) return
      const files = existsSync(directory)
        ? readdirSync(directory, { recursive: true, withFileTypes: true })
          .filter(entry => entry.isFile() && imageExtension.test(entry.name))
          .map(entry => path.relative(directory, path.join(entry.parentPath, entry.name)))
          .map(file => file.split(path.sep).map(encodeURIComponent).join('/'))
          .sort()
        : []
      return `export default ${JSON.stringify(files)}`
    },
    configureServer(server) {
      const refresh = (file: string) => {
        if (!file.startsWith(`${directory}${path.sep}`) || !imageExtension.test(file)) return
        const module = server.moduleGraph.getModuleById(resolvedId)
        if (module) server.moduleGraph.invalidateModule(module)
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', refresh).on('unlink', refresh)
      server.httpServer?.once('close', () => {
        server.watcher.off('add', refresh).off('unlink', refresh)
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [react(), tailwindcss(), galleryFolder()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    define: {
      'import.meta.env.VITE_SUPABASE_URL': JSON.stringify(
        env.VITE_SUPABASE_URL || env.SUPABASE_URL || '',
      ),
      'import.meta.env.VITE_SUPABASE_ANON_KEY': JSON.stringify(
        env.VITE_SUPABASE_ANON_KEY || env.SUPABASE_PUBLISHABLE_KEY || '',
      ),
    },
  }
})
