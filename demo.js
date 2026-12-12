const filter = document.querySelector("#metal");
const count = document.querySelector("#count");
const rows = [...document.querySelectorAll("[data-metal]")];

function updateInventory() {
  let visible = 0;
  for (const row of rows) {
    row.hidden = filter.value !== "all" && row.dataset.metal !== filter.value;
    if (!row.hidden) visible++;
  }
  count.textContent = `${visible} sản phẩm mẫu`;
}

filter.addEventListener("change", updateInventory);
window.addEventListener("pageshow", updateInventory);
