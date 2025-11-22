const express = require('express');
const router = express.Router();
const db = require('../config/db');

const BASE_QUERY = `
    SELECT 
        p.product_id,
        p.product_name,
        b.brand_name,
        FORMAT(p.price, 0) AS price,
        p.discount_rate,
        FORMAT(p.price - (p.price * p.discount_rate / 100), 0) AS discount_price,
        pi.image_url
    FROM products p
    LEFT JOIN brands b
        ON p.brand_id = b.brand_id
    JOIN product_images pi
        ON p.product_id = pi.product_id
       AND pi.is_main = 1
`;

router.get('/', (req, res) => {
    const type = req.query.type || "properties";

    let sql = "";

    if (type === "rate") {
        // 🔥 판매량 랭킹
        sql = `
            ${BASE_QUERY}
            LEFT JOIN (
                SELECT 
                    po.product_id,
                    SUM(oi.quantity) AS sales_count
                FROM order_items oi
                JOIN product_options po 
                    ON oi.option_id = po.option_id
                GROUP BY po.product_id
            ) o ON p.product_id = o.product_id
            ORDER BY o.sales_count DESC, p.product_id DESC
            LIMIT 30
        `;
    }

    else if (type === "discount") {
        // 🔥 세일 정렬
        sql = `
            ${BASE_QUERY}
            WHERE p.discount_rate > 0
            ORDER BY p.discount_rate DESC, p.product_id DESC
            LIMIT 30
        `;
    }

    else {
        // 🔥 추천(신상품) 정렬
        sql = `
            ${BASE_QUERY}
            ORDER BY p.created_at DESC
            LIMIT 30
        `;
    }


    db.query(sql, (err, results) => {
        if (err) {
            console.error("product list error:", err);
            return res.status(500).json(err);
        }
        return res.json(results);
    });
});

module.exports = router;
