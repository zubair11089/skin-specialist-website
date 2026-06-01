document.addEventListener('DOMContentLoaded', () => {

    /* -------------------------------------------------------------
       1. STICKY NAV & MOBILE MENU
       ------------------------------------------------------------- */
    const header = document.getElementById('header');
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navLinks = document.querySelectorAll('.nav-link, .nav-btn-mobile');

    // Sticky header shadow & background
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // Mobile Hamburger Toggle
    if (navToggle && navMenu) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.toggle('open');
            navToggle.classList.toggle('open');
        });
    }

    // Close menu when links are clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('open');
            navToggle.classList.remove('open');
        });
    });

    // Active link highlighting on scroll
    const sections = document.querySelectorAll('section[id]');
    window.addEventListener('scroll', () => {
        const scrollY = window.scrollY;
        
        sections.forEach(current => {
            const sectionHeight = current.offsetHeight;
            const sectionTop = current.offsetTop - 120;
            const sectionId = current.getAttribute('id');
            
            if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
                document.querySelector(`.nav-link[href*=${sectionId}]`)?.classList.add('active');
            } else {
                document.querySelector(`.nav-link[href*=${sectionId}]`)?.classList.remove('active');
            }
        });
    });


    /* -------------------------------------------------------------
       2. SCROLL REVEAL & COUNTERS
       ------------------------------------------------------------- */
    const revealElements = document.querySelectorAll('.scroll-reveal');
    const trustNumbers = document.querySelectorAll('.trust-number');
    let countersStarted = false;

    // Intersection Observer for Scroll Reveals
    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                // Stop observing once visible
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.15,
        rootMargin: '0px 0px -50px 0px'
    });

    revealElements.forEach(element => {
        revealObserver.observe(element);
    });

    // Counter counting function
    const startCounters = () => {
        trustNumbers.forEach(counter => {
            const target = parseInt(counter.getAttribute('data-target'), 10);
            let count = 0;
            // Adjust speed dynamically based on the target value
            const increment = Math.ceil(target / 40); 
            const speed = 25; 

            const updateCount = () => {
                count += increment;
                if (count >= target) {
                    counter.innerText = target;
                } else {
                    counter.innerText = count;
                    setTimeout(updateCount, speed);
                }
            };
            updateCount();
        });
    };

    // Intersection Observer to trigger Counters
    const trustSection = document.getElementById('trust');
    if (trustSection) {
        const trustObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !countersStarted) {
                    countersStarted = true;
                    startCounters();
                }
            });
        }, { threshold: 0.3 });
        
        trustObserver.observe(trustSection);
    }


    /* -------------------------------------------------------------
       3. BEFORE & AFTER IMAGE COMPARISON SLIDER
       ------------------------------------------------------------- */
    const slider = document.getElementById('skin-slider');
    const beforeImgWrapper = document.getElementById('before-img-wrapper');
    const handle = document.getElementById('slider-handle');
    let isDraggingSlider = false;

    if (slider && beforeImgWrapper && handle) {
        
        const setSliderPosition = (xPos) => {
            const rect = slider.getBoundingClientRect();
            // Calculate relative offset between 0 and slider width
            let offsetX = xPos - rect.left;
            if (offsetX < 0) offsetX = 0;
            if (offsetX > rect.width) offsetX = rect.width;
            
            // Calculate percentage
            const percentage = (offsetX / rect.width) * 100;
            
            // Adjust clip elements
            beforeImgWrapper.style.width = `${percentage}%`;
            handle.style.left = `${percentage}%`;
        };

        // Desktop Pointer Event listeners
        handle.addEventListener('mousedown', (e) => {
            isDraggingSlider = true;
            e.preventDefault();
        });

        window.addEventListener('mouseup', () => {
            isDraggingSlider = false;
        });

        window.addEventListener('mousemove', (e) => {
            if (!isDraggingSlider) return;
            setSliderPosition(e.clientX);
        });

        // Touch Interaction event listeners for Mobile
        handle.addEventListener('touchstart', (e) => {
            isDraggingSlider = true;
        }, { passive: true });

        window.addEventListener('touchend', () => {
            isDraggingSlider = false;
        });

        window.addEventListener('touchmove', (e) => {
            if (!isDraggingSlider) return;
            // Use touch clientX
            if (e.touches[0]) {
                setSliderPosition(e.touches[0].clientX);
            }
        });

        // Click anywhere on slider to jump position
        slider.addEventListener('click', (e) => {
            if (e.target.closest('#slider-handle')) return; // ignore click on handle buttons
            setSliderPosition(e.clientX);
        });
    }


    /* -------------------------------------------------------------
       4. PATIENT TESTIMONIALS CAROUSEL
       ------------------------------------------------------------- */
    const carouselContainer = document.getElementById('testimonial-carousel');
    const slides = document.querySelectorAll('.testimonial-slide');
    const prevBtn = document.getElementById('carousel-prev');
    const nextBtn = document.getElementById('carousel-next');
    const dotsContainer = document.getElementById('carousel-dots');
    
    let currentIndex = 0;
    let autoPlayInterval;
    let startX = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let isDraggingCarousel = false;

    if (carouselContainer && slides.length > 0) {
        const slideCount = slides.length;

        // Generate Nav Dots dynamically
        for (let i = 0; i < slideCount; i++) {
            const dot = document.createElement('div');
            dot.classList.add('carousel-dot');
            if (i === 0) dot.classList.add('active');
            dot.addEventListener('click', () => goToSlide(i));
            dotsContainer.appendChild(dot);
        }
        
        const dots = document.querySelectorAll('.carousel-dot');

        const updateCarousel = () => {
            // Slider translate formula
            carouselContainer.style.transform = `translateX(-${currentIndex * 100}%)`;
            
            // Update indicator dots active states
            dots.forEach((dot, index) => {
                dot.classList.toggle('active', index === currentIndex);
            });
        };

        const goToSlide = (index) => {
            currentIndex = index;
            updateCarousel();
            resetAutoPlay();
        };

        const nextSlide = () => {
            currentIndex = (currentIndex + 1) % slideCount;
            updateCarousel();
        };

        const prevSlide = () => {
            currentIndex = (currentIndex - 1 + slideCount) % slideCount;
            updateCarousel();
        };

        // Event hooks
        nextBtn.addEventListener('click', () => {
            nextSlide();
            resetAutoPlay();
        });
        
        prevBtn.addEventListener('click', () => {
            prevSlide();
            resetAutoPlay();
        });

        // Touch & Drag controls
        const getPositionX = (event) => {
            return event.type.includes('mouse') ? event.clientX : event.touches[0].clientX;
        };

        const touchStart = (index) => {
            return (event) => {
                isDraggingCarousel = true;
                startX = getPositionX(event);
                clearInterval(autoPlayInterval);
            };
        };

        const touchMove = (event) => {
            if (!isDraggingCarousel) return;
            const currentX = getPositionX(event);
            const diffX = currentX - startX;
            // Simple swipe threshold detection
            if (Math.abs(diffX) > 100) {
                if (diffX > 0) {
                    prevSlide();
                } else {
                    nextSlide();
                }
                isDraggingCarousel = false;
                resetAutoPlay();
            }
        };

        const touchEnd = () => {
            isDraggingCarousel = false;
        };

        slides.forEach((slide, index) => {
            // Touch handlers
            slide.addEventListener('touchstart', touchStart(index), { passive: true });
            slide.addEventListener('touchmove', touchMove, { passive: true });
            slide.addEventListener('touchend', touchEnd);
            // Mouse drag fallback handlers
            slide.addEventListener('mousedown', touchStart(index));
            slide.addEventListener('mousemove', touchMove);
            slide.addEventListener('mouseup', touchEnd);
            slide.addEventListener('mouseleave', touchEnd);
        });

        // Auto-play Engine
        const startAutoPlay = () => {
            autoPlayInterval = setInterval(nextSlide, 5000);
        };

        const resetAutoPlay = () => {
            clearInterval(autoPlayInterval);
            startAutoPlay();
        };

        startAutoPlay();
    }


    /* -------------------------------------------------------------
       5. FAQ ACCORDION ENGINE
       ------------------------------------------------------------- */
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const trigger = item.querySelector('.faq-trigger');
        const panel = item.querySelector('.faq-panel');

        trigger.addEventListener('click', () => {
            const isOpen = item.classList.contains('open');

            // Close all other FAQ rows to keep layout neat (optional, premium clinical feel)
            faqItems.forEach(otherItem => {
                if (otherItem !== item) {
                    otherItem.classList.remove('open');
                    otherItem.querySelector('.faq-panel').style.maxHeight = null;
                    otherItem.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
                }
            });

            // Toggle active FAQ
            if (isOpen) {
                item.classList.remove('open');
                panel.style.maxHeight = null;
                trigger.setAttribute('aria-expanded', 'false');
            } else {
                item.classList.add('open');
                // Calculate actual dynamic content height
                panel.style.maxHeight = panel.scrollHeight + 'px';
                trigger.setAttribute('aria-expanded', 'true');
            }
        });
    });


    /* -------------------------------------------------------------
       6. APPOINTMENT FORM VALIDATION & SUBMISSION
       ------------------------------------------------------------- */
    const bookingForm = document.getElementById('appointment-form');
    const successOverlay = document.getElementById('form-success');
    const closeSuccessBtn = document.getElementById('close-success');

    // Phone validation regex
    const phoneRegex = /^[+]?[0-9\s-]{9,15}$/;
    // Basic email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // Set minimum date picker values to 'today'
    const dateInput = document.getElementById('form-date');
    if (dateInput) {
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
    }

    if (bookingForm) {
        bookingForm.addEventListener('submit', (e) => {
            e.preventDefault();
            
            // Capture Form Input Objects
            const nameEl = document.getElementById('form-name');
            const phoneEl = document.getElementById('form-phone');
            const emailEl = document.getElementById('form-email');
            const serviceEl = document.getElementById('form-treatment');
            const dateEl = document.getElementById('form-date');

            let isValid = true;

            // 1. Validate Name
            if (!nameEl.value.trim() || nameEl.value.trim().length < 3) {
                showError(nameEl);
                isValid = false;
            } else {
                hideError(nameEl);
            }

            // 2. Validate Phone
            if (!phoneRegex.test(phoneEl.value.replace(/\s+/g, ''))) {
                showError(phoneEl);
                isValid = false;
            } else {
                hideError(phoneEl);
            }

            // 3. Validate Email
            if (!emailRegex.test(emailEl.value.trim())) {
                showError(emailEl);
                isValid = false;
            } else {
                hideError(emailEl);
            }

            // 4. Validate Treatment Selection
            if (!serviceEl.value) {
                showError(serviceEl);
                isValid = false;
            } else {
                hideError(serviceEl);
            }

            // 5. Validate Appointment Date
            if (!dateEl.value) {
                showError(dateEl);
                isValid = false;
            } else {
                hideError(dateEl);
            }

            // If Form passes validation
            if (isValid) {
                // Show Success Overlay Panel
                successOverlay.classList.add('active');
                
                // Clear the form data
                bookingForm.reset();
            }
        });

        // Error rendering utilities
        const showError = (element) => {
            element.closest('.form-group').classList.add('invalid');
        };

        const hideError = (element) => {
            element.closest('.form-group').classList.remove('invalid');
        };

        // Live typing/clicking errors clearance
        const inputs = bookingForm.querySelectorAll('.form-input');
        inputs.forEach(input => {
            input.addEventListener('input', () => {
                input.closest('.form-group').classList.remove('invalid');
            });
            input.addEventListener('change', () => {
                input.closest('.form-group').classList.remove('invalid');
            });
        });
    }

    if (closeSuccessBtn && successOverlay) {
        closeSuccessBtn.addEventListener('click', () => {
            successOverlay.classList.remove('active');
        });
    }

});
