document.addEventListener('DOMContentLoaded', () => {
    // --- Elements ---
    const leftSection = document.querySelector('.left-section');
    const characterGroup = document.querySelector('.character-group');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const loginButton = document.querySelector('.btn-primary');
    const togglePasswordBtn = document.querySelector('.toggle-password');
    const eyeIcon = togglePasswordBtn.querySelector('i');

    const orangeMouth = document.getElementById('orange-mouth');
    const purpleMouth = document.getElementById('purple-mouth');
    const yellowMouth = document.getElementById('yellow-mouth');

    // Select Faces for whole-face tracking
    const faces = document.querySelectorAll('.face');
    // Select pupils for inner eye tracking (Purple/Dark only)
    const trackingPupils = document.querySelectorAll('.purple-character .pupil, .dark-character .pupil');
    // Select all eyes for blinking
    const allEyes = document.querySelectorAll('.eye');

    // --- Phase 1: Page Load Animation ---
    leftSection.classList.add('initial-scatter');
    setTimeout(() => {
        leftSection.classList.remove('initial-scatter');
    }, 500);

    // --- Phase 2: Mouse Movement ---

    // LAYER 1a: FACE TRACKING (Strictly Contained)
    const updateFaces = (clientX, clientY) => {
        faces.forEach(face => {
            const charRect = face.parentElement.getBoundingClientRect();
            const charCX = charRect.left + charRect.width / 2;
            const charCY = charRect.top + charRect.height / 2;

            let offsetX = 0;
            let offsetY = 0;

            // PROPER LOOK DIRECTIONS based on request
            if (leftSection.classList.contains('embarrassed')) {
                offsetX = -20; offsetY = 12;
            } else if (leftSection.classList.contains('surprised')) {
                offsetX = 10; offsetY = 0;
            } else if (leftSection.classList.contains('login-failed')) {
                // Look Straight/Judging (No offset)
                offsetX = 0; offsetY = 0;
            } else if (leftSection.classList.contains('focused-input')) {
                offsetX = 12; offsetY = 0;
            } else if (leftSection.classList.contains('focused-password') || leftSection.classList.contains('typing-password')) {
                offsetX = 12; offsetY = 8;
            } else if (leftSection.classList.contains('anticipating')) {
                offsetX = 14; offsetY = 15;
            } else {
                // Default: Track Cursor (SAFETY RULE: SMALL LIMITS)
                const deltaX = (clientX - charCX) / 25;
                const deltaY = (clientY - charCY) / 20;

                const limitX = 15;
                const limitY = 15;
                offsetX = Math.max(-limitX, Math.min(limitX, deltaX));
                offsetY = Math.max(-limitY, Math.min(limitY, deltaY));
            }
            face.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
        });
    };

    // LAYER 1b: PUPIL TRACKING (Inner Eye Movement - Contained)
    const updatePupils = (clientX, clientY) => {
        trackingPupils.forEach(pupil => {
            const eye = pupil.parentElement;
            const eyeRect = eye.getBoundingClientRect();
            const centerX = eyeRect.left + eyeRect.width / 2;
            const centerY = eyeRect.top + eyeRect.height / 2;

            const angle = Math.atan2(clientY - centerY, clientX - centerX);
            // Reduced max distance to 3px to stay fully inside white area
            const dist = Math.min(3, Math.hypot(clientX - centerX, clientY - centerY) / 10);

            const x = Math.cos(angle) * dist;
            const y = Math.sin(angle) * dist;

            // State Overrides for PUPILS
            if (leftSection.classList.contains('embarrassed')) {
                pupil.style.transform = `translate(-5px, 2px)`;
            } else if (leftSection.classList.contains('surprised')) {
                pupil.style.transform = `translate(3px, 0)`;
            } else if (leftSection.classList.contains('login-failed')) {
                pupil.style.transform = `translate(0, 0)`; // Dead center stare
            } else if (leftSection.classList.contains('focused-input')) {
                pupil.style.transform = `translate(3px, 0)`;
            } else if (leftSection.classList.contains('focused-password')) {
                pupil.style.transform = `translate(3px, 2px)`;
            } else {
                pupil.style.transform = `translate(${x}px, ${y}px)`;
            }
        });
    };

    // LAYER 2: BODY (Smooth - NO ROTATION/TILT)
    const updateBody = (clientX, clientY) => {
        if (leftSection.classList.contains('focused-input') ||
            leftSection.classList.contains('focused-password') ||
            leftSection.classList.contains('anticipating') ||
            leftSection.classList.contains('login-failed')) {
            characterGroup.style.transform = '';
            return;
        }

        const windowW = window.innerWidth;
        const windowH = window.innerHeight;

        const xNorm = (clientX / windowW - 0.5) * 2;
        const yNorm = (clientY / windowH - 0.5) * 2;

        // No Rotation, only slight parallax translation
        const trX = xNorm * 5;
        const trY = yNorm * 5;

        // Base scale 1.6
        characterGroup.style.transform = `scale(1.6) translate(${trX}px, ${trY}px)`;
    };

    document.addEventListener('mousemove', (e) => {
        updateFaces(e.clientX, e.clientY);
        updatePupils(e.clientX, e.clientY);
        requestAnimationFrame(() => updateBody(e.clientX, e.clientY));
    });

    // --- Blinking System ---
    const triggerBlink = () => {
        // Don't blink if in special states where eyes change shape
        if (leftSection.classList.contains('surprised') ||
            leftSection.classList.contains('embarrassed') ||
            leftSection.classList.contains('login-failed')) {
            scheduleNextBlink();
            return;
        }

        // Apply blink class
        allEyes.forEach(eye => {
            // Ensure we don't blink invisible/special eyes if specific classes are active?
            // Actually .eye is generic. It's safe.
            eye.classList.add('blink');
        });

        // Close for 120ms (Blink Speed: Quick)
        setTimeout(() => {
            allEyes.forEach(eye => eye.classList.remove('blink'));
            scheduleNextBlink();
        }, 120);
    };

    const scheduleNextBlink = () => {
        // Random interval between 2000ms and 6000ms (Moderate Frequency)
        const delay = Math.random() * 4000 + 2000;
        setTimeout(triggerBlink, delay);
    };

    // Start the blink loop
    scheduleNextBlink();


    // --- Helper for Mouths ---
    const setMouthState = (type) => {
        [orangeMouth, purpleMouth, yellowMouth].forEach(m => {
            m.className = 'mouth';
            m.removeAttribute('style');
        });

        purpleMouth.classList.add('line-small');
        yellowMouth.classList.add('line');

        // Other states handled by CSS overrides
    };
    setMouthState('default-happy');

    // --- Interactions ---
    const handleEmailFocus = () => {
        leftSection.classList.remove('focused-password');
        leftSection.classList.add('focused-input');
        characterGroup.style.transform = '';
    };

    const handleEmailBlur = () => {
        leftSection.classList.remove('focused-input');
        if (emailInput.value.length > 0) {
            const isValid = /\S+@\S+\.\S+/.test(emailInput.value);
            const formGroup = emailInput.closest('.form-group');
            if (isValid) {
                formGroup.classList.add('success');
                formGroup.classList.remove('error');
            } else {
                formGroup.classList.add('error');
                formGroup.classList.remove('success');
            }
        }
    };

    const handlePasswordFocus = () => {
        if (passwordInput.getAttribute('type') === 'text') return;

        leftSection.classList.remove('focused-input');
        leftSection.classList.add('focused-password');
        characterGroup.style.transform = '';
        if (passwordInput.value.length > 0) leftSection.classList.add('typing-password');

        if (emailInput.value.length > 0 && /\S+@\S+\.\S+/.test(emailInput.value)) {
            setMouthState('default-happy');
        }
    };

    passwordInput.addEventListener('input', () => {
        if (passwordInput.getAttribute('type') === 'text') return;

        if (passwordInput.value.length > 0) {
            leftSection.classList.add('typing-password');
        } else {
            leftSection.classList.remove('typing-password');
        }
    });

    const handlePasswordBlur = () => {
        leftSection.classList.remove('focused-password');
        leftSection.classList.remove('typing-password');
    };

    emailInput.addEventListener('focus', handleEmailFocus);
    emailInput.addEventListener('blur', handleEmailBlur);
    passwordInput.addEventListener('focus', handlePasswordFocus);
    passwordInput.addEventListener('blur', handlePasswordBlur);

    loginButton.addEventListener('mouseenter', () => {
        leftSection.classList.add('anticipating');
        characterGroup.style.transform = '';
    });
    loginButton.addEventListener('mouseleave', () => {
        leftSection.classList.remove('anticipating');
    });

    togglePasswordBtn.addEventListener('click', () => {
        const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
        passwordInput.setAttribute('type', type);

        if (type === 'text') {
            eyeIcon.classList.remove('fa-eye');
            eyeIcon.classList.add('fa-eye-slash');

            leftSection.classList.add('embarrassed');
            leftSection.classList.remove('surprised');
            leftSection.classList.remove('focused-password');
            setMouthState('embarrassed');

        } else {
            eyeIcon.classList.remove('fa-eye-slash');
            eyeIcon.classList.add('fa-eye');

            leftSection.classList.remove('embarrassed');
            setMouthState('default-happy');

            if (document.activeElement === passwordInput) {
                leftSection.classList.add('focused-password');
            }
        }
    });

    document.getElementById('loginForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const btn = loginButton;
        const org = btn.innerHTML;
        btn.innerHTML = 'Logging in...';

        setTimeout(() => {
            // LOGIN FAILED STATE
            btn.innerHTML = 'Invalid Credentials';
            btn.style.backgroundColor = '#ef4444';

            const form = document.getElementById('loginForm');
            form.style.animation = 'shake 0.4s ease-in-out';

            // Add 'login-failed' (Judging/No Shake) class
            leftSection.classList.add('login-failed');
            leftSection.classList.remove('surprised');

            setMouthState('default-happy');

            setTimeout(() => {
                form.style.animation = '';
                btn.innerHTML = org;
                btn.style.backgroundColor = '';
                leftSection.classList.remove('login-failed');
            }, 1000);

        }, 800);
    });
});
