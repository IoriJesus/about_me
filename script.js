// Ensure a robust stub exists so theme toggles before canvas init don't fail.
// The stub records a pending mode and will apply it once the real controller is ready.
window.heroCanvasController = window.heroCanvasController || {
    isReady: false,
    pendingMode: null,
    pendingDuration: null,
    setVisualMode(mode, opts) {
        try {
            const dur = (opts && opts.duration) ? opts.duration : 1000;
            console.log('[heroCanvasController stub] queued pending mode until ready:', mode, dur);
            this.pendingMode = mode;
            this.pendingDuration = dur;
        } catch (e) { console.warn('[heroCanvasController stub] setVisualMode error', e); }
    }
};

// Keep the CSS header height variable in sync with the real navbar height to ensure
// anchor scrolling lands correctly even if typography or layout shifts occur.
function syncHeaderHeightVariable() {
    const header = document.querySelector('.navbar');
    const measured = header ? header.getBoundingClientRect().height : 0;
    const cssValue = getComputedStyle(document.documentElement).getPropertyValue('--header-height');
    const parsed = parseFloat(cssValue) || 0;
    const fallback = 80;
    const resolved = Math.max(measured, parsed, fallback);
    document.documentElement.style.setProperty('--header-height', `${Math.round(resolved)}px`);
    return resolved;
}

document.addEventListener('DOMContentLoaded', () => {
    syncHeaderHeightVariable();
    const safeCall = (fn, name) => {
        try {
            if (typeof fn === 'function') fn();
        } catch (err) {
            console.error(`Init failed: ${name}`, err);
        }
    };

    safeCall(initNavigation, 'initNavigation');
    safeCall(initThemeSwitcher, 'initThemeSwitcher');
    safeCall(initTypewriter, 'initTypewriter');
    safeCall(initTitleAnimation, 'initTitleAnimation');
    safeCall(initHeroSlider, 'initHeroSlider');
    safeCall(initScrollAnimations, 'initScrollAnimations');
    safeCall(initSmoothScroll, 'initSmoothScroll');
    safeCall(neutralizeHeroBackgrounds, 'neutralizeHeroBackgrounds');
    safeCall(initHeroParticles, 'initHeroParticles');
    // Ensure experience content is injected regardless of earlier failures
    safeCall(injectExperienceContent, 'injectExperienceContent');
    safeCall(injectProjectsContent, 'injectProjectsContent');
    safeCall(initAdvancedInteractions, 'initAdvancedInteractions');
    safeCall(initSectionTransitions, 'initSectionTransitions');
    safeCall(initTextAnimations, 'initTextAnimations');
    safeCall(initDepthLayers, 'initDepthLayers');
    safeCall(initMobileNav, 'initMobileNav');
    safeCall(initScrollPrompt, 'initScrollPrompt');

    // Ensure page loads at absolute top with slight delay to override any layout shifts
    setTimeout(() => {
        try {
            syncHeaderHeightVariable();
            window.scrollTo({ top: 0, behavior: 'instant' });
        } catch (e) { /* ignore */ }
    }, 50);
});

function initNavigation() {
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const navLinks = document.querySelectorAll('.nav-menu a');
    const navbar = document.querySelector('.navbar');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            if (navMenu) navMenu.classList.toggle('active');
        });
    }

    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (navMenu) navMenu.classList.remove('active');
        });
    });

    // Handle navbar scroll state for glassmorphism effect
    let scrollTimeout;
    window.addEventListener('scroll', () => {
        if (scrollTimeout) clearTimeout(scrollTimeout);

        const scrollThreshold = 10; // pixels scrolled before applying effect
        if (window.scrollY > scrollThreshold) {
            if (navbar && !navbar.classList.contains('scrolled')) {
                navbar.classList.add('scrolled');
            }
        } else {
            if (navbar && navbar.classList.contains('scrolled')) {
                navbar.classList.remove('scrolled');
            }
        }
    }, { passive: true });
}

function initHeroSlider() {
    try {
        const slides = document.querySelectorAll('.slide');
        const sliderContainer = document.querySelector('.slider-container');
        const sliderDots = document.querySelector('.slider-dots');
        const prevBtn = document.querySelector('.slider-btn.prev');
        const nextBtn = document.querySelector('.slider-btn.next');
        let currentSlide = 0;
        let slideInterval = null;

        if (!sliderContainer || !slides || slides.length === 0) {
            console.warn('[initHeroSlider] skipped – missing slider container or slides');
            return;
        }

        // Populate dots if container exists
        if (sliderDots) {
            // clear existing dots safely
            sliderDots.innerHTML = '';
            slides.forEach((_, index) => {
                const dot = document.createElement('div');
                dot.classList.add('dot');
                if (index === 0) dot.classList.add('active');
                dot.addEventListener('click', () => goToSlide(index));
                sliderDots.appendChild(dot);
            });
        }

        const dots = sliderDots ? sliderDots.querySelectorAll('.dot') : document.querySelectorAll('.dot');

        function goToSlide(n) {
            try {
                if (!slides || slides.length === 0) return;
                if (slides[currentSlide] && slides[currentSlide].classList) slides[currentSlide].classList.remove('active');
                if (dots && dots[currentSlide] && dots[currentSlide].classList) dots[currentSlide].classList.remove('active');

                currentSlide = (n + slides.length) % slides.length;

                if (slides[currentSlide] && slides[currentSlide].classList) slides[currentSlide].classList.add('active');
                if (dots && dots[currentSlide] && dots[currentSlide].classList) dots[currentSlide].classList.add('active');

                resetSlideInterval();
            } catch (e) {
                console.warn('[initHeroSlider] goToSlide error', e);
            }
        }

        function nextSlide() { goToSlide(currentSlide + 1); }
        function prevSlide() { goToSlide(currentSlide - 1); }

        function startSlideInterval() {
            if (!slides || slides.length <= 1) return; // no autoplay for single/none
            slideInterval = setInterval(nextSlide, 5000);
        }

        function resetSlideInterval() {
            if (slideInterval) clearInterval(slideInterval);
            startSlideInterval();
        }

        if (prevBtn) prevBtn.addEventListener('click', prevSlide);
        if (nextBtn) nextBtn.addEventListener('click', nextSlide);

        startSlideInterval();

        if (sliderContainer && typeof sliderContainer.addEventListener === 'function') {
            sliderContainer.addEventListener('mouseenter', () => {
                if (slideInterval) clearInterval(slideInterval);
            });
            sliderContainer.addEventListener('mouseleave', () => { startSlideInterval(); });
        }
    } catch (err) {
        console.warn('[initHeroSlider] initialization failed, slider disabled', err);
    }
}

function initScrollAnimations() {
    const observerOptions = {
        threshold: 0.1,
        rootMargin: '0px 0px -100px 0px'
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    }, observerOptions);

    const animateElements = document.querySelectorAll(
        '.skill-category, .timeline-item, .project-card, .metric-card, .kpi-item'
    );

    animateElements.forEach((el, index) => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        el.style.transition = `opacity 0.6s ease-out ${index * 0.1}s, transform 0.6s ease-out ${index * 0.1}s`;
        observer.observe(el);
    });
}

function initSmoothScroll() {
    const getHeaderOffset = () => {
        const measured = syncHeaderHeightVariable();
        const safetyPad = window.innerWidth <= 768 ? 12 : 16;
        return measured + safetyPad;
    };

    const smoothScrollToTarget = (target) => {
        if (!target) return;
        const scrollNow = () => {
            const top = target.getBoundingClientRect().top + window.pageYOffset;
            const offsetPosition = Math.max(top - getHeaderOffset(), 0);
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        };
        // Double RAF to allow any layout changes (e.g., overlay closing) to settle before measuring
        requestAnimationFrame(() => requestAnimationFrame(scrollNow));
    };

    const handleAnchorClick = (anchor) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;

        smoothScrollToTarget(target);
    };

    document.addEventListener('click', (e) => {
        const anchor = e.target.closest('a[href^="#"]');
        if (!anchor) return;
        // Ensure in-page anchors scroll smoothly; external anchors remain untouched
        const href = anchor.getAttribute('href');
        if (!href || href.length <= 1) return;
        const target = document.querySelector(href);
        if (!target) return;

        e.preventDefault();
        handleAnchorClick(anchor);
    });

    // Expose helper for other modules
    window.__smoothScrollToTarget = smoothScrollToTarget;
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };

        // Mark controller ready and flush any pending mode queued before initialization
        try {
            hc.isReady = true;
            if (hc.pendingMode) {
                console.log('[heroCanvasController] applying queued pending mode', hc.pendingMode, hc.pendingDuration);
                hc.setVisualMode(hc.pendingMode, { duration: hc.pendingDuration || 1000 });
                hc.pendingMode = null;
                hc.pendingDuration = null;
            }
        } catch (e) { /* ignore */ }
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

window.addEventListener('resize', debounce(() => {
    syncHeaderHeightVariable();
    const navMenu = document.querySelector('.nav-menu');
    if (window.innerWidth > 768) {
        if (navMenu) navMenu.classList.remove('active');
    }
}, 250));

function injectExperienceContent() {
    console.log('injectExperienceContent: start');
    try {
        const experienceData = [
            {
                company: 'Crestshift',
                title: 'Senior Software Architect & Security Specialist',
                current: true,
                summary: 'Architecting defensive strategies and security infrastructure.',
                narrative: 'Led the design of comprehensive security architectures with emphasis on threat detection and vulnerability remediation. Deployed advanced honeypot infrastructure and detection controls to identify and surface emerging threats. Conducted rigorous vulnerability assessments using industry-standard tools like Nessus, identifying critical exposures and driving remediation timelines. Coordinated cross-functional incident response activities, containing risks and implementing long-term mitigations. Hardened operational security controls across infrastructure layers to establish defense-in-depth posture.'
            },
            {
                company: 'Kume Importaciones',
                title: 'Senior Python Developer & Data Architect',
                summary: 'Architected enterprise data solutions and automation frameworks.',
                narrative: 'Designed and implemented scalable architecture components supporting core business operations. Authored technical methodologies and established best practices for data pipelines and database operations. Optimized data workflows and query performance through rigorous analysis and advanced indexing strategies. Provided strategic technical guidance across the organization, solving complex integration challenges. Produced comprehensive technical documentation ensuring knowledge transfer and operational continuity.'
            },
            {
                company: 'PcPrint',
                title: 'Technology Infrastructure Project Manager',
                summary: 'Led cross-functional team delivering enterprise infrastructure transformation.',
                narrative: 'Successfully led a 20-person multidisciplinary delivery team through a complex infrastructure modernization program. Designed and rolled out an Agile methodology tailored to the organization\'s culture and technical constraints. Established performance metrics and measurement frameworks, systematically removing operational blockers and accelerating delivery cycles. Delivered the multi-phase project one month ahead of schedule while maintaining quality standards. Took ownership of database reliability program: architected backup strategies, established recovery testing protocols, and managed critical migrations with zero-downtime execution.'
            },
            {
                company: 'Láser Génesis',
                title: 'Database Management',
                summary: 'Optimized database systems and established data governance practices.',
                narrative: 'Conducted deep-dive analysis of database processes and workloads, identifying bottlenecks and defining optimization roadmaps. Applied advanced performance tuning techniques including strategic indexing, query optimization, and infrastructure scaling. Operated and continuously refined backup and disaster recovery procedures, ensuring RTO/RPO compliance. Maintained data integrity and security controls across production systems. Coordinated platform migrations and rapidly resolved production incidents, achieving high availability and customer satisfaction.'
            },
            {
                company: '+3 additional roles',
                title: 'Engineering & Operations',
                isAdditional: true,
                summary: 'Broad experience across engineering, data, and operations domains.',
                narrative: 'Across multiple roles in engineering and operations, gained extensive exposure to enterprise systems architecture, integration patterns, and full lifecycle ownership. Developed expertise in system design, performance optimization, and operational excellence. Worked across diverse technology stacks and business domains, building adaptability and cross-functional problem-solving skills. Available for detailed discussion of specific projects and technical contributions.'
            }
        ];

        const timeline = document.querySelector('.timeline');

        console.log('injectExperienceContent: timeline element:', timeline);
        console.log('injectExperienceContent: experienceData length:', (typeof experienceData !== 'undefined') ? experienceData.length : 0);

        if (timeline) {
            // Do not fully remove the container; clear children safely
            while (timeline.firstChild) timeline.removeChild(timeline.firstChild);

            experienceData.forEach((exp, idx) => {
                console.log('injectExperienceContent: creating item', idx, exp.title);
                const timelineItem = document.createElement('div');
                timelineItem.className = 'timeline-item';
                if (exp.current) timelineItem.classList.add('current');
                if (exp.isAdditional) timelineItem.classList.add('additional');

                const titleId = `exp-title-${Math.random().toString(36).slice(2, 9)}`;
                const summaryId = `exp-summary-${Math.random().toString(36).slice(2, 9)}`;

                timelineItem.innerHTML = `
                <div class="timeline-marker" aria-hidden="true"></div>
                <div class="timeline-content">
                    <div class="timeline-header">
                        <h3 id="${titleId}" class="timeline-title">${exp.title}</h3>
                        <h4 class="timeline-company">${exp.company}</h4>
                    </div>
                    <p id="${summaryId}" class="timeline-summary">${exp.summary}</p>
                    <div class="timeline-details">
                        <p class="timeline-narrative">${exp.narrative}</p>
                    </div>
                    <button class="timeline-toggle" aria-expanded="false" aria-controls="${summaryId}" type="button">
                        <span class="toggle-text">Read full role</span>
                        <span class="toggle-icon" aria-hidden="true">+</span>
                    </button>
                </div>
            `;

                // Accessibility: make timeline item a semantic article region
                timelineItem.setAttribute('role', 'article');
                timelineItem.setAttribute('aria-labelledby', titleId);

                // Get the toggle button and set up interaction handler
                const toggleBtn = timelineItem.querySelector('.timeline-toggle');
                const toggleText = toggleBtn ? toggleBtn.querySelector('.toggle-text') : null;

                const toggleDetails = (evt) => {
                    const isExpanded = timelineItem.classList.toggle('expanded');
                    if (toggleBtn) toggleBtn.setAttribute('aria-expanded', isExpanded ? 'true' : 'false');
                    if (toggleText) {
                        toggleText.textContent = isExpanded ? 'Show less' : 'Read full role';
                    }
                    // announce via a brief aria-live update
                    const live = document.createElement('span');
                    live.style.position = 'absolute';
                    live.style.left = '-9999px';
                    live.setAttribute('aria-live', 'polite');
                    live.textContent = isExpanded ? 'Role details expanded' : 'Role details collapsed';
                    document.body.appendChild(live);
                    setTimeout(() => live.remove(), 600);
                };

                if (toggleBtn) {
                    toggleBtn.addEventListener('click', toggleDetails);
                    toggleBtn.addEventListener('keydown', (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            toggleDetails(e);
                        }
                    });
                }

                // Insert into DOM and ensure it is visible by default
                timeline.appendChild(timelineItem);
                console.log('injectExperienceContent: appended item', idx);

                // Accessibility: default collapsed state
                timelineItem.setAttribute('aria-expanded', 'false');

                // Ensure visible baseline in case animations fail: explicit visible state
                timelineItem.style.display = 'block';
                timelineItem.style.visibility = 'visible';
                timelineItem.style.opacity = '1';
                timelineItem.style.transform = 'translateX(0) translateY(0)';
                timelineItem.style.zIndex = '3';
            });

            // Fallback: if any timeline items remain hidden after animations, force visibility
            setTimeout(() => {
                const items = document.querySelectorAll('.timeline-item');
                items.forEach(it => {
                    const cs = window.getComputedStyle(it);
                    if (cs.visibility === 'hidden' || parseFloat(cs.opacity) === 0) {
                        it.style.visibility = 'visible';
                        it.style.opacity = '1';
                        it.style.transform = 'translateX(0) translateY(0)';
                    }
                });
            }, 1200);
        } else {
            console.warn('injectExperienceContent: timeline container not found; inserting fallback static content');
            // If timeline container missing, try to create a basic visible block at end of section
            const section = document.querySelector('#experience .section-container');
            if (section) {
                const fallback = document.createElement('div');
                fallback.className = 'timeline-fallback';
                fallback.style.padding = '16px';
                fallback.style.background = 'rgba(0,0,0,0.04)';
                fallback.textContent = 'Professional experience is temporarily unavailable; please contact via email.';
                section.appendChild(fallback);
            }
        }
    } catch (err) {
        console.error('injectExperienceContent: error', err);
    }
}

function neutralizeHeroBackgrounds() {
    const slides = document.querySelectorAll('.slide');
    const hero = document.querySelector('.hero');

    // Create sophisticated gradient backgrounds for each slide
    const gradients = [
        'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
        'linear-gradient(135deg, #1a2a6c 0%, #b21f1f 50%, #fdbb2d 100%)',
        'linear-gradient(135deg, #232526 0%, #414345 100%)'
    ];

    slides.forEach((slide, index) => {
        slide.style.backgroundImage = 'none';
        slide.style.background = gradients[index % gradients.length];
        slide.style.backgroundAttachment = 'scroll';
        slide.style.position = 'relative';
        slide.style.overflow = 'hidden';

        // Create animated overlay layer
        const overlay = document.createElement('div');
        overlay.style.position = 'absolute';
        overlay.style.top = '0';
        overlay.style.left = '0';
        overlay.style.width = '100%';
        overlay.style.height = '100%';
        overlay.style.background = 'radial-gradient(circle at 20% 50%, rgba(102, 126, 234, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(118, 75, 162, 0.15) 0%, transparent 50%)';
        overlay.style.opacity = '0.6';
        overlay.style.animation = 'pulse 8s ease-in-out infinite';
        overlay.style.pointerEvents = 'none';
        overlay.style.zIndex = '1';

        // Create geometric pattern overlay
        const pattern = document.createElement('div');
        pattern.style.position = 'absolute';
        pattern.style.top = '0';
        pattern.style.left = '0';
        pattern.style.width = '100%';
        pattern.style.height = '100%';
        pattern.style.backgroundImage = `
            linear-gradient(30deg, rgba(255,255,255,.02) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,.02) 87.5%, rgba(255,255,255,.02)),
            linear-gradient(150deg, rgba(255,255,255,.02) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,.02) 87.5%, rgba(255,255,255,.02)),
            linear-gradient(30deg, rgba(255,255,255,.02) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,.02) 87.5%, rgba(255,255,255,.02)),
            linear-gradient(150deg, rgba(255,255,255,.02) 12%, transparent 12.5%, transparent 87%, rgba(255,255,255,.02) 87.5%, rgba(255,255,255,.02))
        `;
        pattern.style.backgroundSize = '80px 140px';
        pattern.style.backgroundPosition = '0 0, 0 0, 40px 70px, 40px 70px';
        pattern.style.opacity = '0.3';
        pattern.style.pointerEvents = 'none';
        pattern.style.zIndex = '1';

        // Ensure content stays above overlays
        const slideContent = slide.querySelector('.slide-content');
        if (slideContent) {
            slideContent.style.position = 'relative';
            slideContent.style.zIndex = '10';
        }

        slide.insertBefore(overlay, slide.firstChild);
        slide.insertBefore(pattern, slide.firstChild);
    });

    // Add CSS animation keyframes
    if (!document.getElementById('hero-animations')) {
        const style = document.createElement('style');
        style.id = 'hero-animations';
        style.textContent = `
            @keyframes pulse {
                0%, 100% { opacity: 0.6; transform: scale(1); }
                50% { opacity: 0.8; transform: scale(1.05); }
            }
            @keyframes float {
                0%, 100% { transform: translateY(0px); }
                50% { transform: translateY(-20px); }
            }
        `;
        document.head.appendChild(style);
    }

    // Add parallax effect
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;
        const heroHeight = hero ? hero.offsetHeight : 0;

        if (scrolled < heroHeight) {
            slides.forEach(slide => {
                if (slide.classList.contains('active')) {
                    const slideContent = slide.querySelector('.slide-content');
                    if (slideContent) {
                        slideContent.style.transform = `translateY(${scrolled * 0.3}px)`;
                        slideContent.style.opacity = `${1 - (scrolled / heroHeight) * 0.5}`;
                    }
                }
            });
        }
    });

    // Add mouse parallax effect
    if (hero) {
        hero.addEventListener('mousemove', (e) => {
            const rect = hero.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            const y = (e.clientY - rect.top) / rect.height;

            slides.forEach(slide => {
                if (slide.classList.contains('active')) {
                    const overlays = slide.querySelectorAll('div');
                    overlays.forEach((overlay, index) => {
                        if (overlay.style.animation) {
                            const moveX = (x - 0.5) * 30 * (index + 1);
                            const moveY = (y - 0.5) * 30 * (index + 1);
                            overlay.style.transform = `translate(${moveX}px, ${moveY}px)`;
                        }
                    });
                }
            });
        });
    }
}

function injectProjectsContent() {
    const projectsData = [
        {
            tag: 'ERP Architecture',
            title: 'Custom Odoo ERP Modules',
            description: 'Architected and developed enterprise-grade Odoo modules automating complex business workflows for manufacturing and distribution operations. Designed custom business logic, workflow automation, and integration layers connecting ERP with external systems (CRM, BI, logistics platforms). Enabled real-time inventory management and financial reporting.',
            tech: ['Python', 'PostgreSQL', 'Odoo Framework', 'API Integration'],
            metrics: [
                { value: '40%', label: 'Process Efficiency' },
                { value: '10K+', label: 'Daily Transactions' }
            ]
        },
        {
            tag: 'Database Systems',
            title: 'Oracle Enterprise Reporting & Analytics',
            description: 'Designed high-performance Oracle-based reporting systems for enterprise decision-making. Developed complex PL/SQL stored procedures, optimized query performance for large datasets (10M+ records), and architected data aggregation pipelines. Implemented role-based access controls and audit trails for compliance.',
            tech: ['Oracle DB', 'PL/SQL', 'Performance Tuning', 'Data Security'],
            metrics: [
                { value: '85%', label: 'Query Optimization' },
                { value: '99.9%', label: 'System Uptime' }
            ]
        },
        {
            tag: 'Business Intelligence',
            title: 'Sales Analytics & BI Dashboard Platform',
            description: 'Built executive-level BI dashboards providing real-time visibility into sales performance, revenue trends, and operational KPIs. Architected ETL pipelines integrating multiple data sources, designed dimensional models for analytical queries, and implemented predictive analytics for forecasting. Enabled data-driven strategic planning.',
            tech: ['Python', 'SQL', 'Data Warehousing', 'Visualization'],
            metrics: [
                { value: '60%', label: 'Faster Insights' },
                { value: '12+', label: 'Data Sources' }
            ]
        },
        {
            tag: 'Software Engineering',
            title: 'Real-Time Strategy Game Engine',
            description: 'Architected and developed high-performance game engine as university capstone project. Designed event-driven architecture handling complex game state management, collision detection algorithms, and AI behavior systems. Implemented resource optimization techniques ensuring smooth performance with hundreds of concurrent entities.',
            tech: ['Java', 'Design Patterns', 'Algorithms', 'Performance Optimization'],
            metrics: [
                { value: '500+', label: 'Concurrent Entities' },
                { value: '60 FPS', label: 'Performance Target' }
            ]
        },
        {
            tag: 'Machine Learning',
            title: 'Weka-Based Classification & Clustering Systems',
            description: 'Developed machine learning solutions for business classification and customer segmentation problems. Designed feature engineering pipelines, evaluated multiple ML algorithms (decision trees, neural networks, clustering), and optimized model performance. Applied statistical analysis and cross-validation techniques ensuring model reliability.',
            tech: ['Weka', 'Java', 'Statistical Analysis', 'Model Evaluation'],
            metrics: [
                { value: '92%', label: 'Model Accuracy' },
                { value: '5+', label: 'ML Algorithms' }
            ]
        },
        {
            tag: 'Full-Stack Development',
            title: 'Enterprise Web Applications',
            description: 'Architected and delivered full-stack web solutions for enterprise clients requiring secure, scalable, and maintainable systems. Designed RESTful APIs, implemented authentication and authorization frameworks, and built responsive frontend interfaces. Established CI/CD pipelines and implemented monitoring for production reliability.',
            tech: ['Python/Django', 'JavaScript', 'REST APIs', 'DevOps'],
            metrics: [
                { value: '50K+', label: 'Active Users' },
                { value: '99.8%', label: 'Availability' }
            ]
        }
    ];

    const projectsGrid = document.querySelector('.projects-grid');

    if (projectsGrid) {
        projectsGrid.innerHTML = '';

        projectsData.forEach(project => {
            const projectCard = document.createElement('article');
            projectCard.className = 'project-card';

            const techList = project.tech.map(tech =>
                `<span>${tech}</span>`
            ).join('');

            const metricsList = project.metrics.map(metric =>
                `<div class="metric">
                    <span class="metric-value">${metric.value}</span>
                    <span class="metric-label">${metric.label}</span>
                </div>`
            ).join('');

            projectCard.innerHTML = `
                <div class="project-image">
                    <div class="project-overlay">
                        <span class="project-tag">${project.tag}</span>
                    </div>
                </div>
                <div class="project-content">
                    <h3>${project.title}</h3>
                    <p>${project.description}</p>
                    <div class="project-tech">
                        ${techList}
                    </div>
                    <div class="project-metrics">
                        ${metricsList}
                    </div>
                </div>
            `;

            projectsGrid.appendChild(projectCard);
        });
    }
}
function initAdvancedInteractions() {
    // Create advanced micro-interactions and motion layers

    // Inject sophisticated animation styles
    if (!document.getElementById('advanced-animations')) {
        const style = document.createElement('style');
        style.id = 'advanced-animations';
        style.textContent = `
            @keyframes fadeInUp {
                from {
                    opacity: 0;
                    transform: translateY(40px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            @keyframes slideInLeft {
                from {
                    opacity: 0;
                    transform: translateX(-60px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes slideInRight {
                from {
                    opacity: 0;
                    transform: translateX(60px);
                }
                to {
                    opacity: 1;
                    transform: translateX(0);
                }
            }
            
            @keyframes scaleIn {
                from {
                    opacity: 0;
                    transform: scale(0.92);
                }
                to {
                    opacity: 1;
                    transform: scale(1);
                }
            }
            
            @keyframes shimmer {
                0%, 100% {
                    opacity: 0.3;
                }
                50% {
                    opacity: 0.8;
                }
            }
            
            @keyframes breathe {
                0%, 100% {
                    transform: scale(1);
                }
                50% {
                    transform: scale(1.02);
                }
            }
            
            @keyframes glowPulse {
                0%, 100% {
                    box-shadow: 0 0 20px rgba(102, 126, 234, 0.1);
                }
                50% {
                    box-shadow: 0 0 40px rgba(102, 126, 234, 0.3);
                }
            }
        `;
        document.head.appendChild(style);
    }

    // Enhanced project card interactions
    const projectCards = document.querySelectorAll('.project-card');
    projectCards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.8s ease-out ${0.1 + index * 0.15}s both`;

        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-12px) scale(1.02)';
            card.style.transition = 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)';
            card.style.boxShadow = '0 20px 60px rgba(0,0,0,0.3)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
            card.style.boxShadow = 'var(--shadow-md)';
        });

        // Glow effect on content elements
        const content = card.querySelector('.project-content');
        if (content) {
            content.style.animation = `glowPulse 4s ease-in-out ${index * 0.3}s infinite`;
        }
    });

    // Timeline item stagger animations
    const timelineItems = document.querySelectorAll('.timeline-item');
    timelineItems.forEach((item, index) => {
        item.style.opacity = '0';
        item.style.animation = `slideInLeft 0.9s ease-out ${0.2 + index * 0.2}s forwards`;

        item.addEventListener('mouseenter', () => {
            item.querySelector('.timeline-marker').style.animation = 'breathe 1.5s ease-in-out infinite';
            item.querySelector('.timeline-content').style.transform = 'translateX(10px)';
            item.querySelector('.timeline-content').style.transition = 'transform 0.3s ease-out';
        });

        item.addEventListener('mouseleave', () => {
            item.querySelector('.timeline-marker').style.animation = 'none';
            item.querySelector('.timeline-content').style.transform = 'translateX(0)';
        });
    });

    // Skill category animations
    const skillCategories = document.querySelectorAll('.skill-category');
    skillCategories.forEach((category, index) => {
        category.style.animation = `scaleIn 0.7s ease-out ${0.3 + index * 0.12}s both`;
    });

    // Metric cards elegant entrance
    const metricCards = document.querySelectorAll('.metric-card');
    metricCards.forEach((card, index) => {
        card.style.animation = `fadeInUp 0.8s ease-out ${0.4 + index * 0.15}s both`;

        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-8px)';
            card.style.transition = 'all 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)';
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0)';
        });
    });
}

function initSectionTransitions() {
    // Create smooth section transitions with staggered reveals
    const sections = document.querySelectorAll('section');

    const sectionObserverOptions = {
        threshold: 0.15,
        rootMargin: '0px 0px -100px 0px'
    };

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const section = entry.target;

                // Animate section header
                const header = section.querySelector('.section-header');
                if (header && !header.dataset.animated) {
                    header.style.opacity = '0';
                    header.style.transform = 'translateY(30px)';
                    header.dataset.animated = 'true';

                    setTimeout(() => {
                        header.style.transition = 'all 0.8s ease-out';
                        header.style.opacity = '1';
                        header.style.transform = 'translateY(0)';
                    }, 100);
                }

                // Stagger children animations
                const children = section.querySelectorAll('.skill-category, .timeline-item, .project-card, .metric-card');
                children.forEach((child, index) => {
                    if (!child.dataset.sectionAnimated) {
                        child.dataset.sectionAnimated = 'true';
                        const delay = index * 80;

                        setTimeout(() => {
                            child.style.opacity = child.style.opacity === '0' ? '0' : '1';
                            child.style.transform = child.style.transform.includes('translateY') ?
                                child.style.transform : 'translateY(0)';
                        }, delay);
                    }
                });

                sectionObserver.unobserve(section);
            }
        });
    }, sectionObserverOptions);

    sections.forEach(section => {
        sectionObserver.observe(section);
    });
}

function initTextAnimations() {
    // Animate text elements with precision timing
    const textElements = document.querySelectorAll('.slide-title, .section-title, h3, .timeline-content h3');

    textElements.forEach(element => {
        const text = element.textContent;
        const shouldAnimate = element.classList.contains('slide-title') ||
            element.classList.contains('section-title');

        if (shouldAnimate && text.length > 0) {
            element.style.opacity = '0.7';
            element.style.animation = 'fadeInUp 1s ease-out forwards';
        }
    });

    // Animated underline effect on section titles
    const sectionTitles = document.querySelectorAll('.section-title');
    sectionTitles.forEach(title => {
        title.style.position = 'relative';

        const underline = document.createElement('div');
        underline.style.position = 'absolute';
        underline.style.bottom = '-8px';
        underline.style.left = '0';
        underline.style.height = '3px';
        underline.style.width = '0';
        underline.style.background = 'linear-gradient(90deg, var(--accent-primary), transparent)';
        underline.style.transition = 'width 0.8s ease-out 0.3s';
        underline.style.pointerEvents = 'none';

        title.parentElement.style.position = 'relative';
        title.appendChild(underline);

        // Trigger animation on view
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setTimeout(() => {
                        underline.style.width = '60px';
                    }, 200);
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.5 });

        observer.observe(title);
    });
}

function initDepthLayers() {
    // Create visual depth through layered backgrounds and z-index stacking

    // Hero depth effect
    const heroSection = document.querySelector('.hero');
    if (heroSection) {
        const slides = heroSection.querySelectorAll('.slide');
        slides.forEach((slide, index) => {
            // Add depth to slide transitions
            slide.style.transition = 'opacity 0.8s ease-in-out, transform 0.8s ease-in-out';
            slide.style.perspective = '1000px';

            slide.addEventListener('mouseenter', () => {
                if (slide.classList.contains('active')) {
                    slide.style.transform = 'scale(1.01) translateZ(50px)';
                }
            });

            slide.addEventListener('mouseleave', () => {
                if (slide.classList.contains('active')) {
                    slide.style.transform = 'scale(1) translateZ(0)';
                }
            });
        });
    }

    // Skills section depth
    const skillsSection = document.querySelector('.skills');
    if (skillsSection) {
        skillsSection.style.perspective = '1200px';
        const skillItems = skillsSection.querySelectorAll('.skill-category');

        skillItems.forEach((skill, index) => {
            skill.style.transitionProperty = 'transform, box-shadow, opacity';
            skill.style.transitionDuration = '0.4s';
            skill.style.transitionTimingFunction = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

            skill.addEventListener('mouseenter', () => {
                const depth = (index % 3) * 10 + 20;
                skill.style.transform = `translateZ(${depth}px) rotateX(5deg)`;
                skill.style.boxShadow = '0 25px 50px rgba(0,0,0,0.2)';
            });

            skill.addEventListener('mouseleave', () => {
                skill.style.transform = 'translateZ(0) rotateX(0)';
                skill.style.boxShadow = 'var(--shadow-sm)';
            });
        });
    }

    // Projects section layered depth
    const projectsSection = document.querySelector('.projects');
    if (projectsSection) {
        const projectCards = projectsSection.querySelectorAll('.project-card');

        projectCards.forEach((card, index) => {
            card.style.transitionProperty = 'transform, box-shadow';
            card.style.transitionDuration = '0.5s';
            card.style.transitionTimingFunction = 'cubic-bezier(0.34, 1.56, 0.64, 1)';

            card.addEventListener('mouseenter', () => {
                // Staggered lift effect
                const liftDistance = 15 + (index % 2) * 8;
                card.style.transform = `translateY(-${liftDistance}px) scale(1.02) rotateY(2deg)`;
                card.style.boxShadow = `0 30px 80px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.1)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'translateY(0) scale(1) rotateY(0)';
                card.style.boxShadow = 'var(--shadow-md)';
            });
        });
    }

    // Create visual rhythm through scroll-triggered depth changes
    window.addEventListener('scroll', debounce(() => {
        const scrollPercent = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight));

        const allSections = document.querySelectorAll('section');
        allSections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.offsetHeight;
            const sectionCenter = sectionTop + sectionHeight / 2;
            const viewportCenter = window.scrollY + window.innerHeight / 2;

            const distance = Math.abs(sectionCenter - viewportCenter);
            const maxDistance = window.innerHeight;
            const depthScale = Math.max(0.85, 1 - (distance / maxDistance) * 0.15);

            section.style.transform = `scale(${depthScale})`;
            section.style.transition = 'transform 0.3s ease-out';
        });
    }, 50));
}

// Theme switcher: toggles [data-theme] with persistence and animated flash
function initThemeSwitcher() {
    // Make init idempotent in case initThemeSwitcher is called multiple times
    if (initThemeSwitcher._initialized) return;
    initThemeSwitcher._initialized = true;

    const root = document.documentElement;
    const toggleBtn = document.querySelector('.theme-toggle');
    if (!toggleBtn) return;

    // Track if user manually chose a theme to prevent automatic overrides
    let userOverride = false;
    // Detect rapid duplicate applyTheme calls for debugging
    let _lastApplyMs = 0;

    const getStored = () => window.localStorage.getItem('theme');

    const applyTheme = (theme, opts = {}) => {
        const { flash = false, persist = true } = opts;
        const now = performance.now();
        if (now - _lastApplyMs < 40) {
            console.warn('[initThemeSwitcher] applyTheme called rapidly multiple times', theme);
        }
        _lastApplyMs = now;

        root.setAttribute('data-theme', theme);
        if (persist) {
            try { window.localStorage.setItem('theme', theme); } catch (_) { /* ignore quota/privacy */ }
            // mark that user intentionally chose a theme
            userOverride = true;
        }
        toggleBtn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
        toggleBtn.setAttribute('title', theme === 'dark' ? 'Switch to light' : 'Switch to dark');

        if (flash) {
            const overlay = document.createElement('div');
            overlay.className = 'theme-flash';
            document.body.appendChild(overlay);
            overlay.addEventListener('animationend', () => overlay.remove(), { once: true });
        }
        // Trigger canvas visual crossfade if available (log and retry if not yet ready)
        try {
            const dur = (opts && opts.transitionDuration) ? opts.transitionDuration : 1000;
            if (window.heroCanvasController && typeof window.heroCanvasController.setVisualMode === 'function') {
                console.log('[initThemeSwitcher] applyTheme -> setVisualMode immediate', theme, dur);
                window.heroCanvasController.setVisualMode(theme, { duration: dur });
            } else {
                console.log('[initThemeSwitcher] heroCanvasController not ready, will retry setVisualMode', theme);
                // Retry for a short while in case initHeroParticles hasn't mounted controller yet
                const deadline = performance.now() + 2000;
                const tryOnce = () => {
                    if (window.heroCanvasController && typeof window.heroCanvasController.setVisualMode === 'function') {
                        console.log('[initThemeSwitcher] retry -> setVisualMode', theme, dur);
                        window.heroCanvasController.setVisualMode(theme, { duration: dur });
                    } else if (performance.now() < deadline) {
                        setTimeout(tryOnce, 120);
                    } else {
                        console.warn('[initThemeSwitcher] setVisualMode not available after retries');
                    }
                };
                tryOnce();
            }
        } catch (e) { console.error('applyTheme visual crossfade error', e); }
    };

    const prefersDark = () => window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    const stored = getStored();
    const initial = stored || (prefersDark() ? 'dark' : 'light');
    // Ensure UI reflects current theme without extra flash on load
    applyTheme(initial, { persist: false, flash: false });

    // Toggle handler — user action only
    toggleBtn.addEventListener('click', () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        applyTheme(next, { flash: true, persist: true });
    });

    // Sync with system preference if user hasn't chosen explicitly
    const media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;
    const handleChange = (e) => {
        // only auto-apply system changes when user has not explicitly chosen a theme
        if (!userOverride && !getStored()) {
            applyTheme(e.matches ? 'dark' : 'light', { persist: false, flash: false });
        }
    };
    if (media) {
        if (typeof media.addEventListener === 'function') media.addEventListener('change', handleChange);
        else if (typeof media.addListener === 'function') media.addListener(handleChange);
    }
}

// Typewriter for hero quote. Respects prefers-reduced-motion and falls back to full text.
function initTypewriter() {
    try {
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const el = document.querySelector('.hero-quote');
        // if (!el) return;
        if (!el) {
            console.warn('[theme] missing element for style update');
            return;
        }


        // Keep the original text in data attribute so we can fall back if interrupted
        const full = (el.dataset.fullText) ? el.dataset.fullText : el.textContent.trim();
        el.dataset.fullText = full;

        if (prefersReduced) {
            el.textContent = full; // no animation
            return;
        }

        // Clear and type
        el.textContent = '';
        // cursor
        const cursor = document.createElement('span');
        cursor.className = 'type-cursor';
        el.appendChild(cursor);

        let i = 0;
        const speed = 28; // ms per char (adjustable)
        const step = () => {
            try {
                if (i < full.length) {
                    // insert char before cursor
                    cursor.insertAdjacentText('beforebegin', full.charAt(i));
                    i++;
                    setTimeout(step, speed + Math.random() * 30);
                } else {
                    // finished: remove cursor after short delay
                    setTimeout(() => cursor.remove(), 600);
                }
            } catch (e) {
                // fallback: show full text
                el.textContent = full;
            }
        };

        // run once
        step();
    } catch (err) {
        console.error('initTypewriter error', err);
    }
}

// Hero particle background: lightweight, performant, respects reduced-motion and mobile.
function initHeroParticles() {
    try {
        const canvas = document.getElementById('particle-canvas');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        let width = canvas.clientWidth;
        let height = canvas.clientHeight;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        let particles = [];
        let animationId = null;
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const isMobile = /Mobi|Android/i.test(navigator.userAgent) || window.innerWidth < 600;

        // Visual state (single source of truth)
        const state = {
            visualMode: (document.documentElement.getAttribute('data-theme') === 'dark') ? 'dark' : 'light',
            startStarAlpha: 0,
            startCloudAlpha: 0,
            targetStarAlpha: 0,
            targetCloudAlpha: 0,
            transitionStart: 0,
            transitionDuration: 0,
            transitioning: false
        };

        // current alphas used by renderer
        let starAlpha = state.visualMode === 'dark' ? 1 : 0;
        let cloudAlpha = state.visualMode === 'light' ? 1 : 0;

        // Background gradient colors for dark and light
        const darkGradient = ['#061018', '#0b1220', '#0f2130'];
        const lightGradient = ['#f5f7fb', '#eef3f8', '#e6eef6'];

        // Cloud layers (soft, tinted blobs) — multiple depth layers for parallax
        let clouds = [];
        function initClouds() {
            clouds = [];
            // Allow a lightweight cloud set on mobile rather than disabling entirely
            const layers = isMobile ? 2 : 3;
            for (let L = 0; L < layers; L++) {
                const count = (isMobile ? 2 : 4) - L; // slightly fewer on mobile/foreground
                const layer = { depth: 0.35 + L * 0.35, speed: 0.06 + L * 0.02, blobs: [] };
                for (let i = 0; i < Math.max(1, count); i++) {
                    layer.blobs.push({
                        x: Math.random() * width,
                        y: Math.random() * height * (0.3 + L * 0.25),
                        r: (60 + Math.random() * 110) * (1 - L * 0.12),
                        // stronger base alpha for reliable contrast on bright displays
                        alpha: 0.12 + Math.random() * 0.18
                    });
                }
                clouds.push(layer);
            }
        }

        // Easing helper
        function easeInOut(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; }

        // Expose controller to allow theme-driven transitions
        const hc = window.heroCanvasController = window.heroCanvasController || {};
        hc.setVisualMode = function (mode, opts = {}) {
            try {
                const { duration = 1000 } = opts;
                console.log('[heroCanvasController] setVisualMode()', mode, { duration });
                // If reduced motion, set instantly
                if (prefersReduced) {
                    state.visualMode = mode;
                    state.startStarAlpha = starAlpha = (mode === 'dark') ? 1 : 0;
                    state.startCloudAlpha = cloudAlpha = (mode === 'light') ? 1 : 0;
                    state.targetStarAlpha = starAlpha;
                    state.targetCloudAlpha = cloudAlpha;
                    state.transitioning = false;
                    if (mode === 'light' && clouds.length === 0) initClouds();
                    return;
                }

                // Prepare clouds if we will transition to light
                if (mode === 'light' && clouds.length === 0) initClouds();

                // Setup transition state
                state.visualMode = mode;
                state.startStarAlpha = starAlpha;
                state.startCloudAlpha = cloudAlpha;
                state.targetStarAlpha = (mode === 'dark') ? 1 : 0;
                state.targetCloudAlpha = (mode === 'light') ? 1 : 0;
                state.transitionStart = performance.now();
                state.transitionDuration = Math.max(1, duration);
                state.transitioning = true;
            } catch (err) { console.error('[heroCanvasController] setVisualMode failed', err); }
        };

        function resize() {
            // Use robust dimension measurement strategy
            const dimensions = getCanvasDimensions();
            const newWidth = dimensions.width;
            const newHeight = dimensions.height;

            // Validate dimensions
            if (newWidth <= 0 || newHeight <= 0) {
                console.warn('[heroCanvas] resize skipped - invalid dimensions:', newWidth, 'x', newHeight);
                return;
            }

            // Only resize if dimensions changed to avoid unnecessary buffer reallocation
            if (newWidth === width && newHeight === height) return;

            console.log('[heroCanvas] resizing canvas from', width, 'x', height, 'to', newWidth, 'x', newHeight);

            width = newWidth;
            height = newHeight;

            // Resize the canvas buffer to physical pixel dimensions
            // This clears the canvas automatically
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);

            // Set CSS display size
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';

            // Apply DPR scaling to context for proper rendering
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // Re-initialize particles for the new canvas size
            initParticles();

            // Force an immediate redraw to prevent visual lag or darkening
            // Use a small timeout to ensure setTransform has been applied
            setTimeout(() => {
                try {
                    tick(performance.now());
                } catch (e) {
                    console.warn('[heroCanvas resize] immediate redraw failed', e);
                }
            }, 0);
        }

        function initParticles() {
            particles = [];
            const area = width * height;
            let baseCount = Math.round(area / 60000); // density
            if (isMobile) baseCount = Math.max(6, Math.round(baseCount * 0.5));
            if (prefersReduced) baseCount = Math.max(6, Math.round(baseCount * 0.3));

            for (let i = 0; i < baseCount; i++) {
                particles.push({
                    x: Math.random() * width,
                    y: Math.random() * height,
                    r: Math.random() * 1.6 + 0.6,
                    vx: (Math.random() - 0.5) * 0.3,
                    vy: (Math.random() - 0.5) * 0.3,
                });
            }
            // initialize clouds for light mode
            initClouds();
        }

        const mouse = { x: width / 2, y: height / 2, moved: false };
        function onMove(e) {
            mouse.moved = true;
            const rect = canvas.getBoundingClientRect();
            mouse.x = (e.clientX - rect.left);
            mouse.y = (e.clientY - rect.top);
        }

        let last = performance.now();
        function tick(now) {
            const dt = Math.min(40, now - last) / 16.666;
            last = now;
            // Interpolate star/cloud alpha based on state transition (single source of truth)
            if (state.transitioning) {
                const elapsed = now - state.transitionStart;
                const t = Math.max(0, Math.min(1, elapsed / state.transitionDuration));
                const e = easeInOut(t);
                starAlpha = state.startStarAlpha + (state.targetStarAlpha - state.startStarAlpha) * e;
                cloudAlpha = state.startCloudAlpha + (state.targetCloudAlpha - state.startCloudAlpha) * e;
                if (t >= 1) {
                    state.transitioning = false;
                    starAlpha = state.targetStarAlpha;
                    cloudAlpha = state.targetCloudAlpha;
                }
            }

            // Clear canvas completely with full opacity to prevent alpha accumulation
            ctx.save();
            ctx.setTransform(1, 0, 0, 1, 0, 0);
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.restore();

            // Reapply DPR transform for drawing operations
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // draw blended background gradient based on crossfade
            const tCloud = Math.max(0, Math.min(1, cloudAlpha));
            // lerp three color stops
            function lerpColor(a, b, t) {
                const ai = parseInt(a.slice(1), 16);
                const bi = parseInt(b.slice(1), 16);
                const ar = ai >> 16, ag = (ai >> 8) & 0xff, ab = ai & 0xff;
                const br = bi >> 16, bg = (bi >> 8) & 0xff, bb = bi & 0xff;
                const rr = Math.round(ar + (br - ar) * t).toString(16).padStart(2, '0');
                const rg = Math.round(ag + (bg - ag) * t).toString(16).padStart(2, '0');
                const rb = Math.round(ab + (bb - ab) * t).toString(16).padStart(2, '0');
                return `#${rr}${rg}${rb}`;
            }
            const g0 = lerpColor(darkGradient[0], lightGradient[0], tCloud);
            const g1 = lerpColor(darkGradient[1], lightGradient[1], tCloud);
            const g2 = lerpColor(darkGradient[2], lightGradient[2], tCloud);
            const bgGrad = ctx.createLinearGradient(0, 0, 0, height);
            bgGrad.addColorStop(0, g0);
            bgGrad.addColorStop(0.5, g1);
            bgGrad.addColorStop(1, g2);
            ctx.fillStyle = bgGrad;
            ctx.fillRect(0, 0, width, height);

            // Rendering logic: enforce mode-based rendering
            const starVisible = starAlpha > 0.02;
            const cloudVisible = cloudAlpha > 0.02;
            const inTransition = starVisible && cloudVisible;

            // Update & draw stars only when star-dominant or during transition
            const updateStars = inTransition || (starAlpha > cloudAlpha && starVisible);
            if (starVisible || inTransition) {
                if (updateStars) {
                    for (let p of particles) {
                        // Update particle physics only for stars when allowed
                        if (mouse.moved && !isMobile && !prefersReduced) {
                            const dx = mouse.x - p.x;
                            const dy = mouse.y - p.y;
                            const dist = Math.max(30, Math.sqrt(dx * dx + dy * dy));
                            const force = 30 / dist; // small
                            p.vx += (dx / dist) * force * 0.02 * dt;
                            p.vy += (dy / dist) * force * 0.02 * dt;
                        }
                        p.vx *= 0.98; p.vy *= 0.98;
                        p.x += p.vx * dt; p.y += p.vy * dt;
                        if (p.x < -10) p.x = width + 10;
                        if (p.x > width + 10) p.x = -10;
                        if (p.y < -10) p.y = height + 10;
                        if (p.y > height + 10) p.y = -10;
                    }
                }

                // draw stars with starAlpha blending
                for (let p of particles) {
                    // If we are in strict light mode (clouds dominant and not transitioning), skip drawing
                    if (!updateStars && !inTransition) continue;
                    ctx.beginPath();
                    const baseAlpha = 0.6 * (p.r / 2.2);
                    const alpha = baseAlpha * starAlpha;
                    if (alpha <= 0.001) continue;
                    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
                    ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            // optional faint connections (sparse) — draw only when stars visible
            if (!isMobile && !prefersReduced && (starVisible || inTransition)) {
                for (let i = 0; i < particles.length; i++) {
                    for (let j = i + 1; j < particles.length; j++) {
                        const a = particles[i];
                        const b = particles[j];
                        const dx = a.x - b.x;
                        const dy = a.y - b.y;
                        const d2 = dx * dx + dy * dy;
                        if (d2 < 9000) {
                            const w = 1 - Math.sqrt(d2) / 95;
                            ctx.beginPath();
                            ctx.strokeStyle = `rgba(255,255,255,${0.06 * w * starAlpha})`;
                            ctx.lineWidth = 1 * w;
                            ctx.moveTo(a.x, a.y);
                            ctx.lineTo(b.x, b.y);
                            ctx.stroke();
                        }
                    }
                }
            }

            // draw clouds (light mode) using soft radial blobs, respect cloudAlpha
            if (clouds.length && (cloudVisible || inTransition)) {
                ctx.save();
                // Use source-over blending with slightly darker, cool-tinted gradients
                ctx.globalCompositeOperation = 'source-over';
                for (const layer of clouds) {
                    for (const blob of layer.blobs) {
                        const gx = blob.x;
                        const gy = blob.y;
                        const gr = blob.r;
                        // stronger effective alpha so clouds are visible on bright backgrounds
                        const effective = Math.min(1, blob.alpha * cloudAlpha * 1.4);
                        if (effective <= 0.002) continue;

                        // core warm-gray/blue tint for contrast
                        const core = `rgba(200,210,220,${effective})`;
                        const mid = `rgba(170,185,200,${Math.max(0.18, effective * 0.6)})`;
                        const outer = `rgba(140,160,180,${Math.max(0.06, effective * 0.18)})`;

                        const g = ctx.createRadialGradient(gx, gy, gr * 0.05, gx, gy, gr);
                        g.addColorStop(0, core);
                        g.addColorStop(0.45, mid);
                        g.addColorStop(1, `rgba(140,160,180,0)`);

                        ctx.fillStyle = g;
                        ctx.beginPath();
                        ctx.arc(gx, gy, gr, 0, Math.PI * 2);
                        ctx.fill();

                        // soft outer rim for subtle edge definition
                        const rim = ctx.createRadialGradient(gx, gy, gr * 0.6, gx, gy, gr * 1.6);
                        rim.addColorStop(0, outer);
                        rim.addColorStop(1, `rgba(140,160,180,0)`);
                        ctx.fillStyle = rim;
                        ctx.beginPath();
                        ctx.arc(gx, gy, gr * 1.4, 0, Math.PI * 2);
                        ctx.fill();

                        // move slowly; wrap-around
                        blob.x += layer.speed * dt * (layer.depth * 0.9);
                        if (blob.x - gr > width + 60) blob.x = -gr - 60;
                    }
                }
                ctx.restore();
            }

            animationId = window.requestAnimationFrame(tick);
        }

        // Force a single render frame - used to kick animation on first valid layout
        function forceRender() {
            try {
                tick(performance.now());
            } catch (e) {
                console.warn('[heroCanvas] forceRender failed', e);
            }
        }

        // start: initialize sizes/particles and ensure the render loop draws immediately
        let resizeScheduled = false;
        function scheduleResize() {
            if (resizeScheduled) return;
            resizeScheduled = true;
            requestAnimationFrame(() => {
                resizeScheduled = false;
                resize();
            });
        }

        // Track whether we've done the initial particle setup with valid dimensions
        let _initialParticlesSet = false;
        let _resizeObserverStarted = false;
        let _loopStarted = false;
        let _layoutStable = false;
        let _pendingVisualMode = null;
        let _pendingVisualDuration = null;

        // Helper to get correct canvas dimensions from hero section or viewport
        function getCanvasDimensions() {
            // Try to get dimensions from parent container first
            const heroBackground = canvas.parentElement;
            const heroSection = heroBackground?.parentElement;

            let measuredWidth = 0;
            let measuredHeight = 0;

            // Strategy 1: Use parent container dimensions
            if (heroBackground) {
                measuredWidth = heroBackground.clientWidth || heroBackground.offsetWidth;
                measuredHeight = heroBackground.clientHeight || heroBackground.offsetHeight;
            }

            // Strategy 2: Use hero section dimensions if parent is invalid
            if ((!measuredWidth || !measuredHeight) && heroSection) {
                measuredWidth = heroSection.clientWidth || heroSection.offsetWidth;
                measuredHeight = heroSection.clientHeight || heroSection.offsetHeight;
            }

            // Strategy 3: Fallback to viewport dimensions
            if (!measuredWidth || !measuredHeight) {
                measuredWidth = window.innerWidth;
                measuredHeight = window.innerHeight;
            }

            return {
                width: measuredWidth,
                height: measuredHeight
            };
        }

        // Helper to initialize particles only once we have valid canvas dimensions
        function initializeParticlesWithValidSize() {
            if (_initialParticlesSet) return;

            // Get dimensions using robust measurement strategy
            const dimensions = getCanvasDimensions();
            const newWidth = dimensions.width;
            const newHeight = dimensions.height;

            if (newWidth <= 0 || newHeight <= 0) {
                console.log('[heroCanvas] cannot init particles - invalid size:', newWidth, 'x', newHeight);
                return false;
            }

            console.log('[heroCanvas] initializing particles with valid size:', newWidth, 'x', newHeight);
            _initialParticlesSet = true;

            // Update dimensions
            width = newWidth;
            height = newHeight;

            // Set canvas physical size
            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            canvas.style.width = width + 'px';
            canvas.style.height = height + 'px';
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            // Initialize particles
            initParticles();

            // Force immediate render to show first frame
            forceRender();

            return true;
        }

        // Start animation loop - this runs even if canvas size is 0
        function startLoopOnce() {
            if (_loopStarted) return;
            _loopStarted = true;
            try {
                tick(performance.now()); // draw first frame and schedule future frames
            } catch (e) {
                // In case tick throws, log and continue
                console.error('[heroCanvas] initial tick failed', e);
            }
            console.log('[heroCanvas] animation loop started');
        }

        // Setup ResizeObserver to detect when canvas gets valid size
        function setupResizeObserver() {
            if (_resizeObserverStarted) return;
            if (!('ResizeObserver' in window)) {
                console.log('[heroCanvas] ResizeObserver not available, using fallback');
                return false;
            }

            _resizeObserverStarted = true;

            // Observe the hero section or parent, not the canvas itself
            const heroBackground = canvas.parentElement;
            const observeTarget = heroBackground || canvas;

            const observer = new ResizeObserver(() => {
                const dimensions = getCanvasDimensions();
                const newWidth = dimensions.width;
                const newHeight = dimensions.height;

                // On first detection of valid size, initialize particles
                if (!_initialParticlesSet && newWidth > 0 && newHeight > 0) {
                    console.log('[heroCanvas] ResizeObserver detected valid size:', newWidth, 'x', newHeight);
                    initializeParticlesWithValidSize();
                } else if (_initialParticlesSet && (newWidth !== width || newHeight !== height)) {
                    // If size changed after initial setup, schedule a resize
                    scheduleResize();
                }
            });

            observer.observe(observeTarget);
            console.log('[heroCanvas] ResizeObserver started, observing:', observeTarget.className || observeTarget.id);
            return true;
        }

        // Synchronous size check for immediate initialization
        function checkCanvasSizeImmediate() {
            const dimensions = getCanvasDimensions();
            const newWidth = dimensions.width;
            const newHeight = dimensions.height;

            if (newWidth > 0 && newHeight > 0 && !_initialParticlesSet) {
                console.log('[heroCanvas] canvas has valid size immediately:', newWidth, 'x', newHeight);
                initializeParticlesWithValidSize();
                return true;
            }
            return false;
        }

        // Primary initialization sequence
        try {
            // Step 1: Check if canvas already has valid size (might happen on fast loads)
            if (!checkCanvasSizeImmediate()) {
                // Step 2: Setup ResizeObserver to catch size changes
                setupResizeObserver();

                // Step 2.5: Add a delayed check as safety net (after layout settles)
                setTimeout(() => {
                    if (!_initialParticlesSet) {
                        console.log('[heroCanvas] delayed initialization check triggered');
                        checkCanvasSizeImmediate();
                    }
                }, 100);
            }
        } catch (e) {
            console.warn('[heroCanvas] ResizeObserver setup failed, continuing', e);
        }

        // Step 3: Start the animation loop (runs even if canvas size is 0)
        startLoopOnce();

        // Step 4: Window resize and orientation change listeners
        window.addEventListener('resize', scheduleResize);
        window.addEventListener('orientationchange', () => {
            // Orientation change needs a small delay for layout to settle
            setTimeout(() => {
                console.log('[heroCanvas] orientation changed, forcing resize');
                scheduleResize();
            }, 100);
        });

        if (!prefersReduced) {
            window.addEventListener('mousemove', onMove);
        }

        // Step 5: Ensure layout is stable before relying on canvas dimensions
        // This is now a fallback for when ResizeObserver doesn't work
        function ensureLayoutStable() {
            if (_layoutStable || _initialParticlesSet) return;

            const checkDimensions = () => {
                const dimensions = getCanvasDimensions();
                const newWidth = dimensions.width;
                const newHeight = dimensions.height;

                // If canvas has valid dimensions, try to initialize
                if (newWidth > 0 && newHeight > 0) {
                    _layoutStable = true;
                    console.log('[heroCanvas] layout stable (fallback) at', newWidth, 'x', newHeight);

                    // Initialize particles if not already done
                    if (!_initialParticlesSet) {
                        initializeParticlesWithValidSize();
                    }
                    return true;
                }
                return false;
            };

            // First check: immediate
            if (checkDimensions()) return;

            // Fallback: use requestIdleCallback if available, otherwise setTimeout
            if ('requestIdleCallback' in window) {
                requestIdleCallback(() => {
                    if (checkDimensions()) return;
                    // If still not stable, retry with setTimeout
                    setTimeout(ensureLayoutStable, 100);
                }, { timeout: 2000 });
            } else {
                // Immediate retry after DOM paint
                setTimeout(() => {
                    if (checkDimensions()) return;
                    // Keep retrying until stable or timeout (max 2 retries after initial)
                    setTimeout(ensureLayoutStable, 100);
                }, 50);
            }
        }

        // Trigger layout stability check via microtask
        Promise.resolve().then(() => {
            ensureLayoutStable();
        });

        // Step 6: Apply theme AFTER particles are initialized
        function applyQueuedTheme() {
            if (_pendingVisualMode && window.heroCanvasController && typeof window.heroCanvasController.setVisualMode === 'function') {
                console.log('[heroCanvas] applying queued theme:', _pendingVisualMode);
                window.heroCanvasController.setVisualMode(_pendingVisualMode, { duration: _pendingVisualDuration || 1 });
                _pendingVisualMode = null;
                _pendingVisualDuration = null;
            }
        }

        // Check if theme needs to be applied now or queued
        try {
            const initial = document.documentElement.getAttribute('data-theme') || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');

            // If particles are already initialized, apply theme immediately
            if (_initialParticlesSet && window.heroCanvasController && typeof window.heroCanvasController.setVisualMode === 'function') {
                window.heroCanvasController.setVisualMode(initial, { duration: 1 });
                forceRender();
            } else {
                // Queue theme to be applied once particles are ready
                _pendingVisualMode = initial;
                _pendingVisualDuration = 1;
            }
        } catch (e) { /* ignore */ }

        // Poll for queued theme application (in case ResizeObserver is delayed)
        const themeCheckInterval = setInterval(() => {
            if (_initialParticlesSet && _pendingVisualMode) {
                applyQueuedTheme();
                clearInterval(themeCheckInterval);
            }
        }, 50);

        // Cleanup interval after timeout
        setTimeout(() => {
            clearInterval(themeCheckInterval);
        }, 3000);

        // Step 7: Handle hard refresh and bfcache restoration
        window.addEventListener('pageshow', (event) => {
            console.log('[heroCanvas] pageshow event, persisted:', event.persisted);

            // On bfcache restore or regular pageshow
            if (event.persisted || !_loopStarted) {
                // Restart animation loop if needed
                if (!_loopStarted) {
                    startLoopOnce();
                }

                // Revalidate canvas size and particles
                if (!_initialParticlesSet) {
                    if (checkCanvasSizeImmediate()) {
                        console.log('[heroCanvas] particles initialized on pageshow');
                    }
                }

                // Reapply current theme
                try {
                    const current = document.documentElement.getAttribute('data-theme') || 'light';
                    if (window.heroCanvasController && typeof window.heroCanvasController.setVisualMode === 'function') {
                        window.heroCanvasController.setVisualMode(current, { duration: 1 });
                    }
                } catch (e) { /* ignore */ }
            }
        });

        // expose a cleanup API in case needed
        return () => {
            if (animationId) cancelAnimationFrame(animationId);
            window.removeEventListener('resize', scheduleResize);
            window.removeEventListener('mousemove', onMove);
            window.removeEventListener('pageshow', arguments.callee);
        };
    } catch (err) {
        console.error('initHeroParticles error', err);
    }
}

// Title animation: soft, staggered, cinematic. Respects reduced-motion.
function initTitleAnimation() {
    try {
        const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const words = Array.from(document.querySelectorAll('.title-word'));
        if (!words.length) return;

        // If reduced, ensure final state
        if (prefersReduced) {
            words.forEach(w => { w.classList.add('animated'); });
            return;
        }

        // assign data-delay indexes for CSS optional use; use subtle stagger ~100ms
        words.forEach((w, i) => w.setAttribute('data-delay', String(Math.min(2, i))));

        // Use a calm stagger, completing ~1.2 - 1.6s total
        const baseDelay = 80; // ms
        const extras = [0, 90, 150];
        words.forEach((w, i) => {
            w.classList.remove('animated');
            const delay = baseDelay * i + (extras[i] || 0);
            setTimeout(() => {
                w.classList.add('animated');
            }, delay);
        });
    } catch (err) {
        console.error('initTitleAnimation error', err);
    }
}

// Mobile navigation: floating 'Explore' pill and accessible overlay menu
function initMobileNav() {
    try {
        if (window.__mobileNavInitialized) return;
        window.__mobileNavInitialized = true;

        const breakpoint = 768;
        const makePill = () => {
            const pill = document.createElement('button');
            pill.className = 'mobile-explore';
            pill.type = 'button';
            pill.setAttribute('aria-haspopup', 'dialog');
            pill.setAttribute('aria-expanded', 'false');
            // Use a compass-like icon rather than hamburger to imply exploration/navigation
            pill.innerHTML = `
                <svg class="pill-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                    <circle cx="12" cy="12" r="9" stroke="white" stroke-width="1.2" fill="none" />
                    <path d="M12 7l3.2 6.2-6.2 3.2 3-9.4z" fill="white" opacity="0.95" />
                </svg>
                <span class="pill-label">Explore</span>
            `;
            return pill;
        };

        const pill = makePill();
        document.body.appendChild(pill);

        // Pulse scheduler: add 'pulse' class briefly every 6-10s to draw gentle attention.
        let pulseTimer = null;
        let pulseRemoveTimer = null;
        function schedulePulseOnce() {
            clearTimeout(pulseTimer);
            pulseTimer = setTimeout(() => {
                try {
                    pill.classList.add('pulse');
                    // remove pulse after animation duration
                    pulseRemoveTimer = setTimeout(() => pill.classList.remove('pulse'), 1400);
                } catch (e) { /* ignore */ }
                // schedule next pulse
                schedulePulseOnce();
            }, 6000 + Math.random() * 4000);
        }

        function stopPulse() {
            clearTimeout(pulseTimer);
            clearTimeout(pulseRemoveTimer);
            pill.classList.remove('pulse');
        }

        function startPulse() {
            stopPulse();
            if (window.innerWidth < breakpoint) schedulePulseOnce();
        }

        startPulse();

        // overlay
        const overlay = document.createElement('div');
        overlay.className = 'mobile-nav-overlay';
        overlay.setAttribute('aria-hidden', 'true');

        const panel = document.createElement('div');
        panel.className = 'mobile-nav-panel';
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-modal', 'true');
        panel.setAttribute('aria-label', 'Site navigation');

        const closeBtn = document.createElement('button');
        closeBtn.className = 'close-btn';
        closeBtn.type = 'button';
        closeBtn.setAttribute('aria-label', 'Close navigation menu');
        // Subtle close icon matching the premium design language
        closeBtn.innerHTML = `
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
        `;

        const navClone = document.createElement('nav');
        navClone.className = 'nav-links';
        // reuse existing links from desktop nav
        const desktopNav = document.querySelector('.nav-links');
        if (desktopNav) {
            desktopNav.querySelectorAll('a').forEach(a => {
                const link = document.createElement('a');
                link.href = a.getAttribute('href');
                link.textContent = a.textContent;
                link.className = 'nav-link';
                // Preserve title attribute for accessibility and tooltip microcopy
                if (a.getAttribute('title')) {
                    link.setAttribute('title', a.getAttribute('title'));
                }
                link.addEventListener('click', () => closeOverlay());
                navClone.appendChild(link);
            });
        }

        panel.appendChild(closeBtn);
        panel.appendChild(navClone);
        overlay.appendChild(panel);
        document.body.appendChild(overlay);

        function openOverlay() {
            overlay.classList.add('open');
            overlay.setAttribute('aria-hidden', 'false');
            pill.setAttribute('aria-expanded', 'true');
            // stop periodic pulse while the overlay is open
            try { stopPulse(); } catch (e) { /* ignore */ }
            document.body.style.overflow = 'hidden';
            // focus first link
            const first = panel.querySelector('.nav-link');
            if (first) first.focus();
        }

        function closeOverlay() {
            overlay.classList.remove('open');
            overlay.setAttribute('aria-hidden', 'true');
            pill.setAttribute('aria-expanded', 'false');
            document.body.style.overflow = '';
            pill.focus();
            // restart pulse scheduling when overlay closed (if applicable)
            try { startPulse(); } catch (e) { /* ignore */ }
        }

        pill.addEventListener('click', () => {
            if (overlay.classList.contains('open')) closeOverlay(); else openOverlay();
        });

        closeBtn.addEventListener('click', closeOverlay);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeOverlay();
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && overlay.classList.contains('open')) {
                closeOverlay();
            }
        });

        // show pill only on small screens
        function syncVisibility() {
            if (window.innerWidth < breakpoint) { pill.style.display = 'inline-flex'; startPulse(); }
            else { pill.style.display = 'none'; overlay.classList.remove('open'); overlay.setAttribute('aria-hidden', 'true'); stopPulse(); }
        }

        window.addEventListener('resize', syncVisibility);
        syncVisibility();
    } catch (e) { console.error('initMobileNav error', e); }
}

// Initialize scroll prompt interaction for smooth scrolling to next section
function initScrollPrompt() {
    try {
        const scrollPrompt = document.querySelector('.scroll-prompt');
        if (!scrollPrompt) return;

        scrollPrompt.addEventListener('click', () => {
            // Find the next section after hero
            const hero = document.querySelector('.hero');
            if (!hero) return;

            const nextSection = hero.nextElementSibling;
            if (nextSection && nextSection.tagName === 'SECTION') {
                const scroller = window.__smoothScrollToTarget || null;
                if (typeof scroller === 'function') {
                    scroller(nextSection);
                } else {
                    const headerOffset = 80;
                    const elementPosition = nextSection.getBoundingClientRect().top;
                    const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
                    window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
                }
            }
        });
    } catch (e) {
        console.error('initScrollPrompt error', e);
    }
}