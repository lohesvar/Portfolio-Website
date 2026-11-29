document.addEventListener('DOMContentLoaded', () => {
    
    // --- Preloader ---
    const preloader = document.getElementById('preloader');
    window.addEventListener('load', () => {
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 800);
        }, 500); // Small delay to show off the loader
    });

    // --- Navbar Scroll Effect ---
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- Mobile Menu Toggle ---
    const hamburger = document.getElementById('hamburger');
    const navLinks = document.getElementById('nav-links');
    const links = document.querySelectorAll('.nav-link');

    hamburger.addEventListener('click', () => {
        const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
        navLinks.classList.toggle('active', !isExpanded);
        hamburger.classList.toggle('active', !isExpanded);
        hamburger.setAttribute('aria-expanded', String(!isExpanded));
        hamburger.setAttribute('aria-label', isExpanded ? 'Open menu' : 'Close menu');
    });

    // Close menu when a link is clicked
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
            hamburger.setAttribute('aria-label', 'Open menu');
        });
    });

    // --- Scroll Reveal Animation ---
    const revealElements = document.querySelectorAll('.reveal-up');

    const revealOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // --- Theme Toggle ---
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
            const newTheme = currentTheme === 'light' ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
        });
    }

    // --- Update Footer Year ---
    const yearEl = document.getElementById('year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // --- Contact Form AJAX Submission ---
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        const submitBtn = document.getElementById('submit-btn');
        const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
        const btnLoader = submitBtn ? submitBtn.querySelector('.btn-loader') : null;
        const formResponse = document.getElementById('form-response');

        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            // UI Loading state
            if (btnText) btnText.classList.add('hidden');
            if (btnLoader) btnLoader.classList.remove('hidden');
            if (submitBtn) submitBtn.disabled = true;
            if (formResponse) {
                formResponse.className = 'form-response'; // Reset classes
                formResponse.textContent = '';
            }

            const formData = new FormData(contactForm);

            try {
                const response = await fetch('/contact', {
                    method: 'POST',
                    body: formData
                });
                
                const data = await response.json();
                if (formResponse) {
                    formResponse.textContent = data.message;
                    formResponse.classList.add(data.success ? 'success' : 'error');
                }
            } catch (err) {
                if (formResponse) {
                    formResponse.textContent = 'An error occurred. Please try again.';
                    formResponse.classList.add('error');
                }
            } finally {
                if (btnText) btnText.classList.remove('hidden');
                if (btnLoader) btnLoader.classList.add('hidden');
                if (submitBtn) submitBtn.disabled = false;
            }
        });
    }

    // --- Real Multi-Arm Layer Parallax & Palm Interactivity ---
    const multiarmStage = document.getElementById('multiarm-stage');
    const armsWrapper = document.getElementById('arms-layer-wrapper');
    const torsoImg = document.querySelector('.torso-layer-img');
    const palmHotspots = document.querySelectorAll('.palm-hotspot');
    const quickSkillItems = document.querySelectorAll('.quick-skills-list li');

    if (multiarmStage && armsWrapper) {
        multiarmStage.addEventListener('mousemove', (e) => {
            const rect = multiarmStage.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;

            const percentX = (e.clientX - centerX) / (rect.width / 2);
            const percentY = (e.clientY - centerY) / (rect.height / 2);

            // 3D Parallax shift between background arms layer and foreground torso
            armsWrapper.style.transform = `translate3d(${percentX * 22}px, ${percentY * 18}px, 0) scale(${1 + Math.abs(percentX) * 0.03}) rotateY(${percentX * 6}deg)`;
            if (torsoImg) {
                torsoImg.style.transform = `translate3d(${percentX * -10}px, ${percentY * -6}px, 0) scale(1.02)`;
            }
        });

        multiarmStage.addEventListener('mouseleave', () => {
            armsWrapper.style.transform = 'translate3d(0, 0, 0) scale(1) rotateY(0deg)';
            if (torsoImg) {
                torsoImg.style.transform = 'translate3d(0, 0, 0) scale(1)';
            }
        });
    }

    // Connect palm hotspots hover to highlight sidebar technical skill items
    palmHotspots.forEach(hotspot => {
        const skillName = hotspot.getAttribute('data-skill');
        hotspot.addEventListener('mouseenter', () => {
            quickSkillItems.forEach(li => {
                const ref = li.getAttribute('data-skill-ref');
                if (ref && (ref === skillName || skillName.includes(ref.split(' ')[0]))) {
                    li.style.transform = 'translateX(8px)';
                    li.style.color = 'var(--accent)';
                    const fill = li.querySelector('.q-fill');
                    if (fill) fill.style.boxShadow = '0 0 12px var(--accent)';
                }
            });
        });

        hotspot.addEventListener('mouseleave', () => {
            quickSkillItems.forEach(li => {
                li.style.transform = 'translateX(0)';
                li.style.color = '';
                const fill = li.querySelector('.q-fill');
                if (fill) fill.style.boxShadow = '';
            });
        });
    });

    // --- Achievements Category Filter Tabs ---
    const achieveTabs = document.querySelectorAll('.achieve-tab-btn');
    const achieveCards = document.querySelectorAll('.achievement-card');

    if (achieveTabs.length && achieveCards.length) {
        achieveTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                e.preventDefault();
                const filter = tab.getAttribute('data-filter');

                // Update active tab button styling
                achieveTabs.forEach(t => t.classList.remove('active'));
                tab.classList.add('active');

                // Filter achievement cards
                achieveCards.forEach(card => {
                    const category = card.getAttribute('data-category');
                    if (filter === 'all' || category === filter) {
                        card.style.display = 'flex';
                        card.style.opacity = '1';
                        card.style.visibility = 'visible';
                    } else {
                        card.style.display = 'none';
                        card.style.opacity = '0';
                        card.style.visibility = 'hidden';
                    }
                });
            });
        });
    }
});
