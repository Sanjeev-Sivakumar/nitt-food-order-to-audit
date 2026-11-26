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
        step = 0.5
        while remaining > 0:
            if page:
                try:
                    page.mouse.move(960 + (int(time.time() * 10) % 20), 540)
                except Exception:
                    pass
            time.sleep(min(step, remaining))
            remaining = target_duration - (time.time() - start_t)

def smooth_scroll(page, target_y, duration=2.0):
    start_y = page.evaluate("window.scrollY")
    steps = 20
    diff = target_y - start_y
    for i in range(1, steps + 1):
        curr_y = start_y + (diff * (i / steps))
        page.evaluate(f"window.scrollTo(0, {curr_y})")
        time.sleep(duration / steps)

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

    # Reset database first to opening benchmark state
    print("Resetting benchmark scenario to clean opening state...")
    try:
        page.request.post("http://localhost:3000/api/benchmark/reset")
    except Exception as e:
        print("Reset note:", e)

    # -------------------------------------------------------------------------
    # SCENE 1: Login Page & Role-Based Access Control
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 1: Login Page...")
    page.goto("http://localhost:3000", wait_until="networkidle")
    time.sleep(2.0)
    
    # Toggle Sign Up to demonstrate RBAC restriction (Salesman only)
    try:
        signup_btn = page.locator("button:has-text('Sign Up')")
        if signup_btn.is_visible():
            signup_btn.click()
            time.sleep(2.5)
            # Switch back to Sign In
            signin_btn = page.locator("button:has-text('Sign In')")
            if signin_btn.is_visible():
                signin_btn.click()
                time.sleep(1.5)
    except Exception:
        pass

    # Click Salesman role card preset to fill login form
    try:
        salesman_preset = page.locator("button:has-text('Salesman')").first
        if salesman_preset.is_visible():
            salesman_preset.click()
            time.sleep(1.5)
        # Click Sign In button
        submit_login = page.locator("button[type='submit']")
        if submit_login.is_visible():
            submit_login.click()
            page.wait_for_load_state("networkidle")
            time.sleep(2.5)
    except Exception as e:
        print("Login action note:", e)

    wait_for(t_start, timings_map["scene_01_login"], page)

    # -------------------------------------------------------------------------
    # SCENE 2: Field Sales Portal & Benchmark Step 4 (Retailer A Order)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 2: Field Sales Portal - Retailer A...")
    try:
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(1.5)
        # Verify GPS Check-in and select Retailer A
        cust_select = page.locator("select").first
        if cust_select.is_visible():
            cust_select.select_option(index=0)
            time.sleep(1.0)
        
        # Smooth scroll down to Product Catalog
        smooth_scroll(page, 400, 1.5)
        time.sleep(1.5)

        # Enter quantity 150 for Murukku 200g
        qty_input = page.locator("input[type='number']").first
        if qty_input.is_visible():
            qty_input.fill("150")
            time.sleep(1.5)

        # Smooth scroll to submit button
        smooth_scroll(page, 650, 1.5)
        time.sleep(1.0)

        # Click Submit Order to Factory
        submit_ord_btn = page.locator("button:has-text('Submit Order to Factory')")
        if submit_ord_btn.is_visible():
            submit_ord_btn.click()
            time.sleep(3.0)
    except Exception as e:
        print("Scene 2 action note:", e)

    wait_for(t_start, timings_map["scene_02_salesman_retailer_a"], page)

    # -------------------------------------------------------------------------
    # SCENE 3: Field Sales Portal & Benchmark Step 6 (Distributor B Order)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 3: Field Sales Portal - Distributor B...")
    try:
        # Scroll back up to customer selector
        smooth_scroll(page, 0, 1.0)
        time.sleep(1.0)
        cust_select = page.locator("select").first
        if cust_select.is_visible():
            cust_select.select_option(index=1) # Distributor B (Bengaluru, KA)
            time.sleep(1.5)

        # Scroll to quantity input
        smooth_scroll(page, 400, 1.2)
        qty_input = page.locator("input[type='number']").first
        if qty_input.is_visible():
            qty_input.fill("120")
            time.sleep(1.5)

        # Scroll to submit
        smooth_scroll(page, 650, 1.2)
        submit_ord_btn = page.locator("button:has-text('Submit Order to Factory')")
        if submit_ord_btn.is_visible():
            submit_ord_btn.click()
            time.sleep(2.5)

        # Scroll down to My Order History
        smooth_scroll(page, 900, 1.5)
        time.sleep(2.5)
    except Exception as e:
        print("Scene 3 action note:", e)

    wait_for(t_start, timings_map["scene_03_salesman_distributor_b"], page)

    # -------------------------------------------------------------------------
    # SCENE 4: Factory Admin Desk & Benchmark Step 1 (Raw Material Purchase)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 4: Admin Desk - Raw Material Purchase...")
    try:
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(1.0)
        
        # Switch Role to ADMIN using reliable ID
        role_select = page.locator("#top-role-selector")
        if role_select.is_visible():
            role_select.select_option(value="ADMIN")
            time.sleep(1.0)

        # Navigate to Admin tab using reliable ID
        admin_nav = page.locator("#nav-tab-admin")
        if admin_nav.is_visible():
            admin_nav.click()
            time.sleep(2.0)

        # Scroll slightly to show Safety Stock Reorder Alert for Cooking Oil
        smooth_scroll(page, 120, 1.0)
        time.sleep(2.5)

        # Click Record Raw Material Purchase
        purchase_btn = page.locator("button:has-text('Record Raw Material Purchase')")
        if purchase_btn.is_visible():
            purchase_btn.click()
            time.sleep(1.5)
            # Fill purchase quantity 60 and rate 45
            qty_inputs = page.locator("input[type='number']")
            if qty_inputs.count() >= 2:
                qty_inputs.nth(0).fill("60")
                time.sleep(0.5)
                qty_inputs.nth(1).fill("45")
                time.sleep(1.0)
            
            # Click Record Purchase in modal
            rec_btn = page.locator("button:has-text('Record Purchase')").last
            if rec_btn.is_visible():
                rec_btn.click()
                time.sleep(2.5)
    except Exception as e:
        print("Scene 4 action note:", e)

    wait_for(t_start, timings_map["scene_04_admin_purchase"], page)

    # -------------------------------------------------------------------------
    # SCENE 5: Admin Desk - Order Verification, Shortage Flag & Approval
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 5: Admin Desk - Verification & Approval...")
    try:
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
    except Exception as e:
        print("Scene 5 action note:", e)

    wait_for(t_start, timings_map["scene_05_admin_verify_shortage"], page)

    # -------------------------------------------------------------------------
    # SCENE 6: Government e-Invoice (NIC IRN) & Physical Dispatch
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 6: Government e-Invoice & Physical Dispatch...")
    try:
        # Check if Invoice Modal is visible (opened automatically by approve)
        close_modal_btn = page.locator("#close-invoice-modal")
        if not close_modal_btn.is_visible():
            view_inv_btn = page.locator("button:has-text('View Invoice')").first
            if view_inv_btn.is_visible():
                view_inv_btn.click()
                time.sleep(1.5)

        # Highlight e-Invoice NIC section
        smooth_scroll(page, 150, 1.0)
        time.sleep(2.5)

        # If Generate Government e-Invoice button is visible, click it
        gen_einvoice_btn = page.locator("button:has-text('Generate Government e-Invoice')")
        if gen_einvoice_btn.is_visible():
            gen_einvoice_btn.click()
            time.sleep(2.5)

        # Close the modal using reliable ID
        if close_modal_btn.is_visible():
            close_modal_btn.click()
            time.sleep(1.5)

        # Scroll to Dispatch Goods button
        smooth_scroll(page, 550, 1.2)
        time.sleep(1.0)
        dispatch_btn = page.locator("button:has-text('Dispatch Goods')").first
        if dispatch_btn.is_visible():
            dispatch_btn.click()
            time.sleep(2.5)
    except Exception as e:
        print("Scene 6 action note:", e)

    wait_for(t_start, timings_map["scene_06_einvoice_dispatch"], page)

    # -------------------------------------------------------------------------
    # SCENE 7: Benchmark Step 7 (Customer Payment Collection)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 7: Payment Collection...")
    try:
        smooth_scroll(page, 0, 1.0)
        time.sleep(1.0)
        # Click Record Customer Payment
        pay_btn = page.locator("button:has-text('Record Customer Payment')")
        if pay_btn.is_visible():
            pay_btn.click()
            time.sleep(1.5)
            # Enter amount 4000
            amt_input = page.locator("input[type='number']").last
            if amt_input.is_visible():
                amt_input.fill("4000")
                time.sleep(1.0)
            # Click Save Payment
            save_pay_btn = page.locator("button:has-text('Save Payment')")
            if save_pay_btn.is_visible():
                save_pay_btn.click()
                time.sleep(2.5)
    except Exception as e:
        print("Scene 7 action note:", e)

    wait_for(t_start, timings_map["scene_07_admin_payment"], page)

    # -------------------------------------------------------------------------
    # SCENE 8: Production Floor & Order-Driven Planning
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 8: Production Floor & Order-Driven Planning...")
    try:
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(1.0)
        
        # Switch Role to PRODUCTION
        role_select = page.locator("#top-role-selector")
        if role_select.is_visible():
            role_select.select_option(value="PRODUCTION")
            time.sleep(1.0)

        # Navigate to Production tab
        prod_nav = page.locator("#nav-tab-production")
        if prod_nav.is_visible():
            prod_nav.click()
            time.sleep(2.0)

        # Toggle Tamil language interface
        lang_btn = page.locator("button:has-text('Switch to Tamil')")
        if lang_btn.is_visible():
            lang_btn.click()
            time.sleep(2.5)
            lang_btn_en = page.locator("button:has-text('Switch to English')")
            if lang_btn_en.is_visible():
                lang_btn_en.click()
                time.sleep(1.5)

        # Demonstrate Order-Driven Planning card
        smooth_scroll(page, 150, 1.0)
        time.sleep(2.0)
        auto_load_btn = page.locator("button:has-text('Auto-Load Recipe')")
        if auto_load_btn.is_visible():
            auto_load_btn.click()
            time.sleep(2.5)
    except Exception as e:
        print("Scene 8 action note:", e)

    wait_for(t_start, timings_map["scene_08_production_planning"], page)

    # -------------------------------------------------------------------------
    # SCENE 9: Production Run Execution (Benchmark Steps 2, 3 & 8)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 9: Production Run Execution & Costing...")
    try:
        # Scroll to Recipe BOM sheet
        smooth_scroll(page, 450, 1.2)
        time.sleep(2.0)

        # Set cooking oil to 10.5 L
        oil_input = page.locator("input[type='number']").nth(1)
        if oil_input.is_visible():
            oil_input.fill("10.5")
            time.sleep(1.0)

        # Scroll to actual outputs
        smooth_scroll(page, 750, 1.2)
        inputs = page.locator("input[type='number']")
        if inputs.count() >= 5:
            inputs.nth(3).fill("188")
            time.sleep(0.5)
            inputs.nth(4).fill("6") # damaged
            time.sleep(0.5)
            inputs.nth(5).fill("9") # cartons
            time.sleep(0.5)

        # Overheads: labour 1200, power 600
        smooth_scroll(page, 950, 1.2)
        time.sleep(1.0)
        if inputs.count() >= 7:
            inputs.nth(6).fill("1200")
            inputs.nth(7).fill("600")
            time.sleep(1.0)

        # Click Save Run & Reconcile Stock Ledger
        save_run_btn = page.locator("button:has-text('Save Run & Reconcile Stock Ledger')")
        if save_run_btn.is_visible():
            save_run_btn.click()
            time.sleep(3.5)

        # Scroll to show Result Card (FEFO batch code, total run cost ₹6,065, unit cost ₹31.54)
        smooth_scroll(page, 1150, 1.5)
        time.sleep(3.0)
    except Exception as e:
        print("Scene 9 action note:", e)

    wait_for(t_start, timings_map["scene_09_production_run"], page)

    # -------------------------------------------------------------------------
    # SCENE 10: Auditor & Statutory Compliance Workspace (Benchmark Step 9)
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 10: Auditor & Statutory Reports...")
    try:
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(1.0)
        
        # Switch Role to AUDITOR
        role_select = page.locator("#top-role-selector")
        if role_select.is_visible():
            role_select.select_option(value="AUDITOR")
            time.sleep(1.0)

        # Navigate to Auditor tab
        audit_nav = page.locator("#nav-tab-auditor")
        if audit_nav.is_visible():
            audit_nav.click()
            time.sleep(2.0)

        # Cycle through report tabs
        # GSTR-1
        gstr1_tab = page.locator("button:has-text('GSTR-1')")
        if gstr1_tab.is_visible():
            gstr1_tab.click()
            time.sleep(2.5)

        # Stock Summary & Ledger
        stock_tab = page.locator("button:has-text('Stock Summary')")
        if stock_tab.is_visible():
            stock_tab.click()
            smooth_scroll(page, 300, 1.5)
            time.sleep(3.0)

        # Production Variance Report
        variance_tab = page.locator("button:has-text('Variance')")
        if variance_tab.is_visible():
            variance_tab.click()
            time.sleep(2.5)

        # Receivables & Ageing
        rec_tab = page.locator("button:has-text('Receivables')")
        if rec_tab.is_visible():
            rec_tab.click()
            time.sleep(2.5)

        # Highlight Export Tally XML button
        smooth_scroll(page, 0, 1.0)
        time.sleep(2.0)
    except Exception as e:
        print("Scene 10 action note:", e)

    wait_for(t_start, timings_map["scene_10_auditor_reports"], page)

    # -------------------------------------------------------------------------
    # SCENE 11: Executive Cockpit: Top-to-Bottom Graph & Chart Walkthrough
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 11: Executive Cockpit Charts Walkthrough...")
    try:
        page.evaluate("window.scrollTo(0, 0)")
        time.sleep(1.0)
        
        # Switch Role to OWNER
        role_select = page.locator("#top-role-selector")
        if role_select.is_visible():
            role_select.select_option(value="OWNER")
            time.sleep(1.0)

        # Navigate to Overview Analytics Dashboard
        overview_nav = page.locator("#nav-tab-overview")
        if overview_nav.is_visible():
            overview_nav.click()
            time.sleep(2.5)

        # Smooth top-to-bottom scroll walking through every chart:
        # Top: Channel Performance, Revenue Gauge (82,400 target), Category Performance
        smooth_scroll(page, 100, 2.0)
        time.sleep(4.0)

        # Middle: AI Assistant & Batch Costing Donut Chart
        smooth_scroll(page, 450, 2.5)
        time.sleep(5.0)

        # Bottom: Recent Invoices, Channel switcher, Date filter
        smooth_scroll(page, 800, 2.5)
        time.sleep(5.0)

        # Scroll back up smoothly
        smooth_scroll(page, 200, 2.0)
        time.sleep(3.0)
    except Exception as e:
        print("Scene 11 action note:", e)

    wait_for(t_start, timings_map["scene_11_executive_cockpit"], page)

    # -------------------------------------------------------------------------
    # SCENE 12: Benchmark Verification Summary & Conclusion
    # -------------------------------------------------------------------------
    t_start = time.time()
    print("Recording Scene 12: Benchmark Verification & Conclusion...")
    try:
        smooth_scroll(page, 0, 1.0)
        time.sleep(3.0)
    except Exception as e:
        print("Scene 12 action note:", e)

    wait_for(t_start, timings_map["scene_12_conclusion"], page)

    # Close browser session to finalize recording
    print("Closing Playwright context to write video file...")
    page.close()
    context.close()
    browser.close()
    p.stop()
    print("Playwright recording completed successfully!")

if __name__ == "__main__":
    record_full_demo()
