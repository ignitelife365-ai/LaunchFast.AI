import requests
import sys
import json
import time
from datetime import datetime

class LaunchFastAITester:
    def __init__(self, base_url="https://fast-cash-app-8.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.token = None
        self.user_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details,
            "timestamp": datetime.now().isoformat()
        })

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        test_headers = {'Content-Type': 'application/json'}
        
        if self.token:
            test_headers['Authorization'] = f'Bearer {self.token}'
        
        if headers:
            test_headers.update(headers)

        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=test_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=test_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=test_headers, timeout=30)

            success = response.status_code == expected_status
            
            if success:
                self.log_test(name, True)
                try:
                    return True, response.json()
                except:
                    return True, response.text
            else:
                error_detail = f"Expected {expected_status}, got {response.status_code}"
                try:
                    error_detail += f" - {response.json()}"
                except:
                    error_detail += f" - {response.text[:200]}"
                self.log_test(name, False, error_detail)
                return False, {}

        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_health_check(self):
        """Test basic health endpoint"""
        return self.run_test("Health Check", "GET", "health", 200)

    def test_register(self, email, password, name):
        """Test user registration"""
        success, response = self.run_test(
            "User Registration",
            "POST",
            "auth/register",
            200,
            data={"email": email, "password": password, "name": name}
        )
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_login(self, email, password):
        """Test user login"""
        success, response = self.run_test(
            "User Login",
            "POST",
            "auth/login",
            200,
            data={"email": email, "password": password}
        )
        if success and 'token' in response:
            self.token = response['token']
            self.user_id = response['user']['id']
            return True
        return False

    def test_get_user_profile(self):
        """Test getting user profile"""
        success, response = self.run_test(
            "Get User Profile",
            "GET",
            "auth/me",
            200
        )
        return success and 'id' in response

    def test_generate_landing_page(self):
        """Test AI landing page generation"""
        success, response = self.run_test(
            "Generate Landing Page",
            "POST",
            "generate/landing-page",
            200,
            data={
                "business_type": "SaaS productivity tool",
                "target_audience": "Small business owners",
                "key_features": ["Easy to use", "Fast results", "Affordable pricing"],
                "tone": "professional"
            }
        )
        return success and 'content' in response

    def test_create_landing_page(self):
        """Test creating a landing page"""
        success, response = self.run_test(
            "Create Landing Page",
            "POST",
            "pages",
            200,
            data={
                "title": "Test Landing Page",
                "content": {
                    "hero_headline": "Test Headline",
                    "hero_subheadline": "Test Subheadline",
                    "cta_text": "Get Started"
                },
                "published": False
            }
        )
        if success and 'id' in response:
            return response['id']
        return None

    def test_get_landing_pages(self):
        """Test getting user's landing pages"""
        success, response = self.run_test(
            "Get Landing Pages",
            "GET",
            "pages",
            200
        )
        return success

    def test_delete_landing_page(self, page_id):
        """Test deleting a landing page"""
        success, response = self.run_test(
            "Delete Landing Page",
            "DELETE",
            f"pages/{page_id}",
            200
        )
        return success

    def test_request_custom_agent(self):
        """Test requesting a custom AI agent"""
        success, response = self.run_test(
            "Request Custom Agent",
            "POST",
            "agents/request",
            200,
            data={
                "name": "Test Finance Agent",
                "industry": "Finance",
                "task": "Invoice generation",
                "requirements": "Automated invoice creation and tracking",
                "tone": "professional",
                "complexity": "basic"
            }
        )
        if success and 'agent_id' in response:
            return response['agent_id']
        return None

    def test_get_marketplace_agents(self):
        """Test getting marketplace agents"""
        success, response = self.run_test(
            "Get Marketplace Agents",
            "GET",
            "agents/marketplace",
            200
        )
        return success and 'agents' in response

    def test_get_my_agents(self):
        """Test getting user's agents"""
        success, response = self.run_test(
            "Get My Agents",
            "GET",
            "agents/my-agents",
            200
        )
        return success and 'agents' in response

    def test_create_checkout_session(self):
        """Test creating a checkout session"""
        success, response = self.run_test(
            "Create Checkout Session",
            "POST",
            "checkout/session",
            200,
            data={
                "package_id": "pro_monthly",
                "origin_url": "https://fast-cash-app-8.preview.emergentagent.com",
                "metadata": {"test": "true"}
            }
        )
        if success and 'session_id' in response:
            return response['session_id']
        return None

    def test_free_plan_limitation(self):
        """Test free plan page creation limitation"""
        # Try to create a second page (should fail for free users)
        success, response = self.run_test(
            "Free Plan Limitation Test",
            "POST",
            "pages",
            403,  # Should be forbidden
            data={
                "title": "Second Test Page",
                "content": {"hero_headline": "Second Page"},
                "published": False
            }
        )
        return success  # Success means we got the expected 403 error

    def run_comprehensive_test(self):
        """Run all tests in sequence"""
        print("🚀 Starting LaunchFast AI Backend Testing")
        print("=" * 60)
        
        # Generate unique test user
        timestamp = datetime.now().strftime('%H%M%S')
        test_email = f"test_user_{timestamp}@example.com"
        test_password = "TestPass123!"
        test_name = f"Test User {timestamp}"

        # Basic health check
        self.test_health_check()

        # Authentication tests
        if not self.test_register(test_email, test_password, test_name):
            print("❌ Registration failed, stopping tests")
            return False

        if not self.test_get_user_profile():
            print("❌ User profile fetch failed")

        # Test login with same credentials
        self.token = None  # Clear token to test login
        if not self.test_login(test_email, test_password):
            print("❌ Login failed")

        # Landing page tests
        print("\n📄 Testing Landing Page Features...")
        self.test_generate_landing_page()
        
        page_id = self.test_create_landing_page()
        self.test_get_landing_pages()
        
        # Test free plan limitation
        self.test_free_plan_limitation()
        
        if page_id:
            self.test_delete_landing_page(page_id)

        # AI Agent tests
        print("\n🤖 Testing AI Agent Features...")
        agent_id = self.test_request_custom_agent()
        self.test_get_marketplace_agents()
        self.test_get_my_agents()

        # Payment tests
        print("\n💳 Testing Payment Features...")
        session_id = self.test_create_checkout_session()

        # Print final results
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} tests passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print(f"⚠️  {self.tests_run - self.tests_passed} tests failed")
            return False

def main():
    tester = LaunchFastAITester()
    success = tester.run_comprehensive_test()
    
    # Save detailed results
    with open('/app/test_reports/backend_test_results.json', 'w') as f:
        json.dump({
            "timestamp": datetime.now().isoformat(),
            "total_tests": tester.tests_run,
            "passed_tests": tester.tests_passed,
            "success_rate": tester.tests_passed / tester.tests_run if tester.tests_run > 0 else 0,
            "test_details": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())