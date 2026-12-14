// Maps catalogue ids to real brand icons from the taste-skill kit (logos set, CC0) and prints the fetch command.
// Hand-curated on purpose: auto-matching gave GitHub's mark to every repo and Cursor's to "Cursor Directory".
// Only icon names are looked up; nothing about the catalogue leaves the machine.
// Usage: node scripts/icons-map.mjs   (then run the printed command once, from this folder)
import { writeFileSync } from 'node:fs';
const MAP = {
  'react-js': 'react', astro: 'astro', figma: 'figma', lovable: 'lovable', 'v0-by-vercel': 'v0', cursor: 'cursor',
  'kiro-trae': 'kiro', 'claude-code-cli': 'claude', claude: 'claude', gemini: 'gemini', perplexity: 'perplexity',
  'deepseek-grok-meta-ai': 'deepseek', 'github-copilot-poe': 'github-copilot', sentry: 'sentry', ollama: 'ollama',
  n8n: 'n8n', 'zapier-uipath-power-automate': 'zapier', notion: 'notion', obsidian: 'obsidian', dify: 'dify',
  'nvidia-nim-build-nvidia-com': 'nvidia', 'vercel-ai-accelerator': 'vercel', 'windows-11-godmode': 'windows',
  'ibm-quantum': 'ibm', 'playwright-cli': 'playwright', 'gemini-notebook-notebooklm': 'gemini',
  chatgpt: 'openai', replit: 'logos:replit-icon', 'bolt-new': 'logos:bolt-icon', 'huggingface-starcoder': 'logos:hugging-face-icon',
  'whimsical-miro': 'logos:miro-icon', mantine: 'logos:mantine-icon',
  // added 2026-12-04 for the content batches
  'codex-cli': 'openai', 'openai-agents-sdk': 'openai', 'github-mcp-server': 'github', 'github-actions': 'github', dependabot: 'github',
  'supabase-mcp': 'supabase', 'docker-mcp-catalog-and-toolkit': 'docker', 'cloudflare-remote-mcp-guide': 'cloudflare', 'linear-mcp': 'linear',
  'figma-mcp-server': 'figma', 'notion-mcp': 'notion', vitest: 'vitest', langchain: 'langchain', 'playwright-mcp': 'playwright',
  'netlify-documentation': 'netlify', k6: 'grafana', langfuse: 'langfuse', 'sentry-mcp': 'sentry', cline: 'cline', groq: 'groq', crewai: 'crewai',
  'together-ai': 'logos:togetherai-icon', 'weights-and-biases': 'logos:wandb-icon',
  'claude-agent-sdk': 'anthropic', 'anthropics-skills': 'anthropic', 'claude-documentation': 'anthropic',
  'tailwind-css': 'tailwindcss', storybook: 'storybook', starlight: 'astro', openrouter: 'openrouter',
};
writeFileSync('data/icon-map.json', JSON.stringify(Object.fromEntries(Object.entries(MAP).map(([id, s]) => [id, s.replace(/^logos:/, '')])), null, 1));
console.log(`${Object.keys(MAP).length} ids mapped. Fetch once with:\nnode <skill>/scripts/icons.mjs fetch ${[...new Set(Object.values(MAP))].join(' ')} --out site/icons`);
