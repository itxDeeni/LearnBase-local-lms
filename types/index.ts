export interface Lesson {
  key: string       // e.g. "001 Intro Video.mp4"
  title: string     // cleaned display name
  filename: string
  type: 'video' | 'pdf' | 'other'
}

export interface Section {
  title: string
  lessons: Lesson[]
}

export interface Course {
  id: string          // slugified folder name or filename
  title: string       // cleaned display name
  folderName?: string  // raw folder name (optional for archives)
  filename?: string    // archive filename
  isArchive?: boolean  // whether it is a zipped/rar course
  sections: Section[]
  totalLessons: number
  tags: string[]
}

export interface BookFile {
  filename: string
  title: string
  ext: string   // 'pdf' | 'epub' | 'mobi' | etc
}

export interface Book {
  id: string
  title: string
  category: string
  folderName: string
  files: BookFile[]
}

export interface LastAccessed {
  type: 'course' | 'book'
  id: string
  title: string
  lessonKey?: string
  timestamp: number
}
