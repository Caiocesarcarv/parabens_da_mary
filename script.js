window.onload = () => {
  window.scrollTo({
    top: 0,
    behavior: 'instant' // ou 'smooth' se quiser animação
  });
};

const slides = [
  {
    bg: 'videos/video_mary.mp4',
    type: 'video',
    capa: 'images/capa1.png',
    musica: 'musicas/monalisa.mp3'
  },
  {
    bg: 'images/fundo2.jpg',
    type: 'image',
    capa: 'images/capa2.png',
    musica: 'musicas/2.0_bts.mp3'
  },
  {
    bg: 'images/fundo3.jpg',
    type: 'image',
    capa: 'images/capa3.png',
    musica: 'musicas/cartas_roupanova.mp3'
  },
  {
    bg: 'images/fundo4.jpg',
    type: 'image',
    capa: 'images/capa4.png',
    musica: 'musicas/feeling_good.mp3'
  },
  {
    bg: 'images/fundo5.jpg',
    type: 'image',
    capa: 'images/capa5.png',
    musica: 'musicas/mel_musica.mp3'
  }
];

let current = 0;

const bg1      = document.getElementById('bg1');
const bg2      = document.getElementById('bg2');
const capa     = document.getElementById('capa');
const bgVideo = document.getElementById('bg-video');

const btnNext  = document.getElementById('next');
const btnBack  = document.getElementById('back');
const btnPause = document.getElementById('pause');

const tempo      = document.getElementById('tempo');
const progress   = document.getElementById('progress');
const currentEl  = document.getElementById('current');
const durationEl = document.getElementById('duration');

// 🔥 cria o áudio
let audio = new Audio(slides[0].musica);

let active = bg1, inactive = bg2;

// 🔥 Pré-carrega imagens
slides.forEach(slide => {
  new Image().src = slide.bg;
  new Image().src = slide.capa;
});

// 🎯 formatar tempo
function formatarTempo(segundos) {
  const min = Math.floor(segundos / 60);
  const sec = Math.floor(segundos % 60);
  return `${min}:${sec < 10 ? '0' : ''}${sec}`;
}

// 🎯 TROCAR TUDO (fundo + capa + música)
function trocarSlide(index, autoplay = true) {

  // 🎥 se for vídeo
  if (slides[index].type === 'video') {
    bgVideo.src = slides[index].bg;
    bgVideo.style.display = 'block';
    bgVideo.play();

    // esconde imagens
    bg1.style.display = 'none';
    bg2.style.display = 'none';

  } else {
    // 🖼️ se for imagem
    bgVideo.pause();
    bgVideo.style.display = 'none';

    bg1.style.display = 'block';
    bg2.style.display = 'block';

    inactive.style.backgroundImage = `url(${slides[index].bg})`;
    inactive.classList.add('bg-active');
    active.classList.remove('bg-active');

    [active, inactive] = [inactive, active];
  }

  // 🖼️ capa
  capa.src = slides[index].capa;

  // 🎧 música
  audio.src = slides[index].musica;
  audio.load();

  if (autoplay) {
    audio.play();

    // 🔥 botão vira pause
    btnPause.classList.add('pause');
    btnPause.classList.remove('play');
  } else {
    // 🔥 botão vira play
    btnPause.classList.add('play');
    btnPause.classList.remove('pause');
  }
}

// 🚀 Inicial — sem autoplay (bloqueado pelo navegador antes de interação)
trocarSlide(current, false);

// 🔒 Overlay de entrada
const overlay = document.getElementById('overlay');

document.getElementById('entrar').addEventListener('click', () => {
  overlay.classList.add('saindo'); // ← inicia o fade

  // remove do fluxo só depois da animação terminar
  overlay.addEventListener('transitionend', () => {
    overlay.style.display = 'none';
  }, { once: true }); // ← { once: true } garante que só roda uma vez
  audio.play();                     // agora o navegador permite
  btnPause.classList.add('pause');
  btnPause.classList.remove('play');
});

// ▶️ NEXT
btnNext.addEventListener('click', () => {
  current = (current + 1) % slides.length;
  trocarSlide(current);
});

// ⬅️ BACK
btnBack.addEventListener('click', () => {
  current = (current - 1 + slides.length) % slides.length;
  trocarSlide(current);
});

// ⏸️ PLAY / PAUSE
btnPause.classList.add('play'); // inicial
btnPause.addEventListener('click', () => {
  if (audio.paused) {
    audio.play();
    btnPause.classList.add('pause');
    btnPause.classList.remove('play');
  } else {
    audio.pause();
    btnPause.classList.add('play');
    btnPause.classList.remove('pause');
  }
});


// ⏱️ atualização da música (unificado)
audio.addEventListener('timeupdate', () => {
  if (!audio.duration) return;

  const percent = (audio.currentTime / audio.duration) * 100;

  progress.style.setProperty('--progress', percent + '%');
  progress.value = audio.currentTime;

  if (tempo) {
    tempo.textContent =
      `${formatarTempo(audio.currentTime)} / ${formatarTempo(audio.duration)}`;
  }

  if (currentEl)  currentEl.textContent  = formatarTempo(audio.currentTime);
  if (durationEl) durationEl.textContent = formatarTempo(audio.duration);
});

// 🎚️ quando carrega a música
audio.addEventListener('loadedmetadata', () => {
  if (progress)   progress.max           = audio.duration;
  if (durationEl) durationEl.textContent = formatarTempo(audio.duration);
});

audio.addEventListener('ended', () => {
  current = (current + 1) % slides.length;
  trocarSlide(current);
});

// 🎧 quando o usuário arrasta a barra
if (progress) {
  progress.addEventListener('input', () => {
    audio.currentTime = progress.value;
  });
}

const track = document.getElementById('track');

let indexCarousel = 0;
let startX = 0;
let isDragging = false;

const total = track.children.length;

// 👉 quando começa o toque
track.addEventListener('touchstart', (e) => {
  startX = e.touches[0].clientX;
  isDragging = true;
});

// 👉 quando solta
track.addEventListener('touchend', (e) => {
  if (!isDragging) return;

  let endX = e.changedTouches[0].clientX;
  let diff = startX - endX;

  if (diff > 50) {
    // 👉 arrastou pra esquerda (próxima)
    indexCarousel = Math.min(indexCarousel + 1, total - 1);
  } else if (diff < -50) {
    // 👉 arrastou pra direita (voltar)
    indexCarousel = Math.max(indexCarousel - 1, 0);
  }

  atualizarCarousel();
  isDragging = false;
});

// 👉 move
function atualizarCarousel() {
  track.style.transform = `translateX(-${indexCarousel * 100}%)`;
}