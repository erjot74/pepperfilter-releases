import AppKit
import WebKit

// One isolated window and tab, with no network requests or access to Safari data.
@MainActor
final class Fixture: NSObject, WKWebExtensionControllerDelegate, WKWebExtensionTab, WKWebExtensionWindow {
    let page: WKWebView
    private(set) var settings: WKWebView?

    init(controller: WKWebExtensionController) {
        let config = WKWebViewConfiguration()
        config.webExtensionController = controller
        config.websiteDataStore = .nonPersistent()
        page = WKWebView(frame: CGRect(x: 0, y: 0, width: 900, height: 600), configuration: config)
        super.init()
        controller.delegate = self
    }

    func webExtensionController(_ controller: WKWebExtensionController,
                                openWindowsFor context: WKWebExtensionContext) -> [any WKWebExtensionWindow] { [self] }
    func webExtensionController(_ controller: WKWebExtensionController,
                                focusedWindowFor context: WKWebExtensionContext) -> (any WKWebExtensionWindow)? { self }
    func webExtensionController(_ controller: WKWebExtensionController,
                                openOptionsPageFor context: WKWebExtensionContext,
                                completionHandler: @escaping (Error?) -> Void) {
        let view = WKWebView(frame: CGRect(x: 0, y: 0, width: 375, height: 700),
                             configuration: context.webViewConfiguration!)
        settings = view
        view.load(URLRequest(url: context.optionsPageURL!))
        completionHandler(nil)
    }
    func tabs(for context: WKWebExtensionContext) -> [any WKWebExtensionTab] { [self] }
    func activeTab(for context: WKWebExtensionContext) -> (any WKWebExtensionTab)? { self }
    func window(for context: WKWebExtensionContext) -> (any WKWebExtensionWindow)? { self }
    func webView(for context: WKWebExtensionContext) -> WKWebView? { page }
}

@main
struct WebKitSmoke {
    @MainActor
    static func check(_ view: WKWebView, _ condition: String) async throws {
        for _ in 0..<100 {
            if (try? await view.evaluateJavaScript(condition)) as? Bool == true { return }
            try await Task.sleep(for: .milliseconds(50))
        }
        throw NSError(domain: "WebKitSmoke", code: 1, userInfo: [
            NSLocalizedDescriptionKey: "Timed out on \(view.url?.absoluteString ?? "blank") checking \(condition)"
        ])
    }

    @MainActor
    static func checkHidden(_ page: WKWebView, _ ids: [Int]) async throws {
        try await check(page, """
            Array.from(document.querySelectorAll('article'))
              .filter(card => getComputedStyle(card).display === 'none')
              .map(card => card.id.slice(7)).join(',') === '\(ids.map(String.init).joined(separator: ","))'
            """)
    }

    @MainActor
    static func testBackup(_ settings: WKWebView, page: WKWebView, supportsMultiplePhrases: Bool) async throws {
        // Exercise the extension's handlers in memory without a download or a file picker.
        _ = try await settings.callAsyncJavaScript(#"""
            const field = id => document.getElementById(id);
            const assert = (ok, message) => { if (!ok) throw new Error(message); };
            const original = (await browser.storage.local.get('config')).config;
            const expected = multiple ? 'TCL\nHisense\n1,5 l' : 'TCL';
            assert(original.titles === expected, 'Unexpected stored phrases');
            const click = HTMLAnchorElement.prototype.click;
            let fileURL;
            try {
                HTMLAnchorElement.prototype.click = function () {
                    assert(this.download === 'pepperfilter.json', 'Wrong download name');
                    fileURL = this.href;
                };
                await field('backup').onclick();
            } finally {
                HTMLAnchorElement.prototype.click = click;
            }
            assert(fileURL?.startsWith('blob:'), 'No JSON download');
            const exported = await (await fetch(fileURL)).text();
            assert(JSON.parse(exported).titles === original.titles, 'Missing exported phrases');

            window.readBackup = async (json, accept) => {
                const files = new DataTransfer();
                files.items.add(new File([json], 'pepperfilter.json', {type: 'application/json'}));
                field('file').files = files.files;
                const confirm = window.confirm;
                let prompted = false;
                try {
                    window.confirm = () => { prompted = true; return accept; };
                    await field('file').onchange();
                } finally {
                    window.confirm = confirm;
                }
                assert(prompted === (accept !== null), 'Unexpected confirmation state');
                const failed = field('status').dataset.error === 'true';
                assert(failed === (accept === null), 'Unexpected JSON import result');
                return (await browser.storage.local.get('config')).config;
            };
            window.exportedBackup = exported;
            const legacy = JSON.stringify({
                stores: '', users: '', titles: 'Samsung, Xiaomi\nTCL\nHisense\n1,5 l', keep: 'TCL, Hisense'
            });
            for (const [data, response] of [[legacy, false], ['{', null], ['{}', null]]) {
                const current = await readBackup(data, response);
                assert(current.titles === original.titles && field('titles').value === original.titles,
                       'Cancelled or invalid import overwrote settings');
            }
            const imported = await readBackup(legacy, true);
            for (const id of ['titles', 'keep']) {
                assert(imported[id] === JSON.parse(legacy)[id] && field(id).value === imported[id],
                       'Changed literal commas in ' + id);
            }
            """#, arguments: ["multiple": supportsMultiplePhrases], in: nil, contentWorld: .page)
        // The literal "Samsung, Xiaomi" must not hide the single-brand offer.
        try await checkHidden(page, [1001, 1002, 1003, 1006])
        if supportsMultiplePhrases {
            _ = try await settings.callAsyncJavaScript(#"""
                const split = async (id, accept, expected) => {
                    const confirm = window.confirm;
                    let prompted = false;
                    try {
                        window.confirm = () => { prompted = true; return accept; };
                        await document.getElementById('split-' + id).onclick();
                    } finally {
                        window.confirm = confirm;
                    }
                    const saved = (await browser.storage.local.get('config')).config[id];
                    const phrases = saved.split('\n').map(line => line.trim()).join('\n');
                    if (!prompted || phrases !== expected || document.getElementById(id).value !== saved)
                        throw new Error('Incorrect split of ' + id);
                };
                await split('keep', false, 'TCL, Hisense');
                await split('keep', true, 'TCL\nHisense');
                await split('titles', true, 'Samsung\nXiaomi\nTCL\nHisense\n1,5 l');
                """#, arguments: [:], in: nil, contentWorld: .page)
            try await checkHidden(page, [1003, 1005, 1006])
        }
        _ = try await settings.callAsyncJavaScript(#"""
            const restored = await readBackup(exportedBackup, true);
            for (const [key, value] of Object.entries(JSON.parse(exportedBackup))) {
                if (restored[key] !== value) throw new Error('Restore mismatch: ' + key);
            }
            """#, arguments: [:], in: nil, contentWorld: .page)
        try await checkHidden(page, supportsMultiplePhrases ? [1001, 1002, 1003] : [1001])
        print("JSON export, restore, cancelled and invalid imports, literal commas and exceptions passed")
    }

    @MainActor
    static func testProfileTabs(_ first: WKWebView, context: WKWebExtensionContext) async throws {
        // The previous check saved "Test". Add two distinguishable profiles after it.
        _ = try await first.callAsyncJavaScript("""
            const field = id => document.getElementById(id);
            for (const name of ["Praca", "Weekend"]) {
                field("name").value = name;
                field("titles").value = name;
                await field("snapshot").onclick();
            }
            """, arguments: [:], in: nil, contentWorld: .page)
        let second = WKWebView(frame: first.frame, configuration: context.webViewConfiguration!)
        second.load(URLRequest(url: context.optionsPageURL!))
        try await check(second, "document.getElementById('profiles')?.options.length === 3")
        _ = try await second.evaluateJavaScript("document.getElementById('profiles').selectedIndex = 1")
        _ = try await first.callAsyncJavaScript("""
            const confirm = window.confirm;
            try {
                window.confirm = () => true;
                document.getElementById("profiles").selectedIndex = 0;
                await document.getElementById("remove").onclick();
            } finally { window.confirm = confirm; }
            """, arguments: [:], in: nil, contentWorld: .page)
        try await check(second, """
            document.getElementById("profiles").options.length === 2 &&
            document.getElementById("profiles").selectedOptions[0]?.text === "Praca"
            """)
        _ = try await second.callAsyncJavaScript("""
            const confirm = window.confirm;
            try {
                window.confirm = () => true;
                await document.getElementById("restore").onclick();
                const { config } = await browser.storage.local.get("config");
                if (config.titles !== "Praca") throw Error("Wrong profile applied");
                await document.getElementById("remove").onclick();
                const { profiles } = await browser.storage.local.get("profiles");
                if (profiles.length !== 1 || profiles[0].name !== "Weekend")
                    throw Error("Wrong profile removed");
            } finally { window.confirm = confirm; }
            """, arguments: [:], in: nil, contentWorld: .page)
        print("Profile selection, restore and delete across two settings pages passed")
    }

    @MainActor
    static func run() async throws {
        let reinject = CommandLine.arguments.count == 3 && CommandLine.arguments[2] == "--reinject"
        guard CommandLine.arguments.count == 2 || reinject else {
            print("Usage: pepperfilter-webkit <safari.zip> [--reinject]")
            exit(2)
        }
        _ = NSApplication.shared
        WKWebExtension.MatchPattern.registerCustomURLScheme("safari-web-extension")
        let archive = URL(fileURLWithPath: CommandLine.arguments[1]).absoluteURL
        let ext = try await WKWebExtension(resourceBaseURL: archive)
        let context = WKWebExtensionContext(for: ext)
        let controller = WKWebExtensionController(configuration: .nonPersistent())
        let fixture = Fixture(controller: controller)
        context.hasAccessToPrivateData = true
        context.baseURL = URL(string: "safari-web-extension://local/")!
        for permission in ext.requestedPermissions { context.setPermissionStatus(.grantedExplicitly, for: permission) }
        for pattern in ext.requestedPermissionMatchPatterns {
            context.setPermissionStatus(reinject ? .deniedExplicitly : .grantedExplicitly, for: pattern)
        }
        try controller.load(context)
        defer { try? controller.unload(context) }
        try await context.loadBackgroundContent()
        precondition(ext.errors.isEmpty && !ext.hasPersistentBackgroundContent)
        let url = URL(string: "https://www.pepper.pl/search?q=telewizor")!
        precondition(context.hasInjectedContent(for: url))
        precondition(context.hasInjectedContent(for: URL(string: "https://pepper.pl/")!))
        precondition(!context.hasInjectedContent(for: URL(string: "https://example.com/")!))
        let supportsMultiplePhrases = ext.version != "2.1.7"  // The archived release only accepts one phrase.
        print("Manifest and background loaded for \(ext.version ?? "unknown")")
        let page = fixture.page
        let titles = ["Telewizor TCL", "Telewizor Hisense", "Woda 1,5 l", "Woda 5 l",
                      "Telewizor Samsung", "Samsung, Xiaomi"]
        let cards = titles.enumerated().map { index, title in
            let id = 1001 + index
            return """
                <article class="thread" id="thread_\(id)"><a class="thread-title"
                    href="/promocje/test-\(id)">\(title)</a></article>
                """
        }
        page.loadHTMLString("<!doctype html>" + cards.joined(), baseURL: url)
        let popup = WKWebView(frame: CGRect(x: 0, y: 0, width: 376, height: 600), configuration: context.webViewConfiguration!)
        let panelURL = context.baseURL.appendingPathComponent("panel.html")
        if reinject {
            try await check(page, "document.querySelectorAll('article').length === 6 && !document.querySelector('.pepperfilter-actions')")
            popup.load(URLRequest(url: panelURL))
            try await check(popup, """
                document.getElementById('stats').textContent === 'Brak dostępu do Pepper.pl' &&
                document.getElementById('pageHint').textContent.includes('Edytuj witryny') &&
                !document.getElementById('checkPage').hidden
                """)
            for pattern in ext.requestedPermissionMatchPatterns {
                context.setPermissionStatus(.grantedExplicitly, for: pattern)
            }
            page.loadHTMLString("<!doctype html>" + cards.joined(), baseURL: url)
        }
        try await check(page, "document.querySelectorAll('.pepperfilter-actions').length === 6")
        if reinject {
            _ = try await popup.evaluateJavaScript("document.getElementById('checkPage').click()")
            try await check(popup, "document.getElementById('pageHint').hidden && document.getElementById('checkPage').hidden")
            print("Denied website access, granted access and retried")
        } else {
            popup.load(URLRequest(url: panelURL))
        }
        try await check(popup, "document.getElementById('stats').textContent.includes('0 z 6')")
        // Archived releases can still run the original smoke test without this option.
        if reinject {
            _ = try await popup.callAsyncJavaScript(#"""
                const errors = [];
                const record = event => errors.push(event.message);
                const load = src => new Promise((resolve, reject) => {
                    const script = document.createElement('script');
                    script.src = src;
                    script.onload = () => resolve();
                    script.onerror = () => reject(new Error(src));
                    document.body.append(script);
                });
                const form = document.getElementById('phrase');
                const submit = form.onsubmit;
                window.addEventListener('error', record);
                try {
                    await load('engine.js');
                    await load('panel.js');
                } finally {
                    window.removeEventListener('error', record);
                }
                if (errors.length) throw new Error(errors.join(', '));
                if (!submit || form.onsubmit !== submit) throw new Error('Popup initialized twice');
                """#, arguments: [:], in: nil, contentWorld: .page)
            print("Repeated popup injection passed")
        }
        func submit(_ value: String) async throws {
            _ = try await popup.callAsyncJavaScript("""
                document.getElementById('term').value = value;
                document.querySelector('#phrase button').click();
                """, arguments: ["value": value], in: nil, contentWorld: .page)
            try await check(popup, "document.getElementById('term').value === ''")
        }
        try await submit(supportsMultiplePhrases ? "TCL, Hisense, 1,5 l" : "TCL")
        try await checkHidden(page, supportsMultiplePhrases ? [1001, 1002, 1003] : [1001])
        try await check(popup, "document.getElementById('stats').textContent.includes('\(supportsMultiplePhrases ? 3 : 1) z 6')")
        if supportsMultiplePhrases {
            try await check(popup, #"document.getElementById('titles').value === 'TCL\nHisense\n1,5 l'"#)
            if reinject {
                try await check(popup, """
                    document.getElementById('reasonBox').open &&
                    document.querySelectorAll('#reasons .dealRow button').length === 3 &&
                    document.querySelector('#reasons strong').textContent.includes('TCL') &&
                    document.documentElement.scrollWidth <= innerWidth &&
                    document.getElementById('reasons').scrollWidth <= document.getElementById('reasons').clientWidth
                    """)
                popup.setFrameSize(NSSize(width: 248, height: 600))
                try await check(popup, """
                    innerWidth === 248 && document.documentElement.scrollWidth <= innerWidth &&
                    document.querySelector('#switch span').getBoundingClientRect().right <= innerWidth - 8
                    """)
                popup.setFrameSize(NSSize(width: 376, height: 600))
                try await check(popup, "innerWidth === 376")
            }
            print("Panel stored exactly three phrases including 1,5 l")
        }
        _ = try await popup.evaluateJavaScript("document.getElementById('options').click()")
        for _ in 0..<100 where fixture.settings == nil {
            try await Task.sleep(for: .milliseconds(50))
        }
        guard let settings = fixture.settings else {
            throw NSError(domain: "WebKitSmoke", code: 2, userInfo: [
                NSLocalizedDescriptionKey: "The toolbar did not open settings"
            ])
        }
        try await check(settings, "document.getElementById('file')?.onchange != null && document.getElementById('sync').hidden")
        try await testBackup(settings, page: page, supportsMultiplePhrases: supportsMultiplePhrases)
        if supportsMultiplePhrases {
            try await submit("tcl, ,\n Samsung\nSAMSUNG,")
            try await check(settings, #"document.getElementById('titles').value === 'TCL\nHisense\n1,5 l\nSamsung'"#)
            try await checkHidden(page, [1001, 1002, 1003, 1005, 1006])
        }
        var sections = ["lists", "limits", "advanced", "preferences", "profilesPage"]
        if reinject {
            sections.append("topicsPage")
            try await check(settings, "document.getElementById('preview').hidden")
            settings.frame.size.width = 1100
            _ = try await settings.evaluateJavaScript("document.getElementById('showPreview').click()")
            try await check(settings, """
                innerWidth === 1100 && document.documentElement.scrollWidth <= innerWidth &&
                document.querySelectorAll('#preview li').length === 6 &&
                document.querySelector('#preview ul').scrollHeight <= document.querySelector('#preview ul').clientHeight &&
                document.querySelector('#preview li:first-child .filtered')?.textContent.includes('TCL') &&
                document.querySelector('#preview').getBoundingClientRect().left >=
                    document.querySelector('.pages').getBoundingClientRect().right
                """)
            settings.frame.size.width = 375
            try await check(settings, "innerWidth === 375 && document.documentElement.scrollWidth <= innerWidth")
            _ = try await settings.evaluateJavaScript("document.getElementById('showPreview').click()")
        }
        for section in sections {
            _ = try await settings.evaluateJavaScript("document.querySelector('[data-section=\(section)]').click()")
            try await check(settings, "!document.getElementById('\(section)').hidden && document.documentElement.scrollWidth <= innerWidth")
        }
        _ = try await settings.evaluateJavaScript("document.getElementById('name').value = 'Test'; document.getElementById('snapshot').click()")
        try await check(settings, "document.getElementById('profiles').options[0]?.text === 'Test'")
        _ = try await settings.evaluateJavaScript("document.getElementById('active').click()")
        try await checkHidden(page, [])
        _ = try await settings.evaluateJavaScript("document.getElementById('active').click()")
        try await checkHidden(page, supportsMultiplePhrases ? [1001, 1002, 1003, 1005, 1006] : [1001])
        // The extra card arrives after the filters are active (infinite scroll).
        _ = try await page.evaluateJavaScript("""
            document.body.insertAdjacentHTML('beforeend',
                '<article class="thread" id="thread_1007"><a class="thread-title" href="/promocje/test-1007">TCL Mini LED</a></article>')
            """)
        try await check(page, "document.getElementById('thread_1007')?.style.display === 'none'")
        _ = try await settings.evaluateJavaScript("document.getElementById('active').click()")
        try await checkHidden(page, [])
        try await check(page, "document.querySelectorAll('article').length === 7 && !document.querySelector('.pepperfilter-actions')")
        _ = try await settings.callAsyncJavaScript("""
            const confirm = window.confirm;
            try {
                window.confirm = () => true;
                await document.getElementById('restore').onclick();
            } finally {
                window.confirm = confirm;
            }
            """, arguments: [:], in: nil, contentWorld: .page)
        try await checkHidden(page, supportsMultiplePhrases ? [1001, 1002, 1003, 1005, 1006, 1007] : [1001, 1007])
        print("Settings, layout, pause, dynamic offers and profile restore passed")
        if reinject { try await testProfileTabs(settings, context: context) }
    }

    static func main() async {
        do { try await run() }
        catch {
            print(error as NSError)
            exit(1)
        }
    }
}
