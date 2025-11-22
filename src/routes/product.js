const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 상품 상세 페이지
router.get('/:productId', (req, res) => {
    const productId = req.params.productId;
    const user = req.session.user;

    // 최근 본 상품 저장
    if (user) {
        db.query(
            `INSERT INTO views (user_id, product_id) VALUES (?, ?)`,
            [user.user_id, productId]
        );
    }

    // 브랜드 JOIN 반영된 상품 정보 쿼리
    const productSql = `
    SELECT 
        p.product_id,
        p.product_name,
        FORMAT(p.price, 0) AS price,
        p.description,
        p.discount_rate,
        FORMAT(p.price - (p.price * p.discount_rate / 100), 0) AS discount_price,
        b.brand_name,
        pi.image_url
    FROM products p
    LEFT JOIN brands b 
        ON p.brand_id = b.brand_id
    JOIN product_images pi 
        ON p.product_id = pi.product_id AND pi.is_main = 1
    WHERE p.product_id = ?
`;


    // 썸네일 이미지
    const imageSql = `
        SELECT image_url 
        FROM product_images 
        WHERE product_id = ?
    `;

    // 옵션 목록
    const optionSql = `
        SELECT *
        FROM product_options
        WHERE product_id = ?
        ORDER BY option_id ASC
    `;

    // 실행
    db.query(productSql, [productId], (err, productResult) => {
        if (err) throw err;

        const product = productResult[0];

        db.query(imageSql, [productId], (err2, imageResults) => {
            if (err2) throw err2;

            db.query(optionSql, [productId], (err3, optionResults) => {
                if (err3) throw err3;

                res.render('product_detail', {
                    product,
                    images: imageResults,
                    options: optionResults,
                    user: user || null
                });
            });
        });
    });
});

router.post("/wishlist/:productId", (req, res) => {
    const user = req.session.user;
    const productId = req.params.productId;

    if (!user) {
        return res.json({ success: false, message: "로그인이 필요합니다." });
    }

    const userId = user.user_id;

    const checkSQL = `
    SELECT * FROM wishlists
    WHERE user_id = ?
    AND product_id = ?`;

    db.query(checkSQL, [userId, productId], (err, resulst) => {
        if (err) throw err;

        if (resulst.length > 0) {
            const deleteSQL = `
            DELETE FROM wishlists
            WHERE user_id = ? AND product_id = ?`;

            db.query(deleteSQL, [userId, productId], () => {
                return res.json({
                    success: true,
                    action: "removed",
                    productId
                });
            });
        }

        else {
            const insertSQL = `
            INSERT INTO wishlists (user_id, product_id) VALUES (?, ?)`;

            db.query(insertSQL, [userId, productId], () => {
                return res.json({
                    success: true,
                    action: "added",
                    productId
                });
            });
        }
    });
});

module.exports = router;
