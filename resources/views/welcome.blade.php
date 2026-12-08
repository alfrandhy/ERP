<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>PT Sabatani Global Solusindo - Engineering & Construction</title>
    <meta name="description" content="Solusi engineering, konstruksi mekanikal elektrikal, dan fabrikasi stainless steel untuk industri di Indonesia.">
    <link rel="shortcut icon" href="{{ asset('media/cropped-Fav-Icon-Sabat-Tani-270x270.png') }}" type="image/x-icon">
    <link rel="stylesheet" href="{{ asset('css/sabatani.css') }}">
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
    <nav>
        <div class="container nav-wrapper">
            <div class="logo">
                <img height="50" width="130" src="{{ asset('media/logo-SGS-1.png') }}" alt="PT Sabatani Global Solusindo">
            </div>
            <ul class="nav-links">
                <li><a href="#home">Beranda</a></li>
                <li><a href="#about">Tentang Kami</a></li>
                <li><a href="#services">Layanan</a></li>
                <li><a href="#contact">Kontak</a></li>
                <!-- <li><a href="{{ route('attendance.create') }}" class="btn-login btn-attendance">Absensi</a></li> -->
                @auth
                    <li><a href="{{ route('dashboard') }}" class="btn-login">ERP Dashboard</a></li>
                @else
                    <li><a href="{{ route('login') }}" class="btn-login">ERP Login</a></li>
                @endauth
            </ul>
        </div>
    </nav>

    <header id="home" class="hero">
        <div class="container">
            <div class="hero-content">
                <h1>Professional Engineering & Construction Solution</h1>
                <p>Menghadirkan solusi fabrikasi stainless steel dan sistem mekanikal elektrikal terbaik untuk berbagai industri di Indonesia.</p>
                <div class="hero-btns">
                    <a href="#services" class="btn-main">Layanan Kami</a>
                    <a href="#contact" class="btn-outline">Hubungi Kami</a>
                </div>
            </div>
        </div>
    </header>

    <section id="about" class="about">
        <div class="container">
            <div class="section-title">
                <h2>Tentang Kami</h2>
                <div class="underline"></div>
            </div>
            <div class="about-grid">
                <div class="about-text">
                    <p>PT Sabatani Global Solusindo adalah perusahaan layanan penuh di bidang teknik (engineering), serta konstruksi mekanikal & elektrikal untuk industri umum.</p>
                    <p>Kami memiliki spesialisasi dalam pembuatan tangki reaktor, bejana tekan (pressure vessel), sistem perpipaan, hingga proyek turn-key untuk industri Kimia, Makanan & Minuman, dan Farmasi.</p>
                </div>
                <div class="about-stats">
                    <div class="stat-item"><strong>Kualitas</strong><br>Standar Tinggi</div>
                    <div class="stat-item"><strong>Tim</strong><br>Profesional</div>
                    <div class="stat-item"><strong>Harga</strong><br>Kompetitif</div>
                </div>
            </div>
        </div>
    </section>

    <section id="services" class="services">
        <div class="container">
            <div class="section-title">
                <h2>Layanan Utama</h2>
                <div class="underline"></div>
            </div>
            <div class="services-grid">
                <div class="service-card">
                    <i class="fas fa-tools"></i>
                    <h3>Fabrication</h3>
                    <p>Fabrikasi material Stainless Steel & Carbon Steel dengan kualitas inspeksi QC yang ketat.</p>
                </div>
                <div class="service-card">
                    <i class="fas fa-industry"></i>
                    <h3>Process Plant</h3>
                    <p>Desain dan pembangunan pabrik kimia, cat, tinta, hingga industri makanan (GMP Standard).</p>
                </div>
                <div class="service-card">
                    <i class="fas fa-fan"></i>
                    <h3>HVAC System</h3>
                    <p>Solusi lengkap desain dan instalasi sistem tata udara untuk lingkungan industri kompleks.</p>
                </div>
                <div class="service-card">
                    <i class="fas fa-bolt"></i>
                    <h3>M&amp;E Installation</h3>
                    <p>Instalasi mekanikal dan elektrikal yang didukung oleh personel lapangan berpengalaman.</p>
                </div>
            </div>
        </div>
    </section>

    <section id="contact" class="contact">
        <div class="container">
            <div class="contact-box">
                <h2>Siap Memulai Proyek Anda?</h2>
                <p class="contact-subtitle">
                    Hubungi tim pemasaran kami untuk konsultasi teknis lebih lanjut.<br>
                    <i class="fas fa-envelope"></i>
                    <a href="mailto:marketing@sabatani.co.id">marketing@sabatani.co.id</a>
                </p>
                <div class="contact-details">
                    <div class="contact-item">
                        <h3>Head Office - Jakarta</h3>
                        <p><i class="fas fa-map-marker-alt"></i> Jakarta Barat - Jakarta, Indonesia</p>
                        <p>Ciputra Tower 3, Unit 2005<br>Jl. Lingkar Luar Barat Blok A No.1, Rawa Buaya Cengkareng, Jakarta Barat 11740 DKI Jakarta</p>
                        <p><i class="fas fa-phone"></i> <a href="tel:+622139718889">+62 21 3971-8889</a></p>
                    </div>
                    <div class="contact-item">
                        <h3>Engineering &amp; Project Office - Bekasi</h3>
                        <p><i class="fas fa-map-marker-alt"></i> Harapan Indah - Bekasi, Indonesia</p>
                        <p>Sentra Niaga 5 Harapan Indah<br>Blok SN.5-2/10, Pusaka Rakyat Tarumajaya, Bekasi 17214</p>
                        <p><i class="fas fa-phone"></i> <a href="tel:+622188895732">+62 21 8889-5732</a></p>
                    </div>
                    <div class="contact-item">
                        <h3>Workshop - Cikarang</h3>
                        <p><i class="fas fa-map-marker-alt"></i> Cikarang - Bekasi, Indonesia</p>
                        <p>Jl. Kalenderwak Panjang No.9 RT03, RW.02, Karangsari, Kec. Cikarang Tim., Kabupaten Bekasi, Jawa Barat 17530</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <footer>
        <div class="container">
            <p>&copy; <span id="year"></span> PT Sabatani Global Solusindo. All Rights Reserved.</p>
        </div>
    </footer>

    <button onclick="topFunction()" id="topBtn" title="Kembali ke atas">&uarr;</button>

    <script>
        document.getElementById("year").textContent = new Date().getFullYear();
        const topButton = document.getElementById("topBtn");
        window.onscroll = function () {
            topButton.style.display = (document.documentElement.scrollTop > 20) ? "block" : "none";
        };
        function topFunction() {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }
    </script>
</body>
</html>
