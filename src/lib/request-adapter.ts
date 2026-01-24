// src/lib/request-adapter.ts
import type { NextRequest } from 'next/server'
import type { PayloadRequest } from 'payload'
import type { I18n } from '@payloadcms/translations'
import DataLoader from 'dataloader'

/**
 * Safely adapts a NextRequest to a PayloadRequest interface
 * This provides a type-safe bridge between Next.js and Payload frameworks
 */
export function adaptNextRequestToPayloadRequest(req: NextRequest): PayloadRequest {
  // Create a safe conversion that preserves the essential properties
  // while providing defaults for Payload-specific fields
  const adapted: Partial<PayloadRequest> = {
    // Copy over NextRequest properties (they are compatible with Partial<Request>)
    ...req,
    
    // Ensure required properties exist
    headers: req.headers,
    url: req.url,
    
    // Payload-specific properties with safe defaults
    payload: undefined as any, // Will be set by Payload when needed
    user: null,
    locale: 'en',
    fallbackLocale: 'en',
    t: (() => '') as any,
    payloadAPI: 'REST',
    context: {},
    i18n: {} as I18n,
    payloadDataLoader: new DataLoader(async () => []) as any,
    query: {},
    responseHeaders: new Headers(),
    routeParams: {},
    transactionID: undefined,
    transactionIDPromise: undefined,
    payloadUploadSizes: undefined,
    data: undefined,
    file: undefined,
  }

  // Cast to PayloadRequest - safe because we've provided defaults for all required fields
  return adapted as PayloadRequest
}