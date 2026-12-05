# Texto Padrão de Nota

Ferramenta web que ajuda atendentes a montar textos padronizados de notas de atendimento, com modelos por tipo de solicitação, validações automáticas e painel de gerenciamento de modelos.

> **Este repositório é apenas uma vitrine do projeto.** O código e o conteúdo operacional ficam em um repositório privado, e a ferramenta mudou de endereço. Quem usava o link antigo vê um aviso com o link novo.

## O que a ferramenta faz

- Gera textos de nota a partir de modelos por tipo de atendimento
- Valida campos antes de montar o texto
- Permite personalizar modelos com aprovação do gestor
- Mantém versionamento das mudanças

## Tecnologias

Aplicação web de página única, com desenvolvimento versionado no GitHub.

## Demonstração

`demo.html` é uma versão de vitrine com **serviços e textos inventados**, só para mostrar como o gerador funciona: escolha do serviço, formulário com validação, texto gerado, botão de copiar e histórico local. Nada do que é digitado sai do navegador.

## Sobre a página de aviso

`index.html` é uma página estática que avisa sobre a mudança de endereço e explica como favoritar o link novo. Ela **não redireciona automaticamente**.

Para publicar em outro endereço, edite o `href` dos links com `id="novo-link"` e `id="ir"` em `index.html`.
