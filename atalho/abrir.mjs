// Abre a Folhinha da rotina sem precisar do VS Code.
//   node atalho/abrir.mjs            liga o servidor (se estiver desligado) e abre o navegador
//   node atalho/abrir.mjs --atalho   cria o atalho na Área de Trabalho do Windows
//   node atalho/abrir.mjs --parar    desliga o servidor
import { spawn, spawnSync } from 'node:child_process';
import { createReadStream, existsSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const PORTA = 3000, URL_SITE = `http://localhost:${PORTA}`;
const este = fileURLToPath(import.meta.url), pasta = path.dirname(este), raiz = path.dirname(pasta), dist = path.join(raiz, 'dist');
const pidArq = path.join(tmpdir(), 'folhinha-rotina.pid'), win = process.platform === 'win32';
const ps = (cmd, env) => spawnSync('powershell.exe', ['-NoProfile', '-Command', cmd], { env: { ...process.env, ...env }, windowsHide: true, encoding: 'utf8' });
const esperar = ms => new Promise(r => setTimeout(r, ms));

function falhar(t) {
  console.error('\nErro: ' + t + '\n');
  // Pelo atalho não há terminal visível, então o erro aparece em uma janela
  if (win && modo === undefined)
    ps("Add-Type -AssemblyName System.Windows.Forms; [void][System.Windows.Forms.MessageBox]::Show($env:FOLHINHA_MSG, 'Folhinha da rotina')", { FOLHINHA_MSG: t });
  process.exit(1);
}

// 'nosso' = o site já está no ar; 'outro' = a porta é de outro programa; 'livre' = desligado
async function estado() {
  try {
    const r = await fetch(`http://127.0.0.1:${PORTA}/`, { signal: AbortSignal.timeout(2000) });
    return (await r.text()).includes('<title>Folhinha da rotina</title>') ? 'nosso' : 'outro';
  } catch (e) { return e.cause?.code === 'ECONNREFUSED' ? 'livre' : 'outro'; }
}

function montar() {
  const cfg = path.join(dist, 'config.js'), env = path.join(raiz, '.env');
  if (existsSync(cfg) && (!existsSync(env) || statSync(env).mtimeMs <= statSync(cfg).mtimeMs)) return;
  const r = spawnSync(process.execPath, [path.join(raiz, 'build.js')], { cwd: raiz, encoding: 'utf8', windowsHide: true });
  if (r.status !== 0) falhar((r.stderr || 'não consegui montar o site.').replace(/^\s*Erro:\s*/, '').trim());
}

function servir() {
  const TIPOS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.txt': 'text/plain; charset=utf-8' };
  createServer((q, s) => {
    let p;
    try { p = decodeURIComponent(new URL(q.url, URL_SITE).pathname); } catch { s.writeHead(400).end(); return; }
    const f = path.join(dist, p === '/' ? 'index.html' : p);
    // Só entrega arquivos de dentro da dist/, e só para este computador (127.0.0.1)
    if (q.method !== 'GET' || !f.startsWith(dist + path.sep) || !existsSync(f) || !statSync(f).isFile()) { s.writeHead(404).end('Não encontrado'); return; }
    s.writeHead(200, { 'content-type': TIPOS[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-cache' });
    createReadStream(f).pipe(s);
  }).on('error', () => process.exit(1)).listen(PORTA, '127.0.0.1', () => writeFileSync(pidArq, String(process.pid)));
}

async function abrir() {
  montar();
  let e = await estado();
  if (e === 'livre') {
    spawn(process.execPath, [este, '--servir'], { cwd: raiz, detached: true, windowsHide: true, stdio: 'ignore' }).unref();
    for (let i = 0; i < 40 && e !== 'nosso'; i++) { await esperar(150); e = await estado(); }
  }
  if (e !== 'nosso') falhar(`a porta ${PORTA} está sendo usada por outro programa. Feche-o e tente de novo.`);
  if (win) spawn('cmd.exe', ['/c', 'start', '', URL_SITE], { detached: true, windowsHide: true, stdio: 'ignore' }).unref();
  console.log('Aberto em ' + URL_SITE);
}

function atalho() {
  if (!win) falhar('o atalho só pode ser criado no Windows.');
  montar();
  const r = ps(`$ErrorActionPreference='Stop'; $d=[Environment]::GetFolderPath('Desktop'); $s=(New-Object -ComObject WScript.Shell).CreateShortcut((Join-Path $d 'Folhinha da rotina.lnk')); $s.TargetPath=$env:F_NODE; $s.Arguments='"'+$env:F_ARQ+'"'; $s.WorkingDirectory=$env:F_DIR; $s.IconLocation=$env:F_ICO+',0'; $s.WindowStyle=7; $s.Description='Abrir a Folhinha da rotina'; $s.Save()`,
    { F_NODE: process.execPath, F_ARQ: este, F_DIR: raiz, F_ICO: path.join(pasta, 'icone.ico') });
  if (r.status !== 0) falhar('não consegui criar o atalho. ' + (r.stderr || ''));
  console.log('Pronto: o atalho "Folhinha da rotina" está na sua Área de Trabalho.');
}

async function parar() {
  // Confere se é mesmo o nosso servidor antes de encerrar o processo
  if (await estado() !== 'nosso' || !existsSync(pidArq)) return console.log('O servidor do atalho já está desligado.');
  try { process.kill(Number(readFileSync(pidArq, 'utf8'))); } catch {}
  rmSync(pidArq, { force: true });
  console.log('Servidor desligado.');
}

const modo = process.argv[2];
if (modo === '--servir') servir(); else if (modo === '--atalho') atalho(); else if (modo === '--parar') await parar(); else await abrir();
