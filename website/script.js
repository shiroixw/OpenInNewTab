/**
 * Open In New Tab - Website JavaScript
 * Interactive functionality for the landing page
 */
;(function () {
    "use strict"

    /**
     * Tab switching functionality for installation section
     */
    function initInstallTabs() {
        const tabs = document.querySelectorAll(".install-tab")
        const panels = document.querySelectorAll(".install-panel")

        tabs.forEach((tab) => {
            tab.addEventListener("click", () => {
                const targetTab = tab.getAttribute("data-tab")

                tabs.forEach((t) => t.classList.remove("active"))
                panels.forEach((p) => p.classList.remove("active"))

                tab.classList.add("active")
                const targetPanel = document.getElementById(
                    `install-${targetTab}`
                )
                if (targetPanel) {
                    targetPanel.classList.add("active")
                }
            })
        })
    }

    /**
     * Copy to clipboard functionality
     */
    function initCopyButtons() {
        const copyButtons = document.querySelectorAll(".copy-btn")

        copyButtons.forEach((button) => {
            button.addEventListener("click", async () => {
                const copyType = button.getAttribute("data-copy")
                let textToCopy = ""

                if (copyType === "userscript") {
                    textToCopy =
                        "https://github.com/shiroixw/OpenInNewTab/blob/main/userscript/OpenInNewTab.user.js"
                }

                const currentLang = i18n.resolveStoredLocale(
                    localStorage.getItem("user-language")
                )
                const t = translations[currentLang] || translations.en

                try {
                    await navigator.clipboard.writeText(textToCopy)
                    const originalText = button.textContent
                    button.textContent = t.btnCopied
                    button.style.background =
                        "color-mix(in srgb, var(--color-accent) 25%, transparent)"

                    setTimeout(() => {
                        button.textContent = originalText
                        button.style.background = ""
                    }, 2000)
                } catch (err) {
                    console.error("Failed to copy:", err)
                    button.textContent = t.btnCopyFailed
                    setTimeout(() => {
                        button.textContent = t.btnCopyLink
                    }, 2000)
                }
            })
        })
    }

    /**
     * Smooth scroll for navigation links
     */
    function initSmoothScroll() {
        const navLinks = document.querySelectorAll('a[href^="#"]')

        navLinks.forEach((link) => {
            link.addEventListener("click", (e) => {
                const href = link.getAttribute("href")
                if (href === "#") return

                e.preventDefault()

                const targetId = href.substring(1)
                const targetElement = document.getElementById(targetId)

                if (targetElement) {
                    targetElement.scrollIntoView({
                        behavior: "smooth",
                        block: "start",
                    })
                }
            })
        })
    }

    /**
     * Add scroll-based animation to cards and elements
     */
    function initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px",
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = "1"
                    entry.target.style.transform = "translateY(0)"
                    observer.unobserve(entry.target)
                }
            })
        }, observerOptions)

        // Observe feature cards
        const featureCards = document.querySelectorAll(".feature-card")
        featureCards.forEach((card, index) => {
            card.style.opacity = "0"
            card.style.transform = "translateY(20px)"
            card.style.transition = `opacity 0.5s ease ${index * 0.08}s, transform 0.5s ease ${index * 0.08}s`
            observer.observe(card)
        })

        // Observe version cards
        const versionCards = document.querySelectorAll(".version-card")
        versionCards.forEach((card, index) => {
            card.style.opacity = "0"
            card.style.transform = "translateY(20px)"
            card.style.transition = `opacity 0.5s ease ${index * 0.15}s, transform 0.5s ease ${index * 0.15}s`
            observer.observe(card)
        })

        // Observe installation steps
        const steps = document.querySelectorAll(".step")
        steps.forEach((step, index) => {
            step.style.opacity = "0"
            step.style.transform = "translateY(15px)"
            step.style.transition = `opacity 0.4s ease ${index * 0.1}s, transform 0.4s ease ${index * 0.1}s`
            observer.observe(step)
        })

        // Observe screenshot cards
        const screenshotCards = document.querySelectorAll(".screenshot-card")
        screenshotCards.forEach((card, index) => {
            card.style.opacity = "0"
            card.style.transform = "translateY(20px)"
            card.style.transition = `opacity 0.5s ease ${index * 0.1}s, transform 0.5s ease ${index * 0.1}s`
            observer.observe(card)
        })
    }

    /**
     * Navbar scroll effect - border brightness changes
     */
    function initNavbarScroll() {
        const nav = document.querySelector(".nav")

        window.addEventListener("scroll", () => {
            const currentScroll = window.pageYOffset

            if (currentScroll > 50) {
                nav.style.borderBottomColor = "var(--color-border-hover)"
            } else {
                nav.style.borderBottomColor = "var(--color-border)"
            }
        })
    }

    /**
     * Language Management System (native select)
     */
    function initLanguageSystem() {
        const LANG_STORAGE_KEY = "user-language"
        const langSelect = document.getElementById("langSelect")

        function getUserLanguage() {
            return i18n.resolveStoredLocale(localStorage.getItem(LANG_STORAGE_KEY))
        }

        function applyLanguage(lang) {
            if (!translations || !translations[lang]) {
                console.error(`Language "${lang}" not found in translations`)
                return
            }

            const elements = document.querySelectorAll("[data-i18n]")
            elements.forEach((element) => {
                const key = element.getAttribute("data-i18n")
                if (translations[lang][key]) {
                    element.textContent = translations[lang][key]
                }
            })

            updateComplexElements(lang)
            updateControlLabels(lang)
            document.documentElement.setAttribute("lang", lang)
            if (langSelect) {
                langSelect.value = lang
            }
        }

        // The language select and the drawer button carry their own accessible
        // names; they have no text node for the data-i18n sweep to update.
        function updateControlLabels(lang) {
            if (langSelect) {
                langSelect.setAttribute(
                    "aria-label",
                    i18n.getText("languageLabel", lang)
                )
            }
            const menuButton = document.getElementById("mobileMenuBtn")
            if (menuButton) {
                menuButton.setAttribute(
                    "aria-label",
                    i18n.getText("navMenuLabel", lang)
                )
            }
        }

        function updateFooterCopyright(lang) {
            const year = new Date().getFullYear()
            document
                .querySelectorAll('[data-i18n="footerCopyright"]')
                .forEach((el) => {
                    el.textContent = i18n.getText("footerCopyright", lang, {
                        year,
                    })
                })
        }

        function updateFooterReleaseVersion(lang) {
            const el = document.getElementById("footerReleaseVersion")
            if (!el) {
                return
            }
            const meta = document.querySelector('meta[name="app-version"]')
            const v = meta?.getAttribute("content")?.trim() ?? ""
            const t = translations[lang] || translations.en
            const template =
                t.footerReleaseVersion ||
                translations.en.footerReleaseVersion ||
                ""
            el.textContent = template.replace("{version}", v)
        }

        function updateComplexElements(lang) {
            const t = translations[lang]

            updateFooterCopyright(lang)
            updateFooterReleaseVersion(lang)

            const greasyForkUrl = `https://greasyfork.org/${i18n.greasyForkLangPrefix(lang)}/scripts/551033-open-in-new-tab`
            document.querySelectorAll("[data-greasyfork-link]").forEach((el) => {
                el.href = greasyForkUrl
            })

            // Reset copy buttons that are in their default (non-copied) state.
            const copyButtons = document.querySelectorAll(".copy-btn")
            copyButtons.forEach((btn) => {
                const text = btn.textContent
                if (
                    !text.includes(t.btnCopied) &&
                    text !== t.btnCopyFailed
                ) {
                    btn.textContent = t.btnCopyLink
                }
            })
        }

        const initialLang = getUserLanguage()
        i18n.fillLanguageSelect(langSelect, initialLang)
        applyLanguage(initialLang)

        if (langSelect) {
            langSelect.addEventListener("change", () => {
                const lang = i18n.normalizeLocale(langSelect.value)
                applyLanguage(lang)
                localStorage.setItem(LANG_STORAGE_KEY, lang)
            })
        }
    }

    /**
     * Theme Management System (Single Icon)
     */
    function initThemeSystem() {
        const STORAGE_KEY = "user-theme"
        const themeToggle = document.getElementById("themeToggle")

        function getUserTheme() {
            const savedTheme = localStorage.getItem(STORAGE_KEY)
            if (savedTheme && (savedTheme === "dark" || savedTheme === "light")) {
                return savedTheme
            }
            return "dark" // Default to dark
        }

        // Icon swap is handled purely via [data-theme] CSS selectors.
        function applyTheme(theme) {
            document.documentElement.setAttribute("data-theme", theme)
        }

        function toggleTheme() {
            const currentTheme = document.documentElement.getAttribute("data-theme")
            const newTheme = currentTheme === "dark" ? "light" : "dark"
            applyTheme(newTheme)
            localStorage.setItem(STORAGE_KEY, newTheme)
        }

        const initialTheme = getUserTheme()
        applyTheme(initialTheme)

        if (themeToggle) {
            themeToggle.addEventListener("click", toggleTheme)
        }

        window
            .matchMedia("(prefers-color-scheme: dark)")
            .addEventListener("change", (e) => {
                if (!localStorage.getItem(STORAGE_KEY)) {
                    const newTheme = e.matches ? "dark" : "light"
                    applyTheme(newTheme)
                }
            })
    }

    /**
     * Mobile Navigation Drawer
     *
     * At <=768px `.nav-links` collapses into a panel under the bar, so the
     * hamburger is the only way to reach the nav links, the language select
     * and the theme toggle. The drawer is a plain CSS `display` swap driven by
     * `.nav-links-open` on `<nav>`: nothing is hidden with `visibility` or
     * `inert`, so no focus trap and no scroll lock are needed while closed.
     */
    function initMobileNav() {
        const nav = document.querySelector(".nav")
        const menuButton = document.getElementById("mobileMenuBtn")
        const navLinks = document.getElementById("navLinks")

        if (!nav || !menuButton || !navLinks) {
            return
        }

        const OPEN_CLASS = "nav-links-open"
        const DESKTOP_QUERY = window.matchMedia("(min-width: 769px)")

        function isOpen() {
            return nav.classList.contains(OPEN_CLASS)
        }

        function setOpen(open) {
            // Closing while focus sits inside the panel would drop focus to
            // <body>; hand it back to the toggle that owns the panel first.
            if (!open && navLinks.contains(document.activeElement)) {
                menuButton.focus()
            }
            nav.classList.toggle(OPEN_CLASS, open)
            menuButton.setAttribute("aria-expanded", String(open))
        }

        menuButton.addEventListener("click", () => {
            const open = !isOpen()
            setOpen(open)
            // The panel follows the toggle in DOM order, so Tab would skip it;
            // move focus to the first control so keyboard users land inside.
            if (open) {
                navLinks.querySelector("a, button, select")?.focus()
            }
        })

        // Escape closes the drawer and returns focus to the control that opened
        // it, which is where a keyboard user expects to land.
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && isOpen()) {
                setOpen(false)
            }
        })

        // Following a nav link means the drawer has served its purpose; close it
        // so the target section is not covered by the panel.
        navLinks.addEventListener("click", (event) => {
            if (event.target.closest("a")) {
                setOpen(false)
            }
        })

        // Resizing to the desktop layout restores the inline nav, so drop the
        // open state rather than leaving aria-expanded="true" on a hidden button.
        DESKTOP_QUERY.addEventListener("change", (event) => {
            if (event.matches) {
                setOpen(false)
            }
        })
    }

    /**
     * Initialize all functionality when DOM is ready
     */
    function initialize() {
        initLanguageSystem()
        initThemeSystem()
        initMobileNav()
        initInstallTabs()
        initCopyButtons()
        initSmoothScroll()
        initScrollAnimations()
        initNavbarScroll()
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", initialize)
    } else {
        initialize()
    }
})()
