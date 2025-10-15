import './style.css'
import '@splinetool/viewer';

const sectionNames = [
    "CAS Group",
    "CAS Bioceuticals",
    "CAS Organics",
    "CAS Biotics",
    "CAS BioSciences",
    "CAS Publishing",
    "CAS Properties"
];



const container = document.getElementById('container');
const wrappers = document.querySelectorAll('.image-wrapper');
const dots = document.querySelectorAll('.dot');
const logos = document.querySelectorAll('.logodummy');
let currentDisplayingLogoIndex = 0;
let isScrollingToNewSection = false;
const visitedSections = new Set();

// Add tooltips to dots
dots.forEach((dot, i) => {
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip';
    tooltip.textContent = sectionNames[i];
    dot.appendChild(tooltip);
});

function updateIndicator() {
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === currentDisplayingLogoIndex);
    });
}

function getImageCenter(index) {
    const img = wrappers[index];
    const imgTop = img.offsetTop;
    const imgHeight = img.offsetHeight;
    
    let center = imgTop + (imgHeight / 2) - (window.innerHeight / 2);

    // // Hardcoded adjustment for CAS BioSciences (index 4) and CAS Publishing (index 5)
    // if (index === 4) {
    //     center += imgHeight * 0.15;
    // }
    // if(index === 5) {
    //     center += imgHeight * 0.1;
    // }

    return center;
}

function scrollToImage(index) {
    if (index < 0 || index >= wrappers.length || isScrollingToNewSection) return;

    isScrollingToNewSection = true;
    currentDisplayingLogoIndex = index;
    updateIndicator();

    // Trigger logo animation if this is the first visit
    if (!visitedSections.has(index)) {
        visitedSections.add(index);
        wrappers[index].querySelector('.logo-container').classList.add('focused');
    }

    container.scrollTo({
        top: getImageCenter(index),
        behavior: 'smooth'
    });

    setTimeout(() => {
        isScrollingToNewSection = false;
    }, 600);
}

container.addEventListener('wheel', (e) => {
    if (isScrollingToNewSection) {
        e.preventDefault();
        return;
    }

    e.preventDefault();

    if (e.deltaY > 0) {
        scrollToImage(currentDisplayingLogoIndex + 1);
    } else {
        scrollToImage(currentDisplayingLogoIndex - 1);
    }
}, {passive: false});

dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
        scrollToImage(i);
    });
});

window.addEventListener('load', () => {
    scrollToImage(0);
});

// Touch support
let touchStartY = 0;
let touchEndY = 0;

container.addEventListener('touchstart', (e) => {
    touchStartY = e.touches[0].clientY;
}, {passive: true});

container.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, {passive: false});

container.addEventListener('touchend', (e) => {
    if (isScrollingToNewSection) return;
    touchEndY = e.changedTouches[0].clientY;
    const delta = touchStartY - touchEndY;

    if (Math.abs(delta) > 50) {
        if (delta > 0) {
            scrollToImage(currentDisplayingLogoIndex + 1);
        } else {
            scrollToImage(currentDisplayingLogoIndex - 1);
        }
    }
});


document.addEventListener("DOMContentLoaded", () => {
    const containers = document.querySelectorAll('.oursplinecontainer');
    const viewers = new Map(); // container -> spline-viewer

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            const container = entry.target;
            const isVisible = entry.isIntersecting;

            // If viewer not created yet, create it lazily
            if (!viewers.has(container)) {
                const url = container.dataset.splineUrl;
                const viewer = document.createElement('spline-viewer');
                viewer.classList.add('popmake-17', 'pum-trigger');
                viewer.setAttribute('loading', 'eager');
                viewer.setAttribute('loading-anim-type', 'spinner-small-dark');
                viewer.setAttribute('url', url);
                viewer.style.cursor = 'pointer';
                viewer.style.width = '100%';
                viewer.style.height = '100%';

                viewers.set(container, viewer);
            }

            const viewer = viewers.get(container);

            if (isVisible) {
                if (!container.contains(viewer)) {
                    container.appendChild(viewer)
                }
            } else {
                // Detach viewer when offscreen to pause rendering
                if (container.contains(viewer)) container.removeChild(viewer);
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.2
    });

    containers.forEach(container => observer.observe(container));
});



