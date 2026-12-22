# AGENTS.md

Guia interativo que ensina streaming de vídeo do zero. Roda localmente, sem servidor.

## Forma de trabalhar

- Textos do guia e documentação em pt-BR. Código e commits em inglês.
- Endereço e nome de arquivo de página técnica, que não é conteúdo do guia, em inglês, como `/sample`.
- Antes de concluir uma tarefa, rode `pnpm verify`.
- `useEffect` só em `src/hooks/`, em um hook que sincroniza com algo externo ao React.
- Controles em HTML nativo (`<button>`, `<input>`, `<details>`, `<dialog>`), sem biblioteca de componentes.
- Cor só é escrita em `src/styles/`. Os componentes usam as variáveis `--color-*`, com nome pelo uso.

## Linear

- Workspace: `streaming-media-onboarding`
- Time: `STR` ([visão geral](https://linear.app/streaming-media-onboarding/team/STR/overview))
- Antes de ler ou criar issues, confirme que o conector do Linear está nesse workspace. Se não estiver, pare e avise.
