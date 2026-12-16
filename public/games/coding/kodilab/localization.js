const ui = GameI18n.create({
    tr: {
        repeat: 'Tekrarla', times: 'kez', inside: 'içine blok koy', drop: 'Yön bloğunu buraya bırak',
        remove: 'Sil', removeBlock: 'Bloğu Sil', up: 'Yukarı', down: 'Aşağı', right: 'Sağa', left: 'Sola',
        completed: (done, total) => `Tamamlanan: ${done} / ${total} Bölüm`,
        emptyTitle: 'Komut Dizisi Boş!',
        emptyRun: "Kodi'yi hareket ettirmek için önce 'Komut Blokları' bölümünden blok eklemelisin.",
        emptyStep: 'Adım atmak için önce çalışma alanına blok ekle.',
        missedTitle: 'Ödüle Ulaşılamadı!', missed: 'Tüm komutlar bitti ama Kodi henüz Altın Elmas ödülüne varamadı. Eksik adımları ekle!',
        wallTitle: 'Duvara Çarptın!', wall: 'Koyu lacivert duvarlardan geçemezsin! Yalnızca beyaz yol karelerinde ilerlemelisin.',
        hazardTitle: 'Kırmızı Tehlike Tuzağı!', hazard: 'Kırmızı uyarı karesine bastın! Tuzakların etrafından dolaşarak Altın Elmasa ulaş.',
        excessTitle: 'Hedefe Ulaştın Ama Fazla Blok Kullandın!', excess: 'Altın Elması aldın ancak daha az blok kullanarak daha temiz bir algoritma yazabilirsin.',
        perfectTitle: 'Mükemmel Algoritma!', perfect: n => `Harika iş çıkardın! Tam olarak ideal blok sayısıyla (${n} blok) Altın Elmas ödülünü topladın!`,
        retry: 'Tekrar Oyna', next: 'Sonraki Bölüm →', restart: 'Baştan Başla ↻',
        blocks: n => `${n} Blok`, fix: 'Fazla Blokları Düzelt (3 Yıldız İçin)',
        nextTwo: '2 Yıldızla Sonraki Bölüme Geç →', finish: 'Bitir', tryAgain: 'Tekrar Dene',
        codeTitle: '// KodiLab Algoritma Kodu:', codeEmpty: '// Henüz komut bloğu eklenmedi.',
        loopEmpty: '  // Döngü içi boş', copied: 'Kopyalandı ✓', copy: 'Kodu Kopyala'
    },
    en: {
        repeat: 'Repeat', times: 'times', inside: 'put blocks inside', drop: 'Drop a direction block here',
        remove: 'Delete', removeBlock: 'Delete block', up: 'Up', down: 'Down', right: 'Right', left: 'Left',
        completed: (done, total) => `Completed: ${done} / ${total} levels`,
        emptyTitle: 'No Commands!',
        emptyRun: 'Add blocks from Command Blocks before moving Kodi.',
        emptyStep: 'Add blocks to the workspace before stepping.',
        missedTitle: 'Reward Not Reached!', missed: 'All commands have finished, but Kodi has not reached the Golden Diamond. Add the missing steps!',
        wallTitle: 'You Hit a Wall!', wall: 'You cannot go through dark walls! Move only on white path squares.',
        hazardTitle: 'Red Danger Trap!', hazard: 'You stepped on a red warning square! Go around the traps to reach the Golden Diamond.',
        excessTitle: 'Goal Reached, But Too Many Blocks!', excess: 'You collected the Golden Diamond, but you can make a cleaner algorithm with fewer blocks.',
        perfectTitle: 'Perfect Algorithm!', perfect: n => `Great work! You collected the Golden Diamond with the ideal number of blocks (${n})!`,
        retry: 'Play Again', next: 'Next Level →', restart: 'Start Over ↻',
        blocks: n => `${n} blocks`, fix: 'Fix Extra Blocks (for 3 Stars)',
        nextTwo: 'Continue With 2 Stars →', finish: 'Finish', tryAgain: 'Try Again',
        codeTitle: '// KodiLab Algorithm Code:', codeEmpty: '// No command blocks added yet.',
        loopEmpty: '  // Loop is empty', copied: 'Copied ✓', copy: 'Copy Code'
    }
});

if (GameI18n.language === 'en') {
    document.title = 'KodiLab: Algorithm Adventure';
    const labels = {
        '#btn-run span': 'Run', '#btn-reset span': 'Reset', '#btn-step span': 'Step',
        '#block-counter-box > span:first-child': 'Blocks:', '#excess-badge': 'Extra!',
        '[onmouseenter*="highlight-path"] span:last-child': 'Path',
        '[onmouseenter*="highlight-wall"] span:last-child': 'Wall',
        '[onmouseenter*="highlight-hazard"] span:last-child': 'Danger',
        '[onmouseenter*="highlight-reward"] span:last-child': 'Reward',
        '#toolbox-panel > div:first-child span:last-child': 'Command Blocks',
        '#toolbox-delete-overlay p:first-of-type': 'Drop here to delete 🗑️',
        '#toolbox-delete-overlay p:last-of-type': 'Remove the block from the workspace',
        '#toolbox-panel > div:last-child': 'Click or drag right to add; drag left to delete.',
        '[onclick="openCodeModal()"] span': 'Show Code',
        '.when-run-block span': '🚩 When Mission Starts',
        '#excess-comparison-box > div > div:first-child span:first-child': 'You Used',
        '#excess-comparison-box > div > div:last-child span:first-child': 'Ideal Target',
        '#code-modal h3': 'Kodi Algorithm Code',
        '#code-modal p': 'The programming-language equivalent of your blocks:',
        '#copy-code-btn': 'Copy Code',
        '#copy-code-btn + button': 'Close',
        '#level-map-modal h3 span:last-child': 'Levels (1 – 50)',
        '[onclick="resetAllProgress()"]': 'Reset Progress',
        '#level-map-modal .grid.grid-cols-2 > div:nth-child(1)': '1–8: Basic Steps',
        '#level-map-modal .grid.grid-cols-2 > div:nth-child(2)': '9–16: Walls and Danger',
        '#level-map-modal .grid.grid-cols-2 > div:nth-child(3)': '17–30: 🔄 Repeat Loop',
        '#level-map-modal .grid.grid-cols-2 > div:nth-child(4)': '31–50: Master & Debugging'
    };
    for (const [selector, value] of Object.entries(labels)) {
        document.querySelector(selector).textContent = value;
    }
    document.querySelector('[onclick="openLevelMapModal()"] span:last-child').firstChild.textContent = 'Levels (';
    document.querySelector('[onmouseenter*="highlight-path"]').parentElement.previousElementSibling.textContent = 'Map Guide (hover to highlight)';
    document.getElementById('instruction-text').previousElementSibling.textContent = 'Mission Instructions';
    document.querySelector('#workspace-area').previousElementSibling.querySelector('div span:last-child').textContent = 'Algorithm Workspace';
    document.getElementById('btn-prev-lvl').title = 'Previous Level';
    document.getElementById('btn-next-lvl').title = 'Next Level';
    document.querySelector('[onclick="openLevelMapModal()"]').title = 'View All 50 Levels';
    document.getElementById('sound-toggle').title = 'Toggle Sound';
    document.getElementById('trash-can').title = 'Drag a block here to delete it, or click to clear all';
}
