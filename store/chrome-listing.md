# Chrome Web Store listing

Copy-ready long descriptions for the [Developer
Dashboard](https://chrome.google.com/webstore/devconsole). Short name,
summary, and action title come from the uploaded package via
`extension/_locales/*/messages.json` — edit those files, repack, and
re-upload to change them.

`store/edge-listing.md` holds the same narratives for Microsoft Edge Add-ons
(with Edge-specific gallery wording). This file is the Chrome-side source for
long descriptions and support links.

## Long description (English)

Paste into **Store listing → Description**. Minimum 132 characters; the text
below is inside Chrome’s long-description range.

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
No analytics, no tracking, and no account. Your domain list and preferences are stored by Chrome, and Chrome may sync them across your signed-in devices. The developer has no access to that data.

Requirements and limits
Works in Google Chrome on Windows, macOS, Linux, and ChromeOS. It also works in other Chromium browsers that support Manifest V3. Browser-internal pages (chrome://) and the Chrome Web Store are protected by the browser itself, so no extension can run there; the popup says so instead of offering an add that would never take effect.

Source code and issue reports: https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Long description (Simplified Chinese)

For the `zh-CN` listing. Written for the locale rather than translated line by
line: the terms follow the shipped `zh-CN` strings (`白名单`, `标签页`, `域名`,
`弹窗`, `设置`, `工具栏`), and UI elements are quoted with the full-width
corner brackets `「」` the Chinese UI already uses.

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
没有统计分析，没有跟踪，也不需要注册账号。白名单和偏好设置保存在 Chrome 里，登录后可能由 Chrome 在你的设备之间同步，开发者无法访问这些数据。

系统要求与限制
适用于 Windows、macOS、Linux 和 ChromeOS 上的 Google Chrome，也适用于其他支持 Manifest V3 的 Chromium 系浏览器。浏览器内置页面（chrome://）和 Chrome 应用商店由浏览器本身保护，任何扩展都无法在其中运行；遇到这类页面时，弹窗会直接说明原因，而不是给出一个永远不会生效的「添加」。

源码与问题反馈：https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Long description (Traditional Chinese)

For the `zh-TW` listing. Mirrors the Simplified Chinese version fact for fact,
in the register the `zh-TW` strings already use (`白名單`, `分頁`, `網域`,
`擴充功能`, `設定`, `彈出介面`, `工具列`), and uses `其他`, never `其它`.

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
沒有分析工具，沒有追蹤，也不需要註冊帳號。白名單和偏好設定保存在 Chrome 裡，登入後可能由 Chrome 在你的裝置之間同步，開發者無法存取這些資料。

系統需求與限制
適用於 Windows、macOS、Linux 和 ChromeOS 上的 Google Chrome，也適用於其他支援 Manifest V3 的 Chromium 系瀏覽器。瀏覽器內建頁面（chrome://）和 Chrome 線上應用程式商店由瀏覽器本身保護，任何擴充功能都無法在其中執行；遇到這類頁面時，彈出介面會直接說明原因，而不是給出一個永遠不會生效的「加入」。

原始碼與問題回報：https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Long description (Japanese)

For the `ja` listing. Written in です・ます for the locale rather than
translated line by line: the terms follow the shipped `ja` strings
(`ホワイトリスト`, `新しいタブ`, `ドメイン`, `ポップアップ`, `設定`,
`ツールバー`).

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
アクセス解析もトラッキングもアカウントもありません。ドメイン一覧と設定は Chrome に保存され、Chrome がログイン中の端末間で同期する場合があります。開発者がそのデータにアクセスすることはありません。

動作環境と制限
Windows、macOS、Linux、ChromeOS 上の Google Chrome で動作します。Manifest V3 に対応したその他の Chromium 系ブラウザでも使用できます。ブラウザの内部ページ（chrome://）と Chrome ウェブストアはブラウザ自体が保護しているため、どの拡張機能も動作できません。そのようなページでは、効果のない「追加」を出す代わりに、ポップアップが理由を表示します。

ソースコードと不具合の報告：https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Long description (Korean)

For the `ko` listing. Written in 해요체 for the locale, with the terms the
shipped `ko` strings use (`화이트리스트`, `새 탭`, `도메인`, `팝업`, `설정`,
`툴바`).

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
분석 도구도, 추적도, 계정도 없어요. 도메인 목록과 설정은 Chrome에 저장되며, Chrome이 로그인한 기기 사이에서 동기화할 수 있어요. 개발자는 그 데이터에 접근할 수 없어요.

요구 사항과 제한
Windows, macOS, Linux, ChromeOS의 Google Chrome에서 동작해요. Manifest V3를 지원하는 다른 Chromium 기반 브라우저에서도 사용할 수 있어요. 브라우저 내부 페이지(chrome://)와 Chrome 웹 스토어는 브라우저 자체가 보호하기 때문에 어떤 확장 프로그램도 실행될 수 없어요. 그런 페이지에서는 효과가 없는 '추가'를 보여 주는 대신 팝업이 이유를 설명해요.

소스 코드와 문제 신고: https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Long description (Russian)

For the `ru` listing. Written for the locale with the terms the shipped `ru`
strings use (`белый список`, `новая вкладка`, `домен`, `всплывающее окно`,
`настройки`, `панель инструментов`).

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
Нет аналитики, отслеживания и учётных записей. Список доменов и настройки хранятся в Chrome, и Chrome может синхронизировать их между вашими устройствами при входе в аккаунт. Разработчик не имеет доступа к этим данным.

Требования и ограничения
Работает в Google Chrome в Windows, macOS, Linux и ChromeOS, а также в других Chromium-браузерах с Manifest V3. Внутренние страницы браузера (chrome://) и интернет-магазин Chrome защищены самим браузером — никакое расширение там не выполняется; на таких страницах всплывающее окно объясняет причину вместо бесполезной кнопки «Добавить».

Исходный код и сообщения о проблемах: https://github.com/shiroixw/OpenInNewTab?utm_source=chrome-web-store
```

## Support

| Field | Value |
| --- | --- |
| Support URL / contact | `https://github.com/shiroixw/OpenInNewTab/issues?utm_source=chrome-web-store` |

Paste each localized long description into the matching Chrome Web Store
language row. Keep `?utm_source=chrome-web-store` on every GitHub link in this
listing.
