import type { FC } from 'react'
import { ArchitectureLayers } from './architecture-layers'
import { CodingConventions } from './coding-conventions'
import { HomeHero } from './home-hero'
import { WorkspaceOverview } from './workspace-overview'

export const HomePage: FC = () => {
  return (
    <div className="flex flex-col gap-10 pb-8">
      <HomeHero />
      <WorkspaceOverview />
      <ArchitectureLayers />
      <CodingConventions />
    </div>
  )
}
