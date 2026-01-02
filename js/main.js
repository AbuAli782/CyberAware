/**
 * Main UI Controller
 * Handles shared layout elements (Header/Footer) and global interactions.
 */

document.addEventListener('DOMContentLoaded', () => {
    injectHeader();
    injectFooter();
    setupMobileMenu();
    highlightActiveLink();
});

function injectHeader() {
    const isRoot = window.location.pathname.endsWith('index.html') || window.location.pathname.endsWith('/');
    const prefix = isRoot ? 'pages/' : '';
    const rootPrefix = isRoot ? '' : '../';

    const headerHTML = `
        <div class="container">
            <nav>
                <div class="logo">
                    <i class="fas fa-shield-alt text-gradient"></i>
                    <span>Cyber<span class="text-gradient">Aware</span></span>
                </div>
                <ul class="nav-links">
                    <li><a href="${rootPrefix}index.html">الرئيسية</a></li>
                    <li><a href="${prefix}map.html" style="color: var(--accent);"><i class="fas fa-globe-americas"></i> خريطة الهجمات</a></li>
                    <li><a href="${prefix}news.html" style="color: var(--danger);"><i class="fas fa-satellite-dish"></i> الأخبار</a></li>
                    <li><a href="${prefix}text-analysis.html">تحليل</a></li>
                    <li><a href="${prefix}media-verification.html">ميديا</a></li>
                    <li><a href="${prefix}link-analysis.html">روابط</a></li>
                    <li><a href="${prefix}breach.html">تسريب</a></li>
                    <li><a href="${prefix}tools.html">أدوات</a></li>
                    <li><a href="${prefix}quiz.html">أكاديمية</a></li>
                    <li><a href="${prefix}api-config.html">إعدادات API</a></li>
                    <li><a href="${prefix}sitemap.html">الكل</a></li>
                    <li><a class="btn btn-outline" href="${prefix}research.html" style="padding: 0.3rem 0.8rem; font-size: 0.8rem;">عن المنصة</a></li>
                </ul>
                <button class="mobile-menu-btn"><i class="fas fa-bars"></i></button>
            </nav>
        </div>
    `;

    document.querySelector('header').innerHTML = headerHTML;
}

function injectFooter() {
    const footerHTML = `
        <div class="container">
            <div class="footer-content">
                <div>
                    <h3>عن المنصة</h3>
                    <p>منصة تعليمية تهدف لتعزيز الوعي بالأمن السيبراني ومخاطر الهندسة الاجتماعية والتزييف العميق.</p>
                </div>
                <div>
                    <h3>روابط سريعة</h3>
                    <ul style="list-style: none;">
                        <li><a href="#">سياسة الخصوصية</a></li>
                        <li><a href="#">الشروط والأحكام</a></li>
                        <li><a href="#">تواصل معنا</a></li>
                    </ul>
                </div>
                <div>
                    <h3>تقنيات الذكاء الاصطناعي</h3>
                    <p>مدعوم بأحدث خوارزميات تحليل اللغة ومعالجة الصور.</p>
                </div>
            </div>
            <div style="text-align: center; margin-top: 2rem; border-top: 1px solid var(--border-light); padding-top: 1rem;">
                <p>&copy; 2026 منصة الوعي السيبراني. جميع الحقوق محفوظة.</p>
            </div>
        </div>
    `;

    document.querySelector('footer').innerHTML = footerHTML;
}

function setupMobileMenu() {
    // Timeout to ensure header is injected first
    setTimeout(() => {
        const btn = document.querySelector('.mobile-menu-btn');
        const nav = document.querySelector('.nav-links');

        if (btn && nav) {
            btn.addEventListener('click', () => {
                nav.classList.toggle('active');
                const icon = nav.classList.contains('active') ? 'fa-times' : 'fa-bars';
                btn.innerHTML = `<i class="fas ${icon}"></i>`;
            });
        }
    }, 100);
}

function highlightActiveLink() {
    setTimeout(() => {
        const path = window.location.pathname.split('/').pop() || 'index.html';
        const links = document.querySelectorAll('.nav-links a');

        links.forEach(link => {
            if (link.getAttribute('href').includes(path)) {
                link.classList.add('active');
            }
        });
    }, 100);
}

// Header Scroll Effect
window.addEventListener('scroll', () => {
    const header = document.querySelector('header');
    if (window.scrollY > 50) {
        header.classList.add('scrolled');
    } else {
        header.classList.remove('scrolled');
    }
});
