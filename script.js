const PRODUCT_STORAGE_KEY = "campingOutdoorProducts";
const PRODUCT_DATA_VERSION_KEY = "campingOutdoorProductsVersion";
const BUNDLED_CATALOG = window.CAMPING_CATALOG;
const PRODUCT_DATA_VERSION = BUNDLED_CATALOG && BUNDLED_CATALOG.version
    ? String(BUNDLED_CATALOG.version)
    : "2";
const ADMIN_SESSION_KEY = "campingOutdoorAdmin";
const ADMIN_PASSWORD = "121252";
const FALLBACK_IMAGE = "hero-camping.jpg";
const FALLBACK_PRODUCTS = [
    { id: "tent", name: "เต็นท์แคมป์ปิ้ง", price: 2490, image: "assets/tent.png" },
    { id: "camping-set", name: "ชุดอุปกรณ์แคมป์ปิ้ง", price: 990, image: "assets/camping-set.png" },
    { id: "backpack", name: "กระเป๋าเดินป่า", price: 590, image: "assets/backpack.png" },
    { id: "cooking-set", name: "ชุดอุปกรณ์ทำอาหารแคมป์ปิ้ง", price: 599, image: "assets/cooking-set.png" },
    { id: "lantern", name: "ไฟแคมป์ปิ้ง", price: 490, image: "assets/lantern.png" },
    { id: "table", name: "โต๊ะแคมป์ปิ้ง", price: 1900, image: "assets/table.png" },
    { id: "tarp", name: "ทาร์ป", price: 499, image: "assets/tarp.png" },
    { id: "power-station", name: "พาวเวอร์บล็อกแค้มป์ปิ้ง", price: 5959, image: "assets/power-station.png" }
];
const DEFAULT_PRODUCTS = BUNDLED_CATALOG && Array.isArray(BUNDLED_CATALOG.products)
    ? BUNDLED_CATALOG.products
    : FALLBACK_PRODUCTS;

let cartCount = 0;

function getProducts() {
    const storedProducts = localStorage.getItem(PRODUCT_STORAGE_KEY);
    if (storedProducts === null) {
        saveProducts(DEFAULT_PRODUCTS);
        localStorage.setItem(PRODUCT_DATA_VERSION_KEY, PRODUCT_DATA_VERSION);
        return DEFAULT_PRODUCTS;
    }

    const products = JSON.parse(storedProducts);
    if (!Array.isArray(products) || products.some(product =>
        !product ||
        typeof product.id !== "string" ||
        typeof product.name !== "string" ||
        !Number.isFinite(product.price) ||
        typeof product.image !== "string"
    )) {
        throw new Error("รายการสินค้าในเบราว์เซอร์ไม่ถูกต้อง");
    }

    if (localStorage.getItem(PRODUCT_DATA_VERSION_KEY) !== PRODUCT_DATA_VERSION) {
        saveProducts(DEFAULT_PRODUCTS);
        localStorage.setItem(PRODUCT_DATA_VERSION_KEY, PRODUCT_DATA_VERSION);
        return DEFAULT_PRODUCTS;
    }

    return products;
}

function saveProducts(products) {
    localStorage.setItem(PRODUCT_STORAGE_KEY, JSON.stringify(products));
}

function addToCart() {
    cartCount++;
    document.getElementById("cart-count").textContent = cartCount;
    alert("เพิ่มสินค้าลงในตะกร้าแล้ว!");
}

function createProductCard(product) {
    const card = document.createElement("article");
    card.className = "product-card";

    const image = document.createElement("img");
    image.src = product.image || FALLBACK_IMAGE;
    image.alt = product.name;
    image.addEventListener("error", function () {
        image.src = FALLBACK_IMAGE;
    }, { once: true });

    const name = document.createElement("h3");
    name.textContent = product.name;

    const price = document.createElement("p");
    price.textContent = `ราคา ${new Intl.NumberFormat("th-TH").format(product.price)} บาท`;

    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "เพิ่มลงตะกร้า";
    button.addEventListener("click", addToCart);

    card.append(image, name, price, button);
    return card;
}

function renderProducts() {
    const container = document.getElementById("product-container");
    container.replaceChildren(...getProducts().map(createProductCard));
}

function isAdminAuthenticated() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === "true";
}

function renderAdminProducts() {
    const list = document.getElementById("admin-product-list");
    list.replaceChildren();

    getProducts().forEach(product => {
        const row = document.createElement("article");
        row.className = "admin-product-row";

        const details = document.createElement("div");
        const name = document.createElement("strong");
        name.textContent = product.name;
        const price = document.createElement("p");
        price.textContent = `${new Intl.NumberFormat("th-TH").format(product.price)} บาท`;
        details.append(name, price);

        const actions = document.createElement("div");
        actions.className = "admin-row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "secondary-button";
        editButton.textContent = "แก้ไข";
        editButton.addEventListener("click", () => startEditingProduct(product));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "danger-button";
        deleteButton.textContent = "ลบ";
        deleteButton.addEventListener("click", () => deleteProduct(product.id));

        actions.append(editButton, deleteButton);
        row.append(details, actions);
        list.append(row);
    });
}

function exportCatalogForGitHub() {
    const catalog = {
        version: String(Date.now()),
        products: getProducts()
    };
    const file = new Blob(
        [`window.CAMPING_CATALOG = ${JSON.stringify(catalog, null, 2)};\n`],
        { type: "text/javascript;charset=utf-8" }
    );
    const downloadUrl = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = "catalog.js";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1000);
    document.getElementById("export-message").textContent =
        "ดาวน์โหลด catalog.js แล้ว ให้อัปโหลดทับไฟล์เดิมใน GitHub";
}

function setProductMessage(message) {
    document.getElementById("product-message").textContent = message;
}

function resetProductForm() {
    document.getElementById("product-form").reset();
    document.getElementById("product-id").value = "";
    document.getElementById("save-product").textContent = "เพิ่มสินค้า";
    document.getElementById("cancel-edit").hidden = true;
    setProductMessage("");
}

function startEditingProduct(product) {
    document.getElementById("product-id").value = product.id;
    document.getElementById("product-name").value = product.name;
    document.getElementById("product-price").value = product.price;
    document.getElementById("save-product").textContent = "บันทึกการแก้ไข";
    document.getElementById("cancel-edit").hidden = false;
    setProductMessage("");
    document.getElementById("product-name").focus();
}

function deleteProduct(productId) {
    const product = getProducts().find(item => item.id === productId);
    if (!product || !confirm(`ต้องการลบ "${product.name}" หรือไม่?`)) {
        return;
    }

    saveProducts(getProducts().filter(item => item.id !== productId));
    renderProducts();
    renderAdminProducts();
    resetProductForm();
}

function renderPage() {
    const isAdminPage = window.location.hash === "#admin";
    document.getElementById("storefront").hidden = isAdminPage;
    document.getElementById("admin-view").hidden = !isAdminPage;

    if (isAdminPage) {
        const authenticated = isAdminAuthenticated();
        document.getElementById("admin-login").hidden = authenticated;
        document.getElementById("admin-panel").hidden = !authenticated;
        if (authenticated) {
            renderAdminProducts();
        } else {
            document.getElementById("admin-password").focus();
        }
        return;
    }

    renderProducts();
}

document.getElementById("admin-login").addEventListener("submit", event => {
    event.preventDefault();
    const password = document.getElementById("admin-password").value;
    const message = document.getElementById("login-message");

    if (password !== ADMIN_PASSWORD) {
        message.textContent = "รหัสผ่านไม่ถูกต้อง";
        return;
    }

    sessionStorage.setItem(ADMIN_SESSION_KEY, "true");
    document.getElementById("admin-password").value = "";
    message.textContent = "";
    renderPage();
});

document.getElementById("admin-logout").addEventListener("click", () => {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    resetProductForm();
    renderPage();
});

document.getElementById("export-catalog").addEventListener("click", exportCatalogForGitHub);

function readProductImage(file) {
    if (!file.type.startsWith("image/")) {
        return Promise.reject(new Error("กรุณาเลือกไฟล์รูปภาพ"));
    }
    if (file.size > 10 * 1024 * 1024) {
        return Promise.reject(new Error("ไฟล์รูปต้องมีขนาดไม่เกิน 10 MB"));
    }

    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error("อ่านไฟล์รูปไม่สำเร็จ"));
        reader.onload = () => {
            const image = new Image();
            image.onerror = () => reject(new Error("ไฟล์นี้ไม่สามารถเปิดเป็นรูปภาพได้"));
            image.onload = () => {
                const maxDimension = 1200;
                const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
                const canvas = document.createElement("canvas");
                canvas.width = Math.round(image.width * scale);
                canvas.height = Math.round(image.height * scale);
                const context = canvas.getContext("2d");
                if (!context) {
                    reject(new Error("ไม่สามารถประมวลผลรูปภาพได้"));
                    return;
                }

                context.fillStyle = "#ffffff";
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.drawImage(image, 0, 0, canvas.width, canvas.height);
                const dataUrl = canvas.toDataURL("image/jpeg", 0.78);
                if (dataUrl.length > 1000000) {
                    reject(new Error("รูปหลังประมวลผลยังมีขนาดใหญ่เกินไป กรุณาเลือกรูปอื่น"));
                    return;
                }
                resolve(dataUrl);
            };
            image.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

document.getElementById("product-form").addEventListener("submit", async event => {
    event.preventDefault();
    const id = document.getElementById("product-id").value;
    const name = document.getElementById("product-name").value.trim();
    const price = Number(document.getElementById("product-price").value);
    const imageFile = document.getElementById("product-image").files[0];
    const products = getProducts();

    if (!name || !Number.isFinite(price) || price < 0) {
        setProductMessage("กรุณาตรวจสอบชื่อสินค้าและราคา");
        return;
    }

    try {
        const existingProduct = products.find(product => product.id === id);
        const image = imageFile
            ? await readProductImage(imageFile)
            : existingProduct ? existingProduct.image : FALLBACK_IMAGE;
        const updatedProduct = {
            id: id || `product-${Date.now()}`,
            name,
            price,
            image
        };

        if (id) {
            saveProducts(products.map(product => product.id === id ? updatedProduct : product));
        } else {
            saveProducts([...products, updatedProduct]);
        }

        renderProducts();
        renderAdminProducts();
        resetProductForm();
        setProductMessage("บันทึกสินค้าแล้ว");
    } catch (error) {
        setProductMessage(error.message);
    }
});

document.getElementById("cancel-edit").addEventListener("click", resetProductForm);
window.addEventListener("hashchange", renderPage);
renderPage();
