const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/', (req, res) => {

    if (!req.session.user) {
        return res.render('mypage', { user: null, orderCount: 0, orders: [] });
    }

    const userId = req.session.user.user_id;

    // 진행 중 주문 3개만
    const sql = `
        SELECT 
            oi.order_item_id,
            p.product_name,
            b.brand_name,
            po.color,
            po.size,
            oi.quantity,
            oi.price,
            img.image_url,
            o.status,
            o.created_at
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.order_id
        JOIN product_options po ON oi.option_id = po.option_id
        JOIN products p ON po.product_id = p.product_id
        LEFT JOIN brands b ON p.brand_id = b.brand_id
        LEFT JOIN product_images img 
            ON p.product_id = img.product_id AND img.is_main = 1
        WHERE o.user_id = ?
          AND o.status IN ('paid', 'preparing', 'shipping')
        ORDER BY o.created_at DESC
        LIMIT 3
    `;

    // 진행 중 주문 개수
    const countSql = `
        SELECT COUNT(*) AS count
        FROM order_items oi
        JOIN orders o ON oi.order_id = o.order_id
        WHERE o.user_id = ?
          AND o.status IN ('paid', 'preparing', 'shipping')
    `;

    db.query(sql, [userId], (err, orderList) => {
        if (err) {
            console.error("order list error:", err);
            return res.status(500).send("DB Error");
        }

        db.query(countSql, [userId], (err2, countResult) => {
            if (err2) {
                console.error("order count error:", err2);
                return res.status(500).send("DB Error");
            }

            const orderCount = countResult[0].count;

            res.render('mypage', {
                user: req.session.user,
                orderCount: orderCount,
                orders: orderList
            });
        });
    });
});

module.exports = router;
