/**
 * Fill the marquee language line from LANGUAGE_OPTIONS so the promo tile
 * cannot drift from the shipped locale list.
 */
(function () {
	"use strict";

	const target = document.querySelector("[data-language-desc]");
	if (!target) {
		return;
	}

	const options = window.LANGUAGE_OPTIONS;
	if (!Array.isArray(options) || options.length === 0) {
		return;
	}

	const count = options.length;
	const lang = document.documentElement.lang;
	target.textContent =
		lang === "zh-CN"
			? `浅色 · 深色 · ${count} 种语言`
			: `Light, dark, and ${count} languages`;
})();
