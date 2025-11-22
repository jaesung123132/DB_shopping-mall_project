// ===============================
// 1) 카테고리 버튼 이벤트
// ===============================
document.addEventListener("DOMContentLoaded", () => {
    const radios = document.querySelectorAll('.category input[name="_category"]');

    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            const type = radio.value;
            handleCategory(type);
        });
    });

    // 첫 화면은 추천만 보이니까
    handleCategory("properties");

    // 추천 3개 섹션은 항상 미리 로딩
    loadRecommendSections();
});

// ===============================
// 2) 카테고리별 화면 제어
// ===============================
function handleCategory(type) {
    const mainListWrapper = document.getElementById("main-list-wrapper");  // 메인 리스트 전체 영역
    const listRecommend = document.getElementById("list-recommend");       // 메인 리스트 UL
    const recommendSections = document.getElementById("recommend-sections"); // 추천 섹션 3개 묶음
    const title = document.getElementById("main-list-title");

    if (type === "properties") {
        // 추천 탭: 메인 리스트 숨기고 추천 섹션 보임
        mainListWrapper.style.display = "none";
        recommendSections.style.display = "block";
        return; // 메인 리스트 API 호출 금지!
    }

    // 랭킹 / 세일 탭: 추천 섹션 숨기고 메인 리스트 보임
    recommendSections.style.display = "none";
    mainListWrapper.style.display = "block";

    if (type === "rate") {
        title.textContent = "판매량 랭킹 Top 30";
    } else if (type === "discount") {
        title.textContent = "세일 상품 Top 30";
    }

    loadProductList(type); // 목록 불러오기
}


// ===============================
// 3) 메인 상품 목록 불러오기 (랭킹/세일 전용)
// ===============================
function loadProductList(type) {
    fetch(`/api/products?type=${type}`)
        .then(res => res.json())
        .then(data => {
            renderList("list-recommend", data);
        })
        .catch(err => console.log(err));
}


// ===============================
// 4) 기존 추천 3개 섹션 로딩
// ===============================
function loadRecommendSections() {
    const personalListElement = document.getElementById('personal-recommend-list');

    if (personalListElement) {
        const userId = personalListElement.dataset.userId;
        const userAge = personalListElement.dataset.userAge;

        if (userId) {
            fetch(`/recommend/personal/${userId}`)
                .then(res => res.json())
                .then(data => renderList("personal-recommend-list", data));

            fetch(`/recommend/similar/${userId}`)
                .then(res => res.json())
                .then(data => renderList("recent-similar-list", data));
        }

        if (userAge) {
            fetch(`/recommend/age/${userAge}`)
                .then(res => res.json())
                .then(data => renderList("age-group-list", data));
        }
    }

    fetch(`/recommend/sale`)
        .then(res => res.json())
        .then(data => renderList("sale-list", data));
}


// ===============================
// 5) 상세/위시 리스팅은 그대로 유지
// ===============================

function goDetail(id) {
    window.location.href = `/product/${id}`;
}

function renderList(targetId, data) {
    const ul = document.getElementById(targetId);
    if (!ul) return;

    ul.innerHTML = data.map(p => {

        const isDiscount = p.discount_rate > 0;

        const priceHTML = isDiscount
            ? `
        <div class="product-price">
            <span class="discount-rate">${p.discount_rate}%</span>
            <span class="discount-price">${p.discount_price.toLocaleString()}원</span>
        </div>`
            : `
        <div class="product-price">${p.price.toLocaleString()}원</div>
        `;

        return `
<li onclick="goDetail(${p.product_id})">
    <div class="product-img">
        <img src="${p.image_url}" alt="${p.product_name}">
    </div>

    <div class="product-brand">
        ${p.brand_name ? p.brand_name : '브랜드 없음'}
    </div>

    <div class="product-name">${p.product_name}</div>

    <div class="price_wish">
        ${priceHTML}
        <button 
            type="button" 
            class="wishlist-btn" 
            data-product-id="${p.product_id}"
            onclick="toggleWish(event, ${p.product_id})"
            aria-label="위시리스트">

            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20" height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="1.8"
                stroke-linecap="round"
                stroke-linejoin="round">
                <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5
                        2 5.42 4.42 3 7.5 3
                        9.24 3 10.91 3.81 12 5.09
                        13.09 3.81 14.76 3 16.5 3
                        19.58 3 22 5.42 22 8.5
                        22 12.28 18.6 15.36 13.45 20.04
                        12 21.35 12 21.35z"/>
            </svg>
        </button>
    </div>
</li>
        `;
    }).join("");
}


function toggleWish(event, productId) {
    event.stopPropagation();
    const btn = event.currentTarget;

    fetch(`/product/wishlist/${productId}`, { method: "POST" })
        .then(res => res.json())
        .then(data => {
            if (!data.success) {
                alert("로그인이 필요합니다.");
                return;
            }
            if (data.action === "added") btn.classList.add("active");
            else btn.classList.remove("active");
        })
        .catch(err => console.error(err));
}
