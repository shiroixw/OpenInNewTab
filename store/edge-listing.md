# Microsoft Edge Add-ons listing

Copy-ready text and answers for the Partner Center submission of the extension
in `extension/`. Verified against the Microsoft Edge documentation on
2026-12-23; re-check the linked pages before a submission, because field limits
and the Privacy page have both changed during 2026.

Sources:

- Publish a Microsoft Edge extension —
  <https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension>
- Port a Chrome extension to Microsoft Edge —
  <https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/port-chrome-extension>
- Register as a Microsoft Edge extension developer —
  <https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/create-dev-account>
- Supported APIs —
  <https://learn.microsoft.com/en-us/microsoft-edge/extensions/developer-guide/api-support>
- Developer policies —
  <https://learn.microsoft.com/en-us/legal/microsoft-edge/extensions/developer-policies>
- Extension `name` length limits (45 characters for Edge) — MDN,
  <https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions/manifest.json/name>

## Fields that come from the package

The manifest `name` and `description` are read from the uploaded `.zip` and are
read-only in Partner Center: changing either means editing
`extension/_locales/*/messages.json`, repackaging, and re-uploading. Measure
before packaging, because an over-long value is a package validation error and
cannot be corrected in the listing form.

| Field | Source | Edge limit | `en` | `zh_CN` | `zh_TW` | `ja` | `ko` | `ru` |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Extension name | `extName` | 45 characters | 15 | 25 | 23 | 25 | 25 | 33 |
| Short description | `extDesc` | 132 characters | 131 | 55 | 54 | 68 | 72 | 122 |

All six locales are under both limits. Do not
pad the Chinese short descriptions towards 132: Edge measures the string it
gets, and a longer one adds nothing.

The 45-character name limit is not printed in Microsoft's publishing article.
It comes from MDN's manifest reference and from an answer by the Microsoft Edge
extensions team
([discussion #55](https://github.com/microsoft/MicrosoftEdge-Extensions/discussions/55)),
and both agree. Treat it as real but soft: a name near 45 may also be truncated
in the install dialog, so leave room rather than aiming at the limit.

Partner Center derives the available languages from `default_locale` plus the
`_locales/` folders, so the listing arrives with `en`, `zh-CN`, `zh-TW`, `ja`,
`ko`, and `ru` rows. Each row needs its own long description and logo (see
[Per-language requirements](#per-language-requirements)).

### Listing name

```text
Open In New Tab
```

This is the shipped `extName` for `en`. The `zh_CN` and `zh_TW` names add the
localized parenthetical (`Open In New Tab（在新标签页中打开）`,
`Open In New Tab（在新分頁開啟）`), and `ja` / `ko` do the same
(`Open In New Tab（新しいタブで開く）`, `Open In New Tab(새 탭에서 열기)`,
`Open In New Tab (новая вкладка)`); all six are under 45 characters. Keep the
name identical to the Chrome Web Store listing and to the GitHub repository —
the name is the only identifier users can search across both stores.

### Short description

Shipped, English (`131` of 132 characters):

```text
Force links to open in a new tab — only on sites you whitelist. One click adds the current domain; everything else stays untouched.
```

## Long description (English)

Paste into **Store listings → Details for → Description**. Required for every
language the package ships, minimum 250 and maximum 10,000 characters; the text
below is 1,393 characters.

```text
Open In New Tab opens links in new tabs on the websites you choose, so the page you are reading stays where it is.

Nothing changes by default. Open a site, click the toolbar icon, and add the current domain. Only that site is affected; every other website keeps its normal behaviour. Remove a domain the same way, or manage the whole list on the settings page.

Features
- Whitelist only: the extension does nothing until you add a site.
- One-click add or remove of the current domain from the popup.
- Open new tabs in the foreground, or in background tabs.
- Import and export your domain list from the settings page.
- Light, dark, or follow the system theme.
- English, Simplified Chinese, Traditional Chinese, Japanese, Korean, and Russian interface.

Privacy
No analytics, no tracking, and no account. Your domain list and preferences are stored by Microsoft Edge, and Edge may sync them across your signed-in devices. The developer has no access to that data.

Requirements and limits
Works in Microsoft Edge on Windows, macOS, and Linux. It also works in other Chromium browsers that support Manifest V3. Browser-internal pages (edge://) and the Microsoft Edge Add-ons gallery are protected by the browser itself, so no extension can run there; the popup says so instead of offering an add that would never take effect.

Source code and issue reports: https://github.com/shiroixw/OpenInNewTab?utm_source=edge-addons
```

The copy is deliberately whitelist-first: "nothing changes by default" is the
first thing after the one-line summary, because that is what separates this
extension from the "force every link on every site" tools. It also names
Microsoft Edge explicitly and states the protected-page limit, so a reviewer
does not have to discover either from the code.

### Search terms (optional)

Up to 7 terms, 30 characters each, 21 words in total:

```text
open link new tab
new tab
whitelist
link behavior
tab management
reading
productivity
```

## Long description (Simplified Chinese)

For the `zh-CN` row. 637 characters, inside the 250–10,000 range. Written for
the locale rather than translated line by line: the terms follow the shipped
`zh-CN` strings (`白名单`, `标签页`, `域名`, `弹窗`, `设置`, `工具栏`), and UI
elements are quoted with the full-width corner brackets `「」` the Chinese UI
already uses.

```text
Open In New Tab 只在你指定的网站上，把链接改为在新标签页中打开，正在读的页面留在原处，不会被打断。

默认情况下它什么都不做。打开一个网站，点击工具栏上的扩展图标，把当前域名加入白名单——只有这个网站会生效，其他网站保持原本的行为。想撤销时用同样的方式移除，也可以在设置页里统一管理整份白名单。

功能
- 只走白名单：没有加入任何网站之前，扩展不会改动任何链接。
- 在弹窗里一键添加或移除当前域名。
- 新标签页可以在前台打开，也可以留在后台不抢焦点。
- 设置页支持导入和导出白名单。
- 浅色、深色，或跟随系统主题。
- 界面提供 English、简体中文、繁體中文、日本語、한국어与 Русский。

隐私
没有统计分析，没有跟踪，也不需要注册账号。白名单和偏好设置保存在 Microsoft Edge 里，登录后可能由 Edge 在你的设备之间同步，开发者无法访问这些数据。

系统要求与限制
适用于 Windows、macOS 和 Linux 上的 Microsoft Edge，也适用于其他支持 Manifest V3 的 Chromium 系浏览器。浏览器内置页面（edge://）和 Microsoft Edge 加载项网站由浏览器本身保护，任何扩展都无法在其中运行；遇到这类页面时，弹窗会直接说明原因，而不是给出一个永远不会生效的「添加」。

免费、开源，源码与问题反馈：https://github.com/shiroixw/OpenInNewTab?utm_source=edge-addons
```

## Long description (Traditional Chinese)

For the `zh-TW` row. 645 characters, inside the same range. Mirrors the
Simplified Chinese version fact for fact, in the register the `zh-TW` strings
already use (`白名單`, `分頁`, `網域`, `擴充功能`, `設定`, `彈出介面`,
`工具列`), and uses `其他`, never `其它`.

```text
Open In New Tab 只在你指定的網站上，把連結改為在新分頁中開啟，正在讀的頁面留在原處，不會被打斷。

預設情況下它什麼都不做。開啟一個網站，點擊工具列上的擴充功能圖示，把目前網域加入白名單——只有這個網站會生效，其他網站維持原本的行為。想撤銷時用同樣的方式移除，也可以在設定頁裡統一管理整份白名單。

功能
- 只走白名單：在加入任何網站之前，擴充功能不會改動任何連結。
- 在彈出介面一鍵加入或移除目前網域。
- 新分頁可以在前景開啟，也可以留在背景不搶焦點。
- 設定頁支援匯入和匯出白名單。
- 淺色、深色，或跟隨系統主題。
- 介面提供 English、簡體中文、繁體中文、日本語、한국어與 Русский。

隱私
沒有分析工具，沒有追蹤，也不需要註冊帳號。白名單和偏好設定保存在 Microsoft Edge 裡，登入後可能由 Edge 在你的裝置之間同步，開發者無法存取這些資料。

系統需求與限制
適用於 Windows、macOS 和 Linux 上的 Microsoft Edge，也適用於其他支援 Manifest V3 的 Chromium 系瀏覽器。瀏覽器內建頁面（edge://）和 Microsoft Edge 附加元件網站由瀏覽器本身保護，任何擴充功能都無法在其中執行；遇到這類頁面時，彈出介面會直接說明原因，而不是給出一個永遠不會生效的「加入」。

免費、開源，原始碼與問題回報：https://github.com/shiroixw/OpenInNewTab?utm_source=edge-addons
```

Every factual claim matches the English text one for one: nothing happens until
a domain is whitelisted, one-click add and remove, foreground or background
tabs, import and export, three theme options, six languages, no analytics or
account, storage held by the browser and synced by the browser, protected
internal pages and store gallery, free and open source.

## Long description (Japanese)

For the `ja` row. 881 characters, inside the 250–10,000 range. Written in
です・ます for the locale rather than translated line by line: the terms follow
the shipped `ja` strings (`ホワイトリスト`, `新しいタブ`, `ドメイン`,
`ポップアップ`, `設定`, `ツールバー`).

```text
Open In New Tab は、指定したウェブサイトのリンクを新しいタブで開く拡張機能です。読んでいるページはその場に残るので、記事を読みながらリンクを次々に開いても、元のページを見失いません。

初期状態では何も変わりません。サイトを開いてツールバーの拡張機能アイコンをクリックし、現在のドメインをホワイトリストに追加してください。対象になるのはそのサイトだけで、ほかのウェブサイトは通常どおりに動作します。削除も同じ手順ででき、設定ページならホワイトリスト全体をまとめて管理できます。

機能
- ホワイトリスト方式：サイトを追加するまで、拡張機能は何もしません。
- ポップアップから現在のドメインをワンクリックで追加・削除できます。
- 新しいタブは前面で開くことも、バックグラウンドで開くこともできます。
- 設定ページからドメイン一覧をインポート・エクスポートできます。
- ライト、ダーク、またはシステムのテーマに合わせられます。
- インターフェースは English、简体中文、繁體中文、日本語、한국어、Русский に対応しています。

プライバシー
アクセス解析もトラッキングもアカウントもありません。ドメイン一覧と設定は Microsoft Edge に保存され、Edge がログイン中の端末間で同期する場合があります。開発者がそのデータにアクセスすることはありません。

動作環境と制限
Windows、macOS、Linux 上の Microsoft Edge で動作します。Manifest V3 に対応したその他の Chromium 系ブラウザでも使用できます。ブラウザの内部ページ（edge://）と Microsoft Edge のアドオンサイトはブラウザ自体が保護しているため、どの拡張機能も動作できません。そのようなページでは、効果のない「追加」を出す代わりに、ポップアップが理由を表示します。

無料・オープンソースです。ソースコードと不具合の報告：https://github.com/shiroixw/OpenInNewTab?utm_source=edge-addons
```

## Long description (Korean)

For the `ko` row. 967 characters, inside the same range. Written in 해요체 for
the locale, with the terms the shipped `ko` strings use (`화이트리스트`,
`새 탭`, `도메인`, `팝업`, `설정`, `툴바`).

```text
Open In New Tab은 지정한 웹사이트에서 링크를 새 탭으로 열어 주는 확장 프로그램이에요. 읽고 있던 페이지는 그 자리에 그대로 남아 있어서, 기사를 읽다가 링크를 여러 개 열어도 원래 페이지를 놓치지 않아요.

처음에는 아무것도 바뀌지 않아요. 사이트를 열고 툴바의 확장 프로그램 아이콘을 클릭한 다음 현재 도메인을 화이트리스트에 추가하세요. 적용되는 건 그 사이트뿐이고, 다른 웹사이트는 평소처럼 동작해요. 삭제도 같은 방법으로 할 수 있고, 설정 페이지에서는 화이트리스트 전체를 한 번에 관리할 수 있어요.

기능
- 화이트리스트 방식: 사이트를 추가하기 전까지 확장 프로그램은 아무것도 하지 않아요.
- 팝업에서 현재 도메인을 클릭 한 번으로 추가하거나 삭제할 수 있어요.
- 새 탭을 앞에서 열 수도 있고, 백그라운드에서 열 수도 있어요.
- 설정 페이지에서 도메인 목록을 가져오거나 내보낼 수 있어요.
- 라이트, 다크, 또는 시스템 테마를 따를 수 있어요.
- 인터페이스는 English, 简体中文, 繁體中文, 日本語, 한국어, Русский를 지원해요.

개인정보
분석 도구도, 추적도, 계정도 없어요. 도메인 목록과 설정은 Microsoft Edge에 저장되며, Edge가 로그인한 기기 사이에서 동기화할 수 있어요. 개발자는 그 데이터에 접근할 수 없어요.

요구 사항과 제한
Windows, macOS, Linux의 Microsoft Edge에서 동작해요. Manifest V3를 지원하는 다른 Chromium 기반 브라우저에서도 사용할 수 있어요. 브라우저 내부 페이지(edge://)와 Microsoft Edge 추가 기능 사이트는 브라우저 자체가 보호하기 때문에 어떤 확장 프로그램도 실행될 수 없어요. 그런 페이지에서는 효과가 없는 '추가'를 보여 주는 대신 팝업이 이유를 설명해요.

무료이자 오픈 소스예요. 소스 코드와 문제 신고: https://github.com/shiroixw/OpenInNewTab?utm_source=edge-addons
```

## Long description (Russian)

For the `ru` row. Character count inside the 250–10,000 range. Written for the
locale with the terms the shipped `ru` strings use (`белый список`, `новая
вкладка`, `домен`, `всплывающее окно`, `настройки`, `панель инструментов`).

```text
Open In New Tab открывает ссылки в новых вкладках только на сайтах, которые вы добавили в белый список, — страница, которую вы читаете, остаётся на месте.

По умолчанию ничего не меняется. Откройте сайт, нажмите значок расширения на панели и добавьте текущий домен. Затронут будет только этот сайт; остальной интернет ведёт себя как обычно. Удалить домен можно так же или управлять всем списком на странице настроек.

Возможности
- Только белый список: пока вы не добавите сайт, расширение ничего не делает.
- Добавление и удаление текущего домена из всплывающего окна в один клик.
- Новые вкладки на переднем плане или в фоне.
- Импорт и экспорт списка доменов на странице настроек.
- Светлая, тёмная тема или следование системе.
- Интерфейс: English, 简体中文, 繁體中文, 日本語, 한국어, Русский.

Конфиденциальность
Нет аналитики, отслеживания и учётных записей. Список доменов и настройки хранятся в Microsoft Edge, и Edge может синхронизировать их между вашими устройствами при входе в аккаунт. Разработчик не имеет доступа к этим данным.

Требования и ограничения
Работает в Microsoft Edge в Windows, macOS и Linux, а также в других Chromium-браузерах с Manifest V3. Внутренние страницы браузера (edge://) и каталог Microsoft Edge Add-ons защищены самим браузером — никакое расширение там не выполняется; на таких страницах всплывающее окно объясняет причину вместо бесполезной кнопки «Добавить».

Бесплатно, с открытым исходным кодом. Код и сообщения о проблемах: https://github.com/shiroixw/OpenInNewTab?utm_source=edge-addons
```

All six descriptions use the same compliant phrasing for the other browsers:
`other Chromium browsers that support Manifest V3`, `其他支持 Manifest V3 的
Chromium 系浏览器`, `其他支援 Manifest V3 的 Chromium 系瀏覽器`,
`Manifest V3 に対応したその他の Chromium 系ブラウザ`, and
`Manifest V3를 지원하는 다른 Chromium 기반 브라우저`. No other
browser is named anywhere in the listing copy, which keeps the requirement line
true — the package is Manifest V3 and runs in any Chromium browser that supports
it — without tripping Edge's rules that a Chrome extension's description be
rebranded to Microsoft Edge and that a listing "must not reference other
browsers".

## Properties

| Field | Value |
| --- | --- |
| Category | Productivity |
| Website | `https://open-in-new-tab.vercel.app/` |
| Support contact detail | `https://github.com/shiroixw/OpenInNewTab/issues?utm_source=edge-addons` |
| Mature content | No |
| Visibility | Public |
| Markets | All markets |

`Productivity` is the closest of Edge's twelve categories: the store has no
`Tools` category, and the extension changes how a page opens links rather than
adding developer tooling. The Chrome listing's `Tools` category therefore has
no direct Edge equivalent.

## Privacy page

### Single purpose

```text
Open links in a new tab, but only on the websites the user adds to a whitelist. On every other website the extension does nothing.
```

### Permission justification

Paste one block per permission. The manifest declares exactly three, all of
which are used:

**`storage`**

```text
Saves the user's own settings so they survive a restart: the domain whitelist, the open-in-background preference, the theme, and the language. Written with chrome.storage.sync so the list follows the signed-in profile. Nothing is sent to a server; the extension has no backend.
```

**`activeTab`**

```text
Lets the popup read the address of the tab the user is on when they open the popup, so it can show that domain and offer one-click add or remove. The permission is granted only by that click, only for that tab, and the URL is never stored or transmitted.
```

**Host permission (`*://*/*`)**

```text
The content script has to be present on ordinary web pages before the user whitelists a domain, because an entry takes effect on the next page load, and the popup must be able to tell a page that cannot be scripted from one that simply has not loaded the script yet. On non-whitelisted sites the script reads no page content, changes no links, and sends nothing; it only answers a liveness ping from the popup. Link rewriting and click interception run solely on domains in the user's whitelist.
```

### Remote code

**No, I am not using remote code.** Every script ships inside the package. The
only `import()` calls load `chrome-extension://…/link-policy.js`, a file in the
`.zip`.

### Data usage

Select **no** data-type checkboxes: the extension collects no personal data,
no web history, no location, and no usage analytics. Then check every
"I certify that the following disclosures are true" box, which is consistent
with `PRIVACY_POLICY.md`.

### Privacy policy URL

```text
https://open-in-new-tab.vercel.app/privacy-policy
```

The URL is optional when nothing is collected, but supplying it removes a
review question. Note that `PRIVACY_POLICY.md` and the website page describe
`chrome.storage.sync` as "Chrome sync storage" and refer to Chrome throughout.
The API is the same one Edge exposes, so the statements stay true, but Edge's
developer policies ask that a policy supplied for an Edge listing refer to
Microsoft Edge rather than another browser. Reword those passages before or
shortly after submitting; it is a policy-text change, not a behaviour change.

## Per-language requirements

Edge requires a long description and a logo **for each language** in the
package, not just one. All six descriptions now exist in this file:

- `en` — 1,393 characters, above.
- `zh-CN` — 637 characters, above.
- `zh-TW` — 645 characters, above.
- `ja` — 881 characters, above.
- `ko` — 967 characters, above.
- `ru` — see Russian section above.

The manifest short descriptions are already localized and cannot substitute
for these; they are a different, 132-character field.

Edge wants one logo per language row, but a logo is not translated copy, so the
same `store/logo/logo-300.png` can be uploaded to every row with the
**Duplicate** action on the Details page. See [Assets](#assets).

## Assets

| Slot | Requirement | Available file |
| --- | --- | --- |
| Extension logo | 1:1, 300×300 recommended, 128×128 minimum | `store/logo/logo-300.png` (300×300) |
| Small promotional tile | 440×280 | `store/promo/promo-small-{en,zh}.png` |
| Large promotional tile | 1400×560 | `store/promo/promo-marquee-{en,zh}.png` |
| Screenshots | 640×480 or 1280×800, up to 6 | `store/screenshots/marketing/{en,zh-CN,ja,ko,ru}/0{1..4}-*.png` (1280×800) |
| YouTube video | Optional | `https://www.youtube.com/watch?v=MJrU5rUz8Dg` |

The existing store graphics were produced for the Chrome Web Store but their
pixel sizes are exactly what Edge asks for, so they can be uploaded unchanged.
Edge allows six screenshots per language; the four composed shots per locale
are enough, and the raw captures in `store/screenshots/*.png` can fill the
remaining slots if wanted.

### The logo

`store/logo/logo-300.png` is the 300×300 upload for every language row; see
[`store/logo/README.md`](./logo/README.md) for how it is produced and how to
regenerate it.

It is not an upscale. `extension/icons/icon128.png` — the largest icon in the
package, and a byte-identical copy of `store/_mock/icon128.png` — is a single
flat `#2196f3` glyph on transparency, so its edges can be re-rasterised at
300 px from measured geometry rather than stretched. A plain 2.34× resample of
the 128 px file would have put 11.4% of the covered pixels into a soft edge
band, which reads as blur along the diagonals of the "A"; the committed render
avoids that.

## Notes for certification

Paste into **Notes for certification** when publishing. Reviewers cannot see
the whitelist behaviour without adding a domain first, and a tester who skips
that step will report the extension as doing nothing.

```text
The extension intentionally does nothing until a site is added to the whitelist.

To test:
1. Open https://example.com/ and click the extension icon. The popup shows "example.com" with an Add button.
2. Click Add. example.com now appears in the whitelist.
3. Reload https://example.com/ and left-click any link. It opens in a new tab and the original page stays open.
4. Remove example.com in the popup and reload: links open in the same tab again.

On browser-internal pages (edge://...) and on the Microsoft Edge Add-ons gallery the popup disables the Add button and explains that the browser blocks extensions there; this is expected, not a failure.

No account, no network requests, no remote code. The domain list is stored with chrome.storage.sync.
```

## Manual steps in Partner Center

None of the following can be automated from this repository:

1. Enrol in the Microsoft Edge program with a Microsoft account. There is no
   fee; account verification must finish before publishing.
2. Create the extension and upload
   `release/OpenInNewTab-extension-<version>.zip` from `npm run pack:extension`.
   The manifest must not contain `update_url` — it does not, and packaging does
   not add one.
3. Fill Availability, Properties, and the Privacy page with the values above.
4. Paste the `zh-CN`, `zh-TW`, `ja`, `ko`, and `ru` long descriptions into their
   Store-listing rows.
5. Upload `store/logo/logo-300.png` as the Extension logo, then use
   **Duplicate this logo for all languages** to reuse it across the other rows.
6. Upload the tiles and screenshots per language.
7. Publish, then wait for certification (up to seven business days).

After the first release, each new version is a package upload plus a listing
check; see the Edge paragraph in the root `README.md`.
