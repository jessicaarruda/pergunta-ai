# README

**Disciplina:** Intelligent Web Development  
**Aluna:** Jéssica Arruda

## Projeto

Aplicação de chat com visual inspirado no Google. O frontend envia perguntas a um servidor Node.js, que consulta o provedor escolhido na interface: OpenRouter ou GitHub Copilot.

## Processo de desenvolvimento

O desenvolvimento começou com a criação de um prompt inicial para definir o objetivo e os requisitos da aplicação. O código foi elaborado e ajustado com apoio do Copilot no VS Code. Não foram utilizados frameworks de especificação como o Spec Kit; os requisitos foram trabalhados diretamente a partir do prompt e refinados durante a implementação.

## Stack

- **Node.js** e **Express** para o servidor e a API `/api/chat`.
- **OpenAI JavaScript SDK** para chamadas compatíveis com a API de chat.
- **OpenRouter** como provedor de modelos de linguagem.
- **Microsoft Copilot SDK** para usar os modelos disponíveis na conta GitHub Copilot.
- **dotenv** para carregar configurações locais.
- **HTML, CSS e JavaScript** no frontend, servido pela pasta `public/`.

O endpoint aceita perguntas de até 500 caracteres. As chamadas ao OpenRouter limitam a saída a 400 tokens; `reasoning.effort: "none"` evita que modelos de raciocínio consumam esse limite sem produzir texto visível.

## Seleção do provedor

Use o seletor acima do campo de pergunta para escolher **OpenRouter** ou **GitHub Copilot**.

- **OpenRouter** requer `OPENROUTER_API_KEY`; o modelo é definido por `OPENROUTER_MODEL`.
- **GitHub Copilot** usa a conta Copilot autenticada no ambiente local por meio do Microsoft Copilot SDK. O SDK usa o modelo `auto` por padrão, configurável com `COPILOT_MODEL`. Para autenticar, entre na conta pelo Copilot CLI (`copilot login`). A sessão do app não habilita ferramentas de agente.


## Executar localmente

1. Instale as dependências:

   ```powershell
   npm install
   ```

2. Crie o arquivo `.env` a partir do exemplo:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Configure `OPENROUTER_API_KEY` no `.env` para usar OpenRouter. Para usar Copilot, autentique sua conta pelo Copilot CLI; essa opção não exige uma chave OpenRouter.
4. Inicie o servidor:

   ```powershell
   npm start
   ```

5. Acesse <http://localhost:3000>.

O `.env` e `node_modules` são ignorados pelo Git. Não compartilhe nem versione a chave de API.

