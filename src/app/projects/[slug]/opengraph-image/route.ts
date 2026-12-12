import { notFound } from 'next/navigation'
import { projects as PROJECTS } from '@/content/projects'
import { socialCard } from '@/app/social-card'

export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return PROJECTS.map(({ id }) => ({ slug: id }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const project = PROJECTS.find(item => item.id === slug)
  if (!project) notFound()
  return socialCard(project)
}
