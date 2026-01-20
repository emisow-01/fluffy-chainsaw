// Smooth scrolling and animation controller
class ScrollAnimationController {
    constructor() {
        this.init();
        this.setupScrollAnimations();
        this.setupParallaxEffects();
        this.setupNavigation();
    }

    init() {
        // Wait for DOM to be fully loaded
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.start());
        } else {
            this.start();
        }
    }

    start() {
        this.setupIntersectionObserver();
        this.setupScrollEffects();
        this.setupHoverEffects();
        this.duplicateFeaturedItems();
        this.initializeVisibility();
    }

    initializeVisibility() {
        // Make sure all sections are visible by default
        const storyBlocks = document.querySelectorAll('.story-block');
        const collectionItems = document.querySelectorAll('.collection-item');
        const processSteps = document.querySelectorAll('.process-step');
        
        // Show story blocks immediately
        storyBlocks.forEach((block, index) => {
            setTimeout(() => {
                block.classList.add('visible');
            }, index * 200);
        });
        
        // Show collection items immediately
        collectionItems.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add('visible');
            }, index * 100);
        });
        
        // Show process steps immediately
        processSteps.forEach((step, index) => {
            setTimeout(() => {
                step.classList.add('visible');
            }, index * 150);
        });
    }

    setupIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                    
                    // Stagger animation for process steps
                    if (entry.target.classList.contains('story-process')) {
                        const steps = document.querySelectorAll('.process-step');
                        steps.forEach((step, index) => {
                            setTimeout(() => {
                                step.classList.add('visible');
                            }, index * 200);
                        });
                    }
                    
                    // Stagger animation for collection items
                    if (entry.target.classList.contains('collections')) {
                        const items = document.querySelectorAll('.collection-item');
                        items.forEach((item, index) => {
                            setTimeout(() => {
                                item.classList.add('visible');
                            }, index * 150);
                        });
                    }
                }
            });
        }, observerOptions);

        // Observe elements for scroll animations
        const elementsToObserve = [
            '.story-block',
            '.process-step',
            '.collection-item',
            '.collections',
            '.story-process'
        ];

        elementsToObserve.forEach(selector => {
            document.querySelectorAll(selector).forEach(el => {
                observer.observe(el);
            });
        });
    }

    setupScrollEffects() {
        let ticking = false;

        const updateScrollEffects = () => {
            const scrollY = window.pageYOffset;
            const windowHeight = window.innerHeight;

            // Parallax effect for hero shapes
            const heroShapes = document.querySelectorAll('.hero-shape');
            heroShapes.forEach((shape, index) => {
                const speed = 0.5 + (index * 0.2);
                const yPos = -(scrollY * speed);
                shape.style.transform = `translateY(${yPos}px) rotate(${scrollY * 0.1}deg)`;
            });

            // Hero product parallax
            const heroProduct = document.querySelector('.hero-product');
            if (heroProduct) {
                const yPos = scrollY * 0.3;
                heroProduct.style.transform = `translateY(calc(-50% + ${yPos}px))`;
            }

            // Navigation background opacity
            const nav = document.querySelector('.nav');
            const opacity = Math.min(scrollY / 100, 1);
            nav.style.background = `rgba(250, 250, 250, ${0.8 + (opacity * 0.2)})`;

            // Story section parallax
            const storySection = document.querySelector('.story-section');
            if (storySection) {
                const rect = storySection.getBoundingClientRect();
                if (rect.top < windowHeight && rect.bottom > 0) {
                    const progress = (windowHeight - rect.top) / (windowHeight + rect.height);
                    const processSteps = document.querySelectorAll('.process-step');
                    
                    processSteps.forEach((step, index) => {
                        const delay = index * 0.1;
                        const stepProgress = Math.max(0, Math.min(1, (progress - delay) * 2));
                        const translateY = (1 - stepProgress) * 50;
                        const opacity = stepProgress;
                        
                        step.style.transform = `translateY(${translateY}px)`;
                        step.style.opacity = opacity;
                    });
                }
            }

            ticking = false;
        };

        const requestScrollUpdate = () => {
            if (!ticking) {
                requestAnimationFrame(updateScrollEffects);
                ticking = true;
            }
        };

        window.addEventListener('scroll', requestScrollUpdate, { passive: true });
        updateScrollEffects(); // Initial call
    }

    setupParallaxEffects() {
        // Mouse parallax for hero section
        const hero = document.querySelector('.hero');
        const heroShapes = document.querySelectorAll('.hero-shape');

        hero.addEventListener('mousemove', (e) => {
            const { clientX, clientY } = e;
            const { innerWidth, innerHeight } = window;
            
            const xPercent = (clientX / innerWidth - 0.5) * 2;
            const yPercent = (clientY / innerHeight - 0.5) * 2;

            heroShapes.forEach((shape, index) => {
                const intensity = (index + 1) * 10;
                const x = xPercent * intensity;
                const y = yPercent * intensity;
                
                shape.style.transform += ` translate(${x}px, ${y}px)`;
            });
        });

        // Reset on mouse leave
        hero.addEventListener('mouseleave', () => {
            heroShapes.forEach(shape => {
                shape.style.transform = shape.style.transform.replace(/translate\([^)]*\)/g, '');
            });
        });
    }

    setupHoverEffects() {
        // Collection item hover effects
        const collectionItems = document.querySelectorAll('.collection-item');
        
        collectionItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                const image = item.querySelector('.product-placeholder');
                if (image) {
                    image.style.transform = 'scale(1.1) rotate(2deg)';
                }
            });

            item.addEventListener('mouseleave', () => {
                const image = item.querySelector('.product-placeholder');
                if (image) {
                    image.style.transform = 'scale(1) rotate(0deg)';
                }
            });
        });

        // Featured item hover effects with animation pause
        const featuredItems = document.querySelectorAll('.featured-item');
        const featuredTrack = document.querySelector('.featured-track');
        
        featuredItems.forEach(item => {
            item.addEventListener('mouseenter', () => {
                item.style.transform = 'translateY(-10px) scale(1.02)';
                if (featuredTrack) {
                    featuredTrack.style.animationPlayState = 'paused';
                }
            });

            item.addEventListener('mouseleave', () => {
                item.style.transform = 'translateY(0) scale(1)';
                if (featuredTrack) {
                    featuredTrack.style.animationPlayState = 'running';
                }
            });
        });

        // Pause animation when hovering over the entire featured section
        const featuredSection = document.querySelector('.featured-products');
        if (featuredSection && featuredTrack) {
            featuredSection.addEventListener('mouseenter', () => {
                featuredTrack.style.animationPlayState = 'paused';
            });

            featuredSection.addEventListener('mouseleave', () => {
                featuredTrack.style.animationPlayState = 'running';
            });
        }
    }

    setupNavigation() {
        // Smooth scroll for navigation links
        const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
        
        navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const targetId = link.getAttribute('href');
                const targetElement = document.querySelector(targetId);
                
                if (targetElement) {
                    const offsetTop = targetElement.offsetTop - 70; // Account for fixed nav
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        });

        // Hero CTA scroll to collections
        const heroCTA = document.querySelector('.btn-primary');
        if (heroCTA) {
            heroCTA.addEventListener('click', () => {
                const collectionsSection = document.querySelector('.collections');
                if (collectionsSection) {
                    const offsetTop = collectionsSection.offsetTop - 70;
                    
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }
            });
        }
    }

    // Global scroll function for buttons
    window.scrollToSection = function(sectionId) {
        const section = document.querySelector(`#${sectionId}`);
        if (section) {
            const offsetTop = section.offsetTop - 70;
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    }

    setupScrollAnimations() {
        // Advanced scroll-triggered animations
        const animateOnScroll = (entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const element = entry.target;
                    const animationType = element.dataset.animation;
                    
                    switch (animationType) {
                        case 'slideInLeft':
                            element.style.transform = 'translateX(0)';
                            element.style.opacity = '1';
                            break;
                        case 'slideInRight':
                            element.style.transform = 'translateX(0)';
                            element.style.opacity = '1';
                            break;
                        case 'fadeInUp':
                            element.style.transform = 'translateY(0)';
                            element.style.opacity = '1';
                            break;
                        case 'scaleIn':
                            element.style.transform = 'scale(1)';
                            element.style.opacity = '1';
                            break;
                    }
                    
                    observer.unobserve(element);
                }
            });
        };

        const scrollObserver = new IntersectionObserver(animateOnScroll, {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        });

        // Add animation attributes and observe elements
        document.querySelectorAll('[data-animation]').forEach(el => {
            scrollObserver.observe(el);
        });
    }

    duplicateFeaturedItems() {
        // Duplicate featured items for infinite scroll effect
        const track = document.querySelector('.featured-track');
        if (track) {
            const items = Array.from(track.querySelectorAll('.featured-item'));
            // Duplicate items multiple times for smoother infinite scroll
            for (let i = 0; i < 2; i++) {
                items.forEach(item => {
                    const clone = item.cloneNode(true);
                    track.appendChild(clone);
                });
            }
        }
    }
}

// Utility functions for enhanced interactions
class UIEnhancements {
    constructor() {
        this.setupProductPlaceholders();
        this.setupLoadingAnimations();
        this.setupMicroInteractions();
    }

    setupProductPlaceholders() {
        // Add subtle animations to product placeholders
        const placeholders = document.querySelectorAll('.product-placeholder');
        
        placeholders.forEach((placeholder, index) => {
            // Add unique gradient variations
            const hue = (index * 30) % 360;
            const gradient = `linear-gradient(135deg, 
                hsl(${hue}, 20%, 85%), 
                hsl(${hue + 30}, 25%, 75%))`;
            
            placeholder.style.background = gradient;
            
            // Add subtle pulse animation
            placeholder.style.animation = `pulse 3s ease-in-out infinite`;
            placeholder.style.animationDelay = `${index * 0.2}s`;
        });

        // Add pulse keyframes if not already present
        if (!document.querySelector('#pulse-keyframes')) {
            const style = document.createElement('style');
            style.id = 'pulse-keyframes';
            style.textContent = `
                @keyframes pulse {
                    0%, 100% { opacity: 1; }
                    50% { opacity: 0.8; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    setupLoadingAnimations() {
        // Stagger loading animations for better visual flow
        const animatedElements = document.querySelectorAll('.collection-item, .featured-item, .process-step');
        
        animatedElements.forEach((element, index) => {
            element.style.animationDelay = `${index * 0.1}s`;
        });
    }

    setupMicroInteractions() {
        // Add subtle micro-interactions
        const interactiveElements = document.querySelectorAll('button, .collection-item, .featured-item, .nav-links a');
        
        interactiveElements.forEach(element => {
            element.addEventListener('mouseenter', () => {
                element.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)';
            });
        });

        // Add ripple effect to buttons
        const buttons = document.querySelectorAll('button');
        buttons.forEach(button => {
            button.addEventListener('click', (e) => {
                const ripple = document.createElement('span');
                const rect = button.getBoundingClientRect();
                const size = Math.max(rect.width, rect.height);
                const x = e.clientX - rect.left - size / 2;
                const y = e.clientY - rect.top - size / 2;
                
                ripple.style.cssText = `
                    position: absolute;
                    width: ${size}px;
                    height: ${size}px;
                    left: ${x}px;
                    top: ${y}px;
                    background: rgba(255, 255, 255, 0.3);
                    border-radius: 50%;
                    transform: scale(0);
                    animation: ripple 0.6s ease-out;
                    pointer-events: none;
                `;
                
                button.style.position = 'relative';
                button.style.overflow = 'hidden';
                button.appendChild(ripple);
                
                setTimeout(() => ripple.remove(), 600);
            });
        });

        // Add ripple keyframes
        if (!document.querySelector('#ripple-keyframes')) {
            const style = document.createElement('style');
            style.id = 'ripple-keyframes';
            style.textContent = `
                @keyframes ripple {
                    to {
                        transform: scale(2);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Performance optimization
class PerformanceOptimizer {
    constructor() {
        this.setupLazyLoading();
        this.optimizeAnimations();
    }

    setupLazyLoading() {
        // Lazy load images when they come into view
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.classList.remove('lazy');
                        imageObserver.unobserve(img);
                    }
                }
            });
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            imageObserver.observe(img);
        });
    }

    optimizeAnimations() {
        // Reduce animations on low-performance devices
        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
        
        if (prefersReducedMotion.matches) {
            document.body.classList.add('reduced-motion');
            
            // Add reduced motion styles
            const style = document.createElement('style');
            style.textContent = `
                .reduced-motion * {
                    animation-duration: 0.01ms !important;
                    animation-iteration-count: 1 !important;
                    transition-duration: 0.01ms !important;
                }
            `;
            document.head.appendChild(style);
        }
    }
}

// Initialize everything when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new ScrollAnimationController();
    new UIEnhancements();
    new PerformanceOptimizer();
});

// Handle window resize
let resizeTimeout;
window.addEventListener('resize', () => {
    clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(() => {
        // Recalculate animations on resize
        window.dispatchEvent(new Event('scroll'));
    }, 250);
});

// Preload critical resources
const preloadResources = () => {
    const criticalResources = [
        'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
    ];
    
    criticalResources.forEach(resource => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.href = resource;
        link.as = 'style';
        document.head.appendChild(link);
    });
};

preloadResources();