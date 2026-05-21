# Guia de Entrega — Bem no Trabalho

Documento destinado à professora ou avaliador(a) do projeto.

---

## Opção A — Acessar online (mais simples)

Após o deploy ser realizado pelo desenvolvedor, o projeto ficará disponível em:

```
https://bem-no-trabalho.web.app
```

Não é necessário instalar nada. Basta abrir o link no navegador.

---

## Opção B — Rodar localmente

### Pré-requisitos

- [Node.js 18+](https://nodejs.org/) instalado
- Conta no [Firebase](https://firebase.google.com/) com acesso ao projeto **bem-no-trabalho**

### Passo a passo

**1. Instalar dependências**

```bash
npm install
```

**2. Configurar o Firebase**

Crie um arquivo `.env` na raiz do projeto com as credenciais abaixo (fornecidas pelo desenvolvedor):

```env
VITE_FIREBASE_API_KEY=AIzaSyDORu4aaxdLGqp0DKsyUIXXKENkR1TBKWA
VITE_FIREBASE_AUTH_DOMAIN=bem-no-trabalho.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=bem-no-trabalho
VITE_FIREBASE_STORAGE_BUCKET=bem-no-trabalho.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=322133906983
VITE_FIREBASE_APP_ID=1:322133906983:web:9cba2248f3e7bc1fa2e002
```

**3. Iniciar o servidor**

```bash
npm run dev
```

Acesse **http://localhost:5173**

---

## Contas de acesso para teste

### Admin (acesso total)

Para criar sua conta de administradora:

1. Acesse `/cadastro/vitima` → crie uma conta com e-mail e senha
2. No [Firebase Console](https://console.firebase.google.com/project/bem-no-trabalho/firestore) → Firestore → coleção `users` → encontre seu documento → edite o campo `role` de `"victim"` para `"admin"`
3. Recarregue a página — o link "Painel Admin" aparece no feed

> Você pode usar o e-mail que quiser. Sugestão: `admin@bemnotrabalho.com`

### Profissional/Produtora de Conteúdo

1. Acesse `/cadastro/profissional` e preencha o formulário
2. Faça login como admin → vá ao Painel Admin → aba **Profissionais** → clique **Aprovar**
3. A profissional agora pode criar posts no feed e gerenciar seu perfil de contato

### Vítima (usuária comum)

- Com conta: `/cadastro/vitima` → preencha nome, e-mail e senha
- Anônima: `/cadastro/vitima` → "Entrar anonimamente" → escolha um apelido

---

## O que explorar

| Área | Como acessar |
|------|-------------|
| Feed de conteúdo | `/dashboard` após login |
| Fóruns de discussão | `/forum` |
| Diretório de especialistas | `/profissionais` |
| Chat privado | Clique em "Enviar Mensagem" no card de um especialista |
| Perfil profissional | `/produtor/perfil` (conta producer/admin) |
| Painel Admin | `/admin` (conta admin) |

---

## Dados de exemplo já inseridos

O banco já contém:

**4 fóruns:**
- Assédio Moral no Trabalho (público)
- Orientação Jurídica (público)
- Discriminação e Preconceito (público)
- Apoio Emocional (privado — requer conta registrada)

**4 posts no feed:**
- 3 artigos sobre direitos trabalhistas, assédio moral e saúde mental
- 1 vídeo sobre assédio sexual no trabalho

> Para recriar os dados caso sejam apagados, execute: `npm run seed`

---

## Estrutura técnica resumida

| Tecnologia | Uso |
|-----------|-----|
| React 18 + Vite | Interface |
| Tailwind CSS | Estilização |
| Firebase Auth | Autenticação (e-mail, Google, anônimo) |
| Cloud Firestore | Banco de dados em tempo real |
| Firebase Hosting | Hospedagem da aplicação |

**Roles de usuária:**
- `victim` — acesso ao feed, fóruns públicos, diretório e chat
- `producer` — tudo acima + criar posts + perfil profissional gerenciável
- `admin` — tudo acima + painel de gestão (usuárias, aprovações, moderação)
