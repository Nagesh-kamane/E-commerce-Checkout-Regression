# Checkout defect reports

These are intentionally seeded examples. Reproduced in Chromium on the original demo build. Each must be retested against the same case on the fixed build.

## QA-01 | Delivery fee charged at the free shipping threshold

**Requirement** R2 · **Cases** C08, C14 · **Severity** High · **Suggested priority** High

1. Choose Original build and C08. Check that the quantity is 2 and the coupon is blank.
2. Click Calculate total. Two units cost INR 500. Delivery should be free. The actual total is INR 549.
3. Repeat with C14 and SAVE10. The expected total is INR 450. The actual amount is INR 499.

The checkout overcharges by INR 49. The original build requires a subtotal greater than INR 500. The correction includes equality. On Fixed build both cases match their expected totals. Also check C01 and C09 on either side of the threshold.

## QA-02 | Valid coupons rejected with lowercase or mixed-case letters

**Requirement** R3 · **Cases** C11, C15 · **Severity** Medium · **Suggested priority** High during a promotion

1. Select Original build and C11. Submit 3 units with save10.
2. Expect INR 675. The form instead returns Invalid coupon.
3. Repeat C15 with 4 units and Save10. Expect INR 900. The same error appears.

The original implementation compares coupon characters directly after trimming. The correction normalizes the case before comparison. Both cases pass on Fixed build. Verify C12 still rejects VIP and C16 still accepts leading and trailing spaces.
