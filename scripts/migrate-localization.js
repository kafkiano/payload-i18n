#!/usr/bin/env node
/**
 * Data migration script for Payload CMS localization
 * 
 * This script migrates existing string fields to localized structure (Record<Locale, string>)
 * Run after schema changes but before deploying to production.
 * 
 * Usage:
 * 1. Backup your database
 * 2. Run: node scripts/migrate-localization.js
 */

import { getPayload } from 'payload'
import config from '../src/payload.config.js'

async function migrate() {
  console.log('Starting localization migration...')
  
  const payload = await getPayload({ config })
  
  // Migrate Pages
  console.log('Migrating Pages...')
  const pages = await payload.find({
    collection: 'pages',
    limit: 1000,
    depth: 0,
  })
  
  for (const page of pages.docs) {
    // Update title field from string to { en: string }
    if (page.title && typeof page.title === 'string') {
      await payload.update({
        collection: 'pages',
        id: page.id,
        data: {
          title: { en: page.title },
        },
        context: { disableRevalidate: true },
      })
      console.log(`Updated page: ${page.id}`)
    }
    
    // Update slug field from string to { en: string }
    if (page.slug && typeof page.slug === 'string') {
      await payload.update({
        collection: 'pages',
        id: page.id,
        data: {
          slug: { en: page.slug },
        },
        context: { disableRevalidate: true },
      })
    }
  }
  
  // Migrate Posts
  console.log('Migrating Posts...')
  const posts = await payload.find({
    collection: 'posts',
    limit: 1000,
    depth: 0,
  })
  
  for (const post of posts.docs) {
    if (post.title && typeof post.title === 'string') {
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: {
          title: { en: post.title },
        },
        context: { disableRevalidate: true },
      })
      console.log(`Updated post: ${post.id}`)
    }
    
    if (post.slug && typeof post.slug === 'string') {
      await payload.update({
        collection: 'posts',
        id: post.id,
        data: {
          slug: { en: post.slug },
        },
        context: { disableRevalidate: true },
      })
    }
  }
  
  // Migrate Categories
  console.log('Migrating Categories...')
  const categories = await payload.find({
    collection: 'categories',
    limit: 1000,
    depth: 0,
  })
  
  for (const category of categories.docs) {
    if (category.title && typeof category.title === 'string') {
      await payload.update({
        collection: 'categories',
        id: category.id,
        data: {
          title: { en: category.title },
        },
      })
      console.log(`Updated category: ${category.id}`)
    }
    
    if (category.slug && typeof category.slug === 'string') {
      await payload.update({
        collection: 'categories',
        id: category.id,
        data: {
          slug: { en: category.slug },
        },
      })
    }
  }
  
  console.log('Migration completed!')
  process.exit(0)
}

migrate().catch((error) => {
  console.error('Migration failed:', error)
  process.exit(1)
})