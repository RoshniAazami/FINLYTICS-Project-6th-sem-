const nameInput = document.getElementById("categoryName");
const typeSelect = document.getElementById("categoryType");
const saveBtn = document.getElementById("saveCategoryBtn");
const message = document.getElementById("message");

saveBtn.addEventListener("click", async function () {

    const name = nameInput.value.trim();
    const type = typeSelect.value;

    if (name === "") {
        message.textContent = "Please enter a category name.";
        return;
    }

    try {
        await api("/categories", { name, type });
        window.location.href = "categories.html";
    } catch (error) {
        message.textContent = error.message;
    }
});