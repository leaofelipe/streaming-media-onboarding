# AGENTS.md

Guia interativo que ensina streaming de vídeo do zero. Roda localmente, sem servidor.

## Forma de trabalhar

- Textos do guia e documentação em pt-BR. Código e commits em inglês.
- Todo endereço em inglês, tanto o das lições, como `/streaming/pace`, quanto o de página técnica, como `/sample`. Nome de arquivo de página técnica também em inglês.
- Antes de concluir uma tarefa, rode `pnpm verify`.
- `useEffect` só em `src/hooks/`, em um hook que sincroniza com algo externo ao React.
- Controles em HTML nativo (`<button>`, `<input>`, `<details>`, `<dialog>`), sem biblioteca de componentes.
- Cor só é escrita em `src/styles/`. Os componentes usam as variáveis `--color-*`, com nome pelo uso.

## Currículo

- `src/lessons/curriculum.ts` é o único lugar com blocos, lições, ordem, nomes e endereços. Menu, bolinhas, botões e rotas saem dele.
- O `id` de uma lição é em inglês, permanente e nunca reutilizado, porque o progresso salvo depende dele. Registre cada `id` novo em `src/lessons/curriculum.test.ts` e não tire nenhum de lá.
- O `path` é em inglês e pode mudar.

## Progresso salvo

- Só `src/storage/` acessa o `localStorage`. As telas recebem o progresso pelo hook `src/app/useProgress/`.
- Tudo fica na chave `streaming-media-onboarding`, com `completedLessonIds` e `menuOpen`.
- Cada gravação relê o registro e muda só o que o gesto mudou, para uma aba não apagar o que outra salvou.

## Linear

- Workspace: `streaming-media-onboarding`
- Time: `STR` ([visão geral](https://linear.app/streaming-media-onboarding/team/STR/overview))
- Antes de ler ou criar issues, confirme que o conector do Linear está nesse workspace. Se não estiver, pare e avise.
