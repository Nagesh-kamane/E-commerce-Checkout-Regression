# E-commerce Checkout Regression

A browser-based QA project that compares two checkout builds against the same 16 test cases. The original build contains two deliberate faults. The corrected build demonstrates how to verify fixes and check for side effects.

**Python 3.10+ · Playwright · Chromium · JavaScript · CSV**

[Download the project ZIP](https://github.com/Nagesh-kamane/E-commerce-Checkout-Regression/archive/refs/heads/main.zip) · Extract it and open `index.html` in your browser.

![Checkout showing the incorrect delivery charge at the free shipping threshold](preview.png)

## Results

| Build | Passed | Failed | Affected cases |
| --- | ---: | ---: | --- |
| Original | 12 | 4 | C08, C11, C14, C15 |
| Fixed | 16 | 0 | None |

Four failures trace back to two distinct causes. The original code excludes the exact free delivery threshold and treats coupon codes as case-sensitive. The [defect reports](defects.md) link each issue to its reproduction steps and affected cases.

## Reproduce the delivery defect

Download and extract the repository. Open [index.html](index.html) in a browser. The dashboard runs offline.

1. Select **C08** and **Original build**. Leave the coupon blank and use two units.
2. Click **Calculate total**. Two items at ₹250 qualify for free delivery. The application displays ₹549 instead of ₹500.
3. Select **Fixed build** and verify that the total drops to ₹500.
4. Try **C14** with the same quantity and the SAVE10 coupon. Delivery still qualifies because the threshold applies before the discount. The expected total is ₹450.

## Compare a custom checkout

Enter quantity **2** and coupon **save10**, then calculate. The original build rejects the lowercase code. The corrected build applies a ₹50 discount and free delivery, for a final price of ₹450. Switch builds without losing your inputs.

**Download test evidence** saves both itemized quotes and the inputs as JSON. Custom values have no independent expected result, so the report leaves that field empty. **Export CSV** always includes the complete saved suite for the selected build.

## Test design

| Rule | Coverage | Technique |
| --- | --- | --- |
| R1 · Quantity | Whole numbers from 1 to 5, blank, negative, zero, fractional and above-limit inputs | Boundary values and equivalence classes |
| R2 · Shipping | Subtotals below, at and above ₹500 | Boundary analysis |
| R3 · Coupons | Valid, invalid, mixed-case and padded codes, including a threshold interaction | Positive, negative and combination testing |

Use [checkout.csv](checkout.csv) as the expected results and [manual_run.csv](manual_run.csv) to record a manual run. The [automated evidence](ui_results.csv) includes every case on both builds.

## Run the regression suite

From the repository root, run the following in a Python virtual environment.

```sh
python -m pip install -r requirements.txt
python -m playwright install chromium
python build.py
python check_ui.py
```

The runner starts a temporary local server, enters each case into the form and compares the visible total or validation message with the expected CSV value. It fails if the original fault pattern changes or any corrected case fails. Run the script with assertions enabled.

## Scope

This AI-assisted practice project uses synthetic orders. It covers client-side price calculation and validation. Payment processing, inventory and order fulfilment are outside its scope.

## License

Released under the [MIT License](LICENSE).
