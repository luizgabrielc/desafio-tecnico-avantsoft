import { useEffect, useMemo, useState } from 'react'
import { Box, Heading, SimpleGrid, Card, Text, Badge } from '@chakra-ui/react'
import { fetchRawApi, normalizeClients, buildSalesByDay, computeClientMetrics } from '../data/api'
import type { Client } from '../data/api'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function Dashboard() {
  const [clients, setClients] = useState<Client[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let mounted = true
    fetchRawApi()
      .then((raw) => normalizeClients(raw))
      .then((list) => {
        if (mounted) setClients(list)
      })
      .finally(() => mounted && setLoading(false))
    return () => {
      mounted = false
    }
  }, [])

  const salesByDay = useMemo(() => buildSalesByDay(clients), [clients])
  const metrics = useMemo(() => computeClientMetrics(clients), [clients])

  const topByTotal = useMemo(() => metrics.slice().sort((a, b) => b.total - a.total)[0], [metrics])
  const topByAverage = useMemo(() => metrics.slice().sort((a, b) => b.average - a.average)[0], [metrics])
  const topByFrequency = useMemo(() => metrics.slice().sort((a, b) => b.frequency - a.frequency)[0], [metrics])

  const currency = useMemo(() => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }), [])
  const formatDate = (iso: string) => {
    const [y, m, d] = String(iso).split('-')
    if (!y || !m || !d) return iso
    return `${d.padStart(2, '0')}/${m.padStart(2, '0')}/${y}`
  }

  return (
    <Box>
      <Heading size="lg" mb={4}>Dashboard</Heading>

      <Box mb={6}>
        <Heading size="md" mb={2}>Total de vendas por dia</Heading>
        {loading ? (
          <Text>Carregando...</Text>
        ) : (
          <Card.Root variant="subtle" colorPalette="gray">
            <Card.Body>
              <Box h={320} w="full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={salesByDay} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="date"
                      tickFormatter={(value) => formatDate(String(value))}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis
                      tickFormatter={(v) => currency.format(Number(v))}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip
                      formatter={(value) => currency.format(Number(value))}
                      labelFormatter={(label) => formatDate(String(label))}
                    />
                    <Line type="monotone" dataKey="total" stroke="#3182ce" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </Card.Body>
          </Card.Root>
        )}
      </Box>

      <Heading size="md" mb={2}>Destaques</Heading>
      <SimpleGrid columns={{ base: 1, md: 3 }} gap={4}>
        <Card.Root variant="subtle" colorPalette="blue">
          <Card.Header>
            <Card.Title>Maior volume de vendas</Card.Title>
          </Card.Header>
          <Card.Body>
            {topByTotal ? (
              <Box>
                <Text fontWeight="bold">{topByTotal.client.fullName}</Text>
                <Badge mt={2}>Total: {currency.format(topByTotal.total)}</Badge>
              </Box>
            ) : (
              <Text>N/A</Text>
            )}
          </Card.Body>
        </Card.Root>
        <Card.Root variant="subtle" colorPalette="green">
          <Card.Header>
            <Card.Title>Maior média por venda</Card.Title>
          </Card.Header>
          <Card.Body>
            {topByAverage ? (
              <Box>
                <Text fontWeight="bold">{topByAverage.client.fullName}</Text>
                <Badge mt={2}>Média: {currency.format(topByAverage.average)}</Badge>
              </Box>
            ) : (
              <Text>N/A</Text>
            )}
          </Card.Body>
        </Card.Root>
        <Card.Root variant="subtle" colorPalette="purple">
          <Card.Header>
            <Card.Title>Maior frequência de compras</Card.Title>
          </Card.Header>
          <Card.Body>
            {topByFrequency ? (
              <Box>
                <Text fontWeight="bold">{topByFrequency.client.fullName}</Text>
                <Badge mt={2}>Compras: {topByFrequency.frequency}</Badge>
              </Box>
            ) : (
              <Text>N/A</Text>
            )}
          </Card.Body>
        </Card.Root>
      </SimpleGrid>
    </Box>
  )
}


