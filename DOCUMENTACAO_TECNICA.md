# Documentação Técnica — Bem no Trabalho

---

## 1. Visão Geral do Projeto

**Bem no Trabalho** é uma plataforma web desenvolvida para apoiar mulheres vítimas de violência e assédio no ambiente de trabalho. O sistema oferece um espaço seguro para busca de informações, troca de experiências em fóruns e conexão direta com especialistas (advogadas, psicólogas, assistentes sociais).

### Problema que resolve

Mulheres em situação de assédio ou violência no trabalho frequentemente enfrentam dois obstáculos: falta de informação sobre seus direitos e medo de se identificar ao buscar ajuda. A plataforma resolve isso com:

- **Acesso anônimo** — a usuária pode interagir usando apenas um apelido, sem fornecer nome real, CPF ou e-mail
- **Conteúdo especializado** — profissionais publicam artigos e vídeos sobre direitos e bem-estar
- **Comunidade** — fóruns de discussão com salas públicas e privadas
- **Contato direto** — chat privado com especialistas que optaram por receber mensagens

---

## 2. Arquitetura Geral

```
┌─────────────────────────────────────────────────────┐
│                   NAVEGADOR (Browser)               │
│                                                     │
│   React 18 + Vite                                   │
│   ├── Roteamento: React Router v6                   │
│   ├── Estilização: Tailwind CSS v3                  │
│   └── Estado global: React Context API             │
└───────────────────┬─────────────────────────────────┘
                    │ HTTPS
┌───────────────────▼─────────────────────────────────┐
│              FIREBASE (Google Cloud)                │
│                                                     │
│   ├── Authentication  → gerencia identidade        │
│   ├── Cloud Firestore → banco de dados NoSQL       │
│   └── Hosting         → CDN para o build estático │
└─────────────────────────────────────────────────────┘
```

**Não existe um servidor backend separado.** Toda a lógica de negócio roda no frontend (React), que se comunica diretamente com os serviços Firebase. Esse modelo é chamado de **BFF (Backend-for-Frontend)** ou arquitetura **serverless**.

---

## 3. Stack Tecnológica

### 3.1 React 18

**O que é:** biblioteca JavaScript para construir interfaces de usuário com componentes reutilizáveis.

**Como é usado aqui:** toda a interface (páginas, formulários, listas, chats) é construída como componentes React. Cada componente é uma função JavaScript que retorna HTML (via JSX).

**Conceitos utilizados:**
- `useState` — gerencia estado local de um componente (ex.: valor de um input, se um modal está aberto)
- `useEffect` — executa código quando o componente monta ou quando dados mudam (ex.: iniciar listener do Firestore)
- `useCallback` — memoiza funções para evitar recriações desnecessárias
- `useRef` — referência a elementos do DOM (ex.: rolar para o fim do chat)
- `useContext` — consome o contexto global de autenticação

### 3.2 Vite

**O que é:** ferramenta de build moderna que substitui o Create React App.

**Por que foi escolhido:** mais rápido que webpack tradicional, com Hot Module Replacement (HMR) instantâneo — alterações no código aparecem no navegador sem recarregar a página.

**Como é usado:** `npm run dev` inicia o servidor de desenvolvimento; `npm run build` gera o pacote otimizado em `/dist` pronto para produção.

### 3.3 Tailwind CSS v3

**O que é:** framework de CSS utilitário — em vez de escrever classes CSS customizadas, usam-se classes pré-definidas diretamente no HTML/JSX.

**Exemplo prático:**
```jsx
// Sem Tailwind (CSS separado)
<button class="btn-enviar">Enviar</button>

// Com Tailwind (tudo inline)
<button className="px-4 py-2 bg-verde text-white rounded-xl font-semibold">
  Enviar
</button>
```

**Paleta customizada criada para o projeto** (em `tailwind.config.js`):

| Token | Cor (HEX) | Uso |
|-------|-----------|-----|
| `verde` | `#1E6D5B` | Botões primários, títulos, bordas ativas |
| `menta` | `#A2D0CB` | Bordas suaves, separadores |
| `menta-light` | `#D4EDE9` | Fundos de cards, skeletons de loading |
| `menta-xlight` | `#EBF7F5` | Fundos levíssimos, itens hover |
| `coral` | `#E88B78` | Destaques, alertas, badge de especialista |
| `creme` | `#FAF7F1` | Background de todas as páginas |

**Classes globais reutilizáveis** (definidas em `src/index.css`):
```css
.input-field   /* campo de formulário padrão */
.btn-primary   /* botão verde preenchido */
.btn-secondary /* botão com borda verde */
.btn-ghost     /* botão fundo menta */
.alert-error   /* caixa de erro (fundo coral) */
.alert-success /* caixa de sucesso (fundo menta) */
```

### 3.4 React Router v6

**O que é:** biblioteca de roteamento para Single Page Applications (SPA).

**SPA explicado:** em vez de o servidor entregar uma página HTML diferente para cada URL, o React carrega uma única página e troca apenas os componentes exibidos com base na URL. A navegação é instantânea.

**Rotas do projeto:**
```
/                          → Página inicial pública
/entrar                    → Login
/cadastro/vitima           → Cadastro de usuária
/cadastro/profissional     → Cadastro de profissional
/dashboard                 → Feed principal (exige login)
/forum                     → Lista de fóruns (exige login)
/forum/:forumId            → Sala de fórum específica
/profissionais             → Diretório de especialistas
/chat/:professionalId      → Chat privado com especialista
/produtor/perfil           → Perfil do profissional
/admin                     → Painel administrativo
```

### 3.5 Firebase Authentication

**O que é:** serviço do Google que gerencia identidade de usuários.

**Provedores configurados:**

| Provedor | Quando é usado |
|----------|---------------|
| E-mail/senha | Cadastro padrão de vítimas e profissionais |
| Google | Login social com conta Google |
| Anônimo | Acesso sem cadastro (só com apelido) |

**Como funciona o login anônimo:**
O Firebase cria uma conta temporária com um `uid` único. A aplicação então salva um documento no Firestore com o apelido escolhido. Essa conta existe apenas no dispositivo — se a usuária limpar o cache, perde o acesso.

**Fluxo de sessão:**
```
App inicia
  └── onAuthStateChanged (listener permanente)
        ├── usuária logada → carrega doc do Firestore → define role
        └── sem sessão     → redireciona para /entrar
```

### 3.6 Cloud Firestore

**O que é:** banco de dados NoSQL orientado a documentos, em tempo real, da Google.

**NoSQL explicado:** diferente de bancos relacionais (MySQL, PostgreSQL) onde dados ficam em tabelas com linhas e colunas, o Firestore organiza os dados em **coleções** (pastas) e **documentos** (arquivos JSON).

**Diferencial: tempo real.** Com `onSnapshot`, a aplicação "escuta" mudanças no banco. Quando um usuário envia uma mensagem, o Firestore notifica automaticamente todos os outros usuários que estão ouvindo aquela coleção — sem precisar fazer polling (verificação periódica).

**Exemplo de onSnapshot:**
```js
// Inicia a escuta
const unsub = onSnapshot(query(collection(db, 'forums/sala-1/messages')), (snapshot) => {
  const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  setMessages(msgs); // atualiza a tela automaticamente
});

// Para a escuta quando o componente desmonta
return unsub;
```

### 3.7 Firebase Hosting

**O que é:** CDN (rede de entrega de conteúdo) para hospedar aplicações web estáticas.

**Como funciona:**
1. `npm run build` gera a pasta `/dist` com HTML, CSS e JavaScript otimizados
2. `firebase deploy` envia essa pasta para os servidores do Google
3. O site fica disponível globalmente em `https://bem-no-trabalho.web.app`

**SPA Rewrite:** o arquivo `firebase.json` configura um redirecionamento especial — qualquer URL desconhecida serve o `index.html`, permitindo que o React Router funcione corretamente em produção.

---

## 4. Estrutura de Arquivos

```
bem-no-trabalho/
│
├── public/                    # Arquivos estáticos (favicon, etc.)
├── dist/                      # Build de produção (gerado pelo Vite)
├── scripts/
│   └── seed.mjs               # Script para popular banco com dados de exemplo
│
└── src/
    ├── App.jsx                 # Raiz: configura BrowserRouter + AuthProvider
    ├── main.jsx                # Entry point que monta o React no DOM
    ├── index.css               # Tailwind + Google Fonts + classes globais
    │
    ├── firebase/
    │   └── firebaseConfig.js   # Inicializa o Firebase com variáveis de ambiente
    │
    ├── contexts/
    │   └── AuthContext.jsx     # Estado global de autenticação (usuária, role, métodos)
    │
    ├── utils/
    │   ├── roles.js            # Constantes de role: VICTIM, PRODUCER, ADMIN
    │   └── helpers.js          # Funções utilitárias puras
    │
    ├── routes/
    │   └── AppRouter.jsx       # Todas as rotas + guards de acesso
    │
    ├── components/             # Componentes reutilizáveis
    │   ├── layout/
    │   │   └── AuthLayout.jsx  # Wrapper das páginas de autenticação
    │   ├── shared/
    │   │   └── RoleGuard.jsx   # Proteção de rota por role
    │   ├── ui/
    │   │   └── Toggle.jsx      # Componente switch/toggle reutilizável
    │   ├── feed/
    │   │   ├── PostCard.jsx    # Card de post (artigo ou vídeo)
    │   │   └── CreatePost.jsx  # Formulário de criação de post
    │   ├── forum/
    │   │   ├── ForumCard.jsx   # Card de sala na listagem
    │   │   └── MessageBubble.jsx # Bolha de mensagem do chat
    │   └── professionals/
    │       └── ProfessionalCard.jsx # Card de especialista
    │
    └── pages/                  # Uma página por rota
        ├── Home.jsx
        ├── FeedPage.jsx
        ├── ForumsListPage.jsx
        ├── ForumRoomPage.jsx
        ├── ProfessionalsDirectoryPage.jsx
        ├── PrivateChatPage.jsx
        ├── auth/
        │   ├── LoginPage.jsx
        │   ├── RegisterVictimPage.jsx
        │   └── RegisterProfessionalPage.jsx
        ├── producer/
        │   └── ProfessionalProfilePage.jsx
        └── admin/
            └── AdminDashboardPage.jsx
```

---

## 5. O "Backend" — Firebase como serviço

Não existe um servidor Node.js, Python ou qualquer backend customizado. O Firebase substitui isso com três serviços gerenciados:

### 5.1 Modelo de dados (Coleções Firestore)

#### Coleção `users`
Armazena o perfil de todos os usuários. O ID do documento é o mesmo `uid` do Firebase Auth.

```json
{
  "uid": "abc123",
  "displayName": "Maria",
  "email": "maria@email.com",
  "role": "victim",           // "victim" | "producer" | "admin"
  "isAnonymous": false,
  "pseudonym": null,          // preenchido apenas para anônimas
  "createdAt": "Timestamp",

  // Apenas para role = "producer"
  "status": "approved",       // "pending" | "approved" | "banned"
  "council": "OAB",
  "registration": "OAB/SP 123.456",
  "specialty": "Direito Trabalhista",
  "bio": "Texto do perfil...",
  "allowDirectContact": true,
  "showEmail": false,
  "showWhatsapp": true,
  "whatsapp": "11999990000"
}
```

#### Coleção `content_feed`
Posts publicados no feed principal.

```json
{
  "type": "article",          // "article" | "video"
  "title": "Título do post",
  "body": "Texto completo...",
  "videoUrl": null,           // URL original (para vídeos)
  "embedUrl": null,           // URL de embed YouTube/Vimeo
  "tags": ["assédio", "CLT"],
  "published": true,
  "authorId": "uid-do-autor",
  "authorName": "Dra. Ana Lima",
  "authorSpecialty": "Direito Trabalhista",
  "authorCouncil": "OAB",
  "createdAt": "Timestamp"
}
```

> **Índice composto necessário:** Para filtrar `published == true` e ordenar por `createdAt desc` ao mesmo tempo, o Firestore exige um índice composto. Sem ele, a query falha com erro `failed-precondition`.

#### Coleção `forums`
Salas de discussão.

```json
{
  "title": "Assédio Moral no Trabalho",
  "description": "Descrição da sala...",
  "isPrivate": false,
  "messageCount": 47,
  "lastMessage": "Obrigada pelo apoio!",
  "lastMessageAt": "Timestamp",
  "createdAt": "Timestamp"
}
```

#### Subcoleção `forums/{forumId}/messages`
Mensagens de cada fórum. É uma **subcoleção** — o Firestore permite documentos dentro de documentos.

```json
{
  "text": "Mensagem da usuária...",
  "authorId": "uid",
  "authorName": "Lua",
  "authorRole": "victim",
  "createdAt": "Timestamp"
}
```

#### Coleção `private_chats`
Conversas privadas entre uma usuária e uma especialista.

**ID do documento é determinístico:** gerado pela função `getChatId(uid1, uid2)` que ordena os dois UIDs alfabeticamente e os une com `__`. Isso garante que o mesmo par de usuárias sempre usa o mesmo documento, independente de quem iniciou a conversa.

```js
// helpers.js
export const getChatId = (uid1, uid2) => [uid1, uid2].sort().join('__');
// Exemplo: "abc123__xyz789" (sempre o mesmo, independente da ordem)
```

```json
{
  "participants": ["uid1", "uid2"],
  "participantNames": { "uid1": "Maria", "uid2": "Dra. Ana" },
  "participantRoles": { "uid1": "victim", "uid2": "producer" },
  "lastMessage": "Obrigada!",
  "lastMessageAt": "Timestamp",
  "createdAt": "Timestamp"
}
```

#### Subcoleção `private_chats/{chatId}/messages`
```json
{
  "text": "Mensagem...",
  "senderId": "uid",
  "senderName": "Maria",
  "senderRole": "victim",
  "createdAt": "Timestamp"
}
```

### 5.2 Regras de segurança

Em desenvolvimento, o Firestore está em modo de teste (leitura/escrita livre para qualquer usuária autenticada). Em produção, seriam necessárias regras mais restritivas como:

```js
// Exemplo de regra mais segura
match /users/{userId} {
  allow read: if request.auth != null;
  allow write: if request.auth.uid == userId; // só a própria usuária edita seu perfil
}
```

---

## 6. O Frontend em detalhe

### 6.1 Contexto de Autenticação (`AuthContext.jsx`)

O padrão **Context API** do React resolve o problema de "prop drilling" — passar dados (como o usuário logado) de componente em componente até chegar onde é necessário. Com Context, qualquer componente da árvore acessa os dados diretamente.

**O que o AuthContext disponibiliza:**

```js
// Dados
currentUser    // objeto Firebase Auth (uid, email, isAnonymous)
userDoc        // documento Firestore do usuário (nome, role, bio...)
userRole       // "victim" | "producer" | "admin"
loading        // true enquanto resolve a sessão inicial

// Flags de conveniência
isAnonymous    // true para sessões anônimas
isAuthenticated // true para sessões com e-mail (não anônimas)

// Métodos de autenticação
loginWithEmail(email, senha)
loginWithGoogle()
registerAnonymous(pseudonimo)  // cria sessão anônima + doc no Firestore
registerWithEmail(email, senha, nome, role, dadosExtras)
logout()
reloadUserDoc()  // recarrega dados do Firestore após edição de perfil
```

**Ciclo de vida da sessão:**
```
onAuthStateChanged (listener permanente)
  │
  ├── Firebase retorna usuária logada
  │     └── loadUserDoc(firebaseUser)
  │           ├── busca doc em users/{uid}
  │           ├── se não existe → cria (primeiro login Google)
  │           └── define userDoc e userRole
  │
  └── Firebase retorna null (sem sessão)
        └── limpa userDoc e userRole → tela de login
```

### 6.2 Sistema de Guardas de Rota

Três componentes protegem as rotas:

**GuestRoute** — redireciona para `/dashboard` se já existe sessão ativa:
```jsx
// Se usuária já está logada e tenta acessar /entrar → manda para /dashboard
function GuestRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (currentUser) return <Navigate to="/dashboard" replace />;
  return children;
}
```

**AuthRoute** — redireciona para `/entrar` se não há sessão:
```jsx
// Protege páginas que exigem qualquer tipo de login (inclusive anônimo)
function AuthRoute({ children }) {
  const { currentUser, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!currentUser) return <Navigate to="/entrar" replace />;
  return children;
}
```

**RoleGuard** — protege por role específica:
```jsx
// Só admin acessa /admin
<RoleGuard allowedRoles={['admin']} redirectTo="/dashboard">
  <AdminDashboardPage />
</RoleGuard>
```

### 6.3 Feed de Conteúdo (`FeedPage.jsx` + `PostCard.jsx`)

**Como os dados chegam em tempo real:**
```js
useEffect(() => {
  const q = query(
    collection(db, 'content_feed'),
    where('published', '==', true),  // só posts publicados
    orderBy('createdAt', 'desc'),     // mais recentes primeiro
    limit(30)                         // máximo 30 posts
  );

  // onSnapshot inicia a escuta — quando banco muda, setPosts é chamado
  const unsub = onSnapshot(q, (snapshot) => {
    setPosts(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    setLoading(false);
  });

  return unsub; // para a escuta quando componente desmonta
}, []);
```

**PostCard** renderiza dois tipos de card:
- `ArticleCard` — texto expansível com botão "Ler mais" para textos longos
- `VideoCard` — iframe do YouTube/Vimeo ou link externo como fallback

**CreatePost** (visível apenas para `producer` e `admin`):
- Formulário colapsável com duas abas: Artigo e Vídeo
- Valida URL de vídeo antes de publicar
- Converte URL do YouTube/Vimeo para URL de embed usando regex:
  ```js
  // helpers.js — extrai o ID do vídeo e monta a URL de embed
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  if (yt) return `https://www.youtube.com/embed/${yt[1]}`;
  ```

### 6.4 Fóruns em Tempo Real (`ForumRoomPage.jsx`)

**Layout do chat** usa flexbox com altura de tela total:
```
┌────────────────────┐  ← Header fixo (sticky)
│ ← Fórum / Nome    │
├────────────────────┤
│                    │  ← flex-1 overflow-y-auto
│    Mensagens       │     (área rola; header e input ficam fixos)
│                    │
├────────────────────┤
│ [Digite aqui  ] ▶  │  ← shrink-0 (não encolhe)
└────────────────────┘
```

**Auto-scroll para a última mensagem:**
```js
const bottomRef = useRef(null);
// Quando mensagens mudam, rola para o fim
useEffect(() => {
  bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
}, [messages]);
// No JSX: <div ref={bottomRef} /> no final da lista
```

**Textarea que cresce automaticamente:**
```js
const handleInput = (e) => {
  e.target.style.height = 'auto'; // reseta
  e.target.style.height = e.target.scrollHeight + 'px'; // ajusta ao conteúdo
};
```

**Envio com Enter / nova linha com Shift+Enter:**
```js
const handleKeyDown = (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault(); // evita quebra de linha
    sendMessage();
  }
};
```

**Ao enviar mensagem, atualiza o documento do fórum:**
```js
await addDoc(collection(db, `forums/${forumId}/messages`), { text, authorId, ... });
await updateDoc(doc(db, 'forums', forumId), {
  lastMessage: text,
  lastMessageAt: serverTimestamp(),
  messageCount: increment(1),  // incremento atômico — seguro para múltiplos usuários simultâneos
});
```

**MessageBubble** diferencia visualmente três tipos:
- Mensagem própria → bolha verde, alinhada à direita
- Mensagem de especialista → bolha menta com borda verde + badge ⭐
- Mensagem de outra usuária → bolha branca, alinhada à esquerda

**ForumCard** tem lógica de bloqueio para anônimas:
```js
const locked = forum.isPrivate && isAnonymous;
// Se locked: card opaco, sem link, mostra "Crie uma conta"
// Se não locked: card é um <Link> clicável
```

### 6.5 Chat Privado (`PrivateChatPage.jsx`)

**Problema:** como garantir que o mesmo par de usuárias sempre usa o mesmo documento no Firestore, independente de quem iniciou a conversa?

**Solução — ID determinístico:**
```js
export const getChatId = (uid1, uid2) => [uid1, uid2].sort().join('__');

// Ana (uid: "aaa") e Maria (uid: "zzz"):
getChatId("aaa", "zzz") // "aaa__zzz"
getChatId("zzz", "aaa") // "aaa__zzz" — sempre o mesmo!
```

**Criação idempotente do chat** — `setDoc` com `merge: false` só cria se não existir:
```js
const chatRef = doc(db, 'private_chats', chatId);
const snap = await getDoc(chatRef);
if (!snap.exists()) {
  await setDoc(chatRef, { participants: [uid1, uid2], participantNames: {...}, ... });
}
```

**Sidebar "Minhas Conversas"** — query sem `orderBy` para evitar índice composto:
```js
// Busca todos os chats onde o usuário atual participa
const q = query(
  collection(db, 'private_chats'),
  where('participants', 'array-contains', currentUser.uid)
  // SEM orderBy — ordenamos client-side para evitar índice composto
);

// Após receber, ordena por lastMessageAt
conversations.sort((a, b) =>
  (b.lastMessageAt?.toMillis() ?? 0) - (a.lastMessageAt?.toMillis() ?? 0)
);
```

**Layout responsivo:**
- Desktop (≥ 1024px): sidebar fixa de 288px + área de chat flexível
- Mobile: botão hamburguer abre drawer overlay com a lista de conversas

### 6.6 Diretório de Especialistas (`ProfessionalsDirectoryPage.jsx`)

**Filtro client-side** — busca e filtro por conselho são feitos no array já carregado, sem novas queries ao banco:

```js
const filtered = professionals.filter((p) => {
  // Verifica filtro de conselho
  const matchesCouncil = activeCouncil === 'Todos' || p.council === activeCouncil;
  if (!matchesCouncil) return false;

  // Verifica busca por texto
  const q = search.toLowerCase();
  return (
    p.displayName?.toLowerCase().includes(q) ||
    p.specialty?.toLowerCase().includes(q) ||
    p.bio?.toLowerCase().includes(q)
  );
});
```

**Botão de contato condicional** no `ProfessionalCard`:
```jsx
// Só aparece se a especialista habilitou contato direto
{professional.allowDirectContact ? (
  <button onClick={() => navigate(`/chat/${professional.uid}`)}>
    Enviar Mensagem
  </button>
) : (
  <div>Não disponível para contato direto</div>
)}
```

### 6.7 Perfil da Profissional (`ProfessionalProfilePage.jsx`)

**Toggle de contato com save imediato** — sem botão "Salvar", atualiza o Firestore ao clicar:
```js
const handleToggle = async (field) => {
  const newValue = !settings[field];
  setSettings(prev => ({ ...prev, [field]: newValue }));         // otimista: atualiza UI antes
  await updateDoc(doc(db, 'users', currentUser.uid), { [field]: newValue }); // depois persiste
};
```

Esse padrão é chamado de **optimistic update** — a interface responde imediatamente e a confirmação do banco vem depois. Se o banco falhar, seria necessário reverter (não implementado neste projeto).

### 6.8 Painel Admin (`AdminDashboardPage.jsx`)

Três abas independentes, cada uma com seu próprio listener Firestore:

**Aba Usuárias** — lista todos os usuários com busca client-side:
```js
onSnapshot(query(collection(db, 'users'), limit(200)), ...)
```

**Aba Profissionais** — lista produtores ordenados por status (pendentes primeiro):
```js
// Aprovação/rejeição com um updateDoc
await updateDoc(doc(db, 'users', uid), { status: 'approved' });
// O onSnapshot detecta a mudança e re-renderiza automaticamente
```

**Aba Moderação** — acordeão lazy-load:
- Lista os fóruns sempre visível
- Ao expandir um fórum, **inicia um novo onSnapshot** só então para as mensagens
- Ao colapsar, **para o listener** (evita listeners desnecessários abertos)

```js
// Deleção de mensagem com decremento do contador
await deleteDoc(doc(db, `forums/${forumId}/messages`, msgId));
await updateDoc(doc(db, 'forums', forumId), {
  messageCount: increment(-1)  // decremento atômico
});
```

---

## 7. Controle de Acesso por Role

O sistema de roles é simples e armazenado no Firestore:

```
role: "victim"   → usuária comum (vítima)
role: "producer" → profissional (produtora de conteúdo)
role: "admin"    → administradora
```

**Hierarquia de permissões:**

| Funcionalidade | victim | producer | admin |
|---------------|--------|----------|-------|
| Ver feed | ✅ | ✅ | ✅ |
| Publicar no feed | ❌ | ✅ | ✅ |
| Acessar fóruns públicos | ✅ | ✅ | ✅ |
| Acessar fóruns privados | ✅* | ✅ | ✅ |
| Chat privado com especialistas | ✅ | ✅ | ✅ |
| Perfil profissional | ❌ | ✅ | ✅ |
| Painel admin | ❌ | ❌ | ✅ |

*Apenas usuárias com conta (não anônimas)

---

## 8. Variáveis de Ambiente

O Vite usa o prefixo `VITE_` para expor variáveis ao frontend. São definidas no arquivo `.env` (não versionado no Git por segurança):

```env
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_STORAGE_BUCKET=...
VITE_FIREBASE_MESSAGING_SENDER_ID=...
VITE_FIREBASE_APP_ID=...
```

**Por que as credenciais do Firebase podem ficar no frontend?**
O Firebase foi projetado para isso. As credenciais não são secretas — elas identificam o projeto, mas o acesso é controlado pelas **Regras de Segurança do Firestore** e pela configuração dos domínios autorizados no Authentication. Mesmo com as credenciais, ninguém consegue acessar os dados sem passar pelas regras.

---

## 9. Utilitários (`src/utils/helpers.js`)

Funções puras (sem efeitos colaterais) usadas em toda a aplicação:

```js
maskCPFCNPJ(value)
// "12345678901"   → "123.456.789-01"  (CPF)
// "12345678000195" → "12.345.678/0001-95" (CNPJ)

maskPhone(value)
// "11999990000" → "(11) 99999-0000"

translateFirebaseError(code)
// "auth/email-already-in-use" → "Este e-mail já está cadastrado."
// Qualquer outro → "Ocorreu um erro inesperado. Tente novamente."

getVideoEmbed(url)
// "https://youtube.com/watch?v=abc123" → "https://youtube.com/embed/abc123"
// "https://vimeo.com/12345"           → "https://player.vimeo.com/video/12345"
// URL não reconhecida                 → null

getInitials(name)
// "Ana Beatriz Lima" → "AL" (máximo 2 iniciais)

timeAgo(timestamp)
// Timestamp de 5 min atrás → "há 5min"
// Timestamp de 2h atrás    → "há 2h"
// Timestamp de 3d atrás    → "há 3d"

getChatId(uid1, uid2)
// Ordena e une com "__" → ID único e determinístico para o par
```

---

## 10. Script de Seed (`scripts/seed.mjs`)

Popula o Firestore com dados de exemplo para demonstração.

**Como funciona:**
1. Lê o arquivo `.env` manualmente (sem biblioteca externa de parsing)
2. Inicializa o Firebase com as credenciais
3. Para cada item a inserir, verifica se já existe (idempotente — pode rodar múltiplas vezes sem duplicar)
4. Usa `setDoc` com ID fixo para especialistas (facilita identificar dados de seed)
5. Usa `addDoc` para fóruns e posts (IDs gerados automaticamente pelo Firestore)

**Para executar:**
```bash
node scripts/seed.mjs
```

**Dados criados:**
- 5 especialistas falsas (OAB × 2, CRP, CRESS, CRM) com perfis completos
- 4 fóruns (3 públicos + 1 privado)
- 8 posts no feed (6 artigos + 2 vídeos) com autoria nas especialistas

---

## 11. Deploy e Infraestrutura

### Processo de deploy

```bash
npm run build          # Vite compila e otimiza tudo em /dist
firebase deploy        # Envia /dist para o Firebase Hosting CDN
```

O Vite durante o build:
- Compila JSX para JavaScript puro
- Substitui `import.meta.env.VITE_*` pelos valores reais do `.env`
- Minifica CSS e JavaScript
- Gera hashes nos nomes dos arquivos para cache busting

### URLs

| Ambiente | URL |
|----------|-----|
| Desenvolvimento | http://localhost:5173 |
| Produção | https://bem-no-trabalho.web.app |
| Alternativo | https://bem-no-trabalho.firebaseapp.com |

### Repositório

O código está versionado no GitHub. O arquivo `.env` está no `.gitignore` e **nunca** é commitado — as credenciais ficam apenas na máquina do desenvolvedor e precisam ser compartilhadas separadamente.

---

## 12. Decisões de Projeto

### Por que não tem backend próprio?

Um backend dedicado (Node.js/Express, Django, etc.) seria necessário se precisássemos de:
- Lógica de negócio complexa no servidor
- Integração com sistemas legados
- Processamento de dados sensíveis que não deve ir ao cliente

Para este projeto, o Firebase oferece tudo necessário (auth, banco, hosting) de forma integrada e com custo zero no plano Spark (gratuito).

### Por que React e não Next.js?

Next.js adiciona Server Side Rendering (SSR) e é ideal para sites com conteúdo público indexável por buscadores (SEO). O Bem no Trabalho é um app de uso privado (exige login) — SEO não é prioritário. React puro com Vite é mais simples e igualmente eficiente para esse caso.

### Por que Tailwind e não Bootstrap ou CSS Modules?

Tailwind permite design altamente customizado (a paleta de cores foi extraída diretamente da identidade visual da marca) sem a necessidade de sobrescrever estilos padrão de um framework como Bootstrap. O bundle final de CSS é menor porque Tailwind remove automaticamente todas as classes não utilizadas.

### Por que as queries do Firestore evitam certos índices compostos?

O Firestore exige que índices compostos sejam criados manualmente no Console antes que certas queries funcionem. Dois casos foram resolvidos evitando o índice:

1. **Sidebar de conversas** — `array-contains + orderBy` exigiria índice. Solução: removemos o `orderBy` e ordenamos o array client-side após receber.
2. **Mensagens de fórum** — a query `orderBy` simples funciona sem índice composto.

O único índice composto obrigatório é no `content_feed` (`published + createdAt`) — necessário para o feed funcionar.
