"""
LaunchFast AI API Tests
Tests for: Health, Pricing, Enterprise Contact, Admin Dashboard, Auth, and Core Features
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://sales-ai-deploy.preview.emergentagent.com').rstrip('/')

class TestHealthAndPricing:
    """Health check and pricing tier tests"""
    
    def test_health_endpoint(self):
        """Test /api/health returns healthy status"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        print("✓ Health endpoint working")
    
    def test_pricing_tiers_endpoint(self):
        """Test /api/pricing/tiers returns all pricing tiers"""
        response = requests.get(f"{BASE_URL}/api/pricing/tiers")
        assert response.status_code == 200
        data = response.json()
        assert "tiers" in data
        
        # Verify all expected tiers exist
        expected_tiers = ["personal", "creator", "starter", "professional", "business", "growth", "enterprise", "enterprise_plus"]
        for tier in expected_tiers:
            assert tier in data["tiers"], f"Missing tier: {tier}"
        
        # Verify tier structure
        starter = data["tiers"]["starter"]
        assert starter["name"] == "Starter"
        assert starter["price_monthly"] == 49.0
        assert "features" in starter
        print("✓ Pricing tiers endpoint working with all 8 tiers")


class TestEnterpriseContact:
    """Enterprise contact form submission tests"""
    
    def test_enterprise_contact_submission(self):
        """Test /api/enterprise/contact accepts form submissions"""
        test_data = {
            "company_name": f"TEST_Company_{uuid.uuid4().hex[:8]}",
            "contact_name": "Test Contact",
            "email": f"test_{uuid.uuid4().hex[:8]}@testcorp.com",
            "industry": "Technology",
            "company_size": "51-200 employees",
            "phone": "+1-555-0123",
            "primary_use_cases": ["Customer Support Automation", "Sales & Lead Generation"],
            "timeline": "1-3 months",
            "budget_range": "$5,000 - $10,000/month"
        }
        
        response = requests.post(f"{BASE_URL}/api/enterprise/contact", json=test_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "message" in data
        assert "contact_id" in data
        assert "next_steps" in data
        assert data["message"] == "Enterprise inquiry submitted successfully"
        print(f"✓ Enterprise contact submission working - ID: {data['contact_id']}")
        
        return data["contact_id"]
    
    def test_enterprise_contact_minimal_data(self):
        """Test enterprise contact with minimal required data"""
        test_data = {
            "company_name": f"TEST_MinimalCorp_{uuid.uuid4().hex[:8]}",
            "contact_name": "Minimal Test",
            "email": f"minimal_{uuid.uuid4().hex[:8]}@test.com"
        }
        
        response = requests.post(f"{BASE_URL}/api/enterprise/contact", json=test_data)
        assert response.status_code == 200
        data = response.json()
        assert "contact_id" in data
        print("✓ Enterprise contact with minimal data working")


class TestAdminEndpoints:
    """Admin dashboard API tests"""
    
    def test_admin_enterprise_contacts(self):
        """Test /api/admin/enterprise-contacts returns contacts list"""
        response = requests.get(f"{BASE_URL}/api/admin/enterprise-contacts")
        assert response.status_code == 200
        data = response.json()
        assert "contacts" in data
        assert isinstance(data["contacts"], list)
        print(f"✓ Admin enterprise contacts endpoint working - {len(data['contacts'])} contacts")
    
    def test_admin_agent_configs(self):
        """Test /api/admin/agent-configs returns agent configurations"""
        response = requests.get(f"{BASE_URL}/api/admin/agent-configs")
        assert response.status_code == 200
        data = response.json()
        assert "agents" in data
        assert isinstance(data["agents"], list)
        print(f"✓ Admin agent configs endpoint working - {len(data['agents'])} agents")
    
    def test_admin_users(self):
        """Test /api/admin/users returns users list (without password hashes)"""
        response = requests.get(f"{BASE_URL}/api/admin/users")
        assert response.status_code == 200
        data = response.json()
        assert "users" in data
        assert isinstance(data["users"], list)
        
        # Verify password_hash is not exposed
        for user in data["users"]:
            assert "password_hash" not in user, "Password hash should not be exposed"
        print(f"✓ Admin users endpoint working - {len(data['users'])} users (no password hashes)")
    
    def test_admin_issues(self):
        """Test /api/admin/issues returns QA issues list"""
        response = requests.get(f"{BASE_URL}/api/admin/issues")
        assert response.status_code == 200
        data = response.json()
        assert "issues" in data
        assert isinstance(data["issues"], list)
        print(f"✓ Admin issues endpoint working - {len(data['issues'])} issues")
    
    def test_admin_analytics(self):
        """Test /api/admin/analytics returns dashboard analytics"""
        response = requests.get(f"{BASE_URL}/api/admin/analytics")
        assert response.status_code == 200
        data = response.json()
        
        # Verify all expected analytics fields
        expected_fields = ["total_users", "total_agents", "total_pages", "total_contacts", "total_payments", "contact_statuses"]
        for field in expected_fields:
            assert field in data, f"Missing analytics field: {field}"
        
        assert isinstance(data["total_users"], int)
        assert isinstance(data["total_agents"], int)
        print(f"✓ Admin analytics endpoint working - {data['total_users']} users, {data['total_agents']} agents")


class TestAuthFlow:
    """User authentication tests"""
    
    def test_user_registration(self):
        """Test user registration flow"""
        test_email = f"test_{uuid.uuid4().hex[:8]}@example.com"
        test_data = {
            "email": test_email,
            "password": "TestPassword123!",
            "name": "Test User",
            "company_name": "TEST_Company"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/register", json=test_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == test_email
        assert data["user"]["subscription_plan"] == "free"
        print(f"✓ User registration working - {test_email}")
        
        return data["token"], data["user"]["id"]
    
    def test_user_login(self):
        """Test user login flow"""
        # First register a user
        test_email = f"login_test_{uuid.uuid4().hex[:8]}@example.com"
        register_data = {
            "email": test_email,
            "password": "LoginTest123!"
        }
        
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json=register_data)
        assert reg_response.status_code == 200
        
        # Now login
        login_data = {
            "email": test_email,
            "password": "LoginTest123!"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "token" in data
        assert "user" in data
        assert data["user"]["email"] == test_email
        print(f"✓ User login working - {test_email}")
    
    def test_invalid_login(self):
        """Test login with invalid credentials returns 401"""
        login_data = {
            "email": "nonexistent@test.com",
            "password": "wrongpassword"
        }
        
        response = requests.post(f"{BASE_URL}/api/auth/login", json=login_data)
        assert response.status_code == 401
        print("✓ Invalid login correctly returns 401")
    
    def test_get_me_authenticated(self):
        """Test /api/auth/me with valid token"""
        # Register and get token
        test_email = f"me_test_{uuid.uuid4().hex[:8]}@example.com"
        register_data = {
            "email": test_email,
            "password": "MeTest123!"
        }
        
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json=register_data)
        token = reg_response.json()["token"]
        
        # Get user profile
        headers = {"Authorization": f"Bearer {token}"}
        response = requests.get(f"{BASE_URL}/api/auth/me", headers=headers)
        assert response.status_code == 200
        data = response.json()
        
        assert data["email"] == test_email
        assert "subscription_plan" in data
        print("✓ Get authenticated user profile working")
    
    def test_get_me_unauthenticated(self):
        """Test /api/auth/me without token returns 403"""
        response = requests.get(f"{BASE_URL}/api/auth/me")
        assert response.status_code == 403
        print("✓ Unauthenticated /me correctly returns 403")


class TestMarketplace:
    """AI Agent marketplace tests"""
    
    def test_marketplace_agents(self):
        """Test /api/agents/marketplace returns preset agents"""
        response = requests.get(f"{BASE_URL}/api/agents/marketplace")
        assert response.status_code == 200
        data = response.json()
        
        assert "agents" in data
        assert len(data["agents"]) >= 4
        
        # Verify agent structure
        agent = data["agents"][0]
        assert "id" in agent
        assert "name" in agent
        assert "type" in agent
        assert "description" in agent
        assert "features" in agent
        print(f"✓ Marketplace agents endpoint working - {len(data['agents'])} preset agents")


class TestContactSales:
    """Contact sales endpoint tests"""
    
    def test_contact_sales(self):
        """Test /api/contact/sales endpoint"""
        test_data = {
            "name": "Sales Test User",
            "email": f"sales_test_{uuid.uuid4().hex[:8]}@test.com",
            "company": "TEST_SalesCompany",
            "company_size": "51-200 employees",
            "message": "Testing sales contact form",
            "interested_tier": "enterprise"
        }
        
        response = requests.post(f"{BASE_URL}/api/contact/sales", json=test_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "message" in data
        assert "contact_id" in data
        print(f"✓ Contact sales endpoint working - ID: {data['contact_id']}")


class TestCalendarAndBooking:
    """Calendar availability and demo booking tests"""
    
    def test_calendar_availability(self):
        """Test /api/calendar/availability returns available slots"""
        response = requests.get(f"{BASE_URL}/api/calendar/availability")
        assert response.status_code == 200
        data = response.json()
        
        assert "availability" in data
        assert len(data["availability"]) > 0
        
        # Verify slot structure
        day = data["availability"][0]
        assert "date" in day
        assert "slots" in day
        assert len(day["slots"]) > 0
        print(f"✓ Calendar availability endpoint working - {len(data['availability'])} days available")
    
    def test_book_demo(self):
        """Test /api/calendar/book demo booking"""
        test_data = {
            "contact_email": f"demo_test_{uuid.uuid4().hex[:8]}@test.com",
            "contact_name": "Demo Test User",
            "company": "TEST_DemoCompany",
            "date": "2026-03-25",
            "time": "10:00"
        }
        
        response = requests.post(f"{BASE_URL}/api/calendar/book", json=test_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "message" in data
        assert "booking_id" in data
        assert "confirmation" in data
        print(f"✓ Demo booking endpoint working - ID: {data['booking_id']}")


class TestPartnerProgram:
    """Partner program application tests"""
    
    def test_partner_application(self):
        """Test /api/partners/apply endpoint"""
        test_data = {
            "company_name": f"TEST_PartnerCorp_{uuid.uuid4().hex[:8]}",
            "contact_name": "Partner Test",
            "email": f"partner_{uuid.uuid4().hex[:8]}@test.com",
            "phone": "+1-555-0199",
            "partner_type": "Reseller",
            "company_size": "11-50 employees",
            "current_clients": "50-100",
            "website": "https://testpartner.com",
            "message": "Testing partner application"
        }
        
        response = requests.post(f"{BASE_URL}/api/partners/apply", json=test_data)
        assert response.status_code == 200
        data = response.json()
        
        assert "message" in data
        assert "application_id" in data
        print(f"✓ Partner application endpoint working - ID: {data['application_id']}")


class TestCustomerServiceChat:
    """Customer service chat endpoint tests - New human-like chatbot feature"""
    
    def test_customer_service_chat_authenticated(self):
        """Test /api/customer-service/chat with authenticated user"""
        # First register and get token
        test_email = f"chat_test_{uuid.uuid4().hex[:8]}@example.com"
        register_data = {
            "email": test_email,
            "password": "ChatTest123!"
        }
        
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json=register_data)
        assert reg_response.status_code == 200
        token = reg_response.json()["token"]
        
        # Test chat endpoint
        headers = {"Authorization": f"Bearer {token}"}
        chat_data = {
            "message": "What are your pricing plans?",
            "agent_name": "Sarah",
            "conversation_history": []
        }
        
        response = requests.post(f"{BASE_URL}/api/customer-service/chat", json=chat_data, headers=headers)
        assert response.status_code == 200
        data = response.json()
        
        assert "response" in data
        assert "agent" in data
        assert data["agent"] == "Sarah"
        assert len(data["response"]) > 0
        print(f"✓ Customer service chat working - Agent: {data['agent']}")
    
    def test_customer_service_chat_unauthenticated(self):
        """Test /api/customer-service/chat without authentication returns 403"""
        chat_data = {
            "message": "Hello",
            "agent_name": "Sarah",
            "conversation_history": []
        }
        
        response = requests.post(f"{BASE_URL}/api/customer-service/chat", json=chat_data)
        assert response.status_code == 403
        print("✓ Customer service chat correctly requires authentication")
    
    def test_customer_service_chat_with_history(self):
        """Test customer service chat with conversation history"""
        # Register and get token
        test_email = f"chat_history_{uuid.uuid4().hex[:8]}@example.com"
        register_data = {
            "email": test_email,
            "password": "ChatHistory123!"
        }
        
        reg_response = requests.post(f"{BASE_URL}/api/auth/register", json=register_data)
        token = reg_response.json()["token"]
        
        headers = {"Authorization": f"Bearer {token}"}
        
        # First message
        chat_data = {
            "message": "Tell me about your features",
            "agent_name": "Sarah",
            "conversation_history": [
                {"role": "assistant", "content": "Hey there! I'm Sarah from the LaunchFast team."},
                {"role": "user", "content": "Hi Sarah!"}
            ]
        }
        
        response = requests.post(f"{BASE_URL}/api/customer-service/chat", json=chat_data, headers=headers)
        assert response.status_code == 200
        data = response.json()
        
        assert "response" in data
        assert len(data["response"]) > 0
        print("✓ Customer service chat with conversation history working")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
