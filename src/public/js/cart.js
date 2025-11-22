// 체크박스 전체 선택
const checkAll = document.getElementById("checkAll");
const itemCheckboxes = document.querySelectorAll(".item-checkbox");

checkAll.addEventListener("change", function () {
    itemCheckboxes.forEach(cb => cb.checked = checkAll.checked);
});

itemCheckboxes.forEach(cb => {
    cb.addEventListener("change", () => {
        const allChecked = [...itemCheckboxes].every(c => c.checked);
        checkAll.checked = allChecked;
    });
});

// 개별 삭제
document.querySelectorAll(".delete-btn").forEach(btn => {
    btn.addEventListener("click", () => {
        const id = btn.dataset.id;
        document.getElementById("deleteInput").value = id;
        document.getElementById("deleteForm").submit();
    });
});


// 선택 삭제
document.getElementById("deleteSelected").addEventListener("click", () => {
    const selectedIds = [...document.querySelectorAll(".item-checkbox:checked")]
        .map(cb => cb.value);

    if (selectedIds.length === 0) {
        alert("삭제할 상품을 선택해주세요.");
        return;
    }

    document.getElementById("selectedInput").value = JSON.stringify(selectedIds);
    document.getElementById("deleteSelectedForm").submit();
});
