/* ========================================================
   SCRIPT UTAMA - TIKTOK DOWNLOADER 
   Dilengkapi: API TikWM, Auto-Download, Iklan HD, & Custom Filename
   ======================================================== */

// ==========================================
// 1. FUNGSI UTILITAS (TEMPEL LINK & FORMAT ANGKA)
// ==========================================
async function pasteUrl() {
    try {
        const text = await navigator.clipboard.readText();
        document.getElementById('tiktokUrl').value = text;
    } catch (err) {
        alert('Gagal menempelkan teks. Pastikan Anda memberikan izin akses papan klip (clipboard) pada browser.');
    }
}

function formatAngka(num) {
    if (!num) return '0';
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num;
}

// ==========================================
// 2. FUNGSI PENCARIAN & TAMPILAN HASIL (API)
// ==========================================
async function fetchVideo() {
    const urlInput = document.getElementById('tiktokUrl').value;
    const btnDownload = document.getElementById('downloadBtn');
    const hasilContainer = document.getElementById('hasilContainer');
    const hasilSection = document.getElementById('hasil-section');

    if (!urlInput) {
        alert("Silakan masukkan tautan video TikTok terlebih dahulu!");
        return;
    }

    const originalBtnText = btnDownload.innerHTML;
    btnDownload.innerHTML = '<span class="spinner-border spinner-border-sm align-middle me-1" role="status" aria-hidden="true"></span> <span class="align-middle">Proses</span>';
    btnDownload.disabled = true;
    
    if(hasilSection) hasilSection.style.display = 'none';
    if(hasilContainer) hasilContainer.innerHTML = ''; 

    try {
        const apiUrl = 'https://www.tikwm.com/api/?url=' + encodeURIComponent(urlInput) + '&hd=1';
        const response = await fetch(apiUrl);
        const apiResult = await response.json();

        if (apiResult.code === 0) {
            const data = apiResult.data; 
            const linkVideoHD = data.hdplay ? data.hdplay : data.play;

            // PERUBAHAN: Menambahkan data-username dan data-dlcount ke setiap tombol
            hasilContainer.innerHTML = `
            <div class="card border-0 shadow rounded-4 overflow-hidden text-start mx-auto">
                <div class="row g-0 flex-column flex-md-row">
                    
                    <!-- KIRI/ATAS: Pemutar Video Interaktif (Bisa Diputar) -->
                    <div class="col-12 col-md-5 bg-dark position-relative d-flex align-items-center justify-content-center overflow-hidden thumbnail-container p-0">
                        <video src="${data.play}" poster="${data.cover}" controls class="w-100 h-100" style="object-fit: cover; min-height: 350px; max-height: 450px;"></video>
                    </div>
                    
                    <!-- KANAN/BAWAH: Detail Profil & Tombol -->
                    <div class="col-12 col-md-7 p-4 p-md-5 bg-white">
                        
                        <!-- Profil -->
                        <div class="d-flex align-items-center mb-3 pb-3 border-bottom">
                            <img src="${data.author.avatar}" alt="Profile" class="rounded-circle me-3 shadow-sm border border-2 border-primary" style="width: 55px; height: 55px; object-fit: cover;">
                            <div class="overflow-hidden">
                                <h5 class="mb-0 fw-bold text-dark text-truncate">@${data.author.unique_id}</h5>
                                <p class="mb-0 text-muted small text-truncate">${data.author.nickname}</p>
                            </div>
                        </div>

                        <!-- Caption -->
                        <p class="text-secondary mb-4" style="font-size: 0.95rem; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;">
                            ${data.title}
                        </p>

                        <!-- Statistik -->
                        <div class="row text-center mb-4 g-2">
                            <div class="col-3">
                                <i class="bi bi-heart-fill text-danger fs-5 mb-1 d-block shadow-sm-icon"></i>
                                <span class="fw-bold text-dark small">${formatAngka(data.digg_count)}</span>
                            </div>
                            <div class="col-3">
                                <i class="bi bi-chat-dots-fill text-primary fs-5 mb-1 d-block shadow-sm-icon"></i>
                                <span class="fw-bold text-dark small">${formatAngka(data.comment_count)}</span>
                            </div>
                            <div class="col-3">
                                <i class="bi bi-bookmark-fill text-warning fs-5 mb-1 d-block shadow-sm-icon"></i>
                                <span class="fw-bold text-dark small">${formatAngka(data.download_count)}</span>
                            </div>
                            <div class="col-3">
                                <i class="bi bi-share-fill text-success fs-5 mb-1 d-block shadow-sm-icon"></i>
                                <span class="fw-bold text-dark small">${formatAngka(data.share_count)}</span>
                            </div>
                        </div>

                        <!-- Tombol Unduh -->
                        <div class="d-grid gap-2">
                            <a href="${linkVideoHD}" id="btnHd" class="btn btn-primary rounded-pill fw-bold btn-download py-2 text-truncate" data-username="${data.author.unique_id}" data-dlcount="${data.download_count}">
                                <i class="bi bi-cloud-arrow-down-fill me-1"></i> Unduh Tanpa Watermark HD
                            </a>
                            <a href="${data.play}" class="btn btn-danger rounded-pill fw-bold btn-download py-2 text-truncate" data-username="${data.author.unique_id}" data-dlcount="${data.download_count}">
                                <i class="bi bi-download me-1"></i> Tanpa Watermark
                            </a>
                            <a href="${data.wmplay}" class="btn btn-outline-secondary rounded-pill fw-bold btn-download py-2 text-truncate" data-username="${data.author.unique_id}" data-dlcount="${data.download_count}">
                                <i class="bi bi-water me-1"></i> Dengan Watermark
                            </a>
                            <a href="${data.music}" class="btn btn-dark rounded-pill fw-bold btn-download py-2 text-truncate" data-username="${data.author.unique_id}" data-dlcount="${data.download_count}">
                                <i class="bi bi-music-note-beamed me-1"></i> Unduh MP3
                            </a>
                        </div>
                    </div>
                </div>
            </div>
            `;

            hasilSection.style.display = 'block';
            hasilSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

        } else {
            alert("Gagal menemukan video. Pastikan tautan benar dan akun tersebut tidak dikunci (Private).");
        }

    } catch (error) {
        console.error("Error API:", error);
        alert("Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.");
    } finally {
        btnDownload.innerHTML = originalBtnText;
        btnDownload.disabled = false;
    }
}

// ==========================================
// 3. SISTEM UNDUHAN OTOMATIS & IKLAN HD
// ==========================================
const adModal = document.getElementById('adModal');
const closeAdBtn = document.getElementById('closeAdBtn');

let downloadTargetUrl = ''; 
let downloadUsername = ''; 
let downloadCountVal = '';
let timerInterval; 

// Fungsi Utama Unduhan (Menerima parameter tambahan: username dan jumlah unduh)
async function forceDownload(url, btnElement, username, dlCount) {
    const originalText = btnElement.innerHTML;
    
    if (url.startsWith('http://')) {
        url = url.replace('http://', 'https://');
    }

    try {
        btnElement.innerHTML = '<span class="spinner-border spinner-border-sm align-middle me-1" role="status" aria-hidden="true"></span> <span class="align-middle">Proses</span>';
        btnElement.disabled = true;

        let response;
        try {
            response = await fetch(url);
            if (!response.ok) throw new Error("CORS diblokir");
        } catch (err) {
            console.log("Menggunakan proxy untuk bypass...");
            const proxyUrl = 'https://corsproxy.io/?' + encodeURIComponent(url);
            response = await fetch(proxyUrl);
            if (!response.ok) throw new Error("Proxy gagal");
        }

        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = blobUrl;
        
        // --- PERUBAHAN: FORMAT NAMA FILE BARU ---
        // Cek ekstensi file
        const isMp3 = url.includes('.mp3') || url.includes('music') || url.includes('audio');
        const fileExt = isMp3 ? '.mp3' : '.mp4';
        
        // Tetapkan nama file menjadi: PremTik @username_15000.mp4
        a.download = `PremTik @${username}_${dlCount}${fileExt}`;
        
        document.body.appendChild(a);
        a.click();
        
        setTimeout(() => {
            window.URL.revokeObjectURL(blobUrl);
            document.body.removeChild(a);
        }, 100);

    } catch (error) {
        alert("Mohon maaf, server sedang sibuk. Silakan coba klik unduh sekali lagi.");
        console.error("Error Download:", error);
    } finally {
        btnElement.innerHTML = originalText;
        btnElement.disabled = false;
    }
}

// Mencegat semua klik pada halaman
document.addEventListener('click', function(e) {
    const btn = e.target.closest('.btn-download');
    if (!btn) return; 

    e.preventDefault(); 
    
    const link = btn.getAttribute('href');
    if (!link || link === '#' || link === '') return;

    // Ambil data username dan jumlah unduh dari atribut tombol yang diklik
    const username = btn.getAttribute('data-username') || 'Tiktok';
    const dlCount = btn.getAttribute('data-dlcount') || '0';

    if (btn.id === 'btnHd') {
        // Simpan sementara untuk digunakan setelah iklan selesai
        downloadTargetUrl = link; 
        downloadUsername = username;
        downloadCountVal = dlCount;
        
        if(adModal) adModal.style.display = 'flex'; 

        let timeLeft = 5; 
        if(closeAdBtn) {
            closeAdBtn.disabled = true; 
            closeAdBtn.classList.replace('btn-primary', 'btn-secondary'); 
            closeAdBtn.innerHTML = `Tunggu <span id="adTimer">${timeLeft}</span> detik...`;
        }

        if (timerInterval) clearInterval(timerInterval);

        timerInterval = setInterval(() => {
            timeLeft--;
            const timerDisplay = document.getElementById('adTimer');
            if(timerDisplay) timerDisplay.innerText = timeLeft;

            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                if(closeAdBtn) {
                    closeAdBtn.disabled = false;
                    closeAdBtn.classList.replace('btn-secondary', 'btn-primary');
                    closeAdBtn.innerHTML = '<i class="bi bi-download me-1"></i> Mulai Unduh HD';
                }
            }
        }, 1000); 

    } else {
        // Tombol selain HD, kirimkan parameter username dan dlCount
        forceDownload(link, btn, username, dlCount); 
    }
});

// Aksi Tutup Iklan & Unduh HD
if (closeAdBtn) {
    closeAdBtn.addEventListener('click', function() {
        if(adModal) adModal.style.display = 'none'; 
        
        const btnHdOriginal = document.getElementById('btnHd');
        if (btnHdOriginal) {
            // Gunakan data username dan dlCount yang telah disimpan
            forceDownload(downloadTargetUrl, btnHdOriginal, downloadUsername, downloadCountVal);
        }
    });
}

/* =========================================
   ANIMASI COUNTER STATISTIK PENGGUNA
   ========================================= */
document.addEventListener("DOMContentLoaded", () => {
    const counters = document.querySelectorAll('.counter');
    let hasAnimated = false;

    function runCounters() {
        counters.forEach(counter => {
            const target = +counter.getAttribute('data-target');
            let count = 0;
            const speed = target / 40; // Kecepatan putaran angka

            function updateCount() {
                count += speed;
                if (count < target) {
                    // Format angka dengan titik ribuan gaya Indonesia (Contoh: 25.400)
                    counter.innerText = Math.floor(count).toLocaleString('id-ID');
                    setTimeout(updateCount, 35);
                } else {
                    counter.innerText = target.toLocaleString('id-ID') + '+';
                }
            }
            updateCount();
        });
    }

    // Memicu animasi secara otomatis hanya ketika pengguna menggulir (scroll) ke area statistik
    const statSection = document.getElementById('statistik');
    if (statSection) {
        const observer = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !hasAnimated) {
                    runCounters();
                    hasAnimated = true;
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.2 });

        observer.observe(statSection);
    }
});