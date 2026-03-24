"""
LaunchFast AI - New Features API Tests
Tests for: AI Assistant (Jarvis-like) and AI Design Studio
"""
import pytest
import requests
import os
import uuid

BASE_URL = os.environ.get('REACT_APP_BACKEND_URL', 'https://launch-fast-ai.preview.emergentagent.com').rstrip('/')


class TestAIAssistantAPI:
    """AI Assistant (Jarvis-like) API tests"""
    
    @pytest.fixture
    def auth_token(self):
        """Get authentication token for tests"""
        test_email = f"assistant_test_{uuid.uuid4().hex[:8]}@example.com"
        register_data = {
            "email": test_email,
            "password": "AssistantTest123!"
        }
        response = requests.post(f"{BASE_URL}/api/auth/register", json=register_data)
        if response.status_code == 200:
            return response.json()["token"]
        return None
    
    def test_assistant_list_endpoint(self):
        """Test /api/assistant/list returns assistants list"""
        response = requests.get(f"{BASE_URL}/api/assistant/list?user_id=anonymous")
        assert response.status_code == 200
        data = response.json()
        
        assert "success" in data
        assert data["success"] == True
        assert "assistants" in data
        assert isinstance(data["assistants"], list)
        print(f"✓ Assistant list endpoint working - {len(data['assistants'])} assistants")
    
    def test_assistant_create_endpoint(self):
        """Test /api/assistant/create creates a new assistant"""
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        create_data = {
            "name": f"TEST_Jarvis_{uuid.uuid4().hex[:6]}",
            "personality": "helpful",
            "purpose": "general",
            "custom_instructions": "Be extra helpful for testing"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/assistant/create?user_id={test_user_id}",
            json=create_data
        )
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "assistant" in data
        assert data["assistant"]["name"] == create_data["name"]
        assert data["assistant"]["personality"] == "helpful"
        assert data["assistant"]["purpose"] == "general"
        assert data["assistant"]["status"] == "active"
        assert "id" in data["assistant"]
        
        print(f"✓ Assistant create endpoint working - ID: {data['assistant']['id']}")
        return data["assistant"]["id"]
    
    def test_assistant_get_endpoint(self):
        """Test /api/assistant/{id} returns assistant details"""
        # First create an assistant
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        create_data = {
            "name": f"TEST_GetAssistant_{uuid.uuid4().hex[:6]}",
            "personality": "professional",
            "purpose": "fitness"
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/assistant/create?user_id={test_user_id}",
            json=create_data
        )
        assistant_id = create_response.json()["assistant"]["id"]
        
        # Now get the assistant
        response = requests.get(f"{BASE_URL}/api/assistant/{assistant_id}")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "assistant" in data
        assert data["assistant"]["id"] == assistant_id
        assert data["assistant"]["name"] == create_data["name"]
        print(f"✓ Assistant get endpoint working - {data['assistant']['name']}")
    
    def test_assistant_delete_endpoint(self):
        """Test /api/assistant/{id} DELETE soft deletes assistant"""
        # First create an assistant
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        create_data = {
            "name": f"TEST_DeleteAssistant_{uuid.uuid4().hex[:6]}",
            "personality": "friendly",
            "purpose": "study"
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/assistant/create?user_id={test_user_id}",
            json=create_data
        )
        assistant_id = create_response.json()["assistant"]["id"]
        
        # Delete the assistant
        response = requests.delete(f"{BASE_URL}/api/assistant/{assistant_id}")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "message" in data
        print(f"✓ Assistant delete endpoint working - {assistant_id}")
    
    def test_assistant_chat_history_endpoint(self):
        """Test /api/assistant/chat/history/{id} returns chat history"""
        # First create an assistant
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        create_data = {
            "name": f"TEST_HistoryAssistant_{uuid.uuid4().hex[:6]}",
            "personality": "tutor",
            "purpose": "productivity"
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/assistant/create?user_id={test_user_id}",
            json=create_data
        )
        assistant_id = create_response.json()["assistant"]["id"]
        
        # Get chat history (should be empty for new assistant)
        response = requests.get(f"{BASE_URL}/api/assistant/chat/history/{assistant_id}")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "history" in data
        assert isinstance(data["history"], list)
        print(f"✓ Assistant chat history endpoint working - {len(data['history'])} messages")
    
    def test_assistant_sessions_endpoint(self):
        """Test /api/assistant/sessions/{id} returns session list"""
        # First create an assistant
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        create_data = {
            "name": f"TEST_SessionsAssistant_{uuid.uuid4().hex[:6]}",
            "personality": "coach",
            "purpose": "creative"
        }
        
        create_response = requests.post(
            f"{BASE_URL}/api/assistant/create?user_id={test_user_id}",
            json=create_data
        )
        assistant_id = create_response.json()["assistant"]["id"]
        
        # Get sessions
        response = requests.get(f"{BASE_URL}/api/assistant/sessions/{assistant_id}")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "sessions" in data
        assert isinstance(data["sessions"], list)
        print(f"✓ Assistant sessions endpoint working - {len(data['sessions'])} sessions")
    
    def test_assistant_all_types(self):
        """Test creating assistants with all 6 purpose types"""
        purposes = ["general", "fitness", "finance", "study", "productivity", "creative"]
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        
        for purpose in purposes:
            create_data = {
                "name": f"TEST_{purpose.capitalize()}_{uuid.uuid4().hex[:4]}",
                "personality": "helpful",
                "purpose": purpose
            }
            
            response = requests.post(
                f"{BASE_URL}/api/assistant/create?user_id={test_user_id}",
                json=create_data
            )
            assert response.status_code == 200
            data = response.json()
            assert data["success"] == True
            assert data["assistant"]["purpose"] == purpose
        
        print(f"✓ All 6 assistant types created successfully")


class TestDesignStudioAPI:
    """AI Design Studio API tests"""
    
    def test_design_templates_endpoint(self):
        """Test /api/design/templates returns all 6 templates"""
        response = requests.get(f"{BASE_URL}/api/design/templates")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "templates" in data
        assert len(data["templates"]) == 6
        
        # Verify all expected templates exist
        template_ids = [t["id"] for t in data["templates"]]
        expected_templates = ["social_post", "story", "banner", "logo", "ad", "presentation"]
        for expected in expected_templates:
            assert expected in template_ids, f"Missing template: {expected}"
        
        # Verify template structure
        template = data["templates"][0]
        assert "id" in template
        assert "name" in template
        assert "size" in template
        assert "required_fields" in template
        
        print(f"✓ Design templates endpoint working - {len(data['templates'])} templates")
    
    def test_design_history_endpoint(self):
        """Test /api/design/history returns user's design history"""
        response = requests.get(f"{BASE_URL}/api/design/history?user_id=anonymous&limit=20")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "designs" in data
        assert isinstance(data["designs"], list)
        print(f"✓ Design history endpoint working - {len(data['designs'])} designs")
    
    def test_design_projects_list_endpoint(self):
        """Test /api/design/projects/list returns projects"""
        response = requests.get(f"{BASE_URL}/api/design/projects/list?user_id=anonymous")
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "projects" in data
        assert isinstance(data["projects"], list)
        print(f"✓ Design projects list endpoint working - {len(data['projects'])} projects")
    
    def test_design_project_create_endpoint(self):
        """Test /api/design/project creates a new project"""
        test_user_id = f"test_user_{uuid.uuid4().hex[:8]}"
        project_data = {
            "name": f"TEST_Project_{uuid.uuid4().hex[:6]}",
            "description": "Test project for design studio"
        }
        
        response = requests.post(
            f"{BASE_URL}/api/design/project?user_id={test_user_id}",
            json=project_data
        )
        assert response.status_code == 200
        data = response.json()
        
        assert data["success"] == True
        assert "project_id" in data
        assert data["name"] == project_data["name"]
        print(f"✓ Design project create endpoint working - ID: {data['project_id']}")
    
    def test_design_template_structure(self):
        """Test that each template has correct structure"""
        response = requests.get(f"{BASE_URL}/api/design/templates")
        data = response.json()
        
        expected_sizes = {
            "social_post": "1024x1024",
            "story": "1024x1536",
            "banner": "1536x1024",
            "logo": "1024x1024",
            "ad": "1024x1024",
            "presentation": "1536x1024"
        }
        
        for template in data["templates"]:
            template_id = template["id"]
            if template_id in expected_sizes:
                assert template["size"] == expected_sizes[template_id], \
                    f"Template {template_id} has wrong size: {template['size']}"
        
        print("✓ All template sizes are correct")


class TestCheckoutPage:
    """Checkout page API tests"""
    
    def test_pricing_tiers_for_checkout(self):
        """Test pricing tiers are available for checkout"""
        response = requests.get(f"{BASE_URL}/api/pricing/tiers")
        assert response.status_code == 200
        data = response.json()
        
        assert "tiers" in data
        # Verify individual plans exist
        assert "personal" in data["tiers"]
        assert "creator" in data["tiers"]
        # Verify business plans exist
        assert "starter" in data["tiers"]
        assert "professional" in data["tiers"]
        assert "business" in data["tiers"]
        
        print("✓ Pricing tiers available for checkout")


class TestNavigationAndPages:
    """Test navigation between pages"""
    
    def test_health_endpoint(self):
        """Test health endpoint is accessible"""
        response = requests.get(f"{BASE_URL}/api/health")
        assert response.status_code == 200
        data = response.json()
        assert data["status"] == "healthy"
        print("✓ Health endpoint working")


if __name__ == "__main__":
    pytest.main([__file__, "-v", "--tb=short"])
