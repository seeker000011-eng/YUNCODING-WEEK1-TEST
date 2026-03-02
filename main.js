const generateBtn = document.getElementById('generate');
const numberElements = document.querySelectorAll('.number');
const canvas = document.getElementById('starry-sky');
const ctx = canvas.getContext('2d');

// --- Sound Effects ---
const moktakSound = document.getElementById('moktak-sound');
const soundPool = [moktakSound];
const MAX_SOUND_INSTANCES = 6;

let soundsReady = false;

async function initializeAudio() {
    if (soundsReady) return true;

    try {
        moktakSound.volume = 0;
        await moktakSound.play();
        moktakSound.pause();
        moktakSound.currentTime = 0;
        moktakSound.volume = 1;
        soundsReady = true;
        return true;
    } catch (error) {
        soundsReady = false;
        return false;
    }
}

function getPlayableSound() {
    const idleSound = soundPool.find(sound => sound.paused || sound.ended);
    if (idleSound) {
        idleSound.currentTime = 0;
        return idleSound;
    }

    if (soundPool.length < MAX_SOUND_INSTANCES) {
        const sound = new Audio(moktakSound.currentSrc || moktakSound.src);
        sound.preload = 'auto';
        sound.playsInline = true;
        sound.setAttribute('playsinline', '');
        soundPool.push(sound);
        return sound;
    }

    const recycledSound = soundPool[0];
    recycledSound.pause();
    recycledSound.currentTime = 0;
    return recycledSound;
}

function playMoktakSound() {
    if (!soundsReady) return;

    const sound = getPlayableSound();
    sound.play().catch(() => {});
}

document.body.addEventListener('pointerdown', () => {
    initializeAudio();
}, { once: true });
document.body.addEventListener('touchstart', () => {
    initializeAudio();
}, { once: true });

// --- Theme Switcher ---
const themeButtons = document.querySelectorAll('.theme-button');
themeButtons.forEach(button => {
    button.addEventListener('click', async () => {
        await initializeAudio();
        playMoktakSound();

        const theme = button.dataset.theme;
        document.body.className = `theme-${theme}`;
        themeButtons.forEach(btn => btn.classList.remove('active'));
        button.classList.add('active');

        if (theme === 'forest' || theme === 'zen') {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        } else {
            createStars();
        }
    });
});

// --- Starry Sky Animation ---
let stars = [];
let numStars = 200;

function setCanvasSize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

function createStars() {
    stars = [];
    const currentTheme = document.body.className;
    let starColor = 'rgba(255, 255, 255,';
    if (currentTheme.includes('space')) {
        numStars = 400;
        starColor = 'rgba(224, 230, 240,';
    } else {
        numStars = 200;
    }

    for (let i = 0; i < numStars; i++) {
        stars.push({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 1.5 + 0.5,
            alpha: Math.random(),
            deltaAlpha: Math.random() * 0.02 - 0.01,
            color: starColor
        });
    }
}

function drawStars() {
    if (document.body.className.includes('forest') || document.body.className.includes('zen')) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
    }
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    stars.forEach(star => {
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = `${star.color}${star.alpha})`;
        ctx.fill();
    });
}

function updateStars() {
    if (document.body.className.includes('forest') || document.body.className.includes('zen')) return;
    stars.forEach(star => {
        star.alpha += star.deltaAlpha;
        if (star.alpha <= 0 || star.alpha >= 1) {
            star.deltaAlpha *= -1;
        }
        star.x += 0.1;
        if (star.x > canvas.width) {
            star.x = 0;
        }
    });
}

function animate() {
    updateStars();
    drawStars();
    requestAnimationFrame(animate);
}

// --- Lotto Generator ---
generateBtn.addEventListener('click', async () => {
    await initializeAudio();
    if (generateBtn.disabled) return;
    generateBtn.disabled = true;

    playMoktakSound();

    const finalNumbers = generateUniqueNumbers();
    const animationIntervals = [];

    numberElements.forEach((element, index) => {
        let randomChangeCount = 0;
        const maxChanges = 15 + (index * 4); // Slightly faster animation

        animationIntervals[index] = setInterval(() => {
            element.textContent = Math.floor(Math.random() * 45) + 1;
            randomChangeCount++;

            if (randomChangeCount >= maxChanges) {
                clearInterval(animationIntervals[index]);
                element.textContent = finalNumbers[index];
                playMoktakSound();

                if (index === numberElements.length - 1) {
                    generateBtn.disabled = false;
                }
            }
        }, 70); // Slightly slower interval for a calmer feel
    });
});

function generateUniqueNumbers() {
    const numbers = new Set();
    while (numbers.size < 6) {
        const randomNumber = Math.floor(Math.random() * 45) + 1;
        numbers.add(randomNumber);
    }
    return Array.from(numbers).sort((a, b) => a - b);
}

// --- Initial Setup ---
window.addEventListener('resize', () => {
    setCanvasSize();
    if (!document.body.className.includes('forest') && !document.body.className.includes('zen')) {
        createStars();
    }
});

document.querySelector('.theme-button[data-theme="zen"]').classList.add('active');
setCanvasSize();
animate();
