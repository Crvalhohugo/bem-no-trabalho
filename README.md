# Bem no Trabalho

Plataforma web de apoio a mulheres vítimas de violência e assédio no trabalho. Permite acesso anônimo, publicação de conteúdo por profissionais, fóruns de discussão e chat privado com especialistas.

---

## Stack

| Camada | Tecnologia |
|--------|-----------|
| Frontend | React 18 + Vite |
| Estilização | Tailwind CSS v3 (tema customizado) |
| Auth | Firebase Authentication |
| Banco de dados | Cloud Firestore (real-time) |
| Storage | Firebase Storage |
| Roteamento | React Router v6 |
| Fontes | Inter (sans) + Dancing Script (script) via Google Fonts |

---

## Como rodar localmente

### 1. Clone o repositório e instale dependências

```bash
npm install
```

### 2. Configure as variáveis de ambiente

Copie `.env.example` para `.env` e preencha com as credenciais do seu projeto Firebase:

```bash
cp .env.example .env
```

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

### 3. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse **http://localhost:5173**

### 4. Build para produção

```bash
npm run build
```

---

## Configuração do Firebase

### Authentication — provedores a ativar

- E-mail/senha
- Google
- Anônimo

### Firestore — regras de segurança mínimas (desenvolvimento)

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;
    }
  }
}
```

### Índices compostos obrigatórios

| Coleção | Campos | Ordem |
|---------|--------|-------|
| `content_feed` | `published ASC` + `createdAt DESC` | Necessário para o Feed |
| `forums/{id}/messages` | `createdAt ASC` | Necessário para o Fórum |

> O link para criar cada índice aparece no console do navegador quando o erro ocorrer pela primeira vez.

---

## Estrutura de arquivos

```
src/
├── App.jsx                          # Raiz: BrowserRouter + AuthProvider + AppRouter
├── main.jsx                         # Entry point React
├── index.css                        # Tailwind + Google Fonts + classes de componente
│
├── firebase/
│   └── firebaseConfig.js            # Init Firebase, exporta: auth, db, storage
│
├── contexts/
│   └── AuthContext.jsx              # Contexto global de autenticação
│
├── utils/
│   ├── roles.js                     # Constantes: ROLES.VICTIM | PRODUCER | ADMIN
│   └── helpers.js                   # Funções utilitárias (ver seção abaixo)
│
├── routes/
│   └── AppRouter.jsx                # Todas as rotas + guards de acesso
│
├── components/
│   ├── layout/
│   │   └── AuthLayout.jsx           # Wrapper das páginas de auth (logo + card)
│   ├── shared/
│   │   └── RoleGuard.jsx            # Guard de rota por role
│   ├── ui/
│   │   └── Toggle.jsx               # Switch reutilizável (acessível)
│   ├── feed/
│   │   ├── PostCard.jsx             # Card de artigo ou vídeo no feed
│   │   └── CreatePost.jsx           # Formulário de criação de post (produtor/admin)
│   ├── forum/
│   │   ├── ForumCard.jsx            # Card de sala de fórum na listagem
│   │   └── MessageBubble.jsx        # Bolha de mensagem do chat do fórum
│   └── professionals/
│       └── ProfessionalCard.jsx     # Card de especialista no diretório
│
└── pages/
    ├── Home.jsx                     # Página pública de entrada
    ├── FeedPage.jsx                 # Feed principal (timeline de conteúdo)
    ├── ForumsListPage.jsx           # Listagem de salas de fórum
    ├── ForumRoomPage.jsx            # Sala de chat do fórum (real-time)
    ├── ProfessionalsDirectoryPage.jsx  # Diretório de especialistas
    ├── PrivateChatPage.jsx          # Chat privado 1-a-1 com especialista
    ├── auth/
    │   ├── LoginPage.jsx            # Login (e-mail, Google, link anônimo)
    │   ├── RegisterVictimPage.jsx   # Cadastro de vítima (conta ou anônimo)
    │   └── RegisterProfessionalPage.jsx  # Cadastro de profissional
    ├── producer/
    │   ├── Dashboard.jsx            # Placeholder da área do produtor
    │   └── ProfessionalProfilePage.jsx  # Perfil + configurações de contato
    └── admin/
        ├── Dashboard.jsx            # Placeholder (não usado)
        └── AdminDashboardPage.jsx   # Painel admin completo (3 abas)
```

---

## Roles e permissões

| Role | Valor | Acesso |
|------|-------|--------|
| Vítima | `victim` | Feed, fóruns públicos, diretório, chat privado |
| Profissional | `producer` | Tudo acima + criar posts no feed + perfil profissional |
| Admin | `admin` | Tudo acima + painel administrativo |

Usuárias anônimas têm role `victim` e acesso ao feed e fóruns públicos. Fóruns privados exigem conta registrada.

---

## Rotas

| Path | Guard | Componente |
|------|-------|-----------|
| `/` | — (pública) | `Home` |
| `/entrar` | GuestRoute | `LoginPage` |
| `/cadastro/vitima` | GuestRoute | `RegisterVictimPage` |
| `/cadastro/profissional` | GuestRoute | `RegisterProfessionalPage` |
| `/dashboard` | AuthRoute | `FeedPage` |
| `/forum` | AuthRoute | `ForumsListPage` |
| `/forum/:forumId` | AuthRoute | `ForumRoomPage` |
| `/profissionais` | AuthRoute | `ProfessionalsDirectoryPage` |
| `/chat/:professionalId` | AuthRoute | `PrivateChatPage` |
| `/produtor/perfil` | RoleGuard (producer, admin) | `ProfessionalProfilePage` |
| `/produtor/*` | RoleGuard (producer, admin) | `ProducerDashboard` |
| `/admin/*` | RoleGuard (admin) | `AdminDashboardPage` |

**GuestRoute** — redireciona para `/dashboard` se já houver sessão ativa (inclusive anônima).  
**AuthRoute** — redireciona para `/entrar` se não houver sessão.  
**RoleGuard** — redireciona para `/dashboard` se role não estiver na lista permitida.

---

## Coleções Firestore

### `users/{uid}`

```
displayName:        string
email:              string
role:               "victim" | "producer" | "admin"
isAnonymous:        boolean
pseudonym?:         string          # apenas usuárias anônimas
createdAt:          Timestamp

# apenas producers
status:             "pending" | "approved" | "banned"
council:            string          # OAB, CRP, CRM, etc.
registration:       string
specialty:          string
bio:                string (máx 400)
document:           string          # CPF ou CNPJ mascarado
profileComplete:    boolean
allowDirectContact: boolean
showEmail:          boolean
showWhatsapp:       boolean
whatsapp:           string
showLinkedin:       boolean
linkedin:           string
```

### `content_feed/{postId}`

```
type:           "article" | "video"
title:          string
body?:          string          # artigos
videoUrl?:      string          # vídeos (URL original)
embedUrl?:      string          # URL de embed (YouTube/Vimeo)
tags:           string[]
published:      boolean
authorId:       string
authorName:     string
authorSpecialty?: string
authorCouncil?: string
createdAt:      Timestamp
```

> Índice composto necessário: `published ASC + createdAt DESC`

### `forums/{forumId}`

```
title:          string
description:    string
isPrivate:      boolean
createdAt:      Timestamp
lastMessage?:   string
lastMessageAt?: Timestamp
messageCount:   number
```

### `forums/{forumId}/messages/{msgId}`

```
text:         string
authorId:     string
authorName:   string
authorRole:   string
createdAt:    Timestamp
```

### `private_chats/{chatId}`

`chatId` é determinístico: `[uid1, uid2].sort().join('__')`

```
participants:      string[]        # [uid1, uid2]
participantNames:  { uid: name }
participantRoles:  { uid: role }
createdAt:         Timestamp
lastMessage?:      string
lastMessageAt?:    Timestamp
```

### `private_chats/{chatId}/messages/{msgId}`

```
text:        string
senderId:    string
senderName:  string
senderRole:  string
createdAt:   Timestamp
```

---

## Módulos — descrição funcional

### Auth (`src/contexts/AuthContext.jsx`)

Provê um contexto global com:

| Método / flag | Descrição |
|---------------|-----------|
| `loginWithEmail(email, pass)` | Login com e-mail e senha |
| `loginWithGoogle()` | Login com popup Google |
| `loginAnonymously()` | Sessão anônima Firebase (sem Firestore) |
| `registerAnonymous(pseudonym)` | Cria sessão anônima + doc no Firestore com pseudônimo |
| `registerWithEmail(email, pass, name, role, extra)` | Cadastro + cria doc `users/{uid}` |
| `logout()` | Encerra sessão |
| `reloadUserDoc()` | Recarrega doc do Firestore |
| `currentUser` | Objeto Firebase Auth |
| `userDoc` | Documento Firestore do usuário |
| `userRole` | Role atual |
| `isAnonymous` | `true` se sessão anônima |
| `loading` | `true` enquanto resolve sessão inicial |

### Feed (`src/pages/FeedPage.jsx`)

- `onSnapshot` na coleção `content_feed` (publicados, ordenados por data, limite 30)
- Skeleton loader durante carregamento
- Fallback de erro para índice composto não criado (`failed-precondition`)
- Produtor/admin vê bloco `CreatePost` no topo
- Admin vê link "Painel Admin →"
- Usuária anônima vê aviso de anonimato

### CreatePost (`src/components/feed/CreatePost.jsx`)

- Colapsável; duas abas: Artigo e Vídeo
- Artigo: título + corpo (textarea)
- Vídeo: título + URL (YouTube ou Vimeo) → gera `embedUrl` via `getVideoEmbed()`
- Publicação via `addDoc` na coleção `content_feed`

### PostCard (`src/components/feed/PostCard.jsx`)

- `ArticleCard`: expansível para textos longos
- `VideoCard`: iframe embed ou link externo como fallback
- `AuthorHeader`: avatar de iniciais, nome, conselho·especialidade, tempo relativo
- `TagList`: pills de tags

### Fórum (`src/pages/ForumRoomPage.jsx`)

- Layout `h-screen flex-col` (header fixo + mensagens rolar + input fixo)
- Verificação de acesso: fórum privado + usuária anônima → redirect para `/forum`
- `onSnapshot` em `forums/{id}/messages` ordenado por `createdAt asc`, limite 150
- Envio com Enter (Shift+Enter = nova linha)
- Textarea com auto-resize via `scrollHeight`
- `updateDoc` no doc do fórum: `lastMessage`, `lastMessageAt`, `increment(1)` em `messageCount`
- `MessageBubble` diferencia próprias mensagens, especialistas e outras usuárias

### Diretório de Especialistas (`src/pages/ProfessionalsDirectoryPage.jsx`)

- `onSnapshot` em `users where role == 'producer'`
- Filtro client-side por texto livre + conselho profissional (pills)
- `ProfessionalCard` mostra botão "Enviar Mensagem" apenas se `allowDirectContact === true`

### Chat Privado (`src/pages/PrivateChatPage.jsx`)

- ID de chat determinístico: `getChatId(uid1, uid2)` = `[uid1,uid2].sort().join('__')`
- `setDoc` idempotente para criar ou reabrir chat
- Sidebar "Minhas Conversas" com todos os chats ativos do usuário (sem `orderBy` para evitar índice; ordenação client-side)
- Layout desktop: aside fixo de 288px + área de chat flexível
- Layout mobile: botão hamburguer → drawer overlay
- Bloco informativo se profissional desativou contato direto

### Perfil do Profissional (`src/pages/producer/ProfessionalProfilePage.jsx`)

- Edição inline de nome, especialidade e bio
- Toggles de contato (`allowDirectContact`, `showEmail`, `showWhatsapp`, `showLinkedin`) com `updateDoc` imediato
- Campos de WhatsApp e LinkedIn salvos no `onBlur`
- Dados profissionais (conselho, registro, CPF/CNPJ) somente leitura

### Painel Admin (`src/pages/admin/AdminDashboardPage.jsx`)

**Aba Usuárias**
- `onSnapshot` em `users` (limite 200)
- Busca por nome, pseudônimo ou e-mail (client-side)
- Exibe `RoleBadge` + `StatusBadge` (para profissionais)

**Aba Profissionais**
- `onSnapshot` em `users where role == 'producer'`
- Ordenação: pendentes primeiro, depois aprovados, depois banidos
- Botões Aprovar / Banir / Reverter para Pendente com `updateDoc({ status })`

**Aba Moderação**
- `onSnapshot` em `forums` (lista de salas)
- Acordeão: expandir sala carrega `onSnapshot` em `forums/{id}/messages` (desc, limite 50)
- Botão "Apagar" por mensagem: `deleteDoc` + `updateDoc({ messageCount: increment(-1) })`

---

## Utilitários (`src/utils/helpers.js`)

| Função | Descrição |
|--------|-----------|
| `maskCPFCNPJ(value)` | Aplica máscara de CPF ou CNPJ conforme tamanho digitado |
| `maskPhone(value)` | Aplica máscara de telefone brasileiro |
| `translateFirebaseError(code)` | Converte código de erro Firebase para mensagem em PT-BR |
| `getVideoEmbed(url)` | Converte URL do YouTube/Vimeo para URL de embed |
| `getInitials(name)` | Extrai até 2 iniciais de um nome para avatar |
| `timeAgo(timestamp)` | Retorna tempo relativo em PT-BR (ex: "há 3 horas") |
| `getChatId(uid1, uid2)` | Gera ID determinístico de chat: `[uid1,uid2].sort().join('__')` |

---

## Paleta de cores (Tailwind)

| Token | Hex | Uso |
|-------|-----|-----|
| `verde` | `#1E6D5B` | Cor primária — botões, textos de destaque, bordas ativas |
| `verde-dark` | `#175448` | Hover de botões primários |
| `menta` | `#A2D0CB` | Bordas, separadores |
| `menta-light` | `#D4EDE9` | Fundos de cards, skeletons |
| `menta-xlight` | `#EBF7F5` | Fundos levíssimos, hover de items |
| `coral` | `#E88B78` | Cor de acento — alertas, badges de especialista |
| `coral-dark` | `#D46E58` | Hover em elementos coral |
| `coral-light` | `#F5C5BA` | Fundos de alertas de erro |
| `creme` | `#FAF7F1` | Background de todas as páginas |
| `creme-dark` | `#F0EBE2` | Background de seções secundárias |

---

## Classes CSS globais (`src/index.css`)

| Classe | Descrição |
|--------|-----------|
| `.input-field` | Input padrão (borda cinza, foco verde) |
| `.input-error` | Variante de input com estado de erro (borda coral) |
| `.label` | `<label>` padrão (cinza escuro, peso médio) |
| `.btn-primary` | Botão preenchido verde (largura total) |
| `.btn-secondary` | Botão com borda verde |
| `.btn-ghost` | Botão fundo menta claro |
| `.alert-error` | Caixa de alerta de erro (fundo coral) |
| `.alert-success` | Caixa de alerta de sucesso (fundo menta) |

---

## Decisões técnicas relevantes

**ID de chat determinístico**  
Ao ordenar os UIDs dos dois participantes antes de uni-los (`sort().join('__')`), o mesmo par de usuárias sempre gera o mesmo documento no Firestore, independente de quem iniciou a conversa. Evita duplicatas sem precisar de transações.

**Evitar índices compostos no Firestore**  
Queries com `array-contains + orderBy` e `where + orderBy` exigem índices compostos que precisam ser criados manualmente no Console. Em dois casos (sidebar de conversas e sala de fórum) optamos por remover o `orderBy` da query e ordenar o array client-side após receber os dados.

**Auto-resize do textarea**  
A propriedade CSS experimental `field-sizing: content` não tem suporte estável. Usamos `scrollHeight` via JavaScript no evento `input` para ajustar a altura dinamicamente.

**Usuárias anônimas**  
Firebase Auth anônimo cria um `uid` mas não armazena nenhum dado no Firestore. O fluxo `registerAnonymous(pseudonym)` cria o doc `users/{uid}` com `{ pseudonym, role: 'victim', isAnonymous: true }`, permitindo que pseudônimos apareçam nos chats sem expor identidade.

**Produtores precisam de aprovação admin**  
No cadastro de profissional, o campo `status: 'pending'` é gravado junto. O conteúdo aparece no feed independentemente do status (a moderação é de responsabilidade do admin), mas o campo permite fluxos futuros de restrição de acesso por status.
