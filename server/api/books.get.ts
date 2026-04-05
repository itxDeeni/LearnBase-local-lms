import { readdirSync } from 'fs'
import { join, extname } from 'path'
import type { Book, BookFile } from '~/types'

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80)
}

function cleanTitle(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/\[.*?\]/g, '')
    .replace(/@\w+/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

const BOOK_EXTS = ['.pdf', '.epub', '.mobi', '.azw', '.azw3', '.djvu']

function isBookFile(name: string): boolean {
  return BOOK_EXTS.includes(extname(name).toLowerCase())
}

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const booksPath = config.booksPath as string
  const books: Book[] = []

  try {
    const categories = readdirSync(booksPath, { withFileTypes: true }).filter(e => e.isDirectory())

    for (const cat of categories) {
      const catPath = join(booksPath, cat.name)
      const catEntries = readdirSync(catPath, { withFileTypes: true })

      // Case 1: category folder has direct book files (flat like "Go Books/")
      const directFiles = catEntries.filter(e => e.isFile() && isBookFile(e.name))
      if (directFiles.length > 0) {
        const files: BookFile[] = directFiles.map(f => ({
          filename: f.name,
          title: cleanTitle(f.name),
          ext: extname(f.name).replace('.', '').toLowerCase()
        }))
        books.push({
          id: slugify(cat.name + '-collection'),
          title: cat.name,
          category: cat.name,
          folderName: cat.name,
          files: files.sort((a, b) => a.title.localeCompare(b.title))
        })
      }

      // Case 2: category has book subfolders (like "Hacking Books/Book Title/file.epub")
      const bookDirs = catEntries.filter(e => e.isDirectory())
      for (const bookDir of bookDirs) {
        try {
          const bookPath = join(catPath, bookDir.name)
          const bookFiles = readdirSync(bookPath, { withFileTypes: true })
            .filter(f => f.isFile() && isBookFile(f.name))
          if (bookFiles.length === 0) continue
          const files: BookFile[] = bookFiles.map(f => ({
            filename: f.name,
            title: cleanTitle(f.name),
            ext: extname(f.name).replace('.', '').toLowerCase()
          }))
          books.push({
            id: slugify(bookDir.name),
            title: cleanTitle(bookDir.name) || bookDir.name,
            category: cat.name,
            folderName: `${cat.name}/${bookDir.name}`,
            files: files.sort((a, b) => a.title.localeCompare(b.title))
          })
        } catch { /* skip */ }
      }
    }
  } catch (e) {
    console.error('Error scanning books:', e)
  }

  books.sort((a, b) => a.title.localeCompare(b.title))
  return books
})
