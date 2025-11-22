document.addEventListener("DOMContentLoaded", () => {
    const radios = document.querySelectorAll('.category input[name="_category"]');

    radios.forEach(radio => {
        radio.addEventListener('change', () => {
            const type = radio.value;
            handleCategory(type);
        });
    });
    handleCategory("properties");
});

function handleCategory(type) {

    const mainList = document.getElementById("list-recommend");
    const recommendSections = document.querySelectorAll(".properties");

    if (type === "properties") {
        mainList.style.display = "none";

        recommendSections.forEach(sec => sec.style.display = "block");

        return;
    }

    recommendSections.forEach(sec => sec.style.display = "none");
    mainList.style.display = "flex";
    loadProductList(type);
}
