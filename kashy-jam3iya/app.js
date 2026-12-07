// État global de la démo Kashy Jam3iya
const state = {
  walletBalance: 500,
  baseScore: 40,
  cotisationPts: 0,
  qrPts: 0,
  voicePts: 5, // Poids faible tant qu'un paiement QR ne confirme pas
  jam3iyaCreated: false,
  jam3iya: {
    amount: 100,
    membersCount: 10,
    months: 10,
    createdAt: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  },
  members: [
    { tour: 1, name: 'Leïla (Artisane)', role: 'Score élevé (82) • Marraine', paid: true },
    { tour: 2, name: 'Baya (Vous)', role: 'Parrainée par Leïla', paid: false, isSelf: true },
    { tour: 3, name: 'Ahmed (Épicier)', role: 'Score élevé (76)', paid: true },
    { tour: 4, name: 'Salma', role: 'Parrainée par Ahmed', paid: false },
    { tour: 5, name: 'Nadia', role: 'Nouvelle (fin de tour)', paid: false }
  ],
  pendingPinAction: null,
  currentAudio: null
};

// DOM Elements
const navBtns = document.querySelectorAll('.nav-btn');
const screens = document.querySelectorAll('.screen');

const headerScoreVal = document.getElementById('headerScoreVal');
const headerScoreChip = document.getElementById('headerScoreChip');
const walletBalanceEl = document.getElementById('walletBalance');

const btnMic = document.getElementById('btnMic');
const micStatus = document.getElementById('micStatus');
const btnSimVoice = document.getElementById('btnSimVoice');
const transcriptCard = document.getElementById('transcriptCard');
const transcriptText = document.getElementById('transcriptText');
const confirmCard = document.getElementById('confirmCard');
const btnConfirmJam3iya = document.getElementById('btnConfirmJam3iya');
const btnRejectJam3iya = document.getElementById('btnRejectJam3iya');
const btnPreviewScam = document.getElementById('btnPreviewScam');

const jam3iyaSubtitle = document.getElementById('jam3iyaSubtitle');
const accordTimestamp = document.getElementById('accordTimestamp');
const btnPlayAccord = document.getElementById('btnPlayAccord');
const btnPayCotisation = document.getElementById('btnPayCotisation');
const btnSimAllMembers = document.getElementById('btnSimAllMembers');
const membersList = document.getElementById('membersList');

const bigScoreVal = document.getElementById('bigScoreVal');
const scoreStatusText = document.getElementById('scoreStatusText');
const scoreTierBadge = document.getElementById('scoreTierBadge');
const scoreProgressFill = document.getElementById('scoreProgressFill');
const ptsCotisation = document.getElementById('ptsCotisation');
const ptsQR = document.getElementById('ptsQR');
const ptsVoice = document.getElementById('ptsVoice');

const creditCard = document.getElementById('creditCard');
const creditLockMsg = document.getElementById('creditLockMsg');
const creditUnlocked = document.getElementById('creditUnlocked');
const btnPlayCreditDarija = document.getElementById('btnPlayCreditDarija');
const btnAcceptCredit = document.getElementById('btnAcceptCredit');
const btnSimulateQR = document.getElementById('btnSimulateQR');

const audioToast = document.getElementById('audioToast');
const audioToastText = document.getElementById('audioToastText');
const btnCloseToast = document.getElementById('btnCloseToast');

const pinModal = document.getElementById('pinModal');
const pinModalDesc = document.getElementById('pinModalDesc');
const pinInput = document.getElementById('pinInput');
const btnCancelPin = document.getElementById('btnCancelPin');
const btnConfirmPin = document.getElementById('btnConfirmPin');

// Navigation
function switchScreen(targetId) {
  screens.forEach(s => s.classList.toggle('active', s.id === targetId));
  navBtns.forEach(b => b.classList.toggle('active', b.dataset.target === targetId));
}

navBtns.forEach(btn => {
  btn.addEventListener('click', () => switchScreen(btn.dataset.target));
});

// Calcul et mise à jour du Score & UI
function getTotalScore() {
  return Math.min(100, state.baseScore + state.cotisationPts + state.qrPts + state.voicePts);
}

function renderUI() {
  const score = getTotalScore();
  walletBalanceEl.textContent = state.walletBalance.toLocaleString('fr-FR');

  headerScoreVal.textContent = score;
  bigScoreVal.textContent = score;
  scoreProgressFill.style.width = `${score}%`;

  ptsCotisation.textContent = `+${state.cotisationPts} pts`;
  ptsQR.textContent = `+${state.qrPts} pts`;
  ptsVoice.textContent = `+${state.voicePts} pts`;

  if (score >= 70) {
    scoreTierBadge.textContent = 'Éligible Crédit';
    scoreTierBadge.classList.add('eligible');
    scoreStatusText.textContent = 'Bravo ! Votre score débloque le financement.';
    creditCard.classList.remove('locked');
    creditLockMsg.classList.add('hidden');
    creditUnlocked.classList.remove('hidden');
  } else {
    scoreTierBadge.textContent = 'En construction';
    scoreTierBadge.classList.remove('eligible');
    scoreStatusText.textContent = `Encore ${70 - score} pts pour débloquer les 3 000 DT`;
    creditCard.classList.add('locked');
    creditLockMsg.classList.remove('hidden');
    creditUnlocked.classList.add('hidden');
  }

  // Render Jam3iya
  if (state.jam3iyaCreated) {
    jam3iyaSubtitle.textContent = `Active • ${state.jam3iya.membersCount} membres • ${state.jam3iya.amount} DT / mois`;
    accordTimestamp.textContent = `Horodaté aujourd'hui à ${state.jam3iya.createdAt} • Accord « Nwafe9 » enregistré`;
  }

  const selfMember = state.members.find(m => m.isSelf);
  if (selfMember && selfMember.paid) {
    btnPayCotisation.textContent = 'Cotisation payée ✓';
    btnPayCotisation.disabled = true;
    btnPayCotisation.style.opacity = '0.7';
  } else {
    btnPayCotisation.textContent = `Cotiser ${state.jam3iya.amount} DT`;
    btnPayCotisation.disabled = false;
    btnPayCotisation.style.opacity = '1';
  }

  membersList.innerHTML = state.members.map(m => `
    <div class="member-row">
      <div class="member-left">
        <div class="tour-num">#${m.tour}</div>
        <div>
          <div><strong>${m.name}</strong></div>
          <div class="member-meta">${m.role}</div>
        </div>
      </div>
      <span class="${m.paid ? 'badge-paid' : 'badge-wait'}">
        ${m.paid ? 'Payé' : 'En attente'}
      </span>
    </div>
  `).join('');
}

function bumpScoreVisual() {
  headerScoreChip.classList.add('bump');
  setTimeout(() => headerScoreChip.classList.remove('bump'), 350);
}

// Audio Darija (MP3 local si dispo, sinon synthèse vocale + sous-titres)
function playDarijaAudio(mp3Path, subtitleText) {
  if (state.currentAudio) {
    state.currentAudio.pause();
    state.currentAudio = null;
  }
  if ('speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }

  audioToastText.textContent = subtitleText;
  audioToast.classList.remove('hidden');

  const audio = new Audio(mp3Path);
  state.currentAudio = audio;
  audio.play().catch(() => {
    // Fallback propre si le fichier .mp3 n'est pas encore enregistré
    if ('speechSynthesis' in window) {
      const utter = new SpeechSynthesisUtterance(subtitleText);
      utter.lang = 'fr-TN';
      utter.rate = 0.95;
      window.speechSynthesis.speak(utter);
    }
  });
}

btnCloseToast.addEventListener('click', () => {
  audioToast.classList.add('hidden');
  if (state.currentAudio) state.currentAudio.pause();
  if ('speechSynthesis' in window) window.speechSynthesis.cancel();
});

// ÉTAPE 1 : Reconnaissance vocale & simulation
function handleVoiceResult(spokenText) {
  transcriptText.textContent = `« ${spokenText} »`;
  transcriptCard.classList.remove('hidden');

  // Extraction simple des chiffres (montant et membres)
  const nums = spokenText.match(/\d+/g) || [];
  let amount = 100;
  let members = 10;
  if (nums.length >= 2) {
    // Heuristique simple pour la démo
    const n1 = parseInt(nums[0], 10);
    const n2 = parseInt(nums[1], 10);
    if (n1 >= 20) { amount = n1; members = n2; }
    else { members = n1 + 2; amount = n2; }
  }

  state.jam3iya.amount = amount;
  state.jam3iya.membersCount = members;
  state.jam3iya.months = members;

  document.getElementById('parsedMembers').textContent = members;
  document.getElementById('parsedAmount').textContent = `${amount} DT / mois`;
  document.getElementById('parsedMonths').textContent = `${members} mois`;
  document.getElementById('parsedTotal').textContent = `${(amount * members).toLocaleString('fr-FR')} DT`;

  confirmCard.classList.remove('hidden');
  micStatus.textContent = 'Phrase comprise ! Confirmez ci-dessous.';
}

btnSimVoice.addEventListener('click', () => {
  handleVoiceResult('nheb na3mel jam3iya m3a Leïla w 8 o5rin, 100 dinars fel chhar');
});

btnMic.addEventListener('click', () => {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    micStatus.textContent = 'Micro non supporté ici — utilisez le bouton Plan B.';
    return;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = 'fr-FR';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  btnMic.classList.add('listening');
  micStatus.textContent = 'J\'écoute... Parlez maintenant';

  recognition.onresult = (event) => {
    btnMic.classList.remove('listening');
    const text = event.results[0][0].transcript;
    handleVoiceResult(text);
  };

  recognition.onerror = () => {
    btnMic.classList.remove('listening');
    micStatus.textContent = 'Bruit ou micro bloqué — cliquez sur « Simuler la voix de Baya »';
  };

  recognition.onend = () => {
    btnMic.classList.remove('listening');
  };

  recognition.start();
});

btnConfirmJam3iya.addEventListener('click', () => {
  state.jam3iyaCreated = true;
  state.jam3iya.createdAt = new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
  renderUI();
  switchScreen('screen-jam3iya');
  playDarijaAudio(
    'audio/accord.mp3',
    'Mabrouk Baya ! El jam3iya tetsajlet : 10 membres, 100 DT kol chhar. El kol 9alou Nwafe9.'
  );
});

btnRejectJam3iya.addEventListener('click', () => {
  confirmCard.classList.add('hidden');
  micStatus.textContent = 'Appuyez sur le micro et réessayez';
});

btnPreviewScam.addEventListener('click', () => {
  playDarijaAudio(
    'audio/scam.mp3',
    'Intabéh Leïla ! El client yotlob el flous 9bal ma ychouf el produit, ma tsallemch ! Esta3mel paiement sécurisé Kashy.'
  );
});

// ÉTAPE 2 : Accord & Cotisation Wallet
btnPlayAccord.addEventListener('click', () => {
  playDarijaAudio(
    'audio/accord.mp3',
    'Résumé de l’accord : 10 membres ont dit Nwafe9. Tour 1 Leïla, Tour 2 Baya (parrainée). Rappel vocal avant chaque fin de mois.'
  );
});

function openPinModal(desc, actionFn) {
  pinModalDesc.textContent = desc;
  pinInput.value = '1234';
  state.pendingPinAction = actionFn;
  pinModal.classList.remove('hidden');
}

btnCancelPin.addEventListener('click', () => {
  pinModal.classList.add('hidden');
  state.pendingPinAction = null;
});

btnConfirmPin.addEventListener('click', () => {
  if (pinInput.value.length < 4) {
    alert('Veuillez entrer un code PIN à 4 chiffres.');
    return;
  }
  pinModal.classList.add('hidden');
  if (state.pendingPinAction) {
    state.pendingPinAction();
    state.pendingPinAction = null;
  }
});

btnPayCotisation.addEventListener('click', () => {
  openPinModal(`Confirmez le paiement de ${state.jam3iya.amount} DT depuis votre Wallet Kashy.`, () => {
    state.walletBalance -= state.jam3iya.amount;
    state.cotisationPts += 20; // Cotisation à l'heure = poids fort
    const selfMember = state.members.find(m => m.isSelf);
    if (selfMember) selfMember.paid = true;
    renderUI();
    bumpScoreVisual();
    playDarijaAudio(
      'audio/cotisation.mp3',
      'Ya3tik essa7a Baya ! El cotisation mte3ek t5alset à l’heure. El score mte3ek tla3 b 20 points !'
    );
  });
});

btnSimAllMembers.addEventListener('click', () => {
  state.members.forEach(m => { if (!m.isSelf) m.paid = true; });
  renderUI();
});

// Simulation d'encaissement QR client (valide l'activité commerciale)
btnSimulateQR.addEventListener('click', () => {
  state.walletBalance += 120;
  state.qrPts += 10; // Vente QR confirmée = poids fort
  renderUI();
  bumpScoreVisual();
});

// ÉTAPE 3 : Crédit expliqué en Darija
btnPlayCreditDarija.addEventListener('click', () => {
  playDarijaAudio(
    'audio/credit.mp3',
    'Marhba Baya ! Bفضل el score mte3ek, tnajem te5ou 3 000 DT l-chira el matière première. Kol chhar t5alles 275 DT لمدة 12 chhar. El total elli traja3ou houwa 3 300 DT. Ken teta5er, el parrain mte3ek yetnabbah.'
  );
});

btnAcceptCredit.addEventListener('click', () => {
  openPinModal('Confirmez la réception des 3 000 DT (versés pour vos matières premières).', () => {
    state.walletBalance += 3000;
    renderUI();
    btnAcceptCredit.textContent = 'Financement 3 000 DT débloqué ✓';
    btnAcceptCredit.disabled = true;
    playDarijaAudio(
      'audio/credit_ok.mp3',
      'Mabrouk Baya ! 3 000 DT t7attou pour ta commande de 100 sacs.'
    );
  });
});

// Init
renderUI();
