import {
  generateReactHelpers,
  generateUploadButton,
  generateUploadDropzone,
} from '@uploadthing/react'
import { createUploadthing, type FileRouter } from 'uploadthing/next'

const f = createUploadthing()

export const ourFileRouter = {
  profileImage: f({
    image: {
      maxFileSize: '4MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => ({ purpose: 'profileImage' }))
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl,
    })),
  resume: f({
    pdf: {
      maxFileSize: '8MB',
      maxFileCount: 1,
    },
  })
    .middleware(async () => ({ purpose: 'resume' }))
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl,
    })),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter

export const UploadButton = generateUploadButton<OurFileRouter>()
export const UploadDropzone = generateUploadDropzone<OurFileRouter>()
export const { useUploadThing, uploadFiles } = generateReactHelpers<OurFileRouter>()
