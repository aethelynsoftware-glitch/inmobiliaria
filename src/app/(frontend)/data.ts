import { unstable_cache } from 'next/cache'
import { headers } from 'next/headers'
import { getPayloadClient } from '@/lib/payload'

export const catalog = unstable_cache(async () => {
  const payload = await getPayloadClient()
  return (await payload.find({ collection: 'properties', overrideAccess: false, depth: 1, sort: 'reference', limit: 100 })).docs
}, ['inmocore-catalog-v2'], { tags: ['inmocore-catalog'], revalidate: 300 })

export async function agencySession() {
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  return { payload, user: user?.collection === 'admins' ? user : null }
}
