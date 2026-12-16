# Texto Padrão de Nota

**Menos digitação. Menos erro. O mesmo padrão em todo atendimento.**

O Texto Padrão monta a nota e a agenda do atendimento a partir de um formulário guiado: o atendente escolhe o serviço, preenche, confere e copia. Em uso em **3 lojas de Salvador**, com expansão em andamento.

> **Este repositório é a vitrine do projeto.** O código e o conteúdo operacional ficam em um repositório privado, e a ferramenta mudou de endereço. Quem usava o link antigo vê um aviso.

## Por que existe

Registrar um atendimento no padrão exige lembrar o formato, as regras e as normas de cada serviço. Isso toma tempo e gera devolução por erro de formato. O Texto Padrão transforma essas regras em um formulário que guia e confere, para o atendente gastar o tempo com o cliente.

## O que a ferramenta faz

- **Texto pronto para copiar**: nota e agenda por tipo de serviço, com prévia ao vivo.
- **Conferência automática**: campos obrigatórios, datas, documentos e avisos de regra antes de gerar.
- **Respostas padronizadas** para análises, com motivos combinados em um texto só.
- **Calculadora de refaturamento.**
- **Pendências** com prazo e lembretes cada vez mais frequentes perto do vencimento.
- **Histórico** dos textos gerados.
- **Painel de gestão**: gestores criam, revisam e publicam modelos, com versões e backup.
- **Acesso por login**, com perfis de permissão e trilha de auditoria.

## Feito com cuidado

- **Privacidade:** dados de clientes ficam no navegador do atendente e nunca são enviados a serviços externos.
- **Qualidade:** regras de negócio isoladas e cobertas por testes automatizados (unitários e de ponta a ponta, no computador e no celular).
- **Acessibilidade e conforto:** tema claro e escuro, interface própria para celular, respeito ao "reduzir movimento".
- **Processo:** mudanças entram por Pull Request, com verificação automática e aprovação do responsável antes de publicar.

## Tecnologias

JavaScript puro no navegador, Cloudflare Pages Functions, KV e D1 (SQL), testes com Node e Playwright, lint com Biome e integração contínua no GitHub Actions.

## Demonstração

`demo.html` é uma versão de vitrine com **serviços e textos inventados**: escolha do serviço, formulário com validação, texto gerado, botão de copiar e histórico. Nada do que é digitado sai do navegador.

## Sobre a página de aviso

`index.html` avisa sobre a mudança de endereço e explica como favoritar o link novo. Ela **não redireciona automaticamente**.

## Autoria

Projeto pessoal de **Caíque Lopes**, desenvolvido com apoio de IA e validado na rotina real do atendimento. Não é um produto oficial de nenhuma empresa.
