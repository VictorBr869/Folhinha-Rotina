// Camada de dados: liga a página (app.js) ao Supabase.
// O app só usa: banco.colecao(nome).ouvir(...) e .doc(id).{definir, juntar, apagar}
window.Banco = (() => {
  const TABELA = 'registros', COLECOES = ['habits', 'cats', 'months', 'cfg'], PAGINA = 1000;
  const cfg = window.CONFIG || {};
  const configurado = /^https?:\/\//.test(cfg.SUPABASE_URL || '') && !/SEU-PROJETO/.test(cfg.SUPABASE_URL) && !!cfg.SUPABASE_KEY && !/COLE_AQUI/.test(cfg.SUPABASE_KEY);
  const sb = configurado ? supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_KEY) : null;
  const ouvintes = {};
  let escritas = 0, lendo = false, denovo = false;

  // Traduz erros: 'unavailable' = vale tentar de novo; 'recusado' = não adianta repetir
  const erro = (e, status) => ({ code: !status || status >= 500 || status === 429 ? 'unavailable' : 'recusado', message: e?.message || 'erro' });
  async function executar(pedido) {
    escritas++;
    try {
      const { error, status } = await pedido;
      if (error) throw erro(error, status);
    } finally { escritas++; }
  }

  // Lê tudo e avisa o app. Se algo foi gravado durante a leitura, lê de novo para não mostrar dado velho.
  async function atualizar() {
    if (lendo) { denovo = true; return; }
    lendo = true; denovo = false;
    const antes = escritas;
    try {
      const linhas = [];
      for (let i = 0; ; i += PAGINA) {
        const { data, error, status } = await sb.from(TABELA).select('colecao,id,dados').order('colecao').order('id').range(i, i + PAGINA - 1);
        if (error) throw erro(error, status);
        linhas.push(...data);
        if (data.length < PAGINA) break;
      }
      if (antes !== escritas) denovo = true;
      else for (const c of COLECOES) {
        const m = {};
        for (const l of linhas) if (l.colecao === c) m[l.id] = l.dados;
        ouvintes[c]?.dados(m);
      }
    } catch (e) { for (const c of COLECOES) { ouvintes[c]?.falha(e); break; } }
    lendo = false;
    if (denovo) setTimeout(atualizar, 300);
  }

  function iniciar() {
    atualizar();
    // Ao voltar para a aba, busca o que foi marcado em outro aparelho
    document.addEventListener('visibilitychange', () => document.hidden || atualizar());
    addEventListener('online', atualizar);
    setInterval(() => document.hidden || atualizar(), 60000);
  }

  const colecao = nome => ({
    ouvir(dados, falha) { ouvintes[nome] = { dados, falha }; },
    doc: id => ({
      definir: dados => executar(sb.from(TABELA).upsert({ colecao: nome, id, dados, atualizado_em: new Date().toISOString() }, { onConflict: 'usuario_id,colecao,id' })),
      juntar: dados => executar(sb.rpc('gravar_parte', { p_colecao: nome, p_id: id, p_dados: dados })),
      apagar: () => executar(sb.from(TABELA).delete().eq('colecao', nome).eq('id', id))
    })
  });

  return { configurado, auth: sb?.auth, colecao, iniciar };
})();
