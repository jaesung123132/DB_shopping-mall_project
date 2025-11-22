const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/result', (req, res) => {
    const keyword = req.query.keyword;

    const sql = `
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
        WHERE p.product_name LIKE ?
    `;

    db.query(sql, [`%${keyword}%`], (err, results) => {
        if (err) throw err;

        res.render('search_result', {
            keyword,
            results
        });
    });
});

module.exports = router;