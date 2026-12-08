import { Portal } from './portal'
import { catalog } from './data'

export default async function HomePage() {
  return <Portal properties={await catalog()} />
}
