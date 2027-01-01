# Segurança do repositório

## Prevenção de credenciais no Git

- Não coloque tokens, senhas ou chaves privadas no código, nem mesmo em repositórios privados.
- Use variáveis de ambiente e, quando necessário, GitHub Actions Secrets. Uma aplicação estática publicada pelo GitHub Pages não consegue manter chaves privadas no navegador.
- Mantenha apenas exemplos sem credenciais reais (por exemplo, `.env.example`).
- O `.gitignore` não retira arquivos já versionados. Revise-os separadamente; não apague assets nem reescreva o histórico sem autorização.

## Verificação local (antes do commit)

Instale o [pre-commit](https://pre-commit.com/#install) e, uma vez por clone, execute na raiz do repositório:

```sh
pre-commit install
```

O hook oficial do Gitleaks (fixado na v8.30.1) verifica alterações preparadas no Git antes do commit. Para executar manualmente:

```sh
pre-commit run gitleaks
```

Se a CLI [Gitleaks](https://github.com/gitleaks/gitleaks/releases/tag/v8.30.1) estiver instalada, para auditar também o histórico de todas as referências locais:

```sh
gitleaks git --redact=100 --log-opts="--all" --no-banner .
```

## GitHub Actions

O workflow Gitleaks executa em pushes, PRs para main e por acionamento manual. Obtém o histórico completo, utiliza binário v8.30.1 com SHA-256 verificado, exige apenas leitura de conteúdo e mascara os segredos detectados. Não publica relatórios nem usa tokens adicionais.

O workflow não impede sozinho um push: configure o check como obrigatório na proteção da branch, se o plano permitir. O hook local só funciona após instalação. Não contorne falhas ou crie allowlists genéricas; investigue falsos positivos com evidências sem revelar valores.

## Caso encontre uma credencial

Não cole o valor em issues, PRs, logs ou conversas. Informe apenas o tipo, arquivo, commit e evidência mascarada. Revogue ou substitua a credencial com autorização do responsável. Não reescreva o histórico automaticamente.
