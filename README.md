# Folhinha da Rotina: Sistema de Acompanhamento de Hábitos e Rotina Diária

A **Folhinha da Rotina** é uma aplicação web para uso pessoal que reúne o registro de hábitos por horário, o controle de sequência (*streak*), um calendário com o histórico de cada dia e gráficos de desempenho com sugestões de melhoria.

Cada pessoa instala a sua própria cópia. Os dados ficam em um banco PostgreSQL no Supabase, protegidos por login e por *Row Level Security* (RLS), de modo que cada usuário acessa apenas os próprios registros.

![Tela de hoje, com os itens separados por horário](imagens/hoje.png)

---

## 🏛️ Arquitetura do Sistema

```text
                 +---------------------------------------+
                 |   Navegador (computador ou celular)   |
                 +-------------------+-------------------+
                                     | Abre os arquivos estáticos (dist/)
                                     v
+-------------------------------------------------------------------------+
|                      Site (HTML, CSS e JavaScript)                      |
|                                                                         |
|  [Interface e Regras]                 [Acesso aos Dados]                |
|  ├── Hoje, Calendário e Rotina        ├── login.js  (sessão)            |
|  ├── Sequência, folgas e metas        ├── banco.js  (leitura, gravação) |
|  └── Gráficos e dicas (app.js)        └── supabase-js 2.120.0           |
|                                                                         |
+-------------------------------------------------------------------------+
                                     | HTTPS: login e API REST
                                     v
+-------------------------------------------------------------------------+
|                                 Supabase                                |
|                                                                         |
|  [Autenticação]                       [PostgreSQL]                      |
|  ├── E-mail e senha                   ├── Tabela registros (JSONB)      |
|  └── Token de sessão (JWT)            ├── Row Level Security por usuário|
|                                       └── Função gravar_parte (merge)   |
|                                                                         |
+-------------------------------------------------------------------------+
```

O comando `npm run build` lê o arquivo `.env` e gera a pasta `dist/`, a única que vai para a hospedagem.

---

## ✨ Funcionalidades

- **Rotina por horário:** itens divididos em manhã, tarde e noite, com quantidades, como 5 de 8 copos de água.
- **Áreas livres:** trabalho, fé, saúde, estudos e qualquer outra que você criar.
- **Sequência de dias:** meta diária ajustável e opção de folga, que não quebra a sequência.
- **Calendário:** registro de cada dia, com itens cumpridos, horários e anotações.
- **Progresso:** gráficos por dia, área e dia da semana, com dicas geradas a partir dos seus registros.
- **Exportação:** agenda (`.ics`) para alarmes no celular, backup em JSON e planilha CSV.

| Calendário | Progresso |
|---|---|
| ![Calendário do mês](imagens/calendario.png) | ![Gráficos de progresso](imagens/progresso.png) |

As imagens usam dados de exemplo.

---

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org) 18 ou mais novo (baixe a versão LTS)
- Uma conta gratuita no [Supabase](https://supabase.com), onde fica o banco de dados
- Um editor de texto, como o [VS Code](https://code.visualstudio.com)

---

## 🚀 Instalação e Execução

### 1. Baixe o projeto

Nesta página, clique em **Code > Download ZIP** e extraia em uma pasta fixa, fora de Downloads. Se você usa Git, clone o repositório.

### 2. Crie o banco no Supabase

> **Desligue a tradução automática do navegador no painel do Supabase.** Ela causa erros na página e pode alterar o código que você colar.

1. Crie uma organização, se for pedido: tipo **Personal**, plano **Free**.
2. Clique em **New project**, dê um nome, gere uma senha para o banco e guarde-a. Ela não será usada no site.
3. Se aparecer a opção **Data API**, deixe ativada.
4. Quando o projeto carregar, abra **SQL Editor**, cole todo o conteúdo de [`banco/schema.sql`](banco/schema.sql) e clique em **Run**.

O resultado esperado é `Success. No rows returned`. Se surgir um aviso de operação destrutiva, pode confirmar: o script só recria as regras de acesso e não apaga dados.

### 3. Crie seu usuário

1. Vá em **Authentication > Users > Add user > Create new user**.
2. Informe e-mail e senha e deixe **Auto Confirm User** marcado.
3. Nas configurações de **Authentication**, desative novos cadastros, para só você ter conta.

É com esse usuário que você entra no site.

### 4. Preencha o `.env`

Na pasta do projeto, faça uma cópia do arquivo `.env.example` com o nome `.env` e troque os dois valores:

```
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_KEY=sb_publishable_xxxxxxxx
```

| Valor | Onde encontrar no Supabase |
|---|---|
| `SUPABASE_URL` | Botão **Connect**, no topo do projeto. Copie só até o `.co` |
| `SUPABASE_KEY` | **Settings > API Keys**, a chave **Publishable** |

**Nunca use a chave `sb_secret_...` nem a `service_role`.** Elas ignoram as regras de acesso e dariam seus dados a qualquer visitante.

### 5. Abra o site

No terminal, dentro da pasta do projeto:

```
npm run dev
```

Se ele perguntar se pode instalar o `serve`, digite `y`. Abra o endereço que aparecer, normalmente http://localhost:3000, e entre com o usuário do passo 3.

Para conferir se está gravando, marque um item e veja se surgem linhas em **Table Editor > registros**, no Supabase.

---

## 🖥️ Atalho no Windows

```
node atalho/abrir.mjs --atalho
```

Isso cria o ícone **Folhinha da rotina** na Área de Trabalho, que abre o site sem precisar do terminal. Você pode fixá-lo na barra de tarefas. Se mudar a pasta de lugar, rode o comando de novo.

O servidor fica ligado até você desligar o PC. Para parar antes: `node atalho/abrir.mjs --parar`.

---

## 📱 Uso no Celular

O `localhost` só funciona no seu computador. Para usar em outros aparelhos, coloque o site em uma hospedagem com HTTPS:

- **Vercel, Netlify ou Cloudflare Pages:** ligue sua cópia do repositório, use `npm run build` como comando de build e `dist` como pasta de saída. Cadastre `SUPABASE_URL` e `SUPABASE_KEY` nas variáveis de ambiente.
- **Hospedagem comum:** rode `npm run build` e envie só o **conteúdo da pasta `dist/`**. Não envie o projeto inteiro, senão o `.env` fica exposto.

Depois, em **Authentication > URL Configuration**, coloque o endereço do site em **Site URL**.

---

## 🛠️ Solução de Problemas

| O que aparece | Como resolver |
|---|---|
| `npm` não é reconhecido | Instale o Node.js e feche e abra o terminal e o editor |
| Execução de scripts desabilitada (PowerShell) | Use `npm.cmd run dev` |
| `preencha SUPABASE_URL` ou `preencha SUPABASE_KEY` | O `.env` não existe, não foi salvo ou ainda tem os valores de exemplo |
| `esta é a chave SECRETA` | Troque pela que começa com `sb_publishable_` |
| "E-mail ou senha incorretos" | Use o usuário do passo 3, não a senha do banco |
| "O banco ainda não tem as tabelas" | Rode o `banco/schema.sql` no SQL Editor |
| Erro `removeChild` no painel do Supabase | Desligue a tradução do navegador e recarregue |
| Porta 3000 em uso | Feche o outro programa ou pare o `npm run dev` com Ctrl+C |
| O site parou de conectar depois de dias sem uso | No plano gratuito, o Supabase pausa projetos parados. Reative no painel; os dados continuam lá |

Mudou o `.env`? Pare o `npm run dev` com Ctrl+C e rode de novo.

---

## 🔒 Segurança e Privacidade

- Ficam no seu projeto do Supabase. Quem criou este repositório não tem acesso a eles.
- Cada usuário só lê e altera os próprios registros, por meio do Row Level Security do PostgreSQL.
- A URL e a chave publishable ficam visíveis para quem inspecionar o site. Isso é esperado: quem protege os dados são o login e as regras do banco.
- O plano gratuito não inclui backup automático. Baixe o seu em **Rotina > Backup** de vez em quando e não o guarde na pasta do projeto, para não enviá-lo ao GitHub por engano.
- Sem um SMTP próprio, o Supabase só envia e-mails, como o de recuperar senha, para membros da sua organização.

---

## 📁 Estrutura do Projeto

```text
folhinha-rotina/
├── site/                  # Código do site, sem framework
│   ├── index.html         # Estrutura das telas
│   ├── estilo.css         # Visual (cores no topo, em :root)
│   ├── app.js             # Regras, sequência, calendário e gráficos
│   ├── banco.js           # Comunicação com o Supabase
│   ├── login.js           # Entrar, criar conta e recuperar senha
│   └── vendor/            # Biblioteca supabase-js
├── banco/
│   ├── schema.sql         # Tabela, regras de acesso e funções
│   └── consultas.sql      # Consultas prontas para explorar os dados
├── atalho/
│   └── abrir.mjs          # Abre o site com um clique no Windows
├── imagens/               # Imagens deste README
├── build.js               # Lê o .env e gera a pasta dist/
├── .env.example           # Modelo de configuração
└── package.json
```

Os dados ficam na tabela `registros`, com um documento JSON por linha: `habits` (itens), `cats` (áreas), `months` (marcações do mês) e `cfg` (meta do dia).

---

## 🧰 Tecnologias

- **Front-end:** HTML, CSS e JavaScript puros
- **Banco e autenticação:** Supabase (PostgreSQL)
- **Build e servidor local:** Node.js

A pasta `site/vendor/` contém a biblioteca [supabase-js](https://github.com/supabase/supabase-js), sob licença MIT.

---

## 👤 Autor

Desenvolvido por **Victor Brosler**.
