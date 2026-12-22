(() => {
  const C = window.CONFIG || {};
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];
  const intro = $('#intro'), audio = $('#audio'), bMusica = $('#boton-musica');
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); }
  }), { threshold: .05 });

  const sonar = () => audio.play().then(() => bMusica.classList.add('sonando')).catch(() => {});
  if (C.musica) audio.src = C.musica;

  function entrar() {
    intro.classList.add('fuera');
    document.body.classList.remove('bloqueado');
    if (C.musica) { bMusica.hidden = false; sonar(); }
    setTimeout(() => intro.remove(), 1300);
    $$('.revela').forEach(el => io.observe(el));
  }
  // Pase personal del enlace: ?n=Familia Pérez&p=3
  const ps = new URLSearchParams(location.search);
  let invitado = (ps.get('n') || '').trim().slice(0, 60);
  let puestos = Math.min(Math.max(parseInt(ps.get('p'), 10) || 0, 0), 10);
  if (invitado) $('#rNombre').value = invitado;
  if (puestos) { $('#rPax').max = puestos; $('#rPax').value = puestos; }
  // En la vista local, sin datos en el enlace, se muestra un ejemplo
  if (!invitado && !puestos && ['localhost', '127.0.0.1'].includes(location.hostname)) {
    invitado = 'Nombre del invitado'; puestos = 2;
  }
  if (invitado || puestos) {
    $('#paseNombre').textContent = invitado || 'Nuestro invitado';
    $('#pasePuestos').textContent = puestos ? puestos + (puestos === 1 ? ' puesto reservado' : ' puestos reservados') : '';
    $('#pase').hidden = false;
  }

  $('#abrir').addEventListener('click', () => {
    intro.classList.add('abriendo');
    if (C.musica) sonar();
    setTimeout(entrar, 1500);
  }, { once: true });
  if (location.search.includes('abierta')) entrar();

  bMusica.onclick = () => {
    if (audio.paused) sonar();
    else { audio.pause(); bMusica.classList.remove('sonando'); }
  };
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && !audio.paused) { audio.pause(); audio.dataset.auto = '1'; }
    else if (!document.hidden && audio.dataset.auto) { delete audio.dataset.auto; sonar(); }
  });

  const meta = new Date(C.fechaEvento).getTime();
  function tic() {
    let r = Math.max(0, meta - Date.now()) / 1000;
    const d = Math.floor(r / 86400); r -= d * 86400;
    const h = Math.floor(r / 3600); r -= h * 3600;
    const m = Math.floor(r / 60);
    const v = { d, h, m, s: Math.floor(r - m * 60) };
    $$('[data-c]').forEach(el => el.textContent = v[el.dataset.c]);
  }
  tic(); setInterval(tic, 1000);

  const wa = txt => window.open('https://wa.me/' + C.whatsapp + '?text=' + encodeURIComponent(txt), '_blank', 'noopener');
  $$('[data-wa]').forEach(b => b.onclick = () => wa(b.dataset.wa));
  // Confirmación: a la hoja de Google si hay scriptUrl; si no, por WhatsApp
  $('#rsvp').onsubmit = async e => {
    e.preventDefault();
    const n = $('#rNombre').value.trim(), p = Number($('#rPax').value), aviso = $('#rErr');
    const ok = n && Number.isInteger(p) && p >= 1 && p <= Number($('#rPax').max);
    aviso.textContent = ok ? '' : 'Escribe tu nombre y una cantidad de puestos entre 1 y ' + $('#rPax').max + '.';
    if (!ok) return;
    const script = String(C.scriptUrl || '').trim();
    if (!script) return wa('🏹 Confirmo mi asistencia a los XV de Grace Daniela.\nNombre: ' + n + '\nCantidad de puestos: ' + p);
    const boton = $('#rsvp button');
    boton.disabled = true; aviso.textContent = 'Enviando…';
    try {
      const r = await fetch(script, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action: 'rsvp', nombre: n, asiste: 'si', personas: p, puestos: puestos || '', invitado: (ps.get('n') || '').trim() }) });
      if (!(await r.json()).ok) throw new Error('rechazado');
      aviso.textContent = '¡Gracias, ' + n + '! Tu asistencia quedó confirmada ✨';
    } catch (err) {
      aviso.textContent = 'No se pudo enviar. Revisa tu conexión e inténtalo de nuevo.';
    }
    boton.disabled = false;
  };
  // Galería: botón + QR (img/qr-drive.png). Sin enlace solo se ve un aviso en la vista local.
  if (C.drive) {
    $('#btnDrive').href = $('#qrEnlace').href = C.drive;
    $('#qrImg').src = 'img/qr-drive.png';
    $('#galeria').hidden = false;
  } else if (['localhost', '127.0.0.1'].includes(location.hostname)) {
    $('#qrEnlace').textContent = 'Aquí va el QR (falta el enlace de Drive)';
    $('#galeria').hidden = false;
  }
})();
