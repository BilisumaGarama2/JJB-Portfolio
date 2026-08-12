// -------- Tab Switching (About Section) --------
// Explicitly sets style.display in addition to toggling classes, so
// tab content is guaranteed to show/hide correctly regardless of any
// other styles that might otherwise interfere.
const tabLinks = document.getElementsByClassName("tab-links");
const tabContents = document.getElementsByClassName("tab-contents");

function opentab(tabname, clickedTab) {
    for (let i = 0; i < tabLinks.length; i++) {
        tabLinks[i].classList.remove("active-link");
    }
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].classList.remove("active-tab");
        tabContents[i].style.display = "none";
    }

    clickedTab.classList.add("active-link");

    const target = document.getElementById(tabname);
    target.classList.add("active-tab");
    target.style.display = "block";
}

// Ensure the default tab (Skills) is visible on page load, matching
// whichever tab-contents element has "active-tab" in the HTML.
document.addEventListener("DOMContentLoaded", () => {
    for (let i = 0; i < tabContents.length; i++) {
        tabContents[i].style.display = tabContents[i].classList.contains("active-tab")
            ? "block"
            : "none";
    }
});

// -------- Mobile Menu --------
const sidemenu = document.getElementById("sidemenu");

function openmenu() {
    sidemenu.style.right = "0";
}

function closemenu() {
    sidemenu.style.right = "-250px";
}

// -------- Typed.js (Rotating Text) --------
// A static fallback word ("Web Developer") is already in the HTML, so
// text is visible immediately even before this script finishes loading.
if (typeof Typed !== "undefined") {
    const typed = new Typed(".multiple-text", {
        strings: ["Web Developer", "YouTuber", "Video Editor"],
        typeSpeed: 100,
        backSpeed: 100,
        backDelay: 1000,
        loop: true
    });
}

// -------- ScrollReveal Animations --------
if (typeof ScrollReveal !== "undefined") {
    const sr = ScrollReveal({
        reset: true,
        distance: "80px",
        duration: 2000,
        delay: 200
    });

    sr.reveal(".header-text, .sub-title", { origin: "top" });
    sr.reveal(".header-image-wrap", { origin: "right" });
    sr.reveal(".about-col-1, .contact-left", { origin: "left" });
    sr.reveal(".about-col-2, .contact-right", { origin: "right" });
    sr.reveal(".service-box", { origin: "bottom", interval: 200 });
    sr.reveal(".work", { origin: "bottom", interval: 200 });
}

// -------- Scroll to Top Button --------
const scrollTopBtn = document.getElementById("scrollTop");

window.addEventListener("scroll", () => {
    if (window.scrollY > 300) {
        scrollTopBtn.classList.add("show");
    } else {
        scrollTopBtn.classList.remove("show");
    }
});

// -------- Scroll to Top Button: explicit click handler --------
scrollTopBtn.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
});

// -------- Contact Form: submit to Google Sheet --------
// Google Apps Script web apps don't send CORS headers that the browser
// will let fetch() read, so requests must be sent with mode: "no-cors".
// That means the response is "opaque" (status/body can't be inspected),
// but the request still reaches the script and writes to the sheet.
// Because of this, success = "the fetch didn't throw", not response.ok.
const scriptURL = 'https://script.google.com/macros/s/AKfycbxnj6qEVrvmNGIJKBJ969AcF8bmLLmuLFXv9CZe2_BpsxPXhIu8RfcthdIcggd8UZ0z/exec'
const form = document.forms['submit-to-google-sheet']
const msg = document.getElementById("msg")
const submitBtn = form.querySelector('button[type="submit"]')

// Inline transition so the fade works even without any CSS changes.
msg.style.transition = "opacity 0.5s ease"
msg.style.opacity = "1"

// Track pending timers so a new submission cancels any leftover ones
// from a previous submission — this is what causes a message to
// sometimes "never disappear": an old timer referencing stale state.
let fadeTimer = null
let clearTimer = null

function showMessage(text, color) {
    // Cancel any timers left over from a previous submit.
    if (fadeTimer) clearTimeout(fadeTimer)
    if (clearTimer) clearTimeout(clearTimer)

    msg.style.transition = "none"   // reset instantly, no fade-in flash
    msg.style.opacity = "1"
    msg.style.color = color
    msg.textContent = text

    // Force the browser to apply the "opacity:1, transition:none" state
    // before we switch transition back on, so the fade-out actually animates.
    void msg.offsetWidth
    msg.style.transition = "opacity 0.5s ease"

    fadeTimer = setTimeout(() => {
        msg.style.opacity = "0"
    }, 5000)

    clearTimer = setTimeout(() => {
        msg.textContent = ""
    }, 5500)
}

form.addEventListener('submit', e => {
    e.preventDefault()

    submitBtn.disabled = true

    fetch(scriptURL, {
        method: 'POST',
        mode: 'no-cors',
        body: new FormData(form)
    })
        .then(() => {
            showMessage("Message sent successfully", "#61b752")
            form.reset()
        })
        .catch(error => {
            // This only fires on a genuine network failure
            // (e.g. no internet connection, DNS failure, script URL unreachable).
            showMessage("Something went wrong. Please try again.", "#ff004f")
            console.error('Error!', error.message)
        })
        .finally(() => {
            submitBtn.disabled = false
        })
})