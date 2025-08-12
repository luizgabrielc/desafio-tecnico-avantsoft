## Desafio Técnico Avantsoft — Front-end (React + TypeScript + Vite)

Aplicação desenvolvida para o desafio, contemplando autenticação simples, listagem/adição de clientes, normalização de dados vindos da API e visualização de estatísticas com gráfico e destaques.

### Como rodar

1. Requisitos: Node 18+ e pnpm (ou npm/yarn)
2. Instale dependências:
   - pnpm: `pnpm i`
   - npm: `npm i`
3. Execute em desenvolvimento: `pnpm dev` (ou `npm run dev`)
4. Acesse `http://localhost:5173`

Login padrão para testes:

- Email: `admin@email.com`
- Senha: `admin@123`

### Stack

- React 19 + TypeScript
- Vite 7
- Chakra UI 3 (componentes e temas)
- React Router 7 (rotas e proteção)
- Recharts 2 (gráficos)

---

## Requisitos atendidos

- Permitir adicionar clientes com nome, e-mail e data de nascimento
  - Página `Clients`: botão “Adicionar Cliente” abre diálogo com formulário. Ao salvar, o cliente é inserido em memória no estado local.

- Listar os campos conforme achar pertinente
  - Tabela com: Nome, E-mail, Nascimento, Letra ausente, Vendas (quantidade), Total e Ações.

- Adicionar autenticação simples
  - Implementada via cookies com duração de 60 minutos. Contexto em `src/auth/AuthContext.tsx` e proteção de rotas em `src/auth/ProtectedRoute.tsx`.
  - Credenciais de teste: `admin@email.com` / `admin@123`.

- Consumir a API de estatísticas para exibir um gráfico com o total de vendas por dia
  - Em `Dashboard`, usamos `buildSalesByDay` para agregar e renderizamos um `LineChart` (Recharts) com estilo escuro, grid horizontal sutil e linha turquesa sem pontos.

- Destacar visualmente:
  - Maior volume de vendas, maior média por venda e maior frequência de compras
  - Cartões “Destaques” no `Dashboard` usando métricas calculadas em `computeClientMetrics`.

- Adicionar um campo visual indicando a primeira letra do alfabeto que ainda não apareceu no nome completo
  - Implementado com `firstMissingAlphabetLetter(fullName)` e exibido na tabela de clientes.

- Normalizar dados da API de listagem (estrutura desorganizada/duplicada)
  - Feito em `normalizeClients(raw)` antes de renderizar. A função:
    - Lê de `raw.data.clientes` com campos possivelmente aninhados.
    - Extrai `nomeCompleto`, `email`, `nascimento` e mapeia `estatisticas.vendas` para `{ date, value }` tipado.
    - Remove duplicatas por chave composta `nome|email|nascimento`.
    - Gera um `id` amigável para uso na UI.
  - Tanto `Clients` quanto `Dashboard` consomem a API via `fetchRawApi()` e já recebem a lista normalizada.

---

## Estrutura das páginas

- `Login`: formulário simples; ao autenticar, grava cookies e redireciona.
- `Dashboard`: gráfico de vendas por dia e cartões de destaque.
- `Clients`: tabela responsiva com ações; diálogo para adicionar cliente e diálogo de “Ver detalhes” com a lista de vendas do cliente.

## Organização do código

- `src/data/api.ts`
  - `fetchRawApi()`: carrega `src/data/api-fake.json`.
  - `normalizeClients(raw)`: normalização e deduplicação dos clientes.
  - `buildSalesByDay(clients)`: agrega vendas por data para o gráfico.
  - `computeClientMetrics(clients)`: total, média e frequência por cliente.
  - `firstMissingAlphabetLetter(fullName)`: regra da letra ausente.

- `src/pages/Dashboard.tsx`: consumo das métricas e renderização do gráfico/destaques.
- `src/pages/Clients.tsx`: tabela, formulário e modal de detalhes.
- `src/auth/AuthContext.tsx`: login/logout, persistência via cookies.
- `src/auth/ProtectedRoute.tsx`: proteção de rotas com header + shell da app.

## Decisões de UX

- Tema escuro, componentes consistentes (Chakra UI), diálogos centralizados (`Dialog.Positioner`).
- Tooltip do gráfico com fundo escuro e cursor sutil para leitura.
- Tabela com hover nas linhas e colunas centralizadas para leitura rápida.

## Scripts

- `pnpm dev` — ambiente de desenvolvimento
- `pnpm build` — build de produção
- `pnpm preview` — pré-visualização do build
- `pnpm lint` — checagem de lint

## Próximos passos (sugestões)

- Paginação e busca na lista de clientes.
- Ordenação por coluna e filtros por período nas estatísticas.
- Validações extras na normalização (descartar datas inválidas, deduplicar vendas repetidas por `date+value`).
