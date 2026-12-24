// Tela de entrada. O app só começa depois que existe uma sessão.
{
  const $ = i => document.getElementById(i), tela = $('login'), auth = Banco.auth;
  let modo = 'entrar', aberto = false;
  const T = {
    entrar: ['Entrar', 'Entrar', 'Criar conta', 'Esqueci a senha'],
    criar: ['Criar conta', 'Criar conta', 'Já tenho conta', ''],
    esqueci: ['Recuperar senha', 'Enviar link', 'Voltar', ''],
    nova: ['Definir nova senha', 'Salvar senha', '', '']
  };
  const msg = (t, ruim) => { $('lMsg').textContent = t || ''; $('lMsg').className = ruim ? 'err' : ''; };
  function mudar(m) {
    modo = m; const [h, b, t, e] = T[m];
    $('lT').textContent = h; $('lOk').textContent = b;
    $('lTroca').textContent = t; $('lTroca').hidden = !t;
    $('lEsq').textContent = e; $('lEsq').hidden = !e;
    $('lEmailL').hidden = m === 'nova'; $('lSenhaL').hidden = m === 'esqueci';
    $('lSenha').autocomplete = m === 'entrar' ? 'current-password' : 'new-password';
    msg('');
  }
  const PT = {
    invalid_credentials: 'E-mail ou senha incorretos.', email_not_confirmed: 'Confirme seu e-mail pelo link que você recebeu antes de entrar.',
    user_already_exists: 'Já existe uma conta com este e-mail.', weak_password: 'Senha fraca. Use mais caracteres, com letras e números.',
    signup_disabled: 'O cadastro está fechado neste site.', over_email_send_rate_limit: 'Muitos e-mails enviados. Espere cerca de uma hora.',
    over_request_rate_limit: 'Muitas tentativas. Espere alguns minutos.', email_address_not_authorized: 'O Supabase não envia e-mail para este endereço. Veja "Login" no LEIA-ME.',
    same_password: 'A nova senha precisa ser diferente da atual.', email_address_invalid: 'E-mail inválido.'
  };
  const aqui = () => location.origin + location.pathname;
  function abrir(s) {
    if (aberto || !s) return; aberto = true;
    tela.hidden = true; $('site').hidden = false; $('conta').textContent = s.user.email || '';
    iniciarApp();
  }
  $('lTroca').onclick = () => mudar(modo === 'entrar' ? 'criar' : 'entrar');
  $('lEsq').onclick = () => mudar('esqueci');
  $('sair').onclick = async () => { await auth.signOut({ scope: 'local' }); location.reload(); };
  $('lF').onsubmit = async ev => {
    ev.preventDefault();
    const email = $('lEmail').value.trim(), password = $('lSenha').value;
    if (modo !== 'nova' && !email) return msg('Digite seu e-mail.', true);
    if (modo !== 'esqueci' && password.length < (modo === 'entrar' ? 1 : 8)) return msg(modo === 'entrar' ? 'Digite sua senha.' : 'Use pelo menos 8 caracteres.', true);
    $('lOk').disabled = true; msg('Aguarde…');
    try {
      let r;
      if (modo === 'entrar') r = await auth.signInWithPassword({ email, password });
      else if (modo === 'criar') r = await auth.signUp({ email, password, options: { emailRedirectTo: aqui() } });
      else if (modo === 'esqueci') r = await auth.resetPasswordForEmail(email, { redirectTo: aqui() });
      else r = await auth.updateUser({ password });
      if (r.error) throw r.error;
      $('lSenha').value = '';
      if (modo === 'esqueci') msg('Se existir uma conta com este e-mail, o link chega em alguns minutos.');
      else if (modo === 'nova') { const s = await auth.getSession(); abrir(s.data.session); }
      else if (r.data.session) abrir(r.data.session);
      else { mudar('entrar'); msg('Conta criada. Confirme pelo link enviado ao seu e-mail e depois entre.'); }
    } catch (e) {
      msg(PT[e.code] || (/fetch|network/i.test(e.message) ? 'Não consegui falar com o servidor. Verifique a internet e se o projeto no Supabase está ativo.' : 'Não deu certo: ' + e.message), true);
    }
    $('lOk').disabled = false;
  };
  if (!Banco.configurado) {
    $('lF').hidden = true; $('lCfg').hidden = false;
  } else {
    mudar('entrar');
    // Não use await em chamadas de auth dentro deste callback: trava a biblioteca
    auth.onAuthStateChange((evento, sessao) => {
      if (evento === 'PASSWORD_RECOVERY') mudar('nova');
      else if (evento === 'SIGNED_OUT' && aberto) location.reload();
      else if (evento === 'INITIAL_SESSION') setTimeout(() => { if (modo !== 'nova') abrir(sessao); });
    });
  }
}
