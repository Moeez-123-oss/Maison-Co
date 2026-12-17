# Payments and checkout

The current checkout creates an order using server-side product pricing and a flat delivery fee (Rs. 250 below Rs. 10,000; free above). It is a manual/COD order flow only. No online payment gateway is integrated and no card details are collected.

Before enabling online payments, select a Pakistan-supported provider and implement hosted/redirect checkout, signed webhook verification, idempotency, payment state transitions, refund handling and reconciliation. Never trust a browser redirect as proof of payment. Never store card number or CVV.
