/**
 * Script de seed — popula o Firestore com dados de exemplo.
 *
 * Como usar:
 *   node scripts/seed.mjs
 *
 * Requer o arquivo .env na raiz do projeto com as credenciais Firebase.
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Carrega .env manualmente (sem depender de dotenv/config path issues)
const __dir = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dir, '..', '.env');
try {
  const envContent = readFileSync(envPath, 'utf-8');
  for (const line of envContent.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const [key, ...rest] = trimmed.split('=');
    process.env[key.trim()] = rest.join('=').trim();
  }
} catch {
  console.error('❌  Arquivo .env não encontrado. Copie .env.example para .env e preencha.');
  process.exit(1);
}

import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';

const firebaseConfig = {
  apiKey:            process.env.VITE_FIREBASE_API_KEY,
  authDomain:        process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);
const db  = getFirestore(app);

// ── Helpers ────────────────────────────────────────────────────────────────────
const daysAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 86400000));

async function alreadySeeded(col, field, value) {
  const snap = await getDocs(query(collection(db, col), where(field, '==', value)));
  return !snap.empty;
}

// ── Fóruns ─────────────────────────────────────────────────────────────────────
const forums = [
  {
    title: 'Assédio Moral no Trabalho',
    description:
      'Compartilhe experiências e busque orientação sobre assédio moral no ambiente de trabalho. Aqui você não está sozinha.',
    isPrivate: false,
    messageCount: 0,
    createdAt: daysAgo(10),
  },
  {
    title: 'Orientação Jurídica',
    description:
      'Dúvidas sobre seus direitos trabalhistas? Especialistas e outras usuárias podem te ajudar a entender a legislação.',
    isPrivate: false,
    messageCount: 0,
    createdAt: daysAgo(8),
  },
  {
    title: 'Apoio Emocional',
    description:
      'Um espaço seguro e reservado para conversar sobre saúde mental, bem-estar e processos de recuperação.',
    isPrivate: true,
    messageCount: 0,
    createdAt: daysAgo(5),
  },
  {
    title: 'Discriminação e Preconceito',
    description:
      'Relatos e discussões sobre discriminação racial, de gênero, por maternidade e outras formas de preconceito no trabalho.',
    isPrivate: false,
    messageCount: 0,
    createdAt: daysAgo(3),
  },
];

// ── Posts do Feed ──────────────────────────────────────────────────────────────
const posts = [
  {
    type: 'article',
    title: 'Seus direitos trabalhistas: o que toda mulher precisa saber',
    body: `A Consolidação das Leis do Trabalho (CLT) e a Constituição Federal garantem uma série de direitos às trabalhadoras brasileiras. Conhecê-los é o primeiro passo para se proteger.

**Assédio moral** é caracterizado por condutas abusivas repetitivas que visam humilhar, desestabilizar ou excluir a trabalhadora. Ele pode ser vertical (do chefe para a subordinada) ou horizontal (entre colegas).

**O que você pode fazer:**
- Registrar tudo: anote datas, horários e testemunhas de cada situação
- Guardar provas: e-mails, mensagens, anotações
- Procurar o setor de RH ou ouvidoria da empresa
- Acionar o sindicato da sua categoria
- Buscar orientação jurídica — muitas advogadas oferecem consultas gratuitas

Lembre-se: você não precisa enfrentar isso sozinha. A plataforma Bem no Trabalho conecta você com profissionais que podem te orientar de forma sigilosa e segura.`,
    tags: ['direitos', 'CLT', 'assédio moral', 'legislação'],
    published: true,
    authorId: 'seed-admin',
    authorName: 'Dra. Ana Beatriz Lima',
    authorSpecialty: 'Direito Trabalhista',
    authorCouncil: 'OAB',
    createdAt: daysAgo(7),
  },
  {
    type: 'article',
    title: '5 sinais de assédio moral que muitas mulheres ignoram',
    body: `O assédio moral no trabalho muitas vezes começa de forma sutil, e é comum que as vítimas demorem a reconhecer o que está acontecendo — especialmente quando o agressor ocupa uma posição de autoridade.

**Fique atenta a estes sinais:**

1. **Isolamento progressivo** — você deixou de ser incluída em reuniões ou comunicações importantes sem justificativa clara.

2. **Sobrecarga ou esvaziamento** — tarefas impossíveis ou, ao contrário, total ausência de trabalho, como forma de humilhação.

3. **Críticas excessivas e públicas** — erros são sempre ressaltados na frente de outras pessoas, enquanto acertos nunca são reconhecidos.

4. **Mudanças repentinas de função** — transferências para postos incompatíveis com sua formação ou como punição velada.

5. **Pressão para pedir demissão** — comentários como "aqui não é lugar para você" ou clima que torna o ambiente insuportável.

Se você identificou algum desses padrões, busque apoio. Não é fraqueza — é autocuidado.`,
    tags: ['assédio moral', 'saúde mental', 'reconhecimento', 'autocuidado'],
    published: true,
    authorId: 'seed-admin',
    authorName: 'Psicóloga Carla Mendes',
    authorSpecialty: 'Psicologia Organizacional',
    authorCouncil: 'CRP',
    createdAt: daysAgo(4),
  },
  {
    type: 'video',
    title: 'O que é assédio sexual no trabalho e como denunciar',
    videoUrl: 'https://www.youtube.com/watch?v=4sJd7bO96WE',
    embedUrl: 'https://www.youtube.com/embed/4sJd7bO96WE',
    body: 'Neste vídeo, a advogada explica de forma clara o que configura assédio sexual no ambiente de trabalho, quais são os seus direitos e os canais de denúncia disponíveis no Brasil.',
    tags: ['assédio sexual', 'denúncia', 'direitos', 'vídeo'],
    published: true,
    authorId: 'seed-admin',
    authorName: 'Dra. Fernanda Souza',
    authorSpecialty: 'Direito Trabalhista',
    authorCouncil: 'OAB',
    createdAt: daysAgo(2),
  },
  {
    type: 'article',
    title: 'Saúde mental no trabalho: quando pedir ajuda profissional',
    body: `O ambiente de trabalho pode ser uma fonte significativa de sofrimento psíquico. Ansiedade, síndrome de burnout, depressão e transtornos relacionados ao estresse estão entre os principais afastamentos do trabalho no Brasil.

**Você não precisa esperar "chegar ao limite"** para buscar apoio psicológico. Considere procurar ajuda quando:

- Você sente dread (aquele temor físico) antes de cada dia de trabalho
- Pensamentos sobre o trabalho invadem seu tempo de descanso e finais de semana
- Você apresenta sintomas físicos como insônia, dores de cabeça ou problemas digestivos sem causa médica aparente
- Seu desempenho está caindo e você não consegue se concentrar
- Você se sente cada vez mais distante de quem você era antes de entrar nesse emprego

**Recursos disponíveis:**
- Psicólogos no CAPS (Centro de Atenção Psicossocial) — gratuito pelo SUS
- CVV (Centro de Valorização da Vida) — 188 ou cvv.org.br
- Profissionais cadastrados aqui na plataforma Bem no Trabalho`,
    tags: ['saúde mental', 'burnout', 'bem-estar', 'psicologia'],
    published: true,
    authorId: 'seed-admin',
    authorName: 'Psicóloga Carla Mendes',
    authorSpecialty: 'Psicologia Organizacional',
    authorCouncil: 'CRP',
    createdAt: daysAgo(1),
  },
];

// ── Seed ───────────────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱  Iniciando seed do Firestore...\n');

  // Fóruns
  console.log('📁  Criando fóruns...');
  let forumsCreated = 0;
  for (const forum of forums) {
    if (await alreadySeeded('forums', 'title', forum.title)) {
      console.log(`   ⏭  "${forum.title}" já existe, pulando.`);
      continue;
    }
    await addDoc(collection(db, 'forums'), forum);
    console.log(`   ✅  "${forum.title}"`);
    forumsCreated++;
  }

  // Posts do Feed
  console.log('\n📰  Criando posts do feed...');
  let postsCreated = 0;
  for (const post of posts) {
    if (await alreadySeeded('content_feed', 'title', post.title)) {
      console.log(`   ⏭  "${post.title}" já existe, pulando.`);
      continue;
    }
    await addDoc(collection(db, 'content_feed'), post);
    console.log(`   ✅  "${post.title}" [${post.type}]`);
    postsCreated++;
  }

  console.log(`\n✅  Seed concluído!`);
  console.log(`   Fóruns criados: ${forumsCreated}`);
  console.log(`   Posts criados:  ${postsCreated}`);
  console.log('\n⚠️   Lembre-se de criar o índice composto no Firestore:');
  console.log('    content_feed → published (asc) + createdAt (desc)');
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌  Erro no seed:', err.message);
  process.exit(1);
});
