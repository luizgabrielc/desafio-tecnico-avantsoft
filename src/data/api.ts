export type RawApiResponse = unknown

export type Client = {
  id: string
  fullName: string
  email: string
  birthDate: string
  sales: Array<{ date: string; value: number }>
}

export type StatsByDay = Array<{ date: string; total: number }>

function generateId(): string {
  return Math.random().toString(36).slice(2, 10)
}

export async function fetchRawApi(): Promise<any> {
  const res = await fetch('/src/data/api-fake.json')
  if (!res.ok) throw new Error('Falha ao carregar API fake')
  return res.json()
}

export function normalizeClients(raw: any): Client[] {
  const list: any[] = raw?.data?.clientes ?? []
  const normalized: Client[] = []
  const seen = new Set<string>()

  for (const item of list) {
    const info = item?.info ?? {}
    const detalhes = info?.detalhes ?? {}
    const nome = info?.nomeCompleto ?? item?.duplicado?.nomeCompleto ?? ''
    const email = detalhes?.email ?? ''
    const nascimento = detalhes?.nascimento ?? ''
    const vendas: Array<{ date: string; value: number }> = Array.isArray(item?.estatisticas?.vendas)
      ? item.estatisticas.vendas.map((v: any) => ({ date: String(v?.data ?? ''), value: Number(v?.valor ?? 0) }))
      : []

    const key = `${nome}|${email}|${nascimento}`
    if (seen.has(key)) continue
    seen.add(key)

    normalized.push({
      id: generateId(),
      fullName: nome,
      email,
      birthDate: nascimento,
      sales: vendas,
    })
  }

  return normalized
}

export function buildSalesByDay(clients: Client[]): StatsByDay {
  const map = new Map<string, number>()
  for (const c of clients) {
    for (const s of c.sales) {
      const prev = map.get(s.date) ?? 0
      map.set(s.date, prev + s.value)
    }
  }
  return Array.from(map.entries())
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date))
}

export function computeClientMetrics(clients: Client[]) {
  return clients.map((c) => {
    const total = c.sales.reduce((sum, s) => sum + s.value, 0)
    const count = c.sales.length
    const average = count > 0 ? total / count : 0
    const frequency = count
    return { client: c, total, average, frequency }
  })
}

export function firstMissingAlphabetLetter(fullName: string): string {
  const alphabet = 'abcdefghijklmnopqrstuvwxyz'
  const present = new Set(fullName.toLowerCase().replace(/[^a-z]/g, '').split(''))
  for (const ch of alphabet) {
    if (!present.has(ch)) return ch
  }
  return '-'
}

export function addClientToState(
  clients: Client[],
  payload: { fullName: string; email: string; birthDate: string }
): Client[] {
  const newClient: Client = {
    id: generateId(),
    fullName: payload.fullName,
    email: payload.email,
    birthDate: payload.birthDate,
    sales: [],
  }
  return [newClient, ...clients]
}


