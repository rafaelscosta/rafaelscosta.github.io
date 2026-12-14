# Pedido "MELHORAR": o Claude lê o seu histórico e melhora sozinho

**Como usar:** abra o Claude Code no terminal, dentro de qualquer projeto, e cole o pedido abaixo inteiro. Ele só lê e propõe. Nada é criado ou alterado sem você aprovar.

---

```
Quero que você melhore o jeito como eu trabalho com você, a partir do nosso histórico.

1. LEIA O HISTÓRICO
Leia as minhas sessões do Claude Code dos últimos 30 dias em ~/.claude/projects/ (cada sessão é um arquivo .jsonl). Use só leitura. Se forem muitas, comece pelas mais recentes e me diga quantas leu.

2. ME MOSTRE ONDE ESTAMOS ERRANDO
- Erros que você repetiu (algo que eu tive que corrigir mais de uma vez), com 1 exemplo real de cada.
- Coisas que eu expliquei mais de uma vez (stack, regras, preferências, caminhos de pasta) e que deveriam estar no CLAUDE.md.
- Pedidos meus que geraram retrabalho por estarem vagos, e como eu deveria ter pedido.

3. ME MOSTRE O QUE EU FAÇO NA MÃO
Liste as tarefas que eu repito (mesmo tipo de pedido em dias diferentes), quantas vezes apareceram e uma estimativa de tempo por semana.

4. PROPONHA AS SKILLS
Para as 3 a 5 tarefas que mais valem a pena, proponha uma skill cada: nome em kebab-case, quando usar, o que ela faz passo a passo e qual comando eu digito. Diga também se alguma pode rodar sozinha num horário fixo.

5. ESPERE MEU OK
Me mostre tudo isso como um relatório curto e pare. Só depois que eu disser quais aprovo, crie:
- as skills aprovadas em .claude/skills/<nome>/SKILL.md;
- as regras aprovadas no CLAUDE.md do projeto.

Não apague nem altere nenhum arquivo existente sem me perguntar.
```

---

**Dica:** rode de novo uma vez por mês. O histórico novo mostra se as skills estão funcionando e o que ainda falta.
