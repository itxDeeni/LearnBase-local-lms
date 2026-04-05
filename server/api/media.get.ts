import { createReadStream, statSync } from 'fs'
import { join, normalize, sep, extname } from 'path'
import { defineEventHandler, getQuery, createError, setResponseHeader } from 'h3'

function getMimeType(ext: string) {
  const map: Record<string, string> = {
    '.mp4': 'video/mp4',
    '.webm': 'video/webm',
    '.ogg': 'video/ogg',
    '.mkv': 'video/x-matroska',
    '.pdf': 'application/pdf',
    '.epub': 'application/epub+zip',
    '.mobi': 'application/x-mobipocket-ebook'
  }
  return map[ext.toLowerCase()] || 'application/octet-stream'
}

export default defineEventHandler((event) => {
  const query = getQuery(event)
  const path = query.path as string
  const type = query.type as string // 'course' | 'book'

  if (!path || !type || path.includes('..')) {
    throw createError({ statusCode: 400, statusMessage: 'Invalid path' })
  }

  const config = useRuntimeConfig()
  const basePath = type === 'course' ? config.coursesPath : config.booksPath

  const fullPath = normalize(join(basePath as string, path))

  // Security check: ensure path stays within basePath
  if (!fullPath.startsWith(normalize(basePath as string) + sep)) {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden' })
  }

  try {
    const stats = statSync(fullPath)
    if (!stats.isFile()) throw new Error()

    const mime = getMimeType(extname(fullPath))
    
    // Handle Video Range Requests
    const range = event.node.req.headers.range
    if (range) {
      const parts = range.replace(/bytes=/, "").split("-")
      const start = parseInt(parts[0], 10)
      const end = parts[1] ? parseInt(parts[1], 10) : stats.size - 1
      const chunksize = (end - start) + 1
      
      setResponseHeader(event, 'Content-Range', `bytes ${start}-${end}/${stats.size}`)
      setResponseHeader(event, 'Accept-Ranges', 'bytes')
      setResponseHeader(event, 'Content-Length', chunksize.toString())
      setResponseHeader(event, 'Content-Type', mime)
      event.node.res.statusCode = 206
      return createReadStream(fullPath, { start, end })
    }

    setResponseHeader(event, 'Content-Length', stats.size.toString())
    setResponseHeader(event, 'Content-Type', mime)
    setResponseHeader(event, 'Accept-Ranges', 'bytes') // Important for Safari

    return createReadStream(fullPath)
  } catch (e: any) {
    throw createError({ statusCode: 404, statusMessage: 'File Not Found: ' + fullPath + ' | ' + e.message })
  }
})
