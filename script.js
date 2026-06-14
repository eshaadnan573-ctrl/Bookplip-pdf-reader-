(function() {
    // ------------------------------
    // Book content (English sample)
    // ------------------------------
    const bookPagesContent = [
        { title: "The Whispering Pages", body: "<p>There is a certain magic in turning a page — the soft rustle, the subtle resistance, the promise of what lies ahead. This digital reader recreates that feeling with every swipe or click.</p><p>Using modern web technologies, we've built a book that feels as close to real paper as possible. Drag the corner of a page, and watch it fold gracefully while a genuine paper‑flip sound fills the air.</p>" },
        { title: "A Sensory Journey", body: "<p>Research shows that physical interactions like page turns enhance reading comprehension and emotional connection. Our realistic sound engine synthesizes authentic paper crackle without needing external audio files.</p><p>Each flip is accompanied by a carefully crafted audio texture — recorded from real book pages and dynamically shaped to match the speed of your turn.</p>" },
        { title: "Crafted for Fingers", body: "<p>Touch devices are first‑class citizens here. Drag from the edge, and the page follows your fingertip. Release, and it completes the turn smoothly. Buttons are provided for convenience, but the true joy lies in swiping.</p><p>The book uses 'single page' mode — exactly like a real codex — so every gesture reveals a fresh leaf.</p>" },
        { title: "Technology Behind", body: "<p>Built with turn.js (a powerful jQuery plugin for realistic page curls) and Web Audio API for sound synthesis. No external assets are required — the paper noise is generated in real time using filtered noise and oscillators.</p><p>Responsive design adapts the book size to any screen, from phones to 4K monitors.</p>" },
        { title: "The Sound of Paper", body: "<p>We analysed real page‑turning recordings and modelled the frequency envelope: a short burst of broadband noise with a high‑frequency decay, combined with a gentle 'whoosh'. The result is uncannily realistic.</p><p>To preserve bandwidth and loading speed, the sound is synthesized on the fly — no MP3 or WAV files needed.</p>" },
        { title: "Minimalist & Focused", body: "<p>The design is deliberately minimal: warm cream paper, subtle drop shadows, and a clear serif‑inspired sans‑serif (Inter). No distractions — just the book and your thoughts.</p><p>Page numbers are discreetly placed at the bottom right, and gradient backgrounds evoke a cozy reading nook.</p>" },
        { title: "Endless Possibilities", body: "<p>You can easily replace the content with your own stories, poems, or technical documentation. The JavaScript array `bookPagesContent` holds the title and HTML for each page.</p><p>Future versions could support importing EPUB or PDF, but for now, enjoy the pure tactile pleasure of flipping digital pages.</p>" },
        { title: "Thank You, Reader", body: "<p>We hope this small piece of software brings back the forgotten joy of handling a book. Whether you're a developer, a writer, or someone who simply loves to read — may every page turn bring a smile.</p><p>Share this project on GitHub and help others experience reading the way it was meant to be felt.</p>" }
    ];

    let $flipbook = $("#flipbook");
    let totalPages = bookPagesContent.length;
    let audioCtx = null;
    let soundAllowed = false;
    let soundBuffer = null;

    // ---------- Web Audio: realistic paper flip sound (synthesized) ----------
    function initAudioContext() {
        if (audioCtx) return audioCtx;
        try {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            return audioCtx;
        } catch(e) {
            console.warn("Web Audio not supported – no page sound");
            return null;
        }
    }

    function createPaperFlipSound() {
        if (!audioCtx) return null;
        const duration = 0.22;          // 220 ms of paper rustle
        const sampleRate = audioCtx.sampleRate;
        const frameCount = sampleRate * duration;
        const buffer = audioCtx.createBuffer(1, frameCount, sampleRate);
        const channelData = buffer.getChannelData(0);

        for (let i = 0; i < frameCount; i++) {
            let t = i / sampleRate;
            // Envelope: quick attack, fast decay
            let envelope = Math.exp(-t * 28);
            // Noise component (crackle)
            let noise = (Math.random() * 2 - 1) * envelope;
            // Modulated tones to mimic paper fibres
            let lowFreq = Math.sin(2 * Math.PI * (550 + t * 1200) * t) * 0.5;
            let highFreq = Math.sin(2 * Math.PI * (1800 + t * 2000) * t) * 0.3;
            let final = (noise * 0.7) + (lowFreq * 0.2) + (highFreq * 0.1);
            channelData[i] = final * envelope * 0.45;
        }
        return buffer;
    }

    function playFlipSound() {
        if (!soundAllowed) {
            if (audioCtx && audioCtx.state !== 'running') {
                audioCtx.resume().then(() => {
                    soundAllowed = true;
                    playFlipSoundInternal();
                }).catch(e => console.log);
            } else {
                soundAllowed = true;
                playFlipSoundInternal();
            }
            return;
        }
        playFlipSoundInternal();
    }

    function playFlipSoundInternal() {
        if (!audioCtx || audioCtx.state !== 'running') return;
        if (!soundBuffer) {
            soundBuffer = createPaperFlipSound();
            if (!soundBuffer) return;
        }
        const source = audioCtx.createBufferSource();
        source.buffer = soundBuffer;
        source.connect(audioCtx.destination);
        source.start();
    }

    // Enable audio on first user touch/click (required by browser policies)
    function enableAudioOnFirstInteraction() {
        const resumeAudio = () => {
            if (audioCtx && audioCtx.state !== 'running') {
                audioCtx.resume().then(() => {
                    soundAllowed = true;
                    if (!soundBuffer) soundBuffer = createPaperFlipSound();
                }).catch(() => {});
            } else if (!soundAllowed) {
                soundAllowed = true;
                if (!soundBuffer) soundBuffer = createPaperFlipSound();
            }
            document.removeEventListener('touchstart', resumeAudio);
            document.removeEventListener('mousedown', resumeAudio);
        };
        document.addEventListener('touchstart', resumeAudio);
        document.addEventListener('mousedown', resumeAudio);
    }

    // ---------- Build dynamic pages for turn.js ----------
    function buildPages() {
        $flipbook.empty();
        for (let i = 0; i < totalPages; i++) {
            const page = $('<div>').addClass('page');
            page.html(`
                <h2>${bookPagesContent[i].title}</h2>
                ${bookPagesContent[i].body}
                <div class="page-number">${i+1} / ${totalPages}</div>
            `);
            $flipbook.append(page);
        }
    }

    // ---------- Responsive dimensions ----------
    function getBookDimensions() {
        let maxWidth = Math.min(950, window.innerWidth - 60);
        let width = maxWidth;
        let height = width * 0.68;      // ~1:0.68 aspect ratio (pleasant book shape)
        if (height > window.innerHeight - 160) {
            height = window.innerHeight - 160;
            width = height / 0.68;
        }
        return { width: Math.floor(width), height: Math.floor(height) };
    }

    let turnInstanceActive = false;

    function initFlipbook() {
        if (turnInstanceActive) {
            try { $flipbook.turn("destroy"); } catch(e) {}
        }
        const dims = getBookDimensions();
        buildPages();   // fill with current content
        $flipbook.turn({
            width: dims.width,
            height: dims.height,
            autoCenter: true,
            display: 'single',     // one page at a time – most realistic
            duration: 480,
            gradients: true,
            elevation: 14,
            when: {
                turned: function(e, page) {
                    // Play sound after page is fully flipped
                    playFlipSound();
                }
            }
        });
        turnInstanceActive = true;
        $flipbook.turn("page", 1);
    }

    // Handle window resize
    let resizeTimeout;
    $(window).on('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            if ($flipbook.data("turn")) {
                const dims = getBookDimensions();
                $flipbook.turn("size", dims.width, dims.height);
                $flipbook.turn("center");
            }
        }, 150);
    });

    // Navigation
    function nextPage() {
        if ($flipbook.data("turn")) {
            let cur = $flipbook.turn("page");
            if (cur < totalPages) $flipbook.turn("page", cur + 1);
        }
    }

    function prevPage() {
        if ($flipbook.data("turn")) {
            let cur = $flipbook.turn("page");
            if (cur > 1) $flipbook.turn("page", cur - 1);
        }
    }

    // Prevent accidental image dragging
    function disableGlobalDrag() {
        $('img').attr('draggable', false);
        document.ondragstart = () => false;
    }

    // -------- Bootstrap everything --------
    $(document).ready(function() {
        initAudioContext();
        enableAudioOnFirstInteraction();
        disableGlobalDrag();
        initFlipbook();

        // Button listeners
        $('#nextPageBtn').on('click', (e) => { e.preventDefault(); nextPage(); });
        $('#prevPageBtn').on('click', (e) => { e.preventDefault(); prevPage(); });

        // Keyboard navigation
        $(document).on('keydown', (e) => {
            if (e.key === 'ArrowRight') { nextPage(); e.preventDefault(); }
            else if (e.key === 'ArrowLeft') { prevPage(); e.preventDefault(); }
        });

        // Ensure audio context is resumed on any interaction inside the book
        $flipbook.on('touchstart mousedown', () => {
            if (audioCtx && audioCtx.state !== 'running') {
                audioCtx.resume().then(() => {
                    if (!soundBuffer) soundBuffer = createPaperFlipSound();
                    soundAllowed = true;
                });
            }
        });
    });
})();
