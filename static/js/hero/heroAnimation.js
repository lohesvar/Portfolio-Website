/**
 * Hero Section Dynamic Pointer Lines & GSAP Entrance Animations
 * Features:
 * - Scattered Skills on both Left and Right sides of Hero Section
 * - Mastery percentages (Python: 74%, C: 68%, C++: 70%, HTML: 63%, SQL: 72%, Git: 60%, CSS: 59%, JS: 40%)
 * - Dynamic SVG pointer lines originating FROM Forehead and radiating OUTWARD to Left & Right skills
 */

document.addEventListener('DOMContentLoaded', () => {
    const heroSection = document.getElementById('hero');
    const svgOverlay = document.getElementById('hero-skills-svg');
    const portraitImg = document.getElementById('hero-portrait-img');

    if (!heroSection || !svgOverlay || !portraitImg) return;

    let pointerLineMap = new Map();

    /**
     * Forehead origin map for Left and Right skills:
     * Left skills -> originate from points on Left side of forehead
     * Right skills -> originate from points on Right side of forehead
     */
    const FOREHEAD_ORIGIN_MAP = {
        // Left Side Skills -> originate from Left Forehead
        'python': { xRatio: -0.160, yRatio: -0.025 }, // Upper-Left Forehead Origin
        'c':      { xRatio: -0.120, yRatio:  0.000 }, // Mid-Left Forehead Origin
        'cpp':    { xRatio: -0.080, yRatio:  0.025 }, // Lower-Left Forehead Origin
        'html':   { xRatio: -0.040, yRatio: -0.045 }, // Left Hairline Origin

        // Right Side Skills -> originate from Right Forehead
        'sql':    { xRatio:  0.040, yRatio: -0.045 }, // Right Hairline Origin
        'git':    { xRatio:  0.080, yRatio: -0.025 }, // Upper-Right Forehead Origin
        'css':    { xRatio:  0.120, yRatio:  0.000 }, // Mid-Right Forehead Origin
        'js':     { xRatio:  0.160, yRatio:  0.025 }  // Lower-Right Forehead Origin
    };

    /**
     * Calculate and draw dynamic SVG pointer lines STARTING FROM FOREHEAD and extending to scattered skill badges
     */
    function renderPointerLines() {
        // Clear previous paths except defs
        const defs = svgOverlay.querySelector('defs');
        svgOverlay.innerHTML = '';
        if (defs) svgOverlay.appendChild(defs);
        pointerLineMap.clear();

        // Check if overlay is visible (mobile hides SVG overlay)
        if (window.innerWidth <= 900) return;

        const heroRect = heroSection.getBoundingClientRect();
        const portraitRect = portraitImg.getBoundingClientRect();

        // Center of forehead base position (11% from top of portrait, centered horizontally)
        const headBaseX = portraitRect.left + portraitRect.width * 0.50 - heroRect.left;
        const headBaseY = portraitRect.top + portraitRect.height * 0.11 - heroRect.top;

        const skillBadges = document.querySelectorAll('.skill-badge-item');

        skillBadges.forEach((item) => {
            const skillId = item.getAttribute('data-skill-id');
            const side = item.getAttribute('data-side') || 'left';
            const dot = item.querySelector('.skill-connector-dot');
            if (!dot || !skillId) return;

            // Skill Badge Destination Coordinates
            const dotRect = dot.getBoundingClientRect();
            const badgeX = dotRect.left + dotRect.width / 2 - heroRect.left;
            const badgeY = dotRect.top + dotRect.height / 2 - heroRect.top;

            // Forehead Origin Coordinates (START POINT)
            const headOffset = FOREHEAD_ORIGIN_MAP[skillId] || { xRatio: 0, yRatio: 0 };
            const headX = headBaseX + (portraitRect.width * headOffset.xRatio);
            const headY = headBaseY + (portraitRect.height * headOffset.yRatio);

            // Control points for smooth curve radiating FROM forehead OUTWARD to badge
            const dx = Math.abs(badgeX - headX) * 0.45;
            const controlX1 = side === 'left' ? headX - 15 : headX + 15;
            const controlY1 = headY - 8;
            const controlX2 = side === 'left' ? badgeX + dx : badgeX - dx;
            const controlY2 = badgeY;

            // SVG Path String: Starts at Forehead (headX, headY) -> Ends at Skill Badge (badgeX, badgeY)
            const d = `M ${headX} ${headY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${badgeX} ${badgeY}`;

            // Create Path Element
            const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
            path.setAttribute('d', d);
            path.setAttribute('class', 'skill-pointer-path');
            path.setAttribute('data-skill-ref', skillId);

            // Create Forehead Origin Dot (on forehead)
            const headDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            headDot.setAttribute('cx', headX);
            headDot.setAttribute('cy', headY);
            headDot.setAttribute('r', '3.5');
            headDot.setAttribute('class', 'skill-endpoint-dot head-origin-dot');
            headDot.setAttribute('data-skill-ref', skillId);

            // Create Skill Badge Dot (on badge)
            const badgeDot = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            badgeDot.setAttribute('cx', badgeX);
            badgeDot.setAttribute('cy', badgeY);
            badgeDot.setAttribute('r', '3.5');
            badgeDot.setAttribute('class', 'skill-endpoint-dot badge-end-dot');
            badgeDot.setAttribute('data-skill-ref', skillId);

            svgOverlay.appendChild(path);
            svgOverlay.appendChild(headDot);
            svgOverlay.appendChild(badgeDot);

            pointerLineMap.set(skillId, { path, headDot, badgeDot, item });

            // Hover state events
            item.addEventListener('mouseenter', () => activateSkillLine(skillId));
            item.addEventListener('mouseleave', () => deactivateSkillLines());
        });
    }

    function activateSkillLine(skillId) {
        pointerLineMap.forEach((entry, key) => {
            if (key === skillId) {
                entry.path.classList.add('is-active');
                entry.headDot.classList.add('is-active');
                entry.badgeDot.classList.add('is-active');
            } else {
                entry.path.classList.remove('is-active');
                entry.headDot.classList.remove('is-active');
                entry.badgeDot.classList.remove('is-active');
            }
        });
    }

    function deactivateSkillLines() {
        pointerLineMap.forEach((entry) => {
            entry.path.classList.remove('is-active');
            entry.headDot.classList.remove('is-active');
            entry.badgeDot.classList.remove('is-active');
        });
    }

    // Initial render of SVG pointer lines
    renderPointerLines();

    // Recalculate on window resize or layout change
    let resizeTimer;
    window.addEventListener('resize', () => {
        clearTimeout(resizeTimer);
        resizeTimer = setTimeout(renderPointerLines, 100);
    });

    // Recalculate when portrait image finishes loading
    if (portraitImg.complete) {
        renderPointerLines();
    } else {
        portraitImg.addEventListener('load', renderPointerLines);
    }

    // GSAP Entrance Sequence
    if (typeof gsap !== 'undefined') {
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        
        if (prefersReducedMotion) return;

        const tl = gsap.timeline({ delay: 0.2, defaults: { ease: 'power3.out' } });

        // Initial hidden states
        gsap.set('.hero-watermark-title, .hero-script-tagline', { opacity: 0, y: -20 });
        gsap.set(portraitImg, { opacity: 0, y: 40, scale: 0.95 });
        gsap.set('.hero-left-column .hero-info-card, .left-skills .skill-badge-item', { opacity: 0, x: -35 });
        gsap.set('.right-skills .skill-badge-item', { opacity: 0, x: 35 });
        gsap.set('.hero-feature-card', { opacity: 0, y: 30 });
        gsap.set('.hero-ref-cta', { opacity: 0, y: 20 });

        // Animation Timeline
        tl.to('.hero-watermark-title', { opacity: 1, y: 0, duration: 1.0 })
          .to('.hero-script-tagline', { opacity: 1, y: 0, duration: 0.8 }, '-=0.6')
          .to(portraitImg, { opacity: 1, y: 0, scale: 1, duration: 1.1 }, '-=0.7')
          .to('.hero-left-column .hero-info-card, .left-skills .skill-badge-item', { opacity: 1, x: 0, duration: 0.7, stagger: 0.1 }, '-=0.7')
          .to('.right-skills .skill-badge-item', { opacity: 1, x: 0, duration: 0.7, stagger: 0.1 }, '-=0.7')
          .add(() => renderPointerLines()) // Trigger SVG lines path drawing
          .to('.hero-feature-card', { opacity: 1, y: 0, duration: 0.6, stagger: 0.12 }, '-=0.4')
          .to('.hero-ref-cta', { opacity: 1, y: 0, duration: 0.6 }, '-=0.3');
    }

    // Subtle 3D Mouse Parallax Effect
    heroSection.addEventListener('mousemove', (e) => {
        const rect = heroSection.getBoundingClientRect();
        const percentX = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
        const percentY = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);

        if (typeof gsap !== 'undefined') {
            gsap.to(portraitImg, { x: percentX * 8, y: percentY * 6, duration: 0.6, ease: 'power1.out', onUpdate: renderPointerLines });
            gsap.to('.hero-watermark-wrapper', { x: percentX * -6, y: percentY * -4, duration: 0.7, ease: 'power1.out' });
            gsap.to('.hero-left-column', { x: percentX * -4, y: percentY * -3, duration: 0.6, ease: 'power1.out', onUpdate: renderPointerLines });
            gsap.to('.hero-right-column', { x: percentX * 4, y: percentY * 3, duration: 0.6, ease: 'power1.out', onUpdate: renderPointerLines });
        }
    });

    heroSection.addEventListener('mouseleave', () => {
        if (typeof gsap !== 'undefined') {
            gsap.to([portraitImg, '.hero-watermark-wrapper', '.hero-left-column', '.hero-right-column'], {
                x: 0, y: 0, duration: 0.8, ease: 'power2.out', onUpdate: renderPointerLines
            });
        }
    });
});
