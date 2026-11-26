import json
import os
import time
import subprocess
from playwright.sync_api import sync_playwright

RAW_VIDEO_DIR = "demo_video_gen/raw_video"
os.makedirs(RAW_VIDEO_DIR, exist_ok=True)

with open("demo_video_gen/scene_timings.json", "r") as f:
    timings = json.load(f)

timings_map = {t["id"]: t["duration"] for t in timings}

def wait_for(start_t, target_duration, page=None):
    """Paces execution so the screen matches the audio narration duration."""
    elapsed = time.time() - start_t
    remaining = target_duration - elapsed
    if remaining > 0:
        step = 0.4
        while remaining > 0:
            if page:
                try:
                    # micro mouse movement to keep video frame recording active and fluid
                    page.mouse.move(960 + (int(time.time() * 8) % 15), 540)
                except Exception:
                    pass
            time.sleep(min(step, remaining))
            remaining = target_duration - (time.time() - start_t)

def smooth_scroll(page, target_y, duration=1.5):
    try:
        start_y = page.evaluate("window.scrollY")
        steps = 15
        diff = target_y - start_y
        for i in range(1, steps + 1):
            curr_y = start_y + (diff * (i / steps))
            page.evaluate(f"window.scrollTo(0, {curr_y})")
            time.sleep(duration / steps)
    except Exception:
        pass

def record_full_demo():
    print("Launching Chromium in 1080p full HD (1920x1080)...")
    p = sync_playwright().start()
    browser = p.chromium.launch(channel="chrome", headless=True)
    
    context = browser.new_context(
        record_video_dir=RAW_VIDEO_DIR,
        record_video_size={"width": 1920, "height": 1080},
        viewport={"width": 1920, "height": 1080}
    )
    page = context.new_page()
    page.on("dialog", lambda dialog: dialog.accept())

    # Reset database first to opening benchmark state
    print("Resetting benchmark scenario to clean opening state...")
    try:
        page.request.post("http://localhost:3000/api/benchmark/reset")
    except Exception as e:
        print("Reset note:", e)

    # -------------------------------------------------------------------------
    # SCENE 1: Login Page & 1-Click Reviewer Access (Duration: ~21.0s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 1: Login Page...")
    page.goto("http://localhost:3000", wait_until="networkidle")
    
    # Ensure fresh session without pre-stored login
    page.evaluate("() => { localStorage.clear(); sessionStorage.clear(); }")
    page.reload(wait_until="networkidle")
    time.sleep(2.0)

    # Hover and point to the 1-Click Reviewer Instant Login bar
    page.mouse.move(960, 260)
    time.sleep(3.0)

    # Move to the preset role cards on the right
    page.mouse.move(1250, 420)
    time.sleep(3.0)

    # Click the 1-click login button for Salesman
    salesman_btn = page.locator("button:has-text('Salesman A')").first
    if salesman_btn.is_visible():
        salesman_btn.click()
        time.sleep(2.5)

    wait_for(t_start, timings_map["scene_01_login"], page)

    # -------------------------------------------------------------------------
    # SCENE 2: Field Sales Portal & Step 4 Order for Retailer A (Duration: ~25.0s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 2: Field Sales Portal - Retailer A...")
    # Ensure on Salesman tab
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.0)
    salesman_tab = page.locator("#nav-tab-salesman")
    if salesman_tab.is_visible():
        salesman_tab.click()
        time.sleep(1.5)

    # Focus on GPS Satellite locked badge
    page.mouse.move(600, 180)
    time.sleep(2.0)

    # Select Retailer A
    cust_select = page.locator("select").first
    if cust_select.is_visible():
        cust_select.select_option(index=0) # Retailer A (Chennai, TN)
        time.sleep(1.5)

    # Smooth scroll down to Product Catalog
    smooth_scroll(page, 420, 1.2)
    time.sleep(1.0)

    # Enter 150 pkts for Murukku 200g
    qty_input = page.locator("input[type='number']").first
    if qty_input.is_visible():
        qty_input.fill("150")
        time.sleep(1.5)

    # Scroll to Total Taxable Value & Submit
    smooth_scroll(page, 680, 1.0)
    time.sleep(1.0)
    submit_btn = page.locator("button:has-text('Submit Order to Factory')")
    if submit_btn.is_visible():
        submit_btn.click()
        time.sleep(3.0)

    wait_for(t_start, timings_map["scene_02_salesman_retailer_a"], page)

    # -------------------------------------------------------------------------
    # SCENE 3: Field Sales Portal - Distributor B & Order History (Duration: ~20.6s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 3: Field Sales Portal - Distributor B...")
    # Scroll back up to customer selector
    smooth_scroll(page, 0, 1.0)
    time.sleep(1.0)
    cust_select = page.locator("select").first
    if cust_select.is_visible():
        cust_select.select_option(index=1) # Distributor B (Bengaluru, KA)
        time.sleep(1.5)

    # Scroll to Murukku 200g quantity
    smooth_scroll(page, 420, 1.0)
    qty_input = page.locator("input[type='number']").first
    if qty_input.is_visible():
        qty_input.fill("120")
        time.sleep(1.5)

    # Submit Order
    smooth_scroll(page, 680, 1.0)
    submit_btn = page.locator("button:has-text('Submit Order to Factory')")
    if submit_btn.is_visible():
        submit_btn.click()
        time.sleep(2.5)

    # Scroll down to My Order History
    smooth_scroll(page, 950, 1.2)
    time.sleep(2.5)

    wait_for(t_start, timings_map["scene_03_salesman_distributor_b"], page)

    # -------------------------------------------------------------------------
    # SCENE 4: Factory Admin Desk - Step 1 Raw Material Purchase (Duration: ~25.4s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 4: Factory Admin - Purchase & Safety Stock...")
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.0)
    # Switch Role to ADMIN
    page.locator("#top-role-selector").select_option(value="ADMIN")
    time.sleep(1.0)
    page.locator("#nav-tab-admin").click()
    time.sleep(1.5)

    # Highlight Cooking Oil Reorder Alert
    smooth_scroll(page, 100, 1.0)
    time.sleep(2.5)

    # Click Record Raw Material Purchase
    purchase_btn = page.locator("button:has-text('Record Raw Material Purchase')")
    if purchase_btn.is_visible():
        purchase_btn.click()
        time.sleep(1.5)
        # Fill quantity 60 and rate 45
        qty_inputs = page.locator("input[type='number']")
        if qty_inputs.count() >= 2:
            qty_inputs.nth(0).fill("60")
            time.sleep(0.5)
            qty_inputs.nth(1).fill("45")
            time.sleep(1.0)
        # Click Record Purchase in modal
        rec_btn = page.locator("button:has-text('Record Purchase')").last
        if rec_btn.is_visible():
            rec_btn.click(force=True)
            time.sleep(2.0)
            page.evaluate("""() => {
                const bd = document.getElementById('purchase-modal-backdrop');
                if (bd) bd.click();
            }""")

    wait_for(t_start, timings_map["scene_04_admin_purchase"], page)

    # -------------------------------------------------------------------------
    # SCENE 5: Admin Desk - Shortage Flag & Step 5 Approval (Duration: ~32.6s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 5: Admin Verification & Shortage Flag...")
    smooth_scroll(page, 200, 1.0)
    time.sleep(1.5)

    # Click Verify / Check Stock on incoming orders
    check_btns = page.locator("button:has-text('Check Stock'), button:has-text('Verify')")
    for i in range(min(2, check_btns.count())):
        try:
            check_btns.nth(i).click()
            time.sleep(0.8)
        except Exception:
            pass

    time.sleep(2.5)

    # Click Approve & Raise Invoice for Retailer A (first row)
    approve_btn = page.locator("button:has-text('Approve & Raise Invoice')").first
    if approve_btn.is_visible():
        approve_btn.click()
        time.sleep(3.0)

    wait_for(t_start, timings_map["scene_05_admin_verify_shortage"], page)

    # -------------------------------------------------------------------------
    # SCENE 6: Government e-Invoice & Physical Dispatch (Duration: ~21.4s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 6: Government e-Invoice & Physical Dispatch...")
    # The Invoice Modal is open on screen! Show NIC details
    smooth_scroll(page, 150, 1.0)
    time.sleep(3.0)

    # If Generate Government e-Invoice button is visible, click it
    gen_btn = page.locator("button:has-text('Generate Government e-Invoice')")
    if gen_btn.is_visible():
        gen_btn.click()
        time.sleep(2.0)

    # Close the invoice modal cleanly
    page.evaluate("""() => {
        const btn = document.getElementById('close-invoice-modal-btn') || document.getElementById('close-invoice-modal');
        if (btn) btn.click();
    }""")
    time.sleep(1.5)
    
    # Ensure modal is dismissed
    page.evaluate("""() => {
        const bd = document.getElementById('invoice-modal-backdrop');
        if (bd) bd.click();
    }""")
    time.sleep(1.0)

    # Scroll down to Invoices table and click Dispatch Goods
    smooth_scroll(page, 550, 1.0)
    time.sleep(1.0)
    dispatch_btn = page.locator("button:has-text('Dispatch Goods')").first
    if dispatch_btn.is_visible():
        dispatch_btn.click(force=True)
        time.sleep(2.5)

    wait_for(t_start, timings_map["scene_06_einvoice_dispatch"], page)

    # -------------------------------------------------------------------------
    # SCENE 7: Step 7 Customer Payment Collection (Duration: ~19.6s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 7: Payment Collection...")
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.0)
    # Ensure any backdrop is gone
    page.evaluate("""() => {
        const bd = document.getElementById('invoice-modal-backdrop') || document.getElementById('purchase-modal-backdrop');
        if (bd) bd.click();
    }""")
    time.sleep(0.5)
    pay_btn = page.locator("button:has-text('Record Customer Payment')")
    if pay_btn.is_visible():
        pay_btn.click(force=True)
        time.sleep(1.5)
        # Enter 4000
        amt_input = page.locator("input[type='number']").last
        if amt_input.is_visible():
            amt_input.fill("4000")
            time.sleep(1.0)
        save_pay = page.locator("button:has-text('Save Payment')")
        if save_pay.is_visible():
            save_pay.click(force=True)
            time.sleep(2.0)
            page.evaluate("""() => {
                const bd = document.getElementById('payment-modal-backdrop');
                if (bd) bd.click();
            }""")

    wait_for(t_start, timings_map["scene_07_admin_payment"], page)

    # -------------------------------------------------------------------------
    # SCENE 8: Production Floor & Order-Driven Planning (Duration: ~16.6s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 8: Production Floor & Planning...")
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.0)
    # Switch Role to PRODUCTION
    page.locator("#top-role-selector").select_option(value="PRODUCTION")
    time.sleep(1.0)
    page.locator("#nav-tab-production").click()
    time.sleep(1.5)

    # Toggle Tamil
    lang_btn = page.locator("button:has-text('Switch to Tamil')")
    if lang_btn.is_visible():
        lang_btn.click()
        time.sleep(2.0)
        lang_en = page.locator("button:has-text('Switch to English')")
        if lang_en.is_visible():
            lang_en.click()
            time.sleep(1.2)

    # Show Order-Driven Planning card & click Auto-Load Recipe
    smooth_scroll(page, 150, 1.0)
    auto_load = page.locator("button:has-text('Auto-Load Recipe')")
    if auto_load.is_visible():
        auto_load.click()
        time.sleep(2.0)

    wait_for(t_start, timings_map["scene_08_production_planning"], page)

    # -------------------------------------------------------------------------
    # SCENE 9: Production Run Execution & Costing (Duration: ~38.2s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 9: Production Run Execution & Costing...")
    # Scroll to Raw Material Issue table
    smooth_scroll(page, 450, 1.0)
    time.sleep(1.5)
    # Set cooking oil to 10.5 L
    oil_input = page.locator("input[type='number']").nth(1)
    if oil_input.is_visible():
        oil_input.fill("10.5")
        time.sleep(1.0)

    # Scroll to actual outputs
    smooth_scroll(page, 750, 1.0)
    inputs = page.locator("input[type='number']")
    if inputs.count() >= 5:
        inputs.nth(3).fill("188")
        time.sleep(0.5)
        inputs.nth(4).fill("6")
        time.sleep(0.5)
        inputs.nth(5).fill("9")
        time.sleep(0.5)

    # Overheads
    smooth_scroll(page, 950, 1.0)
    if inputs.count() >= 7:
        inputs.nth(6).fill("1200")
        inputs.nth(7).fill("600")
        time.sleep(1.0)

    # Click Save Run
    save_run = page.locator("button:has-text('Save Run & Reconcile Stock Ledger')")
    if save_run.is_visible():
        save_run.click(force=True)
        time.sleep(3.0)

    # Scroll to show Result Card
    smooth_scroll(page, 1150, 1.2)
    time.sleep(3.0)

    wait_for(t_start, timings_map["scene_09_production_run"], page)

    # -------------------------------------------------------------------------
    # SCENE 10: Auditor Reports & Tally XML (Duration: ~24.1s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 10: Auditor Reports & Tally XML...")
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.0)
    # Switch Role to AUDITOR
    page.locator("#top-role-selector").select_option(value="AUDITOR")
    time.sleep(1.0)
    page.locator("#nav-tab-auditor").click()
    time.sleep(1.5)

    # Show GSTR-1
    gstr1 = page.locator("button:has-text('GSTR-1')")
    if gstr1.is_visible():
        gstr1.click()
        time.sleep(2.0)

    # Show Stock Summary & Ledger
    stock = page.locator("button:has-text('Stock Summary')")
    if stock.is_visible():
        stock.click()
        smooth_scroll(page, 250, 1.0)
        time.sleep(2.5)

    # Show Variance
    var_tab = page.locator("button:has-text('Variance')")
    if var_tab.is_visible():
        var_tab.click()
        time.sleep(1.5)

    # Show Receivables
    rec_tab = page.locator("button:has-text('Receivables')")
    if rec_tab.is_visible():
        rec_tab.click()
        time.sleep(1.5)

    # Point to Export Tally XML button
    smooth_scroll(page, 0, 1.0)
    time.sleep(2.0)

    wait_for(t_start, timings_map["scene_10_auditor_reports"], page)

    # -------------------------------------------------------------------------
    # SCENE 11: Owner Cockpit - Top-to-Bottom Charts Walkthrough (Duration: ~21.9s)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 11: Owner Cockpit Charts Walkthrough...")
    page.evaluate("window.scrollTo(0, 0)")
    time.sleep(1.0)
    # Switch Role to OWNER
    page.locator("#top-role-selector").select_option(value="OWNER")
    time.sleep(1.0)
    page.locator("#nav-tab-overview").click()
    time.sleep(1.5)

    # Top: Channel Performance, Revenue Gauge (82,400 target), Category Performance
    smooth_scroll(page, 100, 1.5)
    time.sleep(3.0)

    # Middle: Gemini AI Assistant & Batch Costing Donut Chart
    smooth_scroll(page, 450, 1.5)
    time.sleep(3.5)

    # Bottom: Recent Invoices feed
    smooth_scroll(page, 800, 1.5)
    time.sleep(3.5)

    # Scroll back to top
    smooth_scroll(page, 0, 1.0)
    time.sleep(2.0)

    wait_for(t_start, timings_map["scene_11_executive_cockpit"], page)

    # Close browser session to finalize recording
    print("Closing Playwright context to write video file...")
    page.close()
    context.close()
    browser.close()
    p.stop()
    print("Playwright recording completed successfully!")

if __name__ == "__main__":
    record_full_demo()
