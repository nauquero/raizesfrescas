# Raízes Frescas — Dashboard de Gestão

Aplicação web de gestão interna para a Raízes Frescas, uma mercearia biológica de proximidade.
Projeto de portefólio: reproduz em código um design feito em Figma.

Não é uma loja online — é uma ferramenta interna para o dono/equipa da loja geriram vendas,
produtos, stock, fornecedores, despesas e relatórios do negócio.

## Stack

- React 19 + TypeScript
- Tailwind CSS v4
- React Router
- Recharts (gráficos)
- Lucide (ícones)

## Dados

Esta versão usa uma camada de dados local (localStorage), com a mesma forma de entidades
(Product, Supplier, Sale, StockMovement, Expense, ...) que uma base de dados real teria.
Ver `src/data/db.ts` e `src/data/seed.ts`. Trocar por uma base de dados real (ex. Supabase)
mais tarde não deve exigir mudanças nas páginas — só na camada `src/data`.

Para repor os dados de demonstração: Definições → Dados da Loja → "Repor Dados de Demonstração".

## Desenvolvimento

```bash
npm install
npm run dev      # servidor de desenvolvimento
npm run build    # build de produção (inclui verificação de tipos)
```

## Estrutura

```
src/
  types/        tipos de domínio
  data/         "base de dados" local + seed de demonstração
  lib/          formatação, métricas, exportação
  components/
    ui/         componentes genéricos (Card, Modal, Badge, gráficos, ...)
    layout/     Sidebar, Header, Layout
    sales/ produtos/ stock/ suppliers/ expenses/ settings/
  pages/        uma página por secção da barra lateral
```

## Notas de fontes e identidade visual

- Texto corrido: **Alexandria** (Google Fonts).
- Títulos: a marca usa **Kingred Modern** (fonte licenciada, não disponível via CDN público).
  Até os ficheiros da fonte (`.woff2`/`.otf`) serem adicionados ao projeto, os títulos usam
  **Fraunces** como substituto visual próximo. Ver comentário em `src/index.css`.
- Logótipo, padrão decorativo e conjunto de símbolos fornecidos ainda não foram incorporados
  como ficheiros de imagem (ver conversa do projeto) — atualmente a sidebar e os banners usam
  um logótipo em texto e ícones Lucide/emoji como placeholder.
