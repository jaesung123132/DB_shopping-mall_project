const express = require('express');
const router = express.Router();
const db = require('../config/db');

router.get('/buy', (req, res) => {

    if (!req.session.user) {
        return res.redirect('/shop-mall/login');
    }

    const userId = req.session.user.user_id;

    // 1) 장바구니 가져오기
    const cartSql = `
        SELECT 
            c.option_id, 
            c.quantity,
            (p.price - (p.price * p.discount_rate / 100)) AS price
        FROM carts c
        JOIN product_options po 
            ON c.option_id = po.option_id
        JOIN products p 
            ON po.product_id = p.product_id
        WHERE c.user_id = ?
    `;

    db.query(cartSql, [userId], (err, cartItems) => {
        if (err) {
            console.error("cart error:", err);
            return res.status(500).send("DB Error");
        }

        if (cartItems.length === 0) {
            return res.send(`<script>alert('장바구니가 비어 있습니다.'); history.back();</script>`);
        }

        // 총액 계산
        let totalPrice = 0;
        cartItems.forEach(item => {
            totalPrice += item.price * item.quantity;
        });

        // 2) 주문 생성
        const orderSql = `
            INSERT INTO orders (user_id, total_price, payment_method, status)
            VALUES (?, ?, 'virtual', 'paid')
        `;

        db.query(orderSql, [userId, totalPrice], (err2, result) => {
            if (err2) {
                console.error("order insert error:", err2);
                return res.status(500).send("Order DB Error");
            }

            const orderId = result.insertId;

            // 3) 주문 상세(order_items) 입력
            const itemSql = `
                INSERT INTO order_items (order_id, option_id, quantity, price)
                VALUES (?, ?, ?, ?)
            `;

            let insertCount = 0;

            cartItems.forEach(item => {
                db.query(
                    itemSql,
                    [orderId, item.option_id, item.quantity, item.price],
                    (err3) => {
                        if (err3) {
                            console.error("order_items error:", err3);
                        }

                        insertCount++;

                        if (insertCount === cartItems.length) {

                            // 4) 장바구니 삭제
                            db.query(
                                `DELETE FROM carts WHERE user_id = ?`,
                                [userId],
                                (err4) => {
                                    if (err4) console.error("cart delete error:", err4);

                                    req.session.cartCount = 0;
                                    return res.send(`
                                        <script>
                                            alert('구매가 완료되었습니다!');
                                            location.href='/shop-mall/mypage';
                                        </script>
                                    `);
                                }
                            );

                        }
                    }
                );
            });
        });
    });
});

module.exports = router;
