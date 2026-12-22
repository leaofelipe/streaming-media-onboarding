# AGENTS.md

Guia interativo que ensina streaming de vídeo do zero. Roda localmente, sem servidor.

## Forma de trabalhar

- Textos do guia e documentação em pt-BR. Código e commits em inglês.
- Todo endereço em inglês, tanto o das lições, como `/streaming/pace`, quanto o de página técnica, como `/sample`. Nome de arquivo de página técnica também em inglês.
- Antes de concluir uma tarefa, rode `pnpm verify`.
- `useEffect` só em `src/hooks/`, em um hook que sincroniza com algo externo ao React.
- Controles em HTML nativo (`<button>`, `<input>`, `<details>`, `<dialog>`), sem biblioteca de componentes.
- Ícone de interface vem sempre do `lucide-react`, nunca desenhado à mão. Ilustração de lição, como o filme da comparação, pode ser desenhada em SVG.
- Cor só é escrita em `src/styles/`. Os componentes usam as variáveis `--color-*`, com nome pelo uso.

## Currículo

- `src/lessons/curriculum.ts` é o único lugar com blocos, lições, ordem, nomes e endereços. Menu, bolinhas, botões e rotas saem dele.
- O `id` de uma lição é em inglês, permanente e nunca reutilizado, porque o progresso salvo depende dele. Registre cada `id` novo em `src/lessons/curriculum.test.ts` e não tire nenhum de lá.
- O `path` é em inglês e pode mudar.

## Lições

- Cada lição ensina uma ideia, nesta ordem: título técnico e objetivo, que diz o assunto; ponto de partida; explicação com visuais; "O essencial", em uma frase, com `src/ui/Essential/`.
- O conteúdo fica em `src/lessons/<Lição>/` e entra no currículo pelo campo `Content`. Sem ele, a lição mostra só o título.
- O termo técnico do título é explicado logo no começo. Os demais só aparecem depois de ensinados, salvo exceção aprovada.
- Nos desenhos, verde é vídeo e vermelho é problema, sempre com forma, ícone ou texto junto.
- Painel animado tem três partes, com separador: controle, com "Iniciar animação" e o aviso de tempo; animação; e conclusão em texto. Trocar de fase não move a animação.
- Animação usa o relógio `src/hooks/useFrameClock/`. Com `prefers-reduced-motion`, ela avança por etapas, sem nada deslizando.

## Progresso salvo

- Só `src/storage/` acessa o `localStorage`. As telas recebem o progresso pelo hook `src/app/useProgress/`.
- Tudo fica na chave `streaming-media-onboarding`, com `completedLessonIds` e `menuOpen`.
- Cada gravação relê o registro e muda só o que o gesto mudou, para uma aba não apagar o que outra salvou.

## Linear

- Workspace: `streaming-media-onboarding`
- Time: `STR` ([visão geral](https://linear.app/streaming-media-onboarding/team/STR/overview))
- Antes de ler ou criar issues, confirme que o conector do Linear está nesse workspace. Se não estiver, pare e avise.
