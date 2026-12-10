import { Agency } from '../../../src/app/(frontend)/agencia/workspace'
export default function AgencyPage() {
  return <Agency demo now={new Date().toISOString()} properties={[]} leads={[]} visits={[]} closings={[]} automations={[]} />
}
