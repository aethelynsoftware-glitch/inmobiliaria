import { Agency } from './workspace'
import { agencySession, catalog } from '../data'

export default async function AgencyPage() {
  const { payload, user } = await agencySession()
  if (!user) return <Agency properties={await catalog()} demo leads={[]} visits={[]} closings={[]} automations={[]} now={new Date().toISOString()} />
  const options = { user, overrideAccess: false as const, limit: 100, depth: 1 }
  const [properties, leads, visits, closings, automations] = await Promise.all([
    payload.find({ collection: 'properties', sort: 'reference', ...options }),
    payload.find({ collection: 'leads', sort: '-createdAt', ...options }),
    payload.find({ collection: 'visits', sort: 'startsAt', ...options }),
    payload.find({ collection: 'closings', sort: '-closedAt', ...options }),
    payload.find({ collection: 'automations', ...options }),
  ])
  return <Agency properties={properties.docs} leads={leads.docs} visits={visits.docs} closings={closings.docs} automations={automations.docs} demo={false} now={new Date().toISOString()} />
}
