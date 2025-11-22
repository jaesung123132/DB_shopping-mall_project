const axios = require('axios');
const translate = require('@vitalets/google-translate-api');
const db = require('../config/db');

async function fetchAndInsertProducts() {
    try {
        const { data } = await axios.get('https://dummyjson.com/products?limit=100');
        const products = data.products;

        const exchangeRate = 1350;

        // 옵션 규칙
        const clothingKeywords = ["tops", "shirts", "dresses", "mens-shirts", "womens-dresses"];
        const shoesKeywords = ["shoes"];

        for (const p of products) {

            /* ------------------------------------------------------------------
               1) 브랜드 처리 (brand → brand_id)
               ------------------------------------------------------------------ */
            const brandName = p.brand || "기타";

            let [brandRows] = await db.promise().query(
                "SELECT brand_id FROM brands WHERE brand_name = ? LIMIT 1",
                [brandName]
            );

            let brandId;
            if (brandRows.length === 0) {
                const [brandResult] = await db.promise().query(
                    "INSERT INTO brands (brand_name, is_active) VALUES (?, 1)",
                    [brandName]
                );
                brandId = brandResult.insertId;
            } else {
                brandId = brandRows[0].brand_id;
            }

            /* ------------------------------------------------------------------
               2) 카테고리 처리 (category_id)
               ------------------------------------------------------------------ */
            const rawCategory = p.category || "기타";
            const categoryName = rawCategory.replace(/-/g, " ").replace(/\b\w/g, c => c.toUpperCase());

            let [categoryRows] = await db.promise().query(
                "SELECT category_id FROM categories WHERE category_name = ? LIMIT 1",
                [categoryName]
            );

            let categoryId;
            if (categoryRows.length === 0) {
                const [catResult] = await db.promise().query(
                    "INSERT INTO categories (category_name, parent_id, sort_order) VALUES (?, NULL, 0)",
                    [categoryName]
                );
                categoryId = catResult.insertId;
            } else {
                categoryId = categoryRows[0].category_id;
            }

            /* ------------------------------------------------------------------
               3) 가격 계산
               ------------------------------------------------------------------ */
            const originalPrice = Math.floor(p.price * exchangeRate);
            const discountRate = Math.floor(Math.random() * 41);
            const discountPrice = Math.floor(originalPrice * (1 - discountRate / 100));

            /* ------------------------------------------------------------------
               4) description 번역
               ------------------------------------------------------------------ */
            let descKo = "";
            try {
                const translated = await translate(p.description, { to: "ko" });
                descKo = translated.text;
            } catch {
                descKo = p.description;
            }

            /* ------------------------------------------------------------------
               5) products INSERT (brand_id 사용)
               ------------------------------------------------------------------ */
            const [productResult] = await db.promise().query(
                `
                INSERT INTO products
                (category_id, brand_id, product_name, price, discount_rate, discount_price, stock, status, description, rating_avg, total_sales)
                VALUES (?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, 0)
                `,
                [
                    categoryId,
                    brandId,
                    p.title,
                    originalPrice,
                    discountRate,
                    discountPrice,
                    p.stock ?? 50,
                    descKo,
                    p.rating ?? 0
                ]
            );

            const productId = productResult.insertId;

            /* ------------------------------------------------------------------
               6) product_images INSERT
               ------------------------------------------------------------------ */
            if (Array.isArray(p.images)) {
                for (let i = 0; i < p.images.length; i++) {
                    await db.promise().query(
                        `
                        INSERT INTO product_images (product_id, image_url, is_main)
                        VALUES (?, ?, ?)
                        `,
                        [productId, p.images[i], i === 0 ? 1 : 0]
                    );
                }
            }

            /* ------------------------------------------------------------------
               7) 옵션 자동 생성
               ------------------------------------------------------------------ */
            const baseStock = p.stock ?? 40;

            if (clothingKeywords.includes(rawCategory)) {
                const sizes = ["S", "M", "L", "XL"];
                const colors = ["Black", "White"];
                const eachStock = Math.floor(baseStock / (sizes.length * colors.length));

                for (const size of sizes) {
                    for (const color of colors) {
                        await db.promise().query(
                            `
                            INSERT INTO product_options
                            (product_id, option_name, color, size, additional_price, stock, status)
                            VALUES (?, ?, ?, ?, 0, ?, 'active')
                            `,
                            [productId, `${color} / ${size}`, color, size, eachStock]
                        );
                    }
                }

            } else if (shoesKeywords.includes(rawCategory)) {
                const shoeSizes = ["250", "260", "270", "280"];
                const eachStock = Math.floor(baseStock / shoeSizes.length);

                for (const size of shoeSizes) {
                    await db.promise().query(
                        `
                        INSERT INTO product_options
                        (product_id, option_name, color, size, additional_price, stock, status)
                        VALUES (?, ?, 'Black', ?, 0, ?, 'active')
                        `,
                        [productId, `Black / ${size}`, size, eachStock]
                    );
                }

            } else {
                await db.promise().query(
                    `
                    INSERT INTO product_options
                    (product_id, option_name, color, size, additional_price, stock, status)
                    VALUES (?, '기본 옵션', NULL, NULL, 0, ?, 'active')
                    `,
                    [productId, baseStock]
                );
            }
        }

        console.log("더미 데이터 삽입 + 번역 + 옵션 생성 + 브랜드ID 적용 완료!");
        process.exit();

    } catch (err) {
        console.error(err);
        process.exit(1);
    }
}

fetchAndInsertProducts();
