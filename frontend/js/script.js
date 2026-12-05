const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
const themeBtn = document.getElementById("themeBtn");
const currentPage = window.location.pathname.split("/").pop() || "index.html";

function closeMenu() {
    navLinks.classList.remove("active");
    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.setAttribute("aria-label", "Open navigation menu");
}

menuBtn.addEventListener("click", function() {
    const isExpanded = menuBtn.getAttribute("aria-expanded") === "true";
    navLinks.classList.toggle("active", !isExpanded);
    menuBtn.setAttribute("aria-expanded", String(!isExpanded));
    menuBtn.setAttribute(
        "aria-label",
        isExpanded ? "Open navigation menu" : "Close navigation menu"
    );
});

navLinks.querySelectorAll("a").forEach(function(link) {
    const linkPage = new URL(link.href).pathname.split("/").pop();
    if (linkPage === currentPage) {
        link.setAttribute("aria-current", "page");
    }

    link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeMenu();
    }
});

function setTheme(isDark) {
    document.body.classList.toggle("dark", isDark);
    themeBtn.textContent = isDark ? "☼" : "☾";
    themeBtn.setAttribute(
        "aria-label",
        isDark ? "Switch to light theme" : "Switch to dark theme"
    );
}

setTheme(localStorage.getItem("portfolio-theme") === "dark");

themeBtn.addEventListener("click", function() {
    const isDark = !document.body.classList.contains("dark");
    setTheme(isDark);
    localStorage.setItem("portfolio-theme", isDark ? "dark" : "light");
});

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const typedRole = document.querySelector(".typed-role");

if (typedRole && !reducedMotion) {
    const roles = ["Frontend Developer", "ICT Professional"];
    let roleIndex = 0;
    let letterIndex = roles[0].length;
    let deleting = true;

    function typeNextRole() {
        const role = roles[roleIndex];
        letterIndex += deleting ? -1 : 1;
        typedRole.textContent = role.slice(0, letterIndex);

        if (deleting && letterIndex === 0) {
            deleting = false;
            roleIndex = (roleIndex + 1) % roles.length;
        } else if (!deleting && letterIndex === roles[roleIndex].length) {
            deleting = true;
            window.setTimeout(typeNextRole, 1400);
            return;
        }

        window.setTimeout(typeNextRole, deleting ? 45 : 75);
    }

    window.setTimeout(typeNextRole, 1800);
}

if (window.gsap && window.ScrollTrigger && !reducedMotion) {
    window.gsap.registerPlugin(window.ScrollTrigger);

    const entrance = window.gsap.timeline({ defaults: { ease: "power3.out" } });
    entrance
        .from(".navbar", { y: -24, opacity: 0, duration: 0.65 })
        .from(".hero-copy .eyebrow, .page-heading .eyebrow", {
            y: 18,
            opacity: 0,
            duration: 0.5
        }, "-=0.25")
        .from(".hero-title, .page-title", {
            y: 38,
            opacity: 0,
            duration: 0.75
        }, "-=0.2")
        .from(".hero-description, .page-lead", {
            y: 18,
            opacity: 0,
            duration: 0.55
        }, "-=0.35")
        .from(".hero-buttons, .contact-form", {
            y: 16,
            opacity: 0,
            duration: 0.5
        }, "-=0.25")
        .from(".hero-visual", { scale: 0.96, opacity: 0, duration: 0.8 }, "-=0.5");

    window.gsap.utils.toArray(".reveal").forEach(function(element) {
        window.gsap.from(element, {
            y: 32,
            opacity: 0,
            duration: 0.75,
            ease: "power2.out",
            scrollTrigger: {
                trigger: element,
                start: "top 88%",
                once: true
            }
        });
    });

    window.gsap.utils.toArray(".project-card, .skill-card").forEach(function(card) {
        card.addEventListener("mouseenter", function() {
            window.gsap.to(card, { y: -5, duration: 0.2, overwrite: true });
        });
        card.addEventListener("mouseleave", function() {
            window.gsap.to(card, { y: 0, duration: 0.2, overwrite: true });
        });
    });
}
