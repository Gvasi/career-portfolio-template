import { notFound } from 'next/navigation'
import { projects as PROJECTS } from '@/content/projects'
import { socialCard } from '@/app/social-card'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'Selected project and the question behind it'

export default async function ProjectCard({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = PROJECTS.find(item => item.id === slug)
  if (!project) notFound()
  return socialCard(project)
}
