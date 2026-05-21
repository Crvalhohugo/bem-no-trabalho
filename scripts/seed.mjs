/**
 * Script de seed — popula o Firestore com dados de exemplo.
 * Idempotente: re-executar não duplica dados já existentes.
 *
 * Como usar:
 *   node scripts/seed.mjs
 */

import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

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
  console.error('❌  Arquivo .env não encontrado.');
  process.exit(1);
}

import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  addDoc,
  setDoc,
  getDoc,
  getDocs,
  query,
  where,
  Timestamp,
} from 'firebase/firestore';

const app = initializeApp({
  apiKey:            process.env.VITE_FIREBASE_API_KEY,
  authDomain:        process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.VITE_FIREBASE_APP_ID,
});
const db = getFirestore(app);

const daysAgo = (n) => Timestamp.fromDate(new Date(Date.now() - n * 86400000));

async function docExists(colPath, id) {
  const snap = await getDoc(doc(db, colPath, id));
  return snap.exists();
}

async function titleExists(colPath, title) {
  const snap = await getDocs(query(collection(db, colPath), where('title', '==', title)));
  return !snap.empty;
}

// ── Especialistas (usuários producer com status approved) ─────────────────────
const specialists = [
  {
    id: 'seed-specialist-ana',
    displayName: 'Dra. Ana Beatriz Lima',
    email: 'ana.lima@bemnotrabalho.com',
    role: 'producer',
    status: 'approved',
    council: 'OAB',
    registration: 'OAB/SP 432.891',
    specialty: 'Direito Trabalhista',
    bio: 'Advogada trabalhista com 12 anos de experiência em casos de assédio moral, assédio sexual e discriminação no trabalho. Atuo com foco em mulheres vítimas de violência no ambiente corporativo, oferecendo orientação jurídica acessível e humanizada.',
    profileComplete: true,
    allowDirectContact: true,
    showEmail: true,
    showWhatsapp: false,
    whatsapp: '',
    showLinkedin: true,
    linkedin: 'linkedin.com/in/ana-beatriz-lima-adv',
    isAnonymous: false,
    createdAt: daysAgo(30),
  },
  {
    id: 'seed-specialist-carla',
    displayName: 'Psicóloga Carla Mendes',
    email: 'carla.mendes@bemnotrabalho.com',
    role: 'producer',
    status: 'approved',
    council: 'CRP',
    registration: 'CRP 06/112.453',
    specialty: 'Psicologia Organizacional e do Trabalho',
    bio: 'Psicóloga especializada em saúde mental no trabalho, burnout e trauma organizacional. Ofereço escuta qualificada e acompanhamento para mulheres que vivenciaram situações de violência, assédio ou discriminação profissional. Atendimentos online disponíveis.',
    profileComplete: true,
    allowDirectContact: true,
    showEmail: true,
    showWhatsapp: true,
    whatsapp: '11999990001',
    showLinkedin: false,
    linkedin: '',
    isAnonymous: false,
    createdAt: daysAgo(28),
  },
  {
    id: 'seed-specialist-fernanda',
    displayName: 'Dra. Fernanda Souza',
    email: 'fernanda.souza@bemnotrabalho.com',
    role: 'producer',
    status: 'approved',
    council: 'OAB',
    registration: 'OAB/MG 198.234',
    specialty: 'Direito do Trabalho e Previdenciário',
    bio: 'Advogada com experiência em demissões discriminatórias, licença-maternidade, estabilidade gestacional e assédio sexual no trabalho. Acredito que o acesso à informação jurídica é um direito de todas as mulheres, independente de sua condição financeira.',
    profileComplete: true,
    allowDirectContact: false,
    showEmail: false,
    showWhatsapp: false,
    whatsapp: '',
    showLinkedin: true,
    linkedin: 'linkedin.com/in/fernanda-souza-trabalhista',
    isAnonymous: false,
    createdAt: daysAgo(25),
  },
  {
    id: 'seed-specialist-maria',
    displayName: 'Assistente Social Maria Clara Oliveira',
    email: 'maria.oliveira@bemnotrabalho.com',
    role: 'producer',
    status: 'approved',
    council: 'CRESS',
    registration: 'CRESS 7ª Região 18.234',
    specialty: 'Assistência Social e Direitos da Mulher',
    bio: 'Assistente social com atuação em políticas públicas de proteção à mulher e serviços de acolhimento. Especialista em rede de apoio, orientação sobre CRAS, CREAS e delegacias da mulher. Ajudo mulheres a acessarem seus direitos sociais e serviços públicos.',
    profileComplete: true,
    allowDirectContact: true,
    showEmail: true,
    showWhatsapp: false,
    whatsapp: '',
    showLinkedin: false,
    linkedin: '',
    isAnonymous: false,
    createdAt: daysAgo(20),
  },
  {
    id: 'seed-specialist-beatriz',
    displayName: 'Dra. Beatriz Nunes',
    email: 'beatriz.nunes@bemnotrabalho.com',
    role: 'producer',
    status: 'approved',
    council: 'CRM',
    registration: 'CRM/RJ 789.012',
    specialty: 'Medicina do Trabalho',
    bio: 'Médica do trabalho com foco em perícias de doenças ocupacionais, laudos de insalubridade e nexo causal entre adoecimento e condições de trabalho. Apoio mulheres na documentação médica necessária para processos trabalhistas e afastamentos pelo INSS.',
    profileComplete: true,
    allowDirectContact: false,
    showEmail: false,
    showWhatsapp: false,
    whatsapp: '',
    showLinkedin: false,
    linkedin: '',
    isAnonymous: false,
    createdAt: daysAgo(15),
  },
];

// ── Posts do Feed ──────────────────────────────────────────────────────────────
const posts = [
  // Posts já existentes (seed anterior)
  {
    type: 'article',
    title: 'Seus direitos trabalhistas: o que toda mulher precisa saber',
    body: `A Consolidação das Leis do Trabalho (CLT) e a Constituição Federal garantem uma série de direitos às trabalhadoras brasileiras. Conhecê-los é o primeiro passo para se proteger.\n\n**Assédio moral** é caracterizado por condutas abusivas repetitivas que visam humilhar, desestabilizar ou excluir a trabalhadora. Ele pode ser vertical (do chefe para a subordinada) ou horizontal (entre colegas).\n\n**O que você pode fazer:**\n- Registrar tudo: anote datas, horários e testemunhas de cada situação\n- Guardar provas: e-mails, mensagens, anotações\n- Procurar o setor de RH ou ouvidoria da empresa\n- Acionar o sindicato da sua categoria\n- Buscar orientação jurídica — muitas advogadas oferecem consultas gratuitas\n\nLembre-se: você não precisa enfrentar isso sozinha.`,
    tags: ['direitos', 'CLT', 'assédio moral', 'legislação'],
    published: true,
    authorId: 'seed-specialist-ana',
    authorName: 'Dra. Ana Beatriz Lima',
    authorSpecialty: 'Direito Trabalhista',
    authorCouncil: 'OAB',
    createdAt: daysAgo(7),
  },
  {
    type: 'article',
    title: '5 sinais de assédio moral que muitas mulheres ignoram',
    body: `O assédio moral no trabalho muitas vezes começa de forma sutil.\n\n1. **Isolamento progressivo** — você deixou de ser incluída em reuniões sem justificativa.\n2. **Sobrecarga ou esvaziamento** — tarefas impossíveis ou total ausência de trabalho.\n3. **Críticas excessivas e públicas** — erros ressaltados na frente de outras pessoas.\n4. **Mudanças repentinas de função** — transferências como punição velada.\n5. **Pressão para pedir demissão** — clima que torna o ambiente insuportável.\n\nSe você identificou algum desses padrões, busque apoio. Não é fraqueza — é autocuidado.`,
    tags: ['assédio moral', 'saúde mental', 'reconhecimento'],
    published: true,
    authorId: 'seed-specialist-carla',
    authorName: 'Psicóloga Carla Mendes',
    authorSpecialty: 'Psicologia Organizacional e do Trabalho',
    authorCouncil: 'CRP',
    createdAt: daysAgo(4),
  },
  {
    type: 'video',
    title: 'O que é assédio sexual no trabalho e como denunciar',
    videoUrl: 'https://www.youtube.com/watch?v=4sJd7bO96WE',
    embedUrl: 'https://www.youtube.com/embed/4sJd7bO96WE',
    body: 'A advogada explica o que configura assédio sexual no ambiente de trabalho, quais são os seus direitos e os canais de denúncia disponíveis no Brasil.',
    tags: ['assédio sexual', 'denúncia', 'direitos'],
    published: true,
    authorId: 'seed-specialist-fernanda',
    authorName: 'Dra. Fernanda Souza',
    authorSpecialty: 'Direito do Trabalho e Previdenciário',
    authorCouncil: 'OAB',
    createdAt: daysAgo(2),
  },
  {
    type: 'article',
    title: 'Saúde mental no trabalho: quando pedir ajuda profissional',
    body: `Você não precisa esperar "chegar ao limite" para buscar apoio psicológico. Considere procurar ajuda quando:\n\n- Você sente dread antes de cada dia de trabalho\n- Pensamentos sobre o trabalho invadem seu tempo de descanso\n- Você apresenta sintomas físicos como insônia e dores de cabeça\n- Seu desempenho está caindo e você não consegue se concentrar\n\n**Recursos disponíveis:**\n- Psicólogos no CAPS — gratuito pelo SUS\n- CVV — 188 ou cvv.org.br\n- Profissionais cadastrados aqui na plataforma`,
    tags: ['saúde mental', 'burnout', 'bem-estar'],
    published: true,
    authorId: 'seed-specialist-carla',
    authorName: 'Psicóloga Carla Mendes',
    authorSpecialty: 'Psicologia Organizacional e do Trabalho',
    authorCouncil: 'CRP',
    createdAt: daysAgo(1),
  },
  // Novos posts
  {
    type: 'article',
    title: 'Demissão por justa causa: quando é ilegal e como contestar',
    body: `A demissão por justa causa é a mais grave sanção que um empregador pode aplicar. Mas muitas empresas a usam de forma abusiva para evitar pagar verbas rescisórias.\n\n**Situações em que a justa causa pode ser contestada:**\n- Falta de proporcionalidade (puniu demais para a falta cometida)\n- Falta de imediatidade (demorou muito para agir após o ocorrido)\n- Dupla penalidade (já havia punido antes pela mesma falta)\n- Discriminação disfarçada (a empresa usa qualquer pretexto para demitir mulheres grávidas, por exemplo)\n\n**O que fazer:**\nNão assine documentos sob pressão. Você tem o direito de ler tudo antes de assinar. Em caso de dúvida, procure uma advogada trabalhista antes de qualquer assinatura.\n\nLembre-se: a estabilidade gestacional protege a trabalhadora desde a confirmação da gravidez até 5 meses após o parto.`,
    tags: ['demissão', 'justa causa', 'direitos', 'gravidez'],
    published: true,
    authorId: 'seed-specialist-ana',
    authorName: 'Dra. Ana Beatriz Lima',
    authorSpecialty: 'Direito Trabalhista',
    authorCouncil: 'OAB',
    createdAt: daysAgo(6),
  },
  {
    type: 'article',
    title: 'Síndrome de Burnout: agora é doença do trabalho reconhecida',
    body: `Desde janeiro de 2022, a Síndrome de Burnout passou a ser reconhecida pela OMS como um fenômeno ocupacional, o que fortalece o nexo causal com o trabalho para fins de INSS e processos trabalhistas.\n\n**O que caracteriza o Burnout:**\n- Exaustão emocional intensa e persistente\n- Distanciamento mental do trabalho (cinismo, irritabilidade)\n- Sensação de ineficácia e falta de realização\n\n**Por que isso importa para você:**\nCom o reconhecimento oficial, fica mais fácil documentar que sua condição foi causada ou agravada pelas condições de trabalho. Isso abre caminho para:\n- Afastamento pelo INSS (benefício por incapacidade)\n- Estabilidade no emprego durante o tratamento\n- Indenização por danos morais em caso de comprovação de negligência da empresa\n\nSempre registre por escrito suas queixas ao RH. Esses registros são prova valiosa.`,
    tags: ['burnout', 'saúde mental', 'INSS', 'legislação'],
    published: true,
    authorId: 'seed-specialist-beatriz',
    authorName: 'Dra. Beatriz Nunes',
    authorSpecialty: 'Medicina do Trabalho',
    authorCouncil: 'CRM',
    createdAt: daysAgo(5),
  },
  {
    type: 'article',
    title: 'Como a rede de proteção pública pode te ajudar',
    body: `Muitas mulheres não sabem que existe uma rede de serviços públicos gratuitos para apoiar situações de violência e discriminação, inclusive no trabalho.\n\n**CRAS (Centro de Referência de Assistência Social)**\nAtende famílias em situação de vulnerabilidade. Pode orientar sobre benefícios sociais, encaminhar para outros serviços e oferecer apoio psicossocial.\n\n**CREAS (Centro de Referência Especializado de Assistência Social)**\nAtende situações de violação de direitos, incluindo violência psicológica e moral. Equipe multidisciplinar com psicólogas e assistentes sociais.\n\n**Delegacia da Mulher**\nRegistre ocorrência mesmo que o assédio seja "só moral". O registro cria um histórico oficial importante para futuros processos.\n\n**Ministério Público do Trabalho**\nAceita denúncias de assédio moral, discriminação e condições degradantes de trabalho. As denúncias podem ser anônimas.\n\nNão enfrente sozinha o que o sistema público existe para te ajudar a resolver.`,
    tags: ['rede de apoio', 'serviços públicos', 'CRAS', 'CREAS', 'delegacia'],
    published: true,
    authorId: 'seed-specialist-maria',
    authorName: 'Assistente Social Maria Clara Oliveira',
    authorSpecialty: 'Assistência Social e Direitos da Mulher',
    authorCouncil: 'CRESS',
    createdAt: daysAgo(3),
  },
  {
    type: 'video',
    title: 'Direitos da gestante no trabalho: tudo que você precisa saber',
    videoUrl: 'https://www.youtube.com/watch?v=ysz5S6PUM-U',
    embedUrl: 'https://www.youtube.com/embed/ysz5S6PUM-U',
    body: 'Vídeo explicativo sobre estabilidade gestacional, licença-maternidade, amamentação no trabalho e proteção contra demissão discriminatória durante a gravidez e após o parto.',
    tags: ['gestante', 'maternidade', 'direitos', 'estabilidade'],
    published: true,
    authorId: 'seed-specialist-fernanda',
    authorName: 'Dra. Fernanda Souza',
    authorSpecialty: 'Direito do Trabalho e Previdenciário',
    authorCouncil: 'OAB',
    createdAt: daysAgo(9),
  },
];

// ── Fóruns ─────────────────────────────────────────────────────────────────────
const forums = [
  {
    title: 'Assédio Moral no Trabalho',
    description: 'Compartilhe experiências e busque orientação sobre assédio moral no ambiente de trabalho. Aqui você não está sozinha.',
    isPrivate: false,
    messageCount: 0,
    createdAt: daysAgo(10),
  },
  {
    title: 'Orientação Jurídica',
    description: 'Dúvidas sobre seus direitos trabalhistas? Especialistas e outras usuárias podem te ajudar a entender a legislação.',
    isPrivate: false,
    messageCount: 0,
    createdAt: daysAgo(8),
  },
  {
    title: 'Apoio Emocional',
    description: 'Um espaço seguro e reservado para conversar sobre saúde mental, bem-estar e processos de recuperação.',
    isPrivate: true,
    messageCount: 0,
    createdAt: daysAgo(5),
  },
  {
    title: 'Discriminação e Preconceito',
    description: 'Relatos e discussões sobre discriminação racial, de gênero, por maternidade e outras formas de preconceito no trabalho.',
    isPrivate: false,
    messageCount: 0,
    createdAt: daysAgo(3),
  },
];

// ── Seed ───────────────────────────────────────────────────────────────────────
async function seed() {
  console.log('🌱  Iniciando seed do Firestore...\n');

  // Especialistas
  console.log('👩‍⚕️  Criando especialistas...');
  let specCreated = 0;
  for (const s of specialists) {
    const { id, ...data } = s;
    if (await docExists('users', id)) {
      console.log(`   ⏭  ${data.displayName} já existe, pulando.`);
      continue;
    }
    await setDoc(doc(db, 'users', id), data);
    console.log(`   ✅  ${data.displayName} (${data.council} · ${data.specialty})`);
    specCreated++;
  }

  // Fóruns
  console.log('\n📁  Criando fóruns...');
  let forumsCreated = 0;
  for (const forum of forums) {
    if (await titleExists('forums', forum.title)) {
      console.log(`   ⏭  "${forum.title}" já existe, pulando.`);
      continue;
    }
    await addDoc(collection(db, 'forums'), forum);
    console.log(`   ✅  "${forum.title}" ${forum.isPrivate ? '🔒' : '🌐'}`);
    forumsCreated++;
  }

  // Posts
  console.log('\n📰  Criando posts do feed...');
  let postsCreated = 0;
  for (const post of posts) {
    if (await titleExists('content_feed', post.title)) {
      console.log(`   ⏭  "${post.title}" já existe, pulando.`);
      continue;
    }
    await addDoc(collection(db, 'content_feed'), post);
    console.log(`   ✅  "${post.title}" [${post.type}] — ${post.authorName}`);
    postsCreated++;
  }

  console.log(`\n✅  Seed concluído!`);
  console.log(`   Especialistas criados : ${specCreated}`);
  console.log(`   Fóruns criados        : ${forumsCreated}`);
  console.log(`   Posts criados         : ${postsCreated}`);
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌  Erro no seed:', err.message);
  process.exit(1);
});
