// All site content. Sourced only from public-facing material (public LinkedIn
// profile, public GitHub repos, project summaries). No private records, contact
// numbers, credential IDs, or unpublished research data.

export type DetailLink = { label: string; href: string }

export type Project = {
  id: string
  name: string
  status: string
  kind: string
  summary: string
  detail: string
  highlights: string[]
  stack: string[]
  link: string
  links: DetailLink[]
  image?: { src: string; alt: string }
  featured?: boolean
}

export type ResearchItem = {
  id: string
  title: string
  status: string
  meta?: string
  org: string
  plain: string
  detail: string
  highlights: string[]
  link?: string
  linkLabel?: string
  image?: { src: string; alt: string }
  links: DetailLink[]
}

export type Update = {
  id: string
  date: string
  source: string
  title: string
  href?: string
}

export type ExperienceItem = {
  id: string
  org: string
  role: string
  period: string
  note: string
  detail: string
  highlights: string[]
  links?: DetailLink[]
}

export const profile = {
  name: 'Kaleb Rodriguez',
  role: 'Student Researcher & Builder',
  location: 'Tampa, Florida',
  email: 'kalebrodriguez@usf.edu',
  github: 'https://github.com/kalebrodriguez',
  linkedin: 'https://www.linkedin.com/in/kaleb-rodriguez-8212a235a/',
  photo: {
    src: `${import.meta.env.BASE_URL}kaleb-portrait-square.jpg`,
    alt: 'Kaleb Rodriguez in a suit, sitting on the edge of a fountain on a university campus',
  },
  tagline:
    'High-school senior in Tampa studying neurodegeneration and building software for the people living with it.',
  intro:
    'I split my time between the questions behind neurodegenerative disease and the tools that help people live with it. This year that has meant testing whether Parkinson’s EEG markers hold up across datasets, purifying proteins at USF, and building apps for dementia care and dual-enrollment students. I take college courses at USF, the University of Florida, and Hillsborough College, and graduate high school in May 2027.',
}

export const focusAreas = [
  {
    label: 'Neurodegeneration',
    detail:
      'Parkinson’s EEG markers, a review preprint on PINK1/Parkin mitophagy, and biomarkers for rapidly progressive dementias.',
  },
  {
    label: 'Computational biology',
    detail:
      'Protein language models for peptide activity, EEG analysis, and a dataset of harmful mental health claims.',
  },
  {
    label: 'Wet lab',
    detail:
      'Purifying fusion proteins for drug delivery, and now light-based monitoring of blood flow in the brain.',
  },
  {
    label: 'Assistive technology',
    detail:
      'Apps for dementia care, medication reminders, and posture.',
  },
]

// status: active | ongoing | shipped | prototype | concept
export const projects: Project[] = [
  {
    id: 'one-market',
    image: { src: `${import.meta.env.BASE_URL}projects/one-market.webp`, alt: 'One Market home page over a candlestick chart' },
    name: 'One Market',
    status: 'shipped',
    kind: 'Real-time market simulation · MHacks 2026',
    summary:
      'A shared synthetic market where up to a million persistent autonomous trading actors and human players trade in one world, built at MHacks 2026.',
    detail:
      'I built the web app: the live market view, charts, and ranked agents. My teammate built the Rust/WebAssembly backend on SpacetimeDB, with indexed actor scheduling, deterministic O(K log K) uniform-price batch auctions, and atomic settlement. In a 180-second local benchmark it sustained 1 million persistent actors, committing 45 million state updates (250,000 updates/sec) with zero skipped simulation ticks. A lossless compact encoding with full-width fallback cut the serialized actor payload 44% (132 → 74 bytes) and mean transaction time 11% in paired local benchmarks.',
    highlights: [
      'My part: the React web app and the pitch',
      '1M persistent trading actors · 45M state updates in 180 s',
      '250,000 updates/sec with zero skipped ticks',
      'Deterministic O(K log K) batch auctions with atomic settlement',
      'Actor payload cut 44% (132 → 74 bytes) via lossless compact encoding',
    ],
    stack: ['Rust', 'WebAssembly', 'SpacetimeDB', 'Docker', 'React'],
    link: 'https://one-market.tech',
    links: [
      { label: 'Open the static demo', href: 'https://one-market.tech' },
      { label: 'GitHub repository', href: 'https://github.com/nkuhanas/one-market' },
    ],
  },
  {
    id: 'clearcredit',
    image: { src: `${import.meta.env.BASE_URL}projects/clearcredit.webp`, alt: 'ClearCredit home page: Know exactly where you stand' },
    name: 'ClearCredit',
    status: 'active',
    kind: 'Founder · Florida dual enrollment',
    summary:
      'Shows dual-enrollment students how their AP, HCC, USF, and UF credits combine, and what is still missing from a degree.',
    detail:
      'Dual-enrollment students earn credit in several places at once, and no single tool shows how it fits together. ClearCredit maps those credits by institution, from typed courses or uploaded transcripts. There is a live web app and a Swift iOS app, with 25+ student beta testers and a district-wide launch targeted for spring 2027.',
    highlights: [
      'Combines AP, HCC, USF, and UF credit by institution',
      '25+ student beta testers',
      'District-wide launch targeted for spring 2027',
    ],
    stack: ['Swift', 'React', 'FastAPI', 'Supabase'],
    link: 'https://clearcredit.vercel.app',
    links: [
      { label: 'Open live app', href: 'https://clearcredit.vercel.app' },
      { label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/clearcredit' },
    ],
  },
  {
    id: 'digitaltwin',
    image: { src: `${import.meta.env.BASE_URL}projects/digitaltwin.webp`, alt: 'DigitalTwin patient view with a large reminder to brush your teeth' },
    name: 'DigitalTwin',
    status: 'active',
    kind: 'Product · pitch-competition winner',
    summary:
      'An AI daily companion for people living with dementia, paired with a live dashboard that keeps family caregivers in the loop. Also known as Wayfind.',
    detail:
      'Voice reminders, fall detection, and real-time patient–caregiver sync — designed to run without a traditional backend so families can actually deploy it. Won 1st Place and Best Presenter in the Health and Wellness track at the 2026 Amgen STEM Entrepreneurship Camp, where I was technical lead of a five-person team.',
    highlights: [
      'Caregiver dashboard with live patient sync',
      'Voice reminders and fall detection',
      'Runs without a heavyweight backend',
      '1st Place and Best Presenter, Amgen STEM Entrepreneurship Camp',
    ],
    stack: ['TypeScript', 'RAG', 'Cloudflare Pages'],
    link: 'https://github.com/kalebrodriguez/digital-twin-1',
    links: [
      { label: 'Open live demo', href: 'https://kalebrodriguez.github.io/digital-twin-1/' },
      { label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/digital-twin-1' },
    ],
  },
  {
    id: 'kora',
    name: 'Kora',
    status: 'active',
    kind: 'Platform · service verification',
    summary:
      'An API-first platform that replaces forged paper signatures with QR-verified check-in, fraud detection, and FERPA-aware portals for students, organizations, and admins.',
    detail:
      'Kora is built so a logged community-service hour can actually be trusted — QR-signed check-in, fraud detection, and separate portals for each role instead of legacy hour-tracking spreadsheets.',
    highlights: [
      'QR-verified check-in instead of paper signatures',
      'Fraud detection for forged service hours',
      'Student / organization / admin portals',
      'FERPA-aware design for schools',
    ],
    stack: ['Web', 'QR signing', 'Multi-role auth', 'API-first'],
    link: 'https://github.com/kalebrodriguez/Kora',
    links: [{ label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/Kora' }],
  },
  {
    id: 'posture',
    image: { src: `${import.meta.env.BASE_URL}projects/posture.webp`, alt: 'Posture+ home page with a figure marked with posture points' },
    name: 'Posture+',
    status: 'shipped',
    kind: 'AI coaching · TYE Tampa Bay Finalist',
    summary:
      'A real-time AI posture coach using MediaPipe Pose to detect slouching, uneven shoulders, and head tilt with a live 0–100 score.',
    detail:
      'Built as co-founder / developer (and COO of the venture) for TYE Tampa Bay. The product targets students and remote workers with a SaaS-style free/premium model and a QR-based demo for live correction cues.',
    highlights: [
      'MediaPipe Pose for real-time posture scoring',
      'TYE Tampa Bay Finalist',
      'Co-founder / COO of the venture',
      'SaaS free/premium model for students & remote workers',
    ],
    stack: ['Computer vision', 'MediaPipe', 'Web'],
    link: 'https://github.com/kalebrodriguez/postureplus',
    links: [
      { label: 'Open live app', href: 'https://kalebrodriguez.github.io/postureplus/' },
      { label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/postureplus' },
    ],
  },
  {
    id: 'cramb',
    image: { src: `${import.meta.env.BASE_URL}projects/cramb.webp`, alt: 'Cramb home page beside a sample flashcard' },
    name: 'Cramb',
    status: 'active',
    kind: 'Open-source extension',
    summary:
      'A privacy-first browser extension that turns what you read and watch online into spaced-repetition flashcards.',
    detail:
      'Cramb keeps retention in the background: it converts online reading and viewing into spaced-repetition cards without shipping your browsing history to a server. Cards are scheduled with FSRS and can be written by a local model, so nothing has to leave the browser.',
    highlights: [
      'Privacy-first spaced repetition',
      'Converts reading/watching into flashcards automatically',
      'Live demo available',
      'FSRS scheduling and Anki export',
    ],
    stack: ['Browser extension', 'Spaced repetition'],
    link: 'https://kalebrodriguez.github.io/cramb-extension',
    links: [
      { label: 'Open live demo', href: 'https://kalebrodriguez.github.io/cramb-extension' },
      {
        label: 'GitHub',
        href: 'https://github.com/kalebrodriguez/cramb-extension',
      },
    ],
  },
  {
    id: 'uoty-website',
    name: 'UOTY Florida website',
    status: 'shipped',
    kind: 'Community website',
    summary:
      'A home on the web for United Orthodox Tewahedo Youth Florida, the youth community I co-founded.',
    detail:
      'The site tells the group’s story and helps families find weekly gatherings, teaching materials, and ways to get involved.',
    highlights: ['Gatherings, photos, and teaching resources in one place', 'Sign-up and contact links for new members'],
    stack: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    link: 'https://uoty-florida.vercel.app',
    links: [
      { label: 'Visit the website', href: 'https://uoty-florida.vercel.app' },
      { label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/UOTY-FLORIDA' },
    ],
  },
  {
    id: 'medalert',
    name: 'MedAlert',
    status: 'prototype',
    kind: 'iOS app · ThinkNeuro',
    summary:
      'A medication-reminder app in Swift/SwiftUI focused on adherence: scheduled dosing, interval logic, and notification alerts.',
    detail:
      'Built as a ThinkNeuro software engineering intern with a deliberately simple interface for real patient use — scheduled dosing, local notifications, and medication tracking without account friction.',
    highlights: [
      'Swift / SwiftUI native iOS app',
      'Scheduled dosing and local notifications',
      'UI designed for real-world patient use',
      'Built during ThinkNeuro SE internship',
    ],
    stack: ['Swift', 'SwiftUI', 'iOS', 'Local notifications'],
    link: 'https://github.com/kalebrodriguez/medalertios',
    links: [
      { label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/medalertios' },
    ],
  },
]

// status: published | ongoing | completed
export const research: ResearchItem[] = [
  {
    id: 'neuropd',
    image: { src: `${import.meta.env.BASE_URL}projects/neuropd-figure.svg`, alt: 'NeuroPD Figure 1. The recording site is identified with an AUC above 0.9 in all three external cohorts, while telling Parkinson’s from controls ranges from about 0.53 to 0.86' },
    title: 'NeuroPD: do Parkinson’s EEG biomarkers generalize across datasets?',
    status: 'ongoing',
    meta: 'Lead researcher · Open source',
    org: 'Independent',
    link: 'https://kalebrodriguez.github.io/NeuroPD/',
    linkLabel: 'Open the research site',
    plain:
      'An open-source pipeline testing whether interpretable EEG markers of Parkinson’s disease hold up across 4 independent cohorts and 329 participants.',
    detail:
      'I wanted to know if Parkinson’s shows up the same way in brain recordings made in different places. The strongest signal turned out to be where a recording was made, not who had Parkinson’s: the same features identify the recording site with an AUC of 0.92 to 0.95. The disease signal did transfer to the largest held-out cohort (AUC 0.73), but not to a smaller one. It is a research tool, not a medical device.',
    highlights: [
      '4 cohorts, 329 participants',
      '9 pre-registered tests with frozen external validation',
      'Participant-level splits to prevent data leakage',
      'Every committed result can be reproduced from the repository',
    ],
    links: [
      { label: 'Open the research site', href: 'https://kalebrodriguez.github.io/NeuroPD/' },
      { label: 'GitHub repository', href: 'https://github.com/kalebrodriguez/neuropd' },
    ],
  },
  {
    id: 'mitophagy',
    title:
      'Nanoparticle-mediated modulation of the PINK1/Parkin mitophagy pathway in Parkinson’s disease',
    status: 'published',
    meta: 'Scoping review · 3 conference posters',
    org: 'ThinkNeuro',
    link: 'https://doi.org/10.21203/rs.3.rs-10308858/v1',
    linkLabel: 'Read the paper',
    image: {
      src: `${import.meta.env.BASE_URL}nrcp-presenting.jpg`,
      alt: 'Kaleb Rodriguez presenting his PINK1/Parkin mitophagy poster at the National Research Conference at Penn',
    },
    plain:
      'A scoping review of whether nanoparticles that target damaged mitochondria could restore the cell’s quality-control system (mitophagy) that fails in Parkinson’s disease.',
    detail:
      'Co-authored preprint on Research Square examining nanoparticle strategies aimed at the PINK1/Parkin mitophagy pathway. The work synthesizes published evidence on mitochondrial quality control in Parkinson’s and was presented as a poster at IEEE MIT URTC, the National Research Conference at Penn, and SDSU SCCURS.',
    highlights: [
      'Research Square preprint with DOI',
      'Posters at IEEE MIT URTC, NRC at Penn, and SDSU SCCURS (2026)',
      'Focus: PINK1/Parkin mitophagy in Parkinson’s',
      'By Clare Kingsley, Nicole Ahad, Kaleb Rodriguez, and Alexa Q. Xiang',
    ],
    links: [
      {
        label: 'Read the preprint',
        href: 'https://doi.org/10.21203/rs.3.rs-10308858/v1',
      },
      { label: 'NRC at Penn', href: 'https://upennnrc.org/' },
      { label: 'MIT URTC', href: 'https://urtc.mit.edu' },
    ],
  },
  {
    id: 'operational-parallels',
    title:
      'Operational parallels between biologically-informed machine learning and dopaminergic / acetylcholinergic mechanisms',
    status: 'completed',
    meta: 'Poster · NYC Neuromodulation & World Neurology 2026',
    org: 'ThinkNeuro',
    link: 'https://doi.org/10.6084/m9.figshare.33115934',
    linkLabel: 'View on Figshare',
    plain:
      'Investigated how closely machine-learning models resemble neuronal mechanisms behind error-based learning and memory. A featured abstract and poster at the 2026 International NYC Neuromodulation Conference.',
    detail:
      'First-author work evaluating operational parallels between dopaminergic / acetylcholinergic mechanisms and biologically-informed ML models. Presented after a ThinkNeuro Spring Research Symposium poster and oral defense; Figshare DOI available while journal publication is pending.',
    highlights: [
      'NYC Neuromodulation Conference 2026',
      'Neurology World Conference (Miami)',
      'ThinkNeuro Spring Symposium poster + oral defense',
      'Figshare DOI · publication pending',
    ],
    links: [
      {
        label: 'Figshare DOI',
        href: 'https://doi.org/10.6084/m9.figshare.33115934',
      },
    ],
  },
  {
    id: 'cjd-bibliometrics',
    title:
      'Tracking the biomarker landscape: bibliometric dynamics in CJD and rapidly progressive dementia differential diagnosis',
    status: 'completed',
    meta: 'Poster · ThinkNeuro Summer Symposium 2026',
    org: 'ThinkNeuro',
    link: 'https://doi.org/10.6084/m9.figshare.33457435',
    linkLabel: 'View on Figshare',
    plain:
      'Bibliometric analysis of how biomarkers for Creutzfeldt–Jakob disease and rapidly progressive dementias are discussed and differentiated across the literature.',
    detail:
      'Poster work mapping bibliometric dynamics in CJD / rapidly progressive dementia differential diagnosis — how biomarker literature clusters, shifts, and informs clinical distinction. Presented at the ThinkNeuro Summer Research Symposium with a public Figshare DOI.',
    highlights: [
      'ThinkNeuro Summer Research Symposium poster',
      'Focus: CJD & rapidly progressive dementia biomarkers',
      'Bibliometric trend analysis',
      'Public Figshare DOI',
    ],
    links: [
      {
        label: 'Figshare DOI',
        href: 'https://doi.org/10.6084/m9.figshare.33457435',
      },
    ],
  },
  {
    id: 'hemolytic-peptides',
    title: 'Predicting hemolytic peptide activity with protein language models',
    status: 'ongoing',
    meta: 'Computational biology · USF Cheng Lab',
    org: 'USF Taneja College of Pharmacy',
    plain:
      'Using the ESM-2 protein language model to predict whether a peptide will rupture red blood cells, across 800+ sequences, under Prof. Feng Cheng.',
    detail:
      'The first study built an ESM-2 8M pipeline that classifies hemolytic activity. I now lead a second one asking whether the model’s attributions can point to substitutions that make a peptide safer without weakening it.',
    highlights: ['ESM-2 8M pipeline over 800+ peptide sequences', 'Second study pre-registered before analysis'],
    links: [],
  },
  {
    id: 'health-misinfo',
    title: 'Mental health misinformation and harm dataset',
    status: 'ongoing',
    meta: 'Natural language processing · Oakland University',
    org: 'Oakland University NLP Lab',
    plain:
      'Fact-checkers can tell you whether a mental health claim is true, but not whether it could hurt someone who is struggling. I am helping build a dataset that looks at both.',
    detail:
      'Using an AI-assisted pipeline in Python, I narrowed about 150,000 fact-checks from two large databases to 3,715 possible mental health claims, then combined the relevant ones with claims from other fact-checking sources. After screening, deduplication, and lab review, the final set has 199 claims. Next, psychology experts will rate each one for accuracy and potential harm.',
    highlights: [
      '199 claims on topics like depression, anxiety, ADHD, sleep, and substance use',
      'About 150,000 fact-checks searched, plus other fact-checking sources',
      'Python, NLP data pipelines, REST APIs, dataset curation, and annotation design',
    ],
    links: [],
  },
]

/** `id` matches the research item the poster belongs to. */
export type Poster = { id: string; name: string; where: string; src: string; width: number; height: number; pdf: string; alt: string }

export const posters: Poster[] = [
  {
    id: 'mitophagy', name: 'Mitophagy review', where: 'As presented at the National Research Conference at Penn, 2026',
    src: `${import.meta.env.BASE_URL}posters/mitophagy.webp`, width: 2600, height: 1949, pdf: `${import.meta.env.BASE_URL}posters/mitophagy.pdf`,
    alt: 'Research poster: Targeting PINK1/Parkin Mitophagy with Nanoparticles in Parkinson’s Disease. Of 91 records found, one study met all criteria.',
  },
  {
    id: 'operational-parallels', name: 'Neurons and ML', where: 'Presented at the NYC Neuromodulation Conference, 2026',
    src: `${import.meta.env.BASE_URL}posters/operational-parallels.webp`, width: 2200, height: 3113, pdf: `${import.meta.env.BASE_URL}operational-parallels-poster.pdf`,
    alt: 'Research poster: From Neurotransmitters to Algorithms, comparing dopamine and acetylcholine mechanisms with biologically informed machine learning models.',
  },
  {
    id: 'cjd-bibliometrics', name: 'CJD biomarkers', where: 'Presented at the ThinkNeuro Summer Research Symposium, 2026',
    src: `${import.meta.env.BASE_URL}posters/cjd-bibliometrics.webp`, width: 2600, height: 1462, pdf: `${import.meta.env.BASE_URL}posters/cjd-bibliometrics.pdf`,
    alt: 'Research poster: Tracking the Biomarker Landscape, a bibliometric study of Creutzfeldt-Jakob disease and rapidly progressive dementia.',
  },
]

/** Approved guestbook notes, newest first, such as { name: 'Ada', date: 'Jan 2027', note: 'Hello!' }. */
export const guestbook: { name: string; date: string; note: string }[] = []

// Newest first. Dates only where they are publicly confirmed.
export const updates: Update[] = [
  { id: 'sccurs', date: 'Nov 2026', source: 'SDSU SCCURS', title: 'Presented the PINK1/Parkin mitophagy poster at SCCURS', href: 'https://doi.org/10.21203/rs.3.rs-10308858/v1' },
  { id: 'mhacks', date: 'Oct 2026', source: 'MHacks', title: 'Built One Market, a real-time market of 1M trading actors, at MHacks', href: 'https://one-market.tech' },
  { id: 'tropics', date: 'Sep 2026', source: 'USF', title: 'Joined the TROPICS Lab to work on measuring blood flow in the brain with light' },
  { id: 'amgen', date: 'Jun 2026', source: 'Amgen', title: 'DigitalTwin (Wayfind) won 1st Place and Best Presenter at the Amgen STEM Entrepreneurship Camp', href: 'https://github.com/kalebrodriguez/digital-twin-1' },
]

export const experience: ExperienceItem[] = [
  {
    id: 'tropics-lab',
    org: 'USF TROPICS Lab',
    role: 'Research Assistant',
    period: 'Sep 2026 to present',
    note: 'Software for a light-based, non-invasive way to monitor blood flow in the brain.',
    detail: 'I work with Dr. Ashwin Parthasarathy on pathlength-resolved diffuse correlation spectroscopy, developing interface and software tools for the lab’s system.',
    highlights: ['Pathlength-resolved diffuse correlation spectroscopy', 'Interface and software tools for the instrument'],
  },
  {
    id: 'oakland',
    org: 'Oakland University NLP Lab',
    role: 'Research Assistant',
    period: 'May 2026 to present',
    note: 'Helping build a dataset of mental health claims, rated for both accuracy and potential harm.',
    detail: 'In Dr. Weicheng Ma’s lab, I built an AI-assisted Python pipeline that searched about 150,000 fact-checks for mental health claims. With other sources added, then screening and lab review, the final set has 199 claims.',
    highlights: ['199-claim dataset, ready for expert rating', 'AI-assisted pipeline over about 150,000 fact-checks'],
  },
  {
    id: 'cheng-lab',
    org: 'USF Taneja College of Pharmacy, Cheng Lab',
    role: 'Student Researcher',
    period: 'Feb 2026 to present',
    note: 'Protein language models for predicting which peptides damage red blood cells.',
    detail: 'I built an ESM-2 pipeline covering 800+ peptide sequences under Prof. Feng Cheng, and lead a second, pre-registered study.',
    highlights: ['ESM-2 8M classification pipeline', 'Leading a follow-up attribution study'],
  },
  {
    id: 'thinkneuro',
    org: 'ThinkNeuro',
    role: 'Research Associate',
    period: 'Jan 2026 to present',
    note: 'Promoted twice in nine months, from Spring Intern to Associate. On hiatus until January 2027.',
    detail: 'I led 15+ student researchers through a bibliometric study of Creutzfeldt-Jakob disease and rapidly progressive dementia, and mentored groups whose abstracts were accepted at MIT IEEE URTC and the National Research Conference at Penn. I also built the MedAlert iOS app here.',
    highlights: ['Led 15+ student researchers', 'Co-led a content program whose first cohort passed 200K views', 'Built MedAlert as a software engineering intern'],
    links: [{ label: 'ThinkNeuro', href: 'https://www.thinkneuro.org' }, { label: 'MedAlert code', href: 'https://github.com/kalebrodriguez/medalertios' }],
  },
  {
    id: 'mit-csail',
    org: 'MIT CSAIL, Mantis Rising Scholars',
    role: 'Research Intern',
    period: 'May 2026 to Dec 2026',
    note: 'Embeddings team for Mantis, a platform for exploring large scientific datasets.',
    detail: 'I mapped biomedical datasets, including ESM-2 embeddings and NASA GeneLab expression data, onto the platform and developed a project on voice signatures in Alzheimer’s and Parkinson’s under Prof. Manolis Kellis.',
    highlights: ['10+ merged pull requests', 'Mapped protein and gene-expression datasets'],
  },
  {
    id: 'koria-lab',
    org: 'USF College of Engineering, Koria Lab',
    role: 'Lab Research Assistant',
    period: 'Jun 2026 to Dec 2026',
    note: 'Purified elastin-like polypeptide fusion proteins for drug delivery and regenerative medicine.',
    detail: 'I ran bacterial expression, lysis by sonication, and inverse transition cycling, and prepared western blot gels and reagents, under Dr. Piyush Koria.',
    highlights: ['20+ expressions and purifications across 30+ samples', 'Purification data used in a lab manuscript'],
  },
  {
    id: 'nasa-genelab',
    org: 'NASA GeneLab',
    role: 'Student Intern',
    period: 'Jun 2026 to Aug 2026',
    note: 'Bioinformatics and space biology program.',
    detail: 'I analyzed omics datasets from spaceflight experiments.',
    highlights: ['Spaceflight omics analysis', 'Competitive selection'],
    links: [{ label: 'NASA space biology data', href: 'https://science.nasa.gov/biological-physical/data/' }],
  },
  {
    id: 'adventhealth',
    org: 'AdventHealth Tampa, Progressive Care Unit',
    role: 'Nursing Support Volunteer',
    period: 'Dec 2025 to Jul 2026',
    note: 'Bedside support for patients and nurses.',
    detail: 'I helped nurses with patient mobility and comfort rounds, and kept the unit stocked.',
    highlights: ['100 volunteer hours'],
  },
]

export const leadership: ExperienceItem[] = [
  {
    id: 'back-on-track',
    org: 'Back on Track, Middleton Chapter',
    role: 'Founder and Lead',
    period: 'Dec 2025 to present',
    note: 'A chapter fighting food insecurity and homelessness, inspired by poverty I saw in Ethiopia.',
    detail: 'I lead a weekly shelter breakfast where our team serves about 150 meals, roughly 8,000 over the past year. We are part of Back on Track America, a student-run nonprofit that reports 16 chapters in 7 states and works with partners like Metropolitan Ministries and Feeding Tampa Bay.',
    highlights: ['About 150 meals served each week', 'School food drive collected 120+ lbs'],
    links: [{ label: 'Back on Track America', href: 'https://backontrackus.org' }, { label: 'Our chapter on Instagram', href: 'https://www.instagram.com/backontrackmiddleton/' }, { label: 'Volunteer with a chapter', href: 'https://backontrackus.org/volunteer/' }, { label: 'Metropolitan Ministries', href: 'https://www.metromin.org' }],
  },
  {
    id: 'uoty',
    org: 'United Orthodox Tewahedo Youth (UOTY) Florida',
    role: 'Co-founder and Head of PR',
    period: 'Jul 2020 to present',
    note: 'Co-founded the Florida branch in 2020, after our church closed during the pandemic.',
    detail: 'Weekly attendance grew from 12 to an average of 70 through flyers, short-form video, and guest speakers.',
    highlights: ['200+ conferences and 25+ festivals hosted', 'Weekly attendance from 12 to 70'],
    links: [{ label: 'UOTY Florida website', href: 'https://uoty-florida.vercel.app' }],
  },
  {
    id: 'eco',
    org: 'Environmental Conservation Organization (ECO)',
    role: 'Event Coordinator, then President',
    period: '2024 to 2026',
    note: 'A 120-member environmental club working with Keep Tampa Bay Beautiful.',
    detail: 'I led cleanups and sustainability programs across campus.',
    highlights: ['120-member club', 'Partnered with Keep Tampa Bay Beautiful'],
  },
  {
    id: 'common-ground',
    org: 'Common Ground Foundation',
    role: 'State Ambassador for Florida',
    period: 'Jan 2026 to Aug 2026',
    note: 'Educational equity for immigrant and multilingual students.',
    detail: 'I connected English-language learners with tutoring and mentorship.',
    highlights: ['Recruited 50+ ESL tutors'],
    links: [{ label: 'Common Ground Foundation', href: 'https://www.commonground808.com/' }],
  },
  {
    id: 'soccer',
    org: 'Middleton Varsity and Florida Premier SC',
    role: 'Varsity Starter and Club Captain',
    period: 'Oct 2023 to present',
    note: 'Year-round soccer for school and club.',
    detail: 'At Middleton I started in two district semifinals and the school’s first District Final. I captained my club team for 2025 to 2026.',
    highlights: ['Middleton’s first District Final'],
  },
]

export const education = [
  { org: 'Middleton High School', detail: 'Cyber Security (CSIT) Magnet. 13 AP courses, AP Scholar with Honor.', period: 'Aug 2023 to May 2027' },
  { org: 'University of South Florida, University of Florida, and Hillsborough College', detail: 'Dual enrollment. 24 college courses and 85+ credits expected by graduation, including upper-level USF courses.', period: 'May 2023 to May 2027' },
]

export const skills = {
  Languages: ['Python', 'Java', 'Swift / SwiftUI', 'JavaScript', 'TypeScript', 'Rust', 'R'],
  'Research and data': ['ESM-2 protein language models', 'EEG signal processing', 'NLP', 'PyTorch', 'Bibliometrics', 'Scoping reviews'],
  'Wet lab': ['Protein expression', 'Purification (ITC)', 'Western blot preparation', 'Biosafety'],
  Tools: ['React', 'FastAPI', 'Supabase', 'Git / GitHub', 'Docker', 'SpacetimeDB'],
  Spoken: ['English', 'Amharic'],
}

export const awards = [
  'Amgen STEM Entrepreneurship Camp: 1st Place and Best Presenter in Health and Wellness, for DigitalTwin / Wayfind (2026)',
  'TYE Tampa Bay: Finalist, Posture+ (2026)',
  'TSA Biotechnology Design: 7th Place, Florida (2026)',
  'HOSA Regional CPR / First Aid: 1st Place, state qualifier',
  'FBLA: 2nd Place Parliamentary Procedures, 4th Place UX Design',
  'AP Scholar with Honor',
  'College Board National Recognition Program',
  'National Honor Society and Science National Honor Society',
  '600+ community service hours',
]

export const certifications = [
  'NASA Open Science Essentials',
  'USF Biosafety, Lab Safety, Laser Safety, and Biomedical Waste',
  'Knowledge Pillars Python and Java Coding Specialist',
  'CompTIA IT Fundamentals (ITF+)',
  'ITS Networking; ITS Device Configuration and Management',
  'PMI Project Management Ready',
  'American Red Cross CPR / AED',
]

export const statusLabels: Record<string, string> = {
  active: 'Active',
  ongoing: 'Ongoing',
  shipped: 'Shipped',
  prototype: 'Prototype',
  completed: 'Completed',
  published: 'Preprint',
}
