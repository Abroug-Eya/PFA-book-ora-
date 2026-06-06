#!/usr/bin/env python3
"""
Simple Selenium Test for ISSAT-BIB Login Page
==============================================
Tests: login.html
Install: pip install selenium webdriver-manager
Run:     python test_login.py
"""

import time
from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from webdriver_manager.chrome import ChromeDriverManager
from selenium.webdriver.chrome.service import Service
from selenium.webdriver.chrome.options import Options

# --- CONFIG ---
BASE_URL = "http://localhost:5000/User/html/login.html"

TEST_USERNAME = "dhiaharketi509@gmail.com"
TEST_PASSWORD = "Password@321"

# --- SETUP ---
chrome_options = Options()
chrome_options.add_argument("--window-size=1920,1080")
# chrome_options.add_argument("--headless")  # Uncomment for headless

driver = webdriver.Chrome(
    service=Service(ChromeDriverManager().install()),
    options=chrome_options
)
wait = WebDriverWait(driver, 10)


def test_page_loads():
    """Test 1: Page loads with correct title"""
    driver.get(BASE_URL)
    assert "ISSAT-BIB" in driver.title
    assert "Login" in driver.title
    print("✅ Page loads correctly")


def test_form_elements_exist():
    """Test 2: All form elements are present"""
    driver.get(BASE_URL)

    username = driver.find_element(By.ID, "username")
    assert username.get_attribute("type") == "text"
    assert username.get_attribute("required")

    password = driver.find_element(By.ID, "password")
    assert password.get_attribute("type") == "password"
    assert password.get_attribute("required")

    submit = driver.find_element(By.ID, "submitBtn")
    assert submit.get_attribute("type") == "submit"
    assert submit.is_enabled()

    remember = driver.find_element(By.ID, "remember_me")
    assert remember.is_selected()

    print("✅ All form elements present and correct")


def test_valid_login():
    """Test NEW: Login using valid credentials"""
    driver.get(BASE_URL)

    driver.find_element(By.ID, "username").clear()
    driver.find_element(By.ID, "username").send_keys(TEST_USERNAME)

    driver.find_element(By.ID, "password").clear()
    driver.find_element(By.ID, "password").send_keys(TEST_PASSWORD)

    driver.find_element(By.ID, "submitBtn").click()

    time.sleep(2)

    # Check if redirected (example: dashboard.html or home.html)
    current = driver.current_url

    if "login.html" in current:
        raise Exception("Login failed: still on login page")

    print(f"✅ Valid login succeeded, redirected to: {current}")


def test_empty_username():
    """Test 3: Empty username prevents submission"""
    driver.get(BASE_URL)

    driver.find_element(By.ID, "password").send_keys("somepass")
    driver.find_element(By.ID, "submitBtn").click()

    assert "login.html" in driver.current_url
    print("✅ Empty username blocked")


def test_empty_password():
    """Test 4: Empty password prevents submission"""
    driver.get(BASE_URL)

    driver.find_element(By.ID, "username").send_keys("user")
    driver.find_element(By.ID, "password").clear()
    driver.find_element(By.ID, "submitBtn").click()

    assert "login.html" in driver.current_url
    print("✅ Empty password blocked")


def test_password_toggle():
    """Test 5: Password show/hide toggle works"""
    driver.get(BASE_URL)

    password = driver.find_element(By.ID, "password")
    toggle = driver.find_element(By.ID, "togglePassword")

    assert password.get_attribute("type") == "password"

    toggle.click()
    time.sleep(0.3)

    show_text = toggle.find_element(By.CLASS_NAME, "show-text")
    hide_text = toggle.find_element(By.CLASS_NAME, "hide-text")

    if hide_text.is_displayed():
        print("✅ Password toggle works")
    else:
        print("⚠️ Toggle text didn't switch - check login.js")


def test_forgot_password_modal():
    """Test 6: Forgot password modal opens and closes"""
    driver.get(BASE_URL)

    driver.find_element(By.ID, "forgotPasswordLink").click()
    modal = wait.until(EC.visibility_of_element_located((By.ID, "forgotModal")))
    assert modal.is_displayed()

    assert driver.find_element(By.ID, "resetEmail")

    driver.find_element(By.ID, "closeModal").click()
    modal = driver.find_element(By.ID, "forgotModal")
    assert modal.value_of_css_property("display") == "none"

    print("✅ Forgot password modal works")


def test_register_link():
    """Test 7: Register link navigates correctly"""
    driver.get(BASE_URL)

    driver.find_element(By.XPATH, "//a[@href='register.html']").click()
    wait.until(lambda d: "register.html" in d.current_url)

    assert "register.html" in driver.current_url
    print("✅ Register link navigates correctly")


def test_form_uses_post():
    """Test 8: Form uses POST method (security)"""
    driver.get(BASE_URL)

    form = driver.find_element(By.ID, "loginForm")
    assert form.get_attribute("method").lower() == "post"
    print("✅ Form uses POST method")


def test_welcome_alert_visible():
    """Test 9: Welcome alert is shown on load"""
    driver.get(BASE_URL)

    alert = driver.find_element(By.ID, "welcomeAlert")
    assert alert.is_displayed()
    assert "Welcome To Our Safe Place" in alert.text
    print("✅ Welcome alert visible")


def test_error_alert_hidden():
    """Test 10: Error alert is hidden initially"""
    driver.get(BASE_URL)

    alert = driver.find_element(By.ID, "errorAlert")
    assert alert.value_of_css_property("display") == "none"
    print("✅ Error alert hidden initially")


def test_page_load_time():
    """Test 11: Page loads under 5 seconds"""
    start = time.time()
    driver.get(BASE_URL)
    wait.until(EC.presence_of_element_located((By.ID, "loginForm")))
    elapsed = time.time() - start

    assert elapsed < 5.0
    print(f"✅ Page loaded in {elapsed:.2f}s")


# --- RUN ALL TESTS ---
if __name__ == "__main__":
    tests = [
        test_page_loads,
        test_form_elements_exist,
        test_valid_login,          # ✅ Added here
        test_empty_username,
        test_empty_password,
        test_password_toggle,
        test_forgot_password_modal,
        test_register_link,
        test_form_uses_post,
        test_welcome_alert_visible,
        test_error_alert_hidden,
        test_page_load_time,
    ]

    passed = 0
    failed = 0

    for test in tests:
        try:
            test()
            passed += 1
        except Exception as e:
            print(f"❌ {test.__name__} FAILED: {e}")
            failed += 1

    print(f"\n{'='*40}")
    print(f"Results: {passed} passed, {failed} failed")
    print(f"{'='*40}")

    driver.quit()