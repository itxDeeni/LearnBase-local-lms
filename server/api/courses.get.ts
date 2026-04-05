import { readdirSync, statSync } from 'fs'
import { join, extname, basename } from 'path'
import type { Course, Section, Lesson } from '~/types'

function slugify(str: string): string {
  return str
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .substring(0, 80)
}

function cleanTitle(name: string): string {
  return name
    .replace(/^\d+\s*[-–.]\s*/, '')   // strip leading numbers like "001 " or "01 - "
    .replace(/\.[^.]+$/, '')           // strip extension
    .replace(/\[.*?\]/g, '')           // strip [brackets]
    .replace(/@\w+/g, '')              // strip @mentions
    .trim()
}

function getLessonType(filename: string): Lesson['type'] {
  const ext = extname(filename).toLowerCase()
  if (['.mp4', '.mkv', '.avi', '.webm', '.mov'].includes(ext)) return 'video'
  if (ext === '.pdf') return 'pdf'
  return 'other'
}

function isLesson(filename: string): boolean {
  const ext = extname(filename).toLowerCase()
  return ['.mp4', '.mkv', '.avi', '.webm', '.mov', '.pdf'].includes(ext)
}

function readSections(dirPath: string): Section[] {
  const entries = readdirSync(dirPath, { withFileTypes: true })

  // Check if there are subfolders that look like sections
  const subDirs = entries.filter(e => e.isDirectory())
  const topLevelLessons = entries.filter(e => e.isFile() && isLesson(e.name))

  if (subDirs.length > 0) {
    // Has sections
    const sections: Section[] = []
    for (const dir of subDirs) {
      try {
        const sectionPath = join(dirPath, dir.name)
        const sectionFiles = readdirSync(sectionPath, { withFileTypes: true })
        const lessons: Lesson[] = sectionFiles
          .filter(f => f.isFile() && isLesson(f.name))
          .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
          .map(f => ({
            key: `${dir.name}/${f.name}`,
            title: cleanTitle(f.name),
            filename: f.name,
            type: getLessonType(f.name)
          }))
        if (lessons.length > 0) {
          sections.push({ title: cleanTitle(dir.name) || dir.name, lessons })
        }
      } catch { /* skip unreadable dirs */ }
    }

    // Also grab any top-level lessons and put them in an intro section
    if (topLevelLessons.length > 0) {
      sections.unshift({
        title: 'Intro',
        lessons: topLevelLessons.map(f => ({
          key: f.name,
          title: cleanTitle(f.name),
          filename: f.name,
          type: getLessonType(f.name)
        }))
      })
    }
    return sections
  } else {
    // Flat folder — all video files at root
    const lessons: Lesson[] = topLevelLessons
      .sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true, sensitivity: 'base' }))
      .map(f => ({
        key: f.name,
        title: cleanTitle(f.name),
        filename: f.name,
        type: getLessonType(f.name)
      }))
    if (lessons.length === 0) return []
    return [{ title: 'Lessons', lessons }]
  }
}

function inferTags(name: string): string[] {
  const tags: string[] = []
  const lower = name.toLowerCase()
  const map: Record<string, string> = {
    'python': 'Python', 'javascript': 'JavaScript', 'typescript': 'TypeScript',
    'golang': 'Go', ' go ': 'Go', 'rust': 'Rust', 'java ': 'Java',
    'react': 'React', 'vue': 'Vue', 'angular': 'Angular', 'node': 'Node.js',
    'docker': 'Docker', 'kubernetes': 'Kubernetes', 'aws': 'AWS', 'gcp': 'GCP',
    'linux': 'Linux', 'bash': 'Bash', 'sql': 'SQL', 'postgres': 'PostgreSQL',
    'redis': 'Redis', 'kafka': 'Kafka', 'hacking': 'Hacking', 'security': 'Security',
    'blockchain': 'Blockchain', 'solidity': 'Solidity', 'trading': 'Trading',
    'oscp': 'OSCP', 'penetration': 'PenTest', 'osint': 'OSINT', 'web3': 'Web3',
    'spring': 'Spring', 'grpc': 'gRPC', 'graphql': 'GraphQL',
    'machine learning': 'ML', 'ai': 'AI',
  }
  for (const [key, tag] of Object.entries(map)) {
    if (lower.includes(key)) tags.push(tag)
  }
  return [...new Set(tags)].slice(0, 4)
}

export default defineEventHandler(async () => {
  const config = useRuntimeConfig()
  const coursesPath = config.coursesPath as string

  const courses: Course[] = []

  try {
    const entries = readdirSync(coursesPath, { withFileTypes: true })
    const dirs = entries.filter(e => e.isDirectory())
    const archiveFiles = entries.filter(e => e.isFile() && /\.(zip|rar|7z)$/i.test(e.name))

    for (const archive of archiveFiles) {
      courses.push({
        id: slugify(archive.name),
        title: cleanTitle(archive.name),
        filename: archive.name,
        isArchive: true,
        sections: [],
        totalLessons: 0,
        tags: inferTags(archive.name)
      })
    }

    for (const dir of dirs) {
      try {
        const courseDir = join(coursesPath, dir.name)
        // Some courses have a nested wrapper folder — dig one level if needed
        let scanDir = courseDir
        let relFolder = dir.name

        const sub = readdirSync(courseDir, { withFileTypes: true })
        const subDirs = sub.filter(e => e.isDirectory())
        const hasLessonsAtRoot = sub.some(e => e.isFile() && isLesson(e.name))

        // If there's exactly one subfolder and no lessons at root, likely a wrapper
        if (subDirs.length === 1 && !hasLessonsAtRoot) {
          const innerSub = readdirSync(join(courseDir, subDirs[0].name), { withFileTypes: true })
          const innerHasSections = innerSub.some(e => e.isDirectory())
          const innerHasLessons = innerSub.some(e => e.isFile() && isLesson(e.name))
          if (innerHasSections || innerHasLessons) {
            scanDir = join(courseDir, subDirs[0].name)
            relFolder = `${dir.name}/${subDirs[0].name}`
          }
        }

        const sections = readSections(scanDir)
        const totalLessons = sections.reduce((sum, s) => sum + s.lessons.length, 0)

        // Skip courses with no readable lessons
        if (totalLessons === 0) continue

        courses.push({
          id: slugify(dir.name),
          title: cleanTitle(dir.name) || dir.name,
          folderName: relFolder,
          sections,
          totalLessons,
          tags: inferTags(dir.name)
        })
      } catch { /* skip unreadable */ }
    }
  } catch (e) {
    console.error('Error scanning courses:', e)
  }

  courses.sort((a, b) => a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' }))
  return courses
})
