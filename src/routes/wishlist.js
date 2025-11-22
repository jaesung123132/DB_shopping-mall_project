const express = require('express');
const router = express.Router();
const db = require('../config/db');

// 위시리스트 페이지
router.get('/', (req, res) => {

    if (!req.session.user) {
        // 로그인 안 했으면 위시리스트 비어있는 화면
        return res.render('wishlistpage', { user: null, items: [] });
    }

    const userId = req.session.user.user_id;

    // 위시리스트 데이터 가져오기
    const sql = `
        SELECT 
    p.product_id,
    p.product_name,
    p.price,
    p.discount_rate,
    p.discount_price,
    p.rating_avg,
    p.total_sales,
    b.brand_name,
    -- GROUP BY에 없는 img.image_url에 ANY_VALUE() 적용
    ANY_VALUE(img.image_url) AS image_url 
FROM wishlists w
JOIN products p ON w.product_id = p.product_id
LEFT JOIN brands b ON p.brand_id = b.brand_id
LEFT JOIN product_images img 
    ON p.product_id = img.product_id AND img.is_main = 1
WHERE w.user_id = ?
GROUP BY p.product_id
ORDER BY w.added_at DESC;
    `;

    db.query(sql, [userId], (err, result) => {
        if (err) {
            console.error("wishlist select error:", err);
            return res.status(500).send("DB Error");
        }

        // result = 상품 리스트 배열
        res.render("wishlistpage", {
            user: req.session.user,
            items: result
        });
    });

});

module.exports = router;
