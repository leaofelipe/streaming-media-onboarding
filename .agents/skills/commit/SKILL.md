---
name: commit
description: Fazer stage e commit dos arquivos alterados no formato `type: description`, em inglês. Use quando o usuário pedir para commitar, fazer stage ou escrever uma mensagem de commit.
---

# Commits

- Confirme que você não está na branch `main`.
- Faça stage só dos arquivos da mudança e commit. Arquivo sem relação com a mudança fica de fora.
- Use o formato `type: description` do Conventional Commits, sem escopo.
- Escreva a mensagem de commit em inglês.

**Formato ([Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)):**

```
type: description

[corpo opcional]
```

- `type` em minúsculas: `feat`, `fix`, `docs`, `refactor`, `test`, `chore` etc.
- `description` em inglês, no imperativo, começando com letra minúscula.
- O corpo, quando houver, também é em inglês e explica o que mudou e por quê.
- A mensagem descreve a mudança e não cita a issue nem a ferramenta. `STR-2` fica de fora.

Exemplo: `fix: keep the guide on the same port`
