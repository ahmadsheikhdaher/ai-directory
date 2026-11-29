import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';

const categories = [
  ['official', 'الشركات والمختبرات الرسمية', 'Official sources', 'مصادر الإعلانات والإصدارات من الشركات والمختبرات.', 'Announcements and releases from companies and research labs.', 15],
  ['leaders', 'المؤسسون وصناع القرار', 'Leaders & founders', 'الأشخاص الذين يرسمون مستقبل الذكاء الاصطناعي.', 'The people shaping the future of AI.', 10],
  ['news', 'الأخبار العاجلة والتسريبات', 'Breaking news & leaks', 'تابع الأخبار واكتشافات المنتجات أولاً بأول.', 'Keep up with news and product discoveries.', 11],
  ['research', 'الخبراء والباحثون والآراء', 'Research & opinions', 'أبحاث وتحليلات ووجهات نظر تستحق القراءة.', 'Research, analysis, and perspectives worth reading.', 12],
  ['coding', 'البرمجة والوكلاء الذكيون', 'Agents, coding & MCP', 'أدوات وممارسات لبناء تطبيقات ووكلاء أذكى.', 'Tools and practices for building AI applications and agents.', 15],
  ['creative', 'التصميم والصور والفيديو والصوت', 'Creative & design', 'استكشف تقاطع الذكاء الاصطناعي والإبداع.', 'Explore the intersection of AI and creativity.', 13],
].map(([id, ar, en, summaryAr, summaryEn, count]) => ({ id, label: { ar, en }, summary: { ar: summaryAr, en: summaryEn }, count }));

// Arabic descriptions transcribed from the raster text in the original PDF.
// English descriptions are translations of the source, not new profile bios.
const transcript = `
OpenAI|OpenAI|تحديثات ChatGPT والنماذج الجديدة|ChatGPT updates and new models
AnthropicAI|Anthropic|إصدارات Claude والأبحاث والوكلاء|Claude releases, research, and agents
GoogleDeepMind|Google DeepMind|نماذج Gemini والأبحاث المتقدمة|Gemini models and advanced research
GoogleAI|Google AI|منتجات Google الذكية|Google's AI products
xai|xAI|تطورات Grok والنماذج|Grok developments and models
AIatMeta|AI at Meta|نماذج Meta وأبحاث الذكاء الاصطناعي|Meta models and AI research
MistralAI|Mistral AI|النماذج الأوروبية|European AI models
deepseek_ai|DeepSeek|إصدارات DeepSeek|DeepSeek releases
Alibaba_Qwen|Qwen|نماذج Qwen|Qwen models
huggingface|Hugging Face|النماذج مفتوحة المصدر|Open-source models
perplexity_ai|Perplexity|البحث بالذكاء الاصطناعي|AI-powered search
MicrosoftAI|Microsoft AI|منتجات Microsoft الذكية|Microsoft's AI products
NVIDIAAI|NVIDIA AI|المعالجات وتقنيات الذكاء الاصطناعي|Processors and AI technologies
ollama|Ollama|تشغيل النماذج محلياً|Running models locally
cohere|Cohere|النماذج وحلول المؤسسات|Models and enterprise solutions
sama|Sam Altman|Sam Altman — توجهات OpenAI المستقبلية|Sam Altman — OpenAI's future direction
gdb|Greg Brockman|Greg Brockman — تطوير منتجات OpenAI|Greg Brockman — OpenAI product development
DarioAmodei|Dario Amodei|Dario Amodei — مستقبل Claude|Dario Amodei — the future of Claude
demishassabis|Demis Hassabis|Demis Hassabis — مستقبل Gemini|Demis Hassabis — the future of Gemini
elonmusk|Elon Musk|Elon Musk — تطورات xAI|Elon Musk — xAI developments
sundarpichai|Sundar Pichai|Sundar Pichai — استراتيجية Google|Sundar Pichai — Google's strategy
satyanadella|Satya Nadella|Satya Nadella — استراتيجية Microsoft|Satya Nadella — Microsoft's strategy
arthurmensch|Arthur Mensch|Arthur Mensch — تطورات Mistral|Arthur Mensch — Mistral developments
AravSrinivas|Aravind Srinivas|Aravind Srinivas — مستقبل البحث الذكي|Aravind Srinivas — the future of intelligent search
AndrewYNg|Andrew Ng|Andrew Ng — تطبيقات الذكاء الاصطناعي|Andrew Ng — AI applications
testingcatalog|TestingCatalog|اكتشاف الميزات التجريبية قبل إطلاقها|Discovering experimental features before launch
legit_api|legit|تسريبات واكتشافات النماذج|Model leaks and discoveries
AIatBreakfast|AI Breakfast|أخبار وتسريبات الذكاء الاصطناعي|AI news and leaks
rowancheung|Rowan Cheung|ملخصات الأخبار اليومية|Daily news summaries
matthew_berman|Matthew Berman|أخبار وتجارب النماذج|News and hands-on model testing
mreflow|Matt Wolfe|Matt Wolfe — الأخبار والأدوات|Matt Wolfe — news and tools
koltregaskes|Kol Tregaskes|المستجدات التقنية|Technology updates
bentossell|Ben Tossell|المنتجات والأدوات الجديدة|New products and tools
TheRundownAI|The Rundown AI|ملخصات وأخبار يومية|Daily summaries and news
TheVerge|The Verge|الصحافة التقنية|Technology journalism
TechCrunch|TechCrunch|الشركات والمنتجات الناشئة|Startups and emerging products
karpathy|Andrej Karpathy|فهم النماذج ومستقبل البرمجة|Understanding models and the future of programming
emollick|Ethan Mollick|تجارب واقعية وتحليلات|Real-world experiments and analysis
simonw|Simon Willison|اختبار النماذج والأدوات|Testing models and tools
ylecun|Yann LeCun|آراء علمية ونقد النماذج|Scientific perspectives and model criticism
GaryMarcus|Gary Marcus|نقد وقيود الذكاء الاصطناعي|Criticism and limitations of AI
fchollet|François Chollet|قياس الذكاء وقدرات النماذج|Measuring intelligence and model capabilities
rasbt|Sebastian Raschka|شرح الأبحاث وبنية النماذج|Explaining research and model architectures
_akhaliq|AK|أحدث الأوراق البحثية|The latest research papers
jackclarkSF|Jack Clark|التحليل العلمي والاستراتيجي|Scientific and strategic analysis
natolambert|Nathan Lambert|أبحاث وتدريب النماذج|Model research and training
swyx|swyx|هندسة الذكاء الاصطناعي|AI engineering
chipro|chipro|تقييم النماذج وكفاءتها|Model evaluation and efficiency
OpenAIDevs|OpenAI Developers|أدوات OpenAI للمطورين|OpenAI tools for developers
cursor_ai|Cursor|البرمجة بالذكاء الاصطناعي|AI-assisted programming
bcherny|Boris Cherny|Claude Code|Claude Code
alexalbert__|Alex Albert|Claude وواجهات البرمجة|Claude and APIs
OfficialLoganK|Logan Kilpatrick|Gemini وأدوات المطورين|Gemini and developer tools
LangChainAI|LangChain|بناء الوكلاء الذكيين|Building AI agents
hwchase17|Harrison Chase|هندسة الوكلاء|Agent engineering
jerryjliu0|Jerry Liu|استرجاع البيانات وتطبيقات RAG|Data retrieval and RAG applications
addyosmani|Addy Osmani|البرمجة والوكلاء|Programming and agents
mattpocockuk|Matt Pocock|تطوير البرمجيات بالذكاء الاصطناعي|AI-assisted software development
_philschmid|Philipp Schmid|تطوير تطبيقات الذكاء الاصطناعي|Developing AI applications
mervenoyann|Merve Noyan|النماذج مفتوحة المصدر|Open-source models
n8n_io|n8n|الأتمتة والوكلاء|Automation and agents
vercel|Vercel|تطوير التطبيقات الذكية|Developing AI-powered applications
Replit|Replit|بناء التطبيقات بالذكاء الاصطناعي|Building applications with AI
figma|Figma|التصميم وتكاملات الذكاء الاصطناعي|Design and AI integrations
Adobe|Adobe|التصميم الاحترافي|Professional design
midjourney|Midjourney|توليد الصور|Image generation
runwayml|Runway|توليد الفيديو|Video generation
Kling_ai|Kling AI|الصور والفيديو|Images and video
LumaLabsAI|Luma AI|الفيديو والتوليد البصري|Video and visual generation
ideogram_ai|Ideogram|الصور والتصميم النصي|Images and typographic design
bfl_ml|Black Forest Labs|نماذج FLUX|FLUX models
StabilityAI|Stability AI|النماذج البصرية|Visual models
fofrAI|fofr|التجارب الإبداعية|Creative experiments
ElevenLabs|ElevenLabs|توليد الصوت|Audio generation
suno|Suno|توليد الموسيقى|Music generation
canva|Canva|أدوات التصميم الذكية|AI-powered design tools
`.trim().split('\n').map(line => line.split('|'));

const extraction = JSON.parse(await readFile('artifacts/pdf-extraction.json', 'utf8'));
const manifest = extraction.flatMap(page => [...page.text.matchAll(/^@([A-Za-z0-9_]+)$/gm)].map(match => {
  const url = `https://x.com/${match[1]}`;
  if (!page.links.some(link => link.uri === url)) throw new Error(`Missing source link annotation: ${url}`);
  return { handle: match[1], page: page.page, url };
}));
if (manifest.length !== 76 || transcript.length !== 76) throw new Error('Expected exactly 76 source records.');
let priorAccounts = [];
try { priorAccounts = JSON.parse(await readFile('src/data/accounts.json', 'utf8')); } catch { /* Initial generation. */ }
const accounts = transcript.map(([handle, name, ar, en], index) => {
  if (manifest[index].handle !== handle) throw new Error(`Source order mismatch: ${handle}`);
  const category = index < 15 ? 'official' : index < 25 ? 'leaders' : index < 36 ? 'news' : index < 48 ? 'research' : index < 63 ? 'coding' : 'creative';
  const avatar = priorAccounts.find(account => account.handle === handle)?.avatar || { status: 'unverified', url: null, sourceUrl: manifest[index].url, checkedAt: null };
  return { id: handle.toLowerCase(), handle, name, category, description: { ar, en }, url: manifest[index].url, sourcePage: manifest[index].page, avatar };
});
await mkdir('src/data', { recursive: true });
await writeFile('src/data/accounts.json', JSON.stringify(accounts, null, 2) + '\n');
await writeFile('src/data/categories.json', JSON.stringify(categories, null, 2) + '\n');
await writeFile('docs/source-manifest.json', JSON.stringify({ file: 'X_AI_Directory_AR.pdf', sha256: createHash('sha256').update(await readFile('X_AI_Directory_AR.pdf')).digest('hex'), pages: 14, extraction: 'Handles and URLs extracted from PDF text and link annotations. Arabic raster descriptions visually transcribed. English translated from the Arabic source.', accounts: manifest }, null, 2) + '\n');
console.log(`Created ${accounts.length} accounts and ${categories.length} categories.`);
