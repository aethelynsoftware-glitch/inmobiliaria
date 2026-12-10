import type { ReactNode } from 'react'
import { DemoProvider } from '@/demo/store'
import './styles.css'

export const metadata = { title: 'InmoCore | Tu próxima etapa', description: 'Encuentra propiedades y gestiona tu agencia con InmoCore.' }
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="es"><body className="min-h-screen bg-white text-zinc-950 antialiased"><DemoProvider>{children}</DemoProvider></body></html>
}
