import type { CollectionAfterChangeHook, CollectionAfterDeleteHook } from 'payload'

import { revalidatePath, revalidateTag } from 'next/cache'

import type { Post } from '../../../payload-types'
import { generateLocalizedPaths } from '../../../utilities/generateLocalizedPaths'

export const revalidatePost: CollectionAfterChangeHook<Post> = ({
  doc,
  previousDoc,
  req: { payload, context },
}) => {
  if (!context.disableRevalidate) {
    if (doc._status === 'published') {
      const paths = generateLocalizedPaths(doc, 'posts')

      paths.forEach((path) => {
        payload.logger.info(`Revalidating post at path: ${path}`)
        revalidatePath(path)
      })
      revalidateTag('posts-sitemap')
    }

    // If the post was previously published, we need to revalidate the old path
    if (previousDoc._status === 'published' && doc._status !== 'published') {
      const oldPaths = generateLocalizedPaths(previousDoc, 'posts')

      oldPaths.forEach((oldPath) => {
        payload.logger.info(`Revalidating old post at path: ${oldPath}`)
        revalidatePath(oldPath)
      })
      revalidateTag('posts-sitemap')
    }
  }
  return doc
}

export const revalidateDelete: CollectionAfterDeleteHook<Post> = ({ doc, req: { context } }) => {
  if (!context.disableRevalidate) {
    const paths = generateLocalizedPaths(doc, 'posts')
    paths.forEach((path) => {
      revalidatePath(path)
    })
    revalidateTag('posts-sitemap')
  }

  return doc
}
