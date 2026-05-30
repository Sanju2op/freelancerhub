import type { Prisma } from '@prisma/client'

export type JobWithDetails = Prisma.JobGetPayload<{
  include: {
    client: {
      select: {
        id: true
        name: true
        image: true
        location: true
      }
    }
    skills: {
      include: {
        skill: true
      }
    }
    subcategory: {
      include: {
        category: true
      }
    }
    _count: {
      select: {
        proposals: true
      }
    }
  }
}>

export type ProposalWithJob = Prisma.ProposalGetPayload<{
  include: {
    job: {
      include: {
        client: true
      }
    }
    freelancer: {
      select: {
        id: true
        name: true
        image: true
        title: true
      }
    }
  }
}>
