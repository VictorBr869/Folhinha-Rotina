// Lê o .env e monta a pasta dist/, que é a única que vai para o host.
// Em hosts com build (Vercel, Netlify, Cloudflare), as variáveis do painel têm prioridade sobre o .env.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';

const raiz = new URL('./', import.meta.url), arq = n => new URL(n, raiz);
const env = {};
if (existsSync(arq('.env')))
  for (const linha of readFileSync(arq('.env'), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/)) {
    const m = linha.match(/^\s*(?:export\s+)?([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^(["'])(.*)\1$/, '$2');
  }
const parar = t => { console.error('\nErro: ' + t + '\n'); process.exit(1); };
const url = (process.env.SUPABASE_URL || env.SUPABASE_URL || '').replace(/\/+$/, '');
const chave = process.env.SUPABASE_KEY || env.SUPABASE_KEY || '';

if (!/^https?:\/\/[^/\s]+$/.test(url) || url.includes('SEU-PROJETO')) parar('preencha SUPABASE_URL no .env, só com o endereço: https://xxxx.supabase.co');
if (!chave || chave.includes('COLE_AQUI')) parar('preencha SUPABASE_KEY no .env com a chave publishable.');
// Trava: uma chave secreta aqui ficaria visível para qualquer visitante
let papel = '';
try { papel = JSON.parse(Buffer.from(chave.split('.')[1], 'base64url')).role; } catch {}
if (chave.startsWith('sb_secret_') || papel === 'service_role') parar('esta é a chave SECRETA. Use a publishable (sb_publishable_...).');

rmSync(arq('dist/'), { recursive: true, force: true });
cpSync(arq('site/'), arq('dist/'), { recursive: true });
writeFileSync(arq('dist/config.js'), `window.CONFIG = ${JSON.stringify({ SUPABASE_URL: url, SUPABASE_KEY: chave }, null, 2)};\n`);
console.log('Pronto: envie o conteúdo da pasta dist/ para o seu host.');
