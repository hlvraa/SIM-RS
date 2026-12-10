// Komponen bersama yang dipakai oleh halaman login dan area aplikasi.
function brandMarkup(context = 'default') {
    const compact = context === 'compact';
    return `
        <div class="brand ${compact ? 'brand-compact' : ''}">
            <span class="brand-logo-tile" aria-hidden="true">
                <img src="assets/simrs-logo.webp" alt="">
            </span>
            <span class="brand-copy">
                <strong>SIMRS</strong>
                <small>INSTALASI PEMELIHARAAN SARANA</small>
            </span>
        </div>`;
}

function iconText(symbol, label = '') {
    return `<span class="icon-text" aria-hidden="true">${symbol}</span>${label ? `<span>${label}</span>` : ''}`;
}
