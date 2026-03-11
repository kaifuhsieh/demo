// --- Immediate Execution (Before DOMContentLoaded) ---
(function () {
    const currentTheme = localStorage.getItem('theme');
    // Only apply if not already set by head script to avoid flickering
    if (currentTheme && !document.documentElement.hasAttribute('data-theme')) {
        document.documentElement.setAttribute('data-theme', currentTheme);
    }
})();

document.addEventListener('DOMContentLoaded', () => {
    // 0. Initialize Loader
    initializeLoader();

    // 1. Load Components
    Promise.all([loadSidebar(), loadHeader(), loadRightSidebar(), loadProxyModals(), loadProjectSelector()]).then(
        () => {
            // Sidebar related
            initializeSidebar();
            initializeSubmenus();
            setActiveMenuItem();

            // Header related
            initializeHeaderSearch();
            initializeHeaderScroll();
            initializeThemeToggle();
            initializeSettings();

            // Right Sidebar related
            // initializeRightSidebar() moved outside to be immediate
            initializeChat();

            // Modals related
            initializeProxyModals();
            initializeProjectSelector();

            // Global Dropdown click observer
            initializeGlobalDropdowns();

            // Page Specific Components (After modals are loaded)
            initializeDatePickers();
            initializeUploader();
            initializeMultiSelects();
            initializeLightbox();
        },
    );

    // 2. Initialize Independent Components
    initializeRightSidebar(); // Initialize immediately to handle event delegation
    initializeBanner();
    initializeGoToTop();
    initializeHomeTabs();
});

/**
 * Loads the sidebar from an external HTML file
 */
async function loadSidebar() {
    const sidebarPlaceholder = document.getElementById('sidebar-placeholder');
    if (!sidebarPlaceholder) return;

    const sidebarPath = window.SIDEBAR_PATH || 'components/sidebar.html';

    try {
        const response = await fetch(sidebarPath);
        const html = await response.text();
        sidebarPlaceholder.outerHTML = html;
        return true;
    } catch (error) {
        console.error('Error loading sidebar:', error);
    }
}

/**
 * Loads the header from an external HTML file
 */
async function loadHeader() {
    const headerPlaceholder = document.getElementById('header-placeholder');
    if (!headerPlaceholder) return;

    try {
        const response = await fetch('components/header.html');
        let html = await response.text();

        // Support custom login page for logout button
        if (window.CUSTOM_LOGIN_PAGE) {
            html = html.replace('login.html', window.CUSTOM_LOGIN_PAGE);
        }

        headerPlaceholder.outerHTML = html;
        return true;
    } catch (error) {
        console.error('Error loading header:', error);
    }
}

/**
 * Loads the right sidebar from an external HTML file
 */
async function loadRightSidebar() {
    const rightSidebarPlaceholder = document.getElementById('right-sidebar-placeholder');
    if (!rightSidebarPlaceholder) return;

    try {
        const response = await fetch('components/right_sidebar.html');
        const html = await response.text();
        rightSidebarPlaceholder.outerHTML = html;
        return true;
    } catch (error) {
        console.error('Error loading right sidebar:', error);
    }
}

/**
 * Loads the proxy modals from an external HTML file
 */
async function loadProxyModals() {
    let proxyPlaceholder = document.getElementById('proxy-modals-placeholder');

    if (!proxyPlaceholder) {
        proxyPlaceholder = document.createElement('div');
        proxyPlaceholder.id = 'proxy-modals-placeholder';
        document.body.appendChild(proxyPlaceholder);
    }

    try {
        const response = await fetch('components/proxy_modals.html');
        const html = await response.text();
        proxyPlaceholder.innerHTML = html;
        return true;
    } catch (error) {
        console.error('Error loading proxy modals:', error);
    }
}

/**
 * Loads the project selector modal from an external HTML file
 */
async function loadProjectSelector() {
    let projectPlaceholder = document.getElementById('project-selector-placeholder');

    if (!projectPlaceholder) {
        projectPlaceholder = document.createElement('div');
        projectPlaceholder.id = 'project-selector-placeholder';
        document.body.appendChild(projectPlaceholder);
    }

    try {
        const response = await fetch('components/project_selector_modal.html');
        const html = await response.text();
        projectPlaceholder.innerHTML = html;
        return true;
    } catch (error) {
        console.error('Error loading project selector modal:', error);
    }
}

/**
 * Handles header sticky effect on scroll
 */
function initializeHeaderScroll() {
    const mainContent = document.querySelector('.main-content');
    const header = document.querySelector('.header-row');
    if (!mainContent || !header) return;

    let ticking = false;

    mainContent.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                const goToTopBtn = document.querySelector('.goto-top-btn');
                if (mainContent.scrollTop > 10) {
                    header.classList.add('scrolled');
                    if (goToTopBtn) goToTopBtn.classList.add('visible');
                } else {
                    header.classList.remove('scrolled');
                    if (goToTopBtn) goToTopBtn.classList.remove('visible');
                }
                ticking = false;
            });
            ticking = true;
        }
    });
}

/**
 * Go to Top Button Logic
 */
function initializeGoToTop() {
    // Create button if it doesn't exist
    if (!document.querySelector('.goto-top-btn')) {
        const btn = document.createElement('button');
        btn.className = 'goto-top-btn';
        btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
        btn.setAttribute('aria-label', '回到頂部');
        document.body.appendChild(btn);

        btn.addEventListener('click', () => {
            const mainContent = document.querySelector('.main-content');
            if (mainContent) {
                mainContent.scrollTo({
                    top: 0,
                    behavior: 'smooth',
                });
            }
        });
    }
}

/**
 * Sidebar Toggle and Footer Logic
 */
function initializeSidebar() {
    const container = document.querySelector('.dashboard-container');
    const leftSidebarToggleBtn = document.getElementById('left-sidebar-toggle');
    const floatingToggleBtn = document.getElementById('floating-toggle-btn');

    function toggleLeftSidebar() {
        if (!container || !leftSidebarToggleBtn) return;
        container.classList.toggle('left-collapsed');

        const icon = leftSidebarToggleBtn.querySelector('.material-symbols-outlined');
        if (container.classList.contains('left-collapsed')) {
            if (icon) icon.textContent = 'chevron_right';
            leftSidebarToggleBtn.setAttribute('aria-label', '展開側邊欄');
        } else {
            if (icon) icon.textContent = 'chevron_left';
            leftSidebarToggleBtn.setAttribute('aria-label', '縮合側邊欄');
        }
    }

    if (leftSidebarToggleBtn) {
        leftSidebarToggleBtn.addEventListener('click', () => {
            toggleLeftSidebar();
            // Close all submenus when collapsing sidebar
            if (container.classList.contains('left-collapsed')) {
                document.querySelectorAll('.nav-group').forEach((group) => {
                    group.classList.remove('open');
                });
            }
        });
    }

    if (floatingToggleBtn) {
        floatingToggleBtn.addEventListener('click', toggleLeftSidebar);
    }
}

/**
 * Right Sidebar Logic
 */
function initializeRightSidebar() {
    const container = document.querySelector('.dashboard-container');
    if (!container) {
        console.error('Right Sidebar: .dashboard-container not found');
        return;
    }

    let overlay = document.querySelector('.sidebar-overlay');
    if (!overlay) {
        overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        document.body.appendChild(overlay);
    }

    function openRightSidebar() {
        console.log('Right Sidebar: Opening...');
        container.classList.add('right-open');
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';

        setTimeout(() => {
            const chatInput = document.getElementById('chat-input');
            if (chatInput) chatInput.focus();
        }, 400);

        scrollToLatestMessage();
    }

    function closeRightSidebar() {
        console.log('Right Sidebar: Closing...');
        container.classList.remove('right-open');
        overlay.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Use document level delegation to catch clicks on dynamic header elements
    document.addEventListener('click', (e) => {
        const trigger = e.target.closest('#right-sidebar-toggle-trigger, .ai-floating-btn');

        if (trigger) {
            console.log('AI Trigger Clicked:', trigger.id || trigger.className);
            e.preventDefault();
            openRightSidebar();
        }
    });

    document.addEventListener('click', (e) => {
        if (e.target.closest('#close-right-sidebar')) {
            closeRightSidebar();
        }
    });

    if (overlay) {
        overlay.addEventListener('click', closeRightSidebar);
    }
}

function scrollToLatestMessage() {
    const chatMessages = document.querySelector('.chat-messages');
    if (chatMessages) {
        requestAnimationFrame(() => {
            chatMessages.scrollTop = chatMessages.scrollHeight;
        });
    }
}

/**
 * Theme Toggle Switch Logic (Call after header is loaded)
 */
function initializeThemeToggle() {
    const themeToggle = document.getElementById('checkbox');
    const currentTheme =
        document.documentElement.getAttribute('data-theme') || localStorage.getItem('theme') || 'light';

    if (themeToggle) {
        themeToggle.checked = currentTheme === 'dark';

        themeToggle.addEventListener('change', function (e) {
            const theme = e.target.checked ? 'dark' : 'light';
            document.documentElement.setAttribute('data-theme', theme);
            localStorage.setItem('theme', theme);
        });
    }
}

/**
 * Submenu Toggle Logic
 */
function initializeSubmenus() {
    const container = document.querySelector('.dashboard-container');
    const navGroups = document.querySelectorAll('.nav-group');

    navGroups.forEach((group) => {
        const trigger = group.querySelector('.nav-item');
        if (!trigger) return;

        trigger.addEventListener('click', () => {
            // If sidebar is collapsed, we might want to expand it first
            if (container && container.classList.contains('left-collapsed')) {
                // Trigger the expand (from initializeSidebar logic)
                const leftSidebarToggleBtn = document.getElementById('left-sidebar-toggle');
                if (leftSidebarToggleBtn) leftSidebarToggleBtn.click();
                group.classList.add('open');
                trigger.setAttribute('aria-expanded', 'true');
                return;
            }

            const isOpen = group.classList.toggle('open');
            trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        });
    });
}

/**
 * Sets the active state in the sidebar based on current page
 */
function setActiveMenuItem() {
    const path = window.location.pathname;
    const page = path.split('/').pop();

    // Clear all actives first
    document.querySelectorAll('.nav-item, .sub-item').forEach((el) => {
        el.classList.remove('active');
        el.setAttribute('aria-expanded', 'false');
    });
    document.querySelectorAll('.nav-group').forEach((el) => el.classList.remove('open'));

    // Define page to data-page mapping
    let pageKey = null;

    if (page === 'home.html' || page === 'home_michael.html' || page === '' || page === 'index.html') {
        pageKey = 'home';
    } else if (page === 'design_system.html') {
        pageKey = 'design-system';
    } else if (page === 'page_index.html') {
        pageKey = 'page-index';
    } else if (
        [
            'pending_tasks.html',
            'processed_tasks.html',
            'closed_tasks.html',
            'agent_confirm.html',
            'notification_settings.html',
        ].includes(page)
    ) {
        pageKey = 'pending';
    } else if (
        [
            'workflow_index.html',
            'workflow_forms.html',
            'form_placeholder.html',
            'leave_application.html',
            'overtime_application.html',
            'compensatory_leave_application.html',
            'compensatory_leave_cancel.html',
            'resource_requirement.html',
            'private_car_application.html',
            'project_monitoring_application.html',
            'business_card_application.html',
        ].includes(page)
    ) {
        pageKey = 'forms';
    } else if (page === 'outing_registration.html') {
        pageKey = 'outing';
    } else if (page === 'equipment_reservation.html') {
        pageKey = 'equipment';
    } else if (page === 'bulletin_board.html') {
        pageKey = 'bulletin';
    } else if (['esg_survey.html', 'esg_survey_edit.html'].includes(page)) {
        pageKey = 'esg-survey';
    } else if (page === 'news_list.html') {
        // News list doesn't have a direct sidebar item, highlight home as parent
        pageKey = 'home';
    }

    if (!pageKey) return;

    // Find the item
    const targetEl = document.querySelector(`[data-page="${pageKey}"]`);
    if (targetEl) {
        targetEl.classList.add('active');

        // If it's a sub-item, also open the group and highlight parent
        const group = targetEl.closest('.nav-group');
        if (group) {
            group.classList.add('open');
            const trigger = group.querySelector('.nav-item');
            if (trigger) {
                trigger.classList.add('active');
                trigger.setAttribute('aria-expanded', 'true');
            }
        }
    }
}

/**
 * Banner Carousel Logic
 */
function initializeBanner() {
    const track = document.querySelector('.carousel-track');
    if (!track) return;

    const nextButton = document.querySelector('.carousel-button--right');
    const prevButton = document.querySelector('.carousel-button--left');
    const dotsNav = document.querySelector('.carousel-nav');
    if (!dotsNav) return;
    const dots = Array.from(dotsNav.children);

    const resetTimer = () => {
        clearInterval(autoPlayTimer);
        autoPlayTimer = setInterval(nextSlide, 5000);
    };

    const slidesOriginal = Array.from(track.children);
    if (slidesOriginal.length === 0) return;

    const firstClone = slidesOriginal[0].cloneNode(true);
    const lastClone = slidesOriginal[slidesOriginal.length - 1].cloneNode(true);

    firstClone.classList.remove('current-slide');
    lastClone.classList.remove('current-slide');

    track.appendChild(firstClone);
    track.insertBefore(lastClone, slidesOriginal[0]);

    const allSlides = Array.from(track.children);
    let currentIndex = 1;
    let isTransitioning = false;

    const updateDots = (index) => {
        if (!dots.length) return;
        let dotIndex = index - 1;
        if (dotIndex < 0) dotIndex = dots.length - 1;
        if (dotIndex >= dots.length) dotIndex = 0;

        dots.forEach((d, i) => {
            const isActive = i === dotIndex;
            d.classList.toggle('current-slide', isActive);
            d.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
    };

    const moveToSlide = (index, animated = true) => {
        if (animated) {
            isTransitioning = true;
            track.style.transition = 'transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        } else {
            track.style.transition = 'none';
        }
        track.style.transform = `translateX(-${index * 100}%)`;
        currentIndex = index;
        updateDots(currentIndex);
    };

    moveToSlide(currentIndex, false);

    const nextSlide = () => {
        if (isTransitioning) return;
        moveToSlide(currentIndex + 1);
    };

    const prevSlide = () => {
        if (isTransitioning) return;
        moveToSlide(currentIndex - 1);
    };

    track.addEventListener('transitionend', () => {
        isTransitioning = false;
        if (currentIndex === 0) {
            moveToSlide(allSlides.length - 2, false);
        }
        if (currentIndex === allSlides.length - 1) {
            moveToSlide(1, false);
        }
    });

    if (nextButton)
        nextButton.addEventListener('click', () => {
            nextSlide();
            resetTimer();
        });
    if (prevButton)
        prevButton.addEventListener('click', () => {
            prevSlide();
            resetTimer();
        });

    if (dotsNav) {
        dotsNav.addEventListener('click', (e) => {
            if (isTransitioning) return;
            const targetDot = e.target.closest('button');
            if (!targetDot) return;
            const targetIndex = dots.indexOf(targetDot);
            moveToSlide(targetIndex + 1);
            resetTimer();
        });
    }

    let autoPlayTimer = setInterval(nextSlide, 5000);

    // Swipe processing
    let isDragging = false;
    let startPos = 0;
    let currentTranslate = 0;
    let prevTranslate = 0;
    let animationID = 0;

    const getPositionX = (event) => (event.type.includes('mouse') ? event.pageX : event.touches[0].clientX);
    const animation = () => {
        if (isDragging) track.style.transform = `translateX(${currentTranslate}px)`;
        requestAnimationFrame(animation);
    };

    const touchStart = (event) => {
        if (isTransitioning) return;
        isDragging = true;
        startPos = getPositionX(event);
        prevTranslate = -currentIndex * track.offsetWidth;
        clearInterval(autoPlayTimer);
        track.style.transition = 'none';
        animationID = requestAnimationFrame(animation);
    };

    const touchMove = (event) => {
        if (!isDragging) return;
        if (event.type === 'touchmove') {
            const currentX = getPositionX(event);
            if (Math.abs(currentX - startPos) > 5) event.preventDefault();
        }
        currentTranslate = prevTranslate + getPositionX(event) - startPos;
    };

    const touchEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        cancelAnimationFrame(animationID);
        const movedBy = currentTranslate - prevTranslate;
        const trackWidth = track.offsetWidth;
        if (movedBy < -trackWidth / 4) nextSlide();
        else if (movedBy > trackWidth / 4) prevSlide();
        else moveToSlide(currentIndex);
        resetTimer();
    };

    allSlides.forEach((slide) => {
        const img = slide.querySelector('img');
        if (img) img.addEventListener('dragstart', (e) => e.preventDefault());
        slide.addEventListener('touchstart', touchStart, { passive: false });
        slide.addEventListener('touchend', touchEnd);
        slide.addEventListener('touchmove', touchMove, { passive: false });
        slide.addEventListener('mousedown', touchStart);
        slide.addEventListener('mouseup', touchEnd);
        slide.addEventListener('mouseleave', () => {
            if (isDragging) touchEnd();
        });
        slide.addEventListener('mousemove', touchMove);
    });

    const carouselWrapper = document.querySelector('.banner-carousel');
    if (carouselWrapper) {
        carouselWrapper.addEventListener('mouseenter', () => clearInterval(autoPlayTimer));
        carouselWrapper.addEventListener('mouseleave', () => {
            if (!isDragging) resetTimer();
        });
    }
}

/**
 * AI Chat Logic
 */
function initializeChat() {
    const chatInput = document.getElementById('chat-input');
    if (chatInput) {
        chatInput.addEventListener('input', function () {
            this.style.height = 'auto';
            this.style.height = this.scrollHeight + 'px';
            scrollToLatestMessage();
        });
    }
    scrollToLatestMessage();
}

/**
 * Header Search Logic
 */
function initializeHeaderSearch() {
    const searchToggleBtn = document.getElementById('search-toggle-btn');
    const searchWrapper = document.getElementById('header-search-wrapper');
    const searchInput = searchWrapper ? searchWrapper.querySelector('.search-input') : null;

    if (searchToggleBtn && searchWrapper) {
        searchToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const isActive = searchWrapper.classList.toggle('active');
            if (isActive && searchInput) searchInput.focus();
        });

        document.addEventListener('click', (e) => {
            if (!searchWrapper.contains(e.target) && searchWrapper.classList.contains('active')) {
                searchWrapper.classList.remove('active');
            }
        });

        searchWrapper.addEventListener('click', (e) => e.stopPropagation());
    }
}

/**
 * Page Loader & Transition Logic
 */
function initializeLoader() {
    // 1. Create and inject loader if it doesn't exist
    if (!document.querySelector('.page-loader')) {
        const loaderHTML = `
            <div class="page-loader">
                <div class="loader-content">
                    <div class="loader-spinner"></div>
                    <div class="loader-text">Loading</div>
                </div>
            </div>
            <div class="transition-overlay"></div>
        `;
        document.body.insertAdjacentHTML('afterbegin', loaderHTML);
    }

    const loader = document.querySelector('.page-loader');
    const overlay = document.querySelector('.transition-overlay');

    // 2. Hide loader when page is fully loaded
    window.addEventListener('load', () => {
        setTimeout(() => {
            if (loader) loader.classList.add('fade-out');
            document.body.classList.add('loaded');
        }, 300); // Small delay for smoothness
    });

    // 3. Handle link clicks for transition out
    document.addEventListener('click', (e) => {
        const link = e.target.closest('a');
        if (
            link &&
            link.href &&
            !link.href.includes('#') &&
            !link.target &&
            link.hostname === window.location.hostname &&
            !e.metaKey &&
            !e.ctrlKey
        ) {
            // Ensure it's a standard internal link click

            // Allow default behavior for things like downloads or mailto if needed,
            // but here we focus on page transitions
            if (link.href.startsWith('mailto:') || link.href.startsWith('tel:')) return;

            e.preventDefault();
            const targetUrl = link.href;

            // Show overlay
            if (overlay) {
                overlay.classList.add('active');
            }

            // Navigate after transition
            setTimeout(() => {
                window.location.href = targetUrl;
            }, 300);
        }
    });

    // Handle dynamic sidebar links that use location.href
    // These are often used as onclick in this project
    const originalLocationHref = window.location.href;
}

/**
 * Header Settings Dropdown & Font Scaling Logic
 */
function initializeSettings() {
    const settingsToggleBtn = document.getElementById('settings-toggle-btn');
    const settingsWrapper = document.getElementById('header-settings-wrapper');
    const fontDecrease = document.getElementById('font-decrease');
    const fontIncrease = document.getElementById('font-increase');
    const fontSizeValue = document.getElementById('font-size-value');

    // 1. Toggle Dropdown
    if (settingsToggleBtn && settingsWrapper) {
        settingsToggleBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            settingsWrapper.classList.toggle('active');
            // Close search if open
            const searchWrapper = document.getElementById('header-search-wrapper');
            if (searchWrapper) searchWrapper.classList.remove('active');
        });

        document.addEventListener('click', (e) => {
            if (!settingsWrapper.contains(e.target)) {
                settingsWrapper.classList.remove('active');
            }
        });
    }

    // 2. Font Size Scaling
    if (fontDecrease && fontIncrease && fontSizeValue) {
        const levels = [80, 90, 100, 110, 120];
        let currentLevelIndex = parseInt(localStorage.getItem('font-size-index')) || 2; // Default 100% (index 2)

        const updateFontSize = () => {
            const percentage = levels[currentLevelIndex];
            fontSizeValue.textContent = percentage;
            document.documentElement.style.fontSize = `${percentage}%`;
            localStorage.setItem('font-size-index', currentLevelIndex);

            // Disable buttons at boundaries
            fontDecrease.disabled = currentLevelIndex === 0;
            fontIncrease.disabled = currentLevelIndex === levels.length - 1;
            fontDecrease.style.opacity = fontDecrease.disabled ? '0.3' : '1';
            fontIncrease.style.opacity = fontIncrease.disabled ? '0.3' : '1';
        };

        // Initial apply
        updateFontSize();

        fontDecrease.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentLevelIndex > 0) {
                currentLevelIndex--;
                updateFontSize();
            }
        });

        fontIncrease.addEventListener('click', (e) => {
            e.stopPropagation();
            if (currentLevelIndex < levels.length - 1) {
                currentLevelIndex++;
                updateFontSize();
            }
        });
    }
}

/**
 * Custom Date Picker Logic for Reservation Page
 */
/**
 * Unified Date Picker Logic
 */
function initializeDatePickers() {
    // --- Inject styles for Today button to ensure live update ---
    if (!document.getElementById('datepicker-dynamic-styles')) {
        const style = document.createElement('style');
        style.id = 'datepicker-dynamic-styles';
        style.textContent = `
            .picker-footer { 
                margin-top: 1rem; 
                padding-top: 1rem; 
                border-top: 1px solid var(--border-color); 
                display: flex; 
                justify-content: flex-end; 
            }
            .picker-today-btn { 
                height: 32px; 
                padding: 0 1rem; 
                border-radius: 10px; 
                border: 1px solid var(--border-color); 
                background: var(--card-bg); 
                color: var(--text-secondary); 
                display: flex; 
                align-items: center; 
                justify-content: center; 
                cursor: pointer; 
                transition: all 0.2s; 
                font-size: 0.8125rem; 
                font-weight: 600; 
                outline: none;
            }
            .picker-today-btn:hover { 
                background: var(--primary-color); 
                color: #fff; 
                border-color: var(--primary-color); 
                transform: scale(1.05); 
            }
        `;
        document.head.appendChild(style);
    }

    // Month names for display
    const monthNames = [
        '一月',
        '二月',
        '三月',
        '四月',
        '五月',
        '六月',
        '七月',
        '八月',
        '九月',
        '十月',
        '十一月',
        '十二月',
    ];

    // --- Helper: Update Picker UI ---
    function updatePickerUI(wrapper, onSelect) {
        const monthYearDisplay = wrapper.querySelector('.picker-month-year');
        const daysGrid = wrapper.querySelector('.picker-days');
        const weekdaysRow = wrapper.querySelector('.picker-weekdays');
        if (!monthYearDisplay || !daysGrid) return;

        let view = wrapper.dataset.currentView || 'days';
        let year = parseInt(wrapper.dataset.viewYear);
        let month = parseInt(wrapper.dataset.viewMonth);

        // Safety Fallback
        if (isNaN(year) || isNaN(month)) {
            const now = new Date();
            year = now.getFullYear();
            month = now.getMonth();
            wrapper.dataset.viewYear = year.toString();
            wrapper.dataset.viewMonth = month.toString();
        }

        const selectedDateStr = wrapper.dataset.selectedDate;
        const selectedDate = selectedDateStr ? new Date(selectedDateStr) : null;
        const today = new Date();

        daysGrid.innerHTML = '';
        daysGrid.className =
            'picker-days ' + (view === 'months' ? 'picker-months' : view === 'years' ? 'picker-years' : '');
        if (weekdaysRow) weekdaysRow.style.display = view === 'days' ? 'grid' : 'none';

        if (view === 'days') {
            monthYearDisplay.textContent = `${monthNames[month]} ${year}`;
            const first = new Date(year, month, 1).getDay();
            const last = new Date(year, month + 1, 0).getDate();
            const prevLast = new Date(year, month, 0).getDate();

            for (let i = first - 1; i >= 0; i--) {
                const d = document.createElement('div');
                d.className = 'picker-day outside';
                d.textContent = prevLast - i;
                daysGrid.appendChild(d);
            }
            for (let i = 1; i <= last; i++) {
                const d = document.createElement('div');
                d.className = 'picker-day';
                d.dataset.day = i;
                d.textContent = i;
                if (year === today.getFullYear() && month === today.getMonth() && i === today.getDate())
                    d.classList.add('today');
                if (
                    selectedDate &&
                    year === selectedDate.getFullYear() &&
                    month === selectedDate.getMonth() &&
                    i === selectedDate.getDate()
                )
                    d.classList.add('active');
                daysGrid.appendChild(d);
            }
            const rem = 42 - daysGrid.children.length;
            for (let i = 1; i <= rem; i++) {
                const d = document.createElement('div');
                d.className = 'picker-day outside';
                d.textContent = i;
                daysGrid.appendChild(d);
            }
        } else if (view === 'months') {
            monthYearDisplay.textContent = `${year}年`;
            monthNames.forEach((name, idx) => {
                const d = document.createElement('div');
                d.className = 'picker-month';
                d.dataset.month = idx;
                if (year === today.getFullYear() && idx === today.getMonth()) d.classList.add('current');
                if (selectedDate && year === selectedDate.getFullYear() && idx === selectedDate.getMonth())
                    d.classList.add('active');
                d.textContent = name;
                daysGrid.appendChild(d);
            });
        } else if (view === 'years') {
            const start = year - (year % 12);
            monthYearDisplay.textContent = `${start} - ${start + 11}`;
            for (let i = start - 1; i <= start + 12; i++) {
                const d = document.createElement('div');
                d.className = 'picker-year';
                d.dataset.year = i;
                if (i < start || i > start + 11) d.classList.add('outside');
                if (i === today.getFullYear()) d.classList.add('current');
                if (selectedDate && i === selectedDate.getFullYear()) d.classList.add('active');
                d.textContent = i;
                daysGrid.appendChild(d);
            }
        }
    }

    // --- Helper: Build Dropdown HTML ---
    function buildDropdownHTML() {
        return `
            <div class="picker-header">
                <button type="button" class="picker-nav-btn prev"><i class="fa-solid fa-chevron-left"></i></button>
                <div class="picker-month-year"></div>
                <button type="button" class="picker-nav-btn next"><i class="fa-solid fa-chevron-right"></i></button>
            </div>
            <div class="picker-weekdays">
                <span>日</span><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span>
            </div>
            <div class="picker-days"></div>
            <div class="picker-footer">
                <button type="button" class="picker-today-btn">今天</button>
            </div>
        `;
    }

    // --- Process All Wrappers ---
    function initWrappers(container = document) {
        container.querySelectorAll('.date-picker-wrapper').forEach((wrapper) => {
            if (wrapper.dataset.datepickerInitialized) return;
            wrapper.dataset.datepickerInitialized = 'true';

            const trigger =
                wrapper.querySelector('.date-picker-trigger-btn') ||
                wrapper.querySelector('.date-input-group') ||
                wrapper.querySelector('.date-display');
            const displayText = wrapper.querySelector('.current-date, .picker-display-text');
            if (!trigger) return;

            let dropdown = wrapper.querySelector('.date-picker-dropdown');
            if (!dropdown) {
                dropdown = document.createElement('div');
                dropdown.className = 'date-picker-dropdown';
                wrapper.appendChild(dropdown);
            }
            if (!dropdown.querySelector('.picker-header')) {
                dropdown.innerHTML = buildDropdownHTML();
            }

            // Sync initial state from text or input
            let selDate = new Date();
            const inputField = wrapper.querySelector('input[readonly]');
            const initialVal = displayText ? displayText.textContent : inputField ? inputField.value : '';

            if (initialVal.includes('/')) {
                const parsed = new Date(initialVal.replace(/\s/g, ''));
                if (!isNaN(parsed)) selDate = parsed;
            }

            wrapper.dataset.selectedDate = selDate.toISOString();
            wrapper.dataset.viewYear = selDate.getFullYear().toString();
            wrapper.dataset.viewMonth = selDate.getMonth().toString();
            wrapper.dataset.currentView = 'days';

            const onSelect = (date) => {
                const formatted = `${date.getFullYear()} / ${String(date.getMonth() + 1).padStart(2, '0')} / ${String(date.getDate()).padStart(2, '0')}`;
                if (displayText) displayText.textContent = formatted;
                const input = wrapper.querySelector('input[type="hidden"], input[readonly]');
                if (input) {
                    input.value = formatted;
                    // For inputs acting as display text, ensure the text remains visible
                    if (input.classList.contains('form-input')) {
                        input.placeholder = ''; // Clear placeholder if needed
                    }
                    input.dispatchEvent(new Event('change'));
                }
            };

            // --- Event Delegation for Grid ---
            const daysGrid = dropdown.querySelector('.picker-days');
            daysGrid.onclick = (e) => {
                e.stopPropagation();
                const target = e.target;
                const view = wrapper.dataset.currentView || 'days';

                if (
                    view === 'days' &&
                    target.classList.contains('picker-day') &&
                    !target.classList.contains('outside')
                ) {
                    const day = parseInt(target.dataset.day);
                    const yr = parseInt(wrapper.dataset.viewYear);
                    const mo = parseInt(wrapper.dataset.viewMonth);
                    const date = new Date(yr, mo, day);
                    wrapper.dataset.selectedDate = date.toISOString();
                    onSelect(date);
                    dropdown.classList.remove('active');
                } else if (view === 'months' && target.classList.contains('picker-month')) {
                    wrapper.dataset.viewMonth = target.dataset.month;
                    wrapper.dataset.currentView = 'days';
                    updatePickerUI(wrapper, onSelect);
                } else if (view === 'years' && target.classList.contains('picker-year')) {
                    wrapper.dataset.viewYear = target.dataset.year;
                    wrapper.dataset.currentView = 'months';
                    updatePickerUI(wrapper, onSelect);
                }
            };

            // Trigger Open/Close
            trigger.onclick = (e) => {
                e.stopPropagation();
                document.querySelectorAll('.date-picker-dropdown.active').forEach((active) => {
                    if (active !== dropdown) active.classList.remove('active');
                });

                if (!dropdown.classList.contains('active')) {
                    const cur = new Date(wrapper.dataset.selectedDate);
                    wrapper.dataset.viewYear = cur.getFullYear().toString();
                    wrapper.dataset.viewMonth = cur.getMonth().toString();
                    wrapper.dataset.currentView = 'days';
                    updatePickerUI(wrapper, onSelect);

                    // --- Dynamic Positioning Optimization ---
                    // Default to downward, only go upward if blocked by viewport bottom
                    dropdown.classList.remove('open-upward');
                    const rect = trigger.getBoundingClientRect();
                    const windowHeight = window.innerHeight;
                    const spaceBelow = windowHeight - rect.bottom;
                    const spaceAbove = rect.top;
                    const pickerHeight = 400; // Estimated height with buffer

                    if (spaceBelow < pickerHeight && spaceAbove > spaceBelow) {
                        dropdown.classList.add('open-upward');
                    }

                    dropdown.classList.add('active');
                } else {
                    dropdown.classList.remove('active');
                }
            };

            // Nav Controls
            dropdown.querySelector('.picker-nav-btn.prev').onclick = (e) => {
                e.stopPropagation();
                const v = wrapper.dataset.currentView || 'days';
                let yr = parseInt(wrapper.dataset.viewYear);
                let mo = parseInt(wrapper.dataset.viewMonth);
                if (v === 'days') {
                    mo--;
                    if (mo < 0) {
                        mo = 11;
                        yr--;
                    }
                } else if (v === 'months') yr--;
                else yr -= 12;
                wrapper.dataset.viewYear = yr.toString();
                wrapper.dataset.viewMonth = mo.toString();
                updatePickerUI(wrapper, onSelect);
            };

            dropdown.querySelector('.picker-nav-btn.next').onclick = (e) => {
                e.stopPropagation();
                const v = wrapper.dataset.currentView || 'days';
                let yr = parseInt(wrapper.dataset.viewYear);
                let mo = parseInt(wrapper.dataset.viewMonth);
                if (v === 'days') {
                    mo++;
                    if (mo > 11) {
                        mo = 0;
                        yr++;
                    }
                } else if (v === 'months') yr++;
                else yr += 12;
                wrapper.dataset.viewYear = yr.toString();
                wrapper.dataset.viewMonth = mo.toString();
                updatePickerUI(wrapper, onSelect);
            };

            // Title View Switch
            dropdown.querySelector('.picker-month-year').onclick = (e) => {
                e.stopPropagation();
                const v = wrapper.dataset.currentView || 'days';
                wrapper.dataset.currentView = v === 'days' ? 'months' : v === 'months' ? 'years' : 'days';
                updatePickerUI(wrapper, onSelect);
            };

            // Today Button
            const todayBtn = dropdown.querySelector('.picker-today-btn');
            if (todayBtn) {
                todayBtn.onclick = (e) => {
                    e.stopPropagation();
                    const now = new Date();
                    wrapper.dataset.viewYear = now.getFullYear().toString();
                    wrapper.dataset.viewMonth = now.getMonth().toString();
                    wrapper.dataset.currentView = 'days';
                    updatePickerUI(wrapper, onSelect);
                };
            }

            if (displayText && displayText.textContent.includes('/')) {
                updatePickerUI(wrapper, onSelect);
            }
        });
    }

    initWrappers();

    // Export function for dynamic content
    window.reinitializeDatePickers = function (container) {
        initWrappers(container);
    };

    // Global click outside to close
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.date-picker-wrapper')) {
            document.querySelectorAll('.date-picker-dropdown.active').forEach((d) => d.classList.remove('active'));
        }
    });

    // Backward compatibility for Equipment Reservation Day/Today nav
    const prevDayBtn = document.getElementById('prev-day');
    const nextDayBtn = document.getElementById('next-day');
    const goToTodayBtn = document.getElementById('go-to-today');
    const mainDateText = document.getElementById('selected-date-text');

    if (mainDateText && (prevDayBtn || nextDayBtn || goToTodayBtn)) {
        const updateMain = (date) => {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            mainDateText.textContent = `${y} / ${m} / ${d}`;
            // Trigger UI update for the dropdown too
            const wrapper = mainDateText.closest('.date-picker-wrapper');
            if (wrapper) {
                // Find current state
                let viewDate = new Date(date);
                // We'd need to expose the update function, but for now we just rely on next open
            }
        };

        prevDayBtn?.addEventListener('click', () => {
            let d = new Date(mainDateText.textContent.replace(/\s/g, ''));
            d.setDate(d.getDate() - 1);
            updateMain(d);
        });
        nextDayBtn?.addEventListener('click', () => {
            let d = new Date(mainDateText.textContent.replace(/\s/g, ''));
            d.setDate(d.getDate() + 1);
            updateMain(d);
        });
        goToTodayBtn?.addEventListener('click', () => {
            updateMain(new Date());
        });
    }
}

/**
 * Modern Uploader Logic
 */
function initializeUploader() {
    const containers = document.querySelectorAll('.uploader-container');
    if (!containers.length) return;

    containers.forEach((container) => {
        const fileInput = container.querySelector('input[type="file"]');
        const previewGrid = container.querySelector('.preview-grid');
        if (!fileInput || !previewGrid) return;

        fileInput.addEventListener('change', function (e) {
            const files = Array.from(e.target.files);

            files.forEach((file) => {
                const reader = new FileReader();
                reader.onload = function (event) {
                    const previewItem = document.createElement('div');
                    previewItem.className = 'preview-item';

                    // Show image if it is one, otherwise show generic file icon
                    const isImg = file.type.startsWith('image/');
                    const content = isImg
                        ? `<img src="${event.target.result}" alt="${file.name}">`
                        : `<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: var(--primary-color); font-size: 2.5rem;"><i class="fa-solid fa-file-lines"></i></div>`;

                    previewItem.innerHTML = `
                        ${content}
                        <button type="button" class="delete-btn" title="刪除檔案">
                            <i class="fa-solid fa-circle-xmark"></i>
                        </button>
                        <div class="preview-overlay">
                            <i class="fa-solid fa-magnifying-glass-plus"></i>
                        </div>
                    `;

                    // Delete Logic
                    previewItem.querySelector('.delete-btn').addEventListener('click', (e) => {
                        e.stopPropagation();
                        previewItem.classList.add('fade-out');
                        setTimeout(() => previewItem.remove(), 200);
                    });

                    // Lightbox Open Logic (Only for images)
                    if (isImg) {
                        previewItem.addEventListener('click', () => {
                            openLightbox(event.target.result, file.name);
                        });
                    }

                    previewGrid.appendChild(previewItem);
                };

                if (file.type.startsWith('image/')) {
                    reader.readAsDataURL(file);
                } else {
                    // For non-images, just trigger the load to show the icon
                    reader.onload({ target: { result: null } });
                }
            });

            // Reset input
            fileInput.value = '';
        });
    });
}

/**
 * Lightbox Logic
 */
let lightbox, lightboxImg, lightboxCaption;

function initializeLightbox() {
    lightbox = document.getElementById('lightbox');
    lightboxImg = document.getElementById('lightbox-img');
    lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.querySelector('.lightbox-close');

    if (!lightbox) return;

    // Close logic
    const closeLightbox = () => {
        lightbox.classList.remove('active');
    };

    if (closeBtn) closeBtn.onclick = closeLightbox;

    lightbox.onclick = (e) => {
        if (e.target === lightbox) closeLightbox();
    };

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && lightbox.classList.contains('active')) {
            closeLightbox();
        }
    });
}

function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    lightbox.classList.add('active');
}

/**
 * Proxy and Employee Selection Modals Logic
 */
function initializeProxyModals() {
    const proxyModal = document.getElementById('proxy-modal');
    const employeeModal = document.getElementById('employee-modal');
    if (!proxyModal || !employeeModal) return;

    // Helper for simple toggling
    function setupToggle(modal, openBtnId, closeBtnIds) {
        const openBtn = document.getElementById(openBtnId);
        if (openBtn) {
            openBtn.addEventListener('click', () => {
                modal.classList.add('active');
                if (modal.id === 'proxy-modal') document.body.style.overflow = 'hidden';
            });
        }

        const closePopup = () => {
            modal.classList.remove('active');
            if (modal.id === 'proxy-modal') document.body.style.overflow = '';
        };

        closeBtnIds.forEach((id) => {
            const btn = document.getElementById(id);
            if (btn) btn.addEventListener('click', closePopup);
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) closePopup();
        });
    }

    setupToggle(proxyModal, 'open-proxy-modal', ['close-proxy-modal-btn', 'confirm-proxy-btn']);
    setupToggle(employeeModal, 'trigger-employee-picker', ['close-employee-modal-btn']);

    // Ensure datepickers inside modals are initialized
    if (window.reinitializeDatePickers) {
        window.reinitializeDatePickers(proxyModal);
    }

    // EXPOSE GLOBAL FUNCTION
    window.openProxyModal = () => {
        if (proxyModal) {
            proxyModal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    };

    // Enhanced employee selection logic
    const availableListBox = employeeModal.querySelector('.list-box-container:first-child .list-box');
    const selectedListBox = document.getElementById('selected-employee-list');
    const addBtn = document.getElementById('add-employee');
    const removeBtn = document.getElementById('remove-employee');
    const confirmEmployeeBtn = document.getElementById('confirm-employee-selection');

    // Handle selection within list boxes
    employeeModal.addEventListener('click', (e) => {
        const item = e.target.closest('.list-item');
        if (item) {
            item.classList.toggle('selected');
        }
    });

    // Move selected items to the right
    if (addBtn) {
        addBtn.addEventListener('click', () => {
            const selectedItems = availableListBox.querySelectorAll('.list-item.selected');
            selectedItems.forEach((item) => {
                item.classList.remove('selected');
                selectedListBox.appendChild(item);
            });
        });
    }

    // Move selected items back to the left
    if (removeBtn) {
        removeBtn.addEventListener('click', () => {
            const selectedItems = selectedListBox.querySelectorAll('.list-item.selected');
            selectedItems.forEach((item) => {
                item.classList.remove('selected');
                availableListBox.appendChild(item);
            });
        });
    }

    if (confirmEmployeeBtn) {
        confirmEmployeeBtn.addEventListener('click', () => {
            const selectedItems = selectedListBox.querySelectorAll('.list-item');
            if (selectedItems.length > 0) {
                const names = Array.from(selectedItems)
                    .map((i) => i.dataset.name)
                    .join(', ');
                const ids = Array.from(selectedItems)
                    .map((i) => i.dataset.id)
                    .join(', ');

                const idInput = document.getElementById('proxy-id-display');
                const nameInput = document.getElementById('proxy-name-display');

                if (idInput) idInput.value = ids;
                if (nameInput) nameInput.value = names;

                employeeModal.classList.remove('active');
            } else {
                alert('請至少選擇一位員工');
            }
        });
    }
}

/**
 * Project Selector Modal Logic
 */
function initializeProjectSelector() {
    const modal = document.getElementById('project-selector-modal');
    if (!modal) return;

    const availableListBox = modal.querySelector('#available-project-list');
    const selectedListBox = modal.querySelector('#selected-project-list');
    const addBtn = modal.querySelector('#add-project');
    const removeBtn = modal.querySelector('#remove-project');
    const confirmBtn = modal.querySelector('#confirm-project-selection');
    const cancelBtn = modal.querySelector('#cancel-project-selection');
    const closeBtn = modal.querySelector('#close-project-modal-btn');
    const searchInput = modal.querySelector('#project-search-input');
    const searchBtn = modal.querySelector('#project-search-btn');

    // EXPOSE GLOBAL FUNCTION
    window.openProjectSelector = (onConfirm) => {
        modal.classList.add('active');
        document.body.style.overflow = 'hidden';

        // Temporarily store the callback
        modal._onConfirm = onConfirm;
    };

    const closeModal = () => {
        modal.classList.remove('active');
        document.body.style.overflow = '';
        delete modal._onConfirm;
    };

    [cancelBtn, closeBtn].forEach((btn) => {
        if (btn) btn.addEventListener('click', closeModal);
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    // Selection inside list boxes (Available and Selected)
    modal.addEventListener('click', (e) => {
        const item = e.target.closest('.list-item');
        if (item && (item.parentElement === availableListBox || item.parentElement === selectedListBox)) {
            item.classList.toggle('selected');
        }
    });

    // Transfer logic - Move items from available to selected
    const moveRight = () => {
        const selectedItems = availableListBox.querySelectorAll('.list-item.selected');
        selectedItems.forEach((item) => {
            item.classList.remove('selected');
            selectedListBox.appendChild(item);
        });
    };

    // Transfer logic - Move items back from selected to available
    const moveLeft = () => {
        const selectedItems = selectedListBox.querySelectorAll('.list-item.selected');
        selectedItems.forEach((item) => {
            item.classList.remove('selected');
            availableListBox.appendChild(item);
        });
    };

    if (addBtn) addBtn.addEventListener('click', moveRight);
    if (removeBtn) removeBtn.addEventListener('click', moveLeft);

    // Double click to move
    modal.addEventListener('dblclick', (e) => {
        const item = e.target.closest('.list-item');
        if (item) {
            item.classList.remove('selected');
            if (item.parentElement === availableListBox) {
                selectedListBox.appendChild(item);
            } else if (item.parentElement === selectedListBox) {
                availableListBox.appendChild(item);
            }
        }
    });

    // Search/Filtering logic
    const filterProjects = () => {
        const term = searchInput.value.toLowerCase().trim();
        const items = availableListBox.querySelectorAll('.list-item');
        items.forEach((item) => {
            const text = item.textContent.toLowerCase();
            item.style.display = text.includes(term) ? '' : 'none';
        });
    };

    if (searchBtn) searchBtn.addEventListener('click', filterProjects);
    if (searchInput) {
        searchInput.addEventListener('keyup', (e) => {
            if (e.key === 'Enter') filterProjects();
        });
    }

    // Confirm logic
    if (confirmBtn) {
        confirmBtn.addEventListener('click', () => {
            const selectedItems = selectedListBox.querySelectorAll('.list-item');
            const projects = Array.from(selectedItems).map((i) => ({
                id: i.dataset.id,
                name: i.dataset.name,
                fullText: i.textContent.trim(),
            }));

            // Execute the stored callback if it exists
            if (typeof modal._onConfirm === 'function') {
                modal._onConfirm(projects);
            } else {
                console.log('Selected Projects (No callback):', projects);
                // Fallback: search for standard project input if it exists
                const standardInput = document.getElementById('selected-project-input');
                if (standardInput) {
                    standardInput.value = projects.map((p) => p.fullText).join(', ');
                }
            }

            closeModal();
            // Reset for next time
            if (searchInput) searchInput.value = '';
            filterProjects();
        });
    }
}

/**
 * Initializes MultiSelect components
 */
function initializeMultiSelects() {
    function init(container = document) {
        container.querySelectorAll('.form-multiselect').forEach((wrapper) => {
            // Create input if it doesn't exist
            let input = wrapper.querySelector('.multiselect-input');
            if (!input) {
                input = document.createElement('input');
                input.className = 'multiselect-input';
                input.type = 'text';
                input.placeholder = wrapper.dataset.placeholder || '輸入後按 Enter 新增...';
                wrapper.appendChild(input);
            }

            // Click container to focus input
            wrapper.addEventListener('click', (e) => {
                if (e.target === wrapper || e.target.classList.contains('form-multiselect')) {
                    input.focus();
                }
            });

            // Handle Key Events
            input.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    const value = input.value.trim();
                    if (value) {
                        addTag(wrapper, value, input);
                        input.value = '';
                    }
                } else if (e.key === 'Backspace' && input.value === '') {
                    // Remove last tag on backspace if input is empty
                    const tags = wrapper.querySelectorAll('.selected-tag');
                    if (tags.length > 0) {
                        tags[tags.length - 1].remove();
                    }
                }
            });

            // Initial tag removal listeners (for pre-rendered tags)
            wrapper.querySelectorAll('.selected-tag i').forEach((icon) => {
                icon.onclick = (e) => {
                    e.stopPropagation();
                    icon.closest('.selected-tag').remove();
                };
            });
        });
    }

    function addTag(wrapper, text, inputEl) {
        // Simple duplicate check
        const existingTags = Array.from(wrapper.querySelectorAll('.selected-tag')).map((t) =>
            t.textContent.trim().toLowerCase(),
        );
        if (existingTags.includes(text.toLowerCase())) return;

        const tag = document.createElement('span');
        tag.className = 'selected-tag';
        tag.innerHTML = `${text} <i class="fa-solid fa-xmark"></i>`;

        // Remove functionality
        tag.querySelector('i').onclick = (e) => {
            e.stopPropagation();
            tag.remove();
        };

        // Insert before the input element
        wrapper.insertBefore(tag, inputEl);
    }

    init();

    // Export for dynamic content
    window.reinitializeMultiSelects = init;
}

/**
 * Handles closing dropdowns when clicking outside
 */
function initializeGlobalDropdowns() {
    document.addEventListener('click', (e) => {
        // If the click is not inside a dropdown or its trigger, close all active dropdowns
        const activeDropdowns = document.querySelectorAll('.custom-dropdown-menu.active');
        activeDropdowns.forEach((dropdown) => {
            const trigger = dropdown.previousElementSibling;
            if (!dropdown.contains(e.target) && (!trigger || !trigger.contains(e.target))) {
                dropdown.classList.remove('active');
            }
        });
    });
}

/**
 * Initializes Tabs for the Home Page
 */
function initializeHomeTabs() {
    const tabItems = document.querySelectorAll('.card-tabs .tab-item');
    if (!tabItems.length) return;

    tabItems.forEach((tab) => {
        tab.addEventListener('click', (e) => {
            e.preventDefault();

            // Remove active class from all tabs
            const tabsContainer = tab.closest('.card-tabs');
            if (tabsContainer) {
                tabsContainer.querySelectorAll('.tab-item').forEach((t) => t.classList.remove('active'));
            } else {
                tabItems.forEach((t) => t.classList.remove('active'));
            }

            // Add active class to clicked tab
            tab.classList.add('active');

            // Hide all tab contents corresponding to these tabs
            const tabContainer = tab.closest('.section-card');
            if (tabContainer) {
                const tabContents = tabContainer.querySelectorAll('.tab-content');
                tabContents.forEach((content) => {
                    content.style.display = 'none';
                    content.classList.remove('active');
                });

                // Show the target tab content
                const targetId = tab.getAttribute('data-tab');
                if (targetId) {
                    const targetContent = document.getElementById(targetId);
                    if (targetContent) {
                        targetContent.style.display = 'block';
                        // Add a small delay for animation if needed
                        setTimeout(() => {
                            targetContent.classList.add('active');
                        }, 10);
                    }
                }
            }
        });
    });
}
