// ============================================================
// script_web1.js — Jin Teko Player Page
// Firebase Compat SDK — dengan Nama Pemain & Riwayat
// ============================================================

const firebaseConfig = {
    apiKey: "AIzaSyD-gZvQGS0GM-cor85tDgpYng4bQUeSxzI",
    authDomain: "jin-teko-game.firebaseapp.com",
    databaseURL: "https://jin-teko-game-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "jin-teko-game",
    storageBucket: "jin-teko-game.firebasestorage.app",
    messagingSenderId: "765930246448",
    appId: "1:765930246448:web:16a02d30046292ca1b78f5"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.database();
const currentRef = db.ref('wishes/current');
const historyRef = db.ref('wishes/history');

// ---- DOM ----
const form = document.getElementById('wishForm');
const nameInput = document.getElementById('playerName');
const input1 = document.getElementById('wish1');
const input2 = document.getElementById('wish2');
const input3 = document.getElementById('wish3');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');
const count1 = document.getElementById('count1');
const count2 = document.getElementById('count2');
const count3 = document.getElementById('count3');

// ---- Typewriter Greeting ----
const greetingEl = document.getElementById('greetingText');
const greetingMsg = '"Aku adalah Jin Teko, penjaga lampu ajaib yang abadi. Sebutkan 3 permintaanmu, dan aku akan mewujudkannya..."';
let charIdx = 0;
function typeGreeting() {
    if (charIdx < greetingMsg.length) {
        greetingEl.textContent += greetingMsg.charAt(charIdx++);
        setTimeout(typeGreeting, 38);
    }
}
setTimeout(typeGreeting, 900);

// ---- Generate Stars ----
function createStars() {
    const container = document.getElementById('starsContainer');
    for (let i = 0; i < 120; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        const s = Math.random() * 2.5 + 0.5;
        star.style.cssText = `width:${s}px;height:${s}px;left:${Math.random() * 100}%;top:${Math.random() * 100}%;--dur:${2 + Math.random() * 4}s;--delay:${Math.random() * 5}s;--brightness:${0.4 + Math.random() * 0.6}`;
        container.appendChild(star);
    }
}

// ---- Generate Particles ----
function createParticles() {
    const container = document.getElementById('magicParticles');
    const colors = ['#f5c518', '#c084fc', '#7b2fff', '#fcd34d'];
    for (let i = 0; i < 25; i++) {
        const p = document.createElement('div');
        p.className = 'particle';
        p.style.cssText = `left:${Math.random() * 100}%;bottom:-10px;background:${colors[Math.floor(Math.random() * colors.length)]};--dur:${5 + Math.random() * 8}s;--delay:${Math.random() * 8}s;--drift:${(Math.random() - 0.5) * 100}px`;
        container.appendChild(p);
    }
}

createStars();
createParticles();

// ---- Status ----
function setStatus(type, message) {
    statusDot.className = `status-dot ${type}`;
    statusText.textContent = message;
}

// ---- Char Count ----
function updateCharCount(input, countEl) {
    const len = input.value.length;
    const max = parseInt(input.getAttribute('maxlength'));
    countEl.textContent = `${len} / ${max}`;
    countEl.className = 'char-count';
    if (len >= max * 0.9) countEl.classList.add('danger');
    else if (len >= max * 0.7) countEl.classList.add('warning');
}

// ---- Send Current (real-time typing) ----
let sendTimer = null;

function sendCurrent() {
    const data = {
        name: nameInput.value.trim() || 'Anonim',
        wish1: input1.value.trim(),
        wish2: input2.value.trim(),
        wish3: input3.value.trim(),
        timestamp: Date.now()
    };
    setStatus('sending', 'Mengirim ke alam gaib...');
    currentRef.set(data)
        .then(() => {
            setStatus('connected', 'Tersalurkan ✓ — Jin Teko mendengar...');
        })
        .catch(err => {
            console.error(err);
            setStatus('error', 'Koneksi terputus — coba lagi');
        });
}

// ---- Input Listeners (real-time debounce) ----
[input1, input2, input3].forEach((inp, i) => {
    const countEl = [count1, count2, count3][i];
    inp.addEventListener('input', () => {
        updateCharCount(inp, countEl);
        clearTimeout(sendTimer);
        sendTimer = setTimeout(sendCurrent, 300);
    });
    inp.addEventListener('focus', () => inp.closest('.wish-group').style.transform = 'scale(1.01)');
    inp.addEventListener('blur', () => inp.closest('.wish-group').style.transform = 'scale(1)');
});

nameInput.addEventListener('input', () => {
    clearTimeout(sendTimer);
    sendTimer = setTimeout(sendCurrent, 300);
});

// ---- Submit: save to HISTORY + current ----
form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearTimeout(sendTimer);

    const name = nameInput.value.trim();
    const w1 = input1.value.trim();
    const w2 = input2.value.trim();
    const w3 = input3.value.trim();

    if (!name) {
        showToast('👤 Siapa namamu? Isi dulu ya!');
        nameInput.style.border = '1.5px solid #ff6b6b';
        setTimeout(() => nameInput.style.border = '', 2000);
        return;
    }

    if (!w1 || !w2 || !w3) {
        showToast('⚠️ Ucapkan ketiga permintaanmu!');
        [input1, input2, input3].forEach((inp, i) => {
            if (![w1, w2, w3][i]) {
                inp.style.border = '1.5px solid #ff6b6b';
                setTimeout(() => inp.style.border = '', 2000);
            }
        });
        return;
    }

    const data = {
        name, wish1: w1, wish2: w2, wish3: w3,
        timestamp: Date.now()
    };

    setStatus('sending', 'Mengabulkan permintaanmu...');

    // Update current + push to history
    Promise.all([
        currentRef.set(data),
        historyRef.push(data)
    ])
        .then(() => {
            setStatus('connected', '✨ Permintaan dikabulkan!');
            showToast(`🌟 Terima kasih, ${name}! Permintaanmu telah dikabulkan!`);
            triggerButtonMagic();
            // Clear form after submit
            setTimeout(() => {
                nameInput.value = '';
                input1.value = ''; input2.value = ''; input3.value = '';
                [count1, count2, count3].forEach(c => c.textContent = '0 / 120');
                setStatus('connected', 'Terhubung — Jin Teko siap mendengar');
            }, 2500);
        })
        .catch(err => {
            console.error(err);
            setStatus('error', 'Gagal — coba lagi');
        });
});

// ---- Button animation ----
function triggerButtonMagic() {
    const btn = document.getElementById('submitBtn');
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => btn.style.transform = '', 300);
}

// ---- Toast ----
function showToast(message) {
    let toast = document.querySelector('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3500);
}

// ---- Connection check ----
setStatus('disconnected', 'Menghubungkan ke dunia ajaib...');
currentRef.on('value', () => {
    setStatus('connected', 'Terhubung — Jin Teko siap mendengar');
}, (err) => {
    console.error(err);
    setStatus('error', 'Gagal terhubung — periksa koneksi internet');
});
