document.addEventListener("DOMContentLoaded", () => {
    const yearSelect = document.getElementById('birth-year');
    const monthSelect = document.getElementById('birth-month');
    const daySelect = document.getElementById('birth-day');

    const currentYear = new Date().getFullYear();

    // 연도 (100년치)
    for (let y = currentYear; y >= currentYear - 100; y--) {
        const option = document.createElement('option');
        option.value = y;
        option.textContent = `${y}년`;
        yearSelect.appendChild(option);
    }

    // 월 (1~12)
    for (let m = 1; m <= 12; m++) {
        const option = document.createElement('option');
        option.value = m;
        option.textContent = `${m}월`;
        monthSelect.appendChild(option);
    }

    // ✅ 일자 업데이트 함수
    function updateDays() {
        daySelect.innerHTML = '';
        const year = parseInt(yearSelect.value);
        const month = parseInt(monthSelect.value);

        if (!year || !month) return;

        // month는 1~12, 그대로 사용 가능
        const daysInMonth = new Date(year, month, 0).getDate();

        for (let d = 1; d <= daysInMonth; d++) {
            const option = document.createElement('option');
            option.value = d;
            option.textContent = `${d}일`;
            daySelect.appendChild(option);
        }
    }

    // ✅ 초기 값 설정 (현재 연도와 1월 기본 선택)
    yearSelect.value = currentYear;
    monthSelect.value = 1;
    updateDays(); // <-- 처음 로드될 때 날짜 채워주기

    // ✅ 이벤트 등록
    yearSelect.addEventListener('change', updateDays);
    monthSelect.addEventListener('change', updateDays);
});
