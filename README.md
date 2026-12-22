# Streaming Media

Guia interativo que ensina streaming de vídeo do zero. Roda no navegador do próprio computador, sem conta nem servidor.

## Requisitos

- Node 24
- pnpm, na versão fixada em `packageManager`, no `package.json`

## Instalação

```bash
pnpm install
```

```bash
pnpm browser:install
```

O segundo comando baixa o Chromium sem janela, usado pelos testes E2E. Rode uma vez por computador.

## Comandos

| Comando          | O que faz                                 |
| ---------------- | ----------------------------------------- |
| `pnpm dev`       | Abre o guia em `http://localhost:5280`    |
| `pnpm build`     | Gera o build em `dist/`                   |
| `pnpm test`      | Roda os testes unitários                  |
| `pnpm test:e2e`  | Roda os fluxos no Chromium                |
| `pnpm lint`      | Roda o lint e confere a formatação        |
| `pnpm format`    | Corrige a formatação                      |
| `pnpm typecheck` | Confere os tipos                          |
| `pnpm verify`    | Roda lint, tipos, todos os testes e build |

## Página de amostra

`/amostra`, no mesmo endereço do guia, mostra a fonte, as cores, o painel e os ícones. O guia não tem link para ela.

## Portas

O guia abre sempre em `http://localhost:5280`, porque o navegador guarda o progresso por endereço. Se a porta estiver ocupada, `pnpm dev` avisa e não abre em outra.

Os testes E2E usam a porta 5281, então rodam com o guia aberto. Se um E2E for interrompido (terminal fechado, processo morto), o servidor de teste pode continuar na porta, e o próximo E2E falha com `Port 5281 is already in use`. Para ver quem está na porta:

```bash
lsof -nP -iTCP:5281 -sTCP:LISTEN
```

Encerre o processo pelo número da coluna `PID`, com `kill <PID>`.
