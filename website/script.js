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
     * Language Menu
     *
     * The trigger is a plain button, not a native `<select>`: the OS-drawn
     * select popup could not be themed (its option rows painted on an opaque
     * white base, which hid four of the five labels). This popover is ordinary
     * DOM, so it inherits the theme like every other surface.
     */
    function initLanguageSystem() {
        const LANG_STORAGE_KEY = "user-language"
        const menu = document.getElementById("langMenu")
        const trigger = document.getElementById("langMenuBtn")
        const label = document.getElementById("langMenuLabel")

        const CHECK_ICON =
            '<svg class="lang-menu-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>'

        function getUserLanguage() {
            return i18n.resolveStoredLocale(localStorage.getItem(LANG_STORAGE_KEY))
        }

        function labelFor(id) {
            const entry = i18n.LOCALE_LABELS.find((item) => item.id === id)
            return entry ? entry.label : id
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
            if (label) {
                label.textContent = labelFor(lang)
            }
            if (menu) {
                menu.querySelectorAll('[role="menuitemradio"]').forEach((item) => {
                    item.setAttribute(
                        "aria-checked",
                        String(item.getAttribute("data-locale") === lang)
                    )
                })
            }
        }

        // The language trigger and the drawer button carry their own accessible
        // names; they have no text node for the data-i18n sweep to update.
        function updateControlLabels(lang) {
            if (trigger) {
                trigger.setAttribute(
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

        function items() {
            return menu
                ? Array.from(menu.querySelectorAll('[role="menuitemradio"]'))
                : []
        }

        function isOpen() {
            return Boolean(menu) && !menu.hasAttribute("hidden")
        }

        function openMenu(fromEnd) {
            if (!menu || !trigger) {
                return
            }
            menu.removeAttribute("hidden")
            trigger.setAttribute("aria-expanded", "true")
            const all = items()
            const checked = all.findIndex(
                (item) => item.getAttribute("aria-checked") === "true"
            )
            // ArrowUp opens on the last locale, matching how a native menu
            // wraps; the checked item is the default for every other entry.
            const index = fromEnd
                ? all.length - 1
                : checked === -1
                  ? 0
                  : checked
            all[index]?.focus()
        }

        // Focus goes back to the trigger rather than to <body>, so a keyboard
        // user never loses their place in the nav.
        function closeMenu(returnFocus) {
            if (!menu || !trigger || !isOpen()) {
                return
            }
            menu.setAttribute("hidden", "")
            trigger.setAttribute("aria-expanded", "false")
            if (returnFocus) {
                trigger.focus()
            }
        }

        function select(locale) {
            applyLanguage(locale)
            localStorage.setItem(LANG_STORAGE_KEY, locale)
        }

        if (menu) {
            menu.innerHTML = i18n.LOCALE_LABELS.map((item) => {
                return (
                    `<button class="lang-menu-item" type="button" role="menuitemradio" aria-checked="false" data-locale="${item.id}" lang="${item.id}" tabindex="-1">` +
                    CHECK_ICON +
                    `<span>${item.label}</span>` +
                    `</button>`
                )
            }).join("")
        }

        if (trigger && menu) {
            trigger.addEventListener("click", () => {
                if (isOpen()) {
                    closeMenu(false)
                } else {
                    openMenu()
                }
            })

            trigger.addEventListener("keydown", (event) => {
                if (event.key === "ArrowDown" || event.key === "ArrowUp") {
                    event.preventDefault()
                    openMenu(event.key === "ArrowUp")
                }
            })

            menu.addEventListener("click", (event) => {
                const item = event.target.closest('[role="menuitemradio"]')
                if (!item) {
                    return
                }
                select(item.getAttribute("data-locale"))
                closeMenu(true)
            })

            menu.addEventListener("keydown", (event) => {
                const all = items()
                const index = all.indexOf(document.activeElement)

                switch (event.key) {
                    case "ArrowDown":
                        event.preventDefault()
                        all[(index + 1) % all.length]?.focus()
                        break
                    case "ArrowUp":
                        event.preventDefault()
                        all[(index - 1 + all.length) % all.length]?.focus()
                        break
                    case "Home":
                        event.preventDefault()
                        all[0]?.focus()
                        break
                    case "End":
                        event.preventDefault()
                        all[all.length - 1]?.focus()
                        break
                    case "Escape":
                        event.preventDefault()
                        // Stop the drawer's own Escape handler from also
                        // closing the panel underneath this menu.
                        event.stopPropagation()
                        closeMenu(true)
                        break
                    case "Tab":
                        closeMenu(false)
                        break
                }
            })

            // A press outside the popover dismisses it. Capture phase so the
            // drawer's link-click handler cannot close things in a different
            // order than the user perceives.
            document.addEventListener(
                "click",
                (event) => {
                    if (
                        isOpen() &&
                        !menu.contains(event.target) &&
                        !trigger.contains(event.target)
                    ) {
                        closeMenu(false)
                    }
                },
                true
            )
        }

        const initialLang = getUserLanguage()
        applyLanguage(initialLang)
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
            // No explicit choice: follow the OS. Keep this in sync with the
            // inline bootstrap in the HTML head, which runs before first paint.
            return window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light"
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
            if (!open) {
                // The language popover lives inside the panel; leaving it open
                // would keep a detached menu on screen after the drawer goes.
                document.getElementById("langMenu")?.setAttribute("hidden", "")
                document
                    .getElementById("langMenuBtn")
                    ?.setAttribute("aria-expanded", "false")
            }
        }

        menuButton.addEventListener("click", () => {
            const open = !isOpen()
            setOpen(open)
            // The panel follows the toggle in DOM order, so Tab would skip it;
            // move focus to the first control so keyboard users land inside.
            if (open) {
                navLinks.querySelector("a, button, [role='menuitemradio']")?.focus()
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
