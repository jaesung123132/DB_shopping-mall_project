const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 공통 SELECT 구문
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



// 1. 개인화 추천
router.get('/personal/:userId', (req, res) => {
    const sql = `
        ${BASE_QUERY}
        ORDER BY RAND()
        LIMIT 8
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error("personal error:", err);
            return res.status(500).json({ error: 'db_error' });
        }
        res.json(results);
    });
});

// 2. 최근 본 상품 추천
router.get('/similar/:userId', (req, res) => {
    const sql = `
        ${BASE_QUERY}
        ORDER BY RAND()
        LIMIT 8
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error("similar error:", err);
            return res.status(500).json({ error: 'db_error' });
        }
        res.json(results);
    });
});

// 3. 연령대 별 추천
router.get('/age/:age', (req, res) => {
    const sql = `
        ${BASE_QUERY}
        ORDER BY RAND()
        LIMIT 8
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error("age error:", err);
            return res.status(500).json({ error: 'db_error' });
        }
        res.json(results);
    });
});

// 4. 세일 상품 (할인율 높은 순)
router.get('/sale', (req, res) => {
    const sql = `
        ${BASE_QUERY}
        WHERE p.discount_rate > 0
        ORDER BY p.discount_rate DESC, RAND()
        LIMIT 8
    `;
    db.query(sql, (err, results) => {
        if (err) {
            console.error("sale error:", err);
            return res.status(500).json({ error: 'db_error' });
        }
        res.json(results);
    });
});


module.exports = router;
