import requests
import sys
from datetime import datetime
import json

class ClinicaVidaNovaAPITester:
    def __init__(self, base_url="https://medico-ao.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.appointment_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.api_url}/{endpoint}" if endpoint else self.api_url
        default_headers = {'Content-Type': 'application/json'}
        if headers:
            default_headers.update(headers)
        if self.token and 'Authorization' not in default_headers:
            default_headers['Authorization'] = f'Bearer {self.token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=default_headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=default_headers, timeout=10)
            elif method == 'PATCH':
                response = requests.patch(url, json=data, headers=default_headers, timeout=10)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                if response.status_code != 204:  # No content responses
                    try:
                        response_data = response.json()
                        print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                        return success, response_data
                    except:
                        return success, {}
                return success, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                try:
                    error_data = response.json()
                    print(f"   Error: {error_data}")
                except:
                    print(f"   Error text: {response.text[:200]}")
                return False, {}

        except requests.exceptions.ConnectionError as e:
            print(f"❌ Failed - Connection Error: {str(e)}")
            return False, {}
        except requests.exceptions.Timeout as e:
            print(f"❌ Failed - Timeout Error: {str(e)}")
            return False, {}
        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        success, response = self.run_test("Root API", "GET", "", 200)
        return success

    def test_get_services(self):
        """Test getting services list"""
        success, response = self.run_test("Get Services", "GET", "services", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} services")
            for service in response[:2]:  # Show first 2 services
                print(f"   - {service.get('nome', 'N/A')}: {service.get('descricao', 'N/A')}")
        return success

    def test_get_doctors(self):
        """Test getting doctors list"""
        success, response = self.run_test("Get Doctors", "GET", "doctors", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} doctors")
            for doctor in response[:2]:  # Show first 2 doctors
                print(f"   - {doctor.get('nome', 'N/A')} - {doctor.get('especialidade', 'N/A')}")
        return success

    def test_get_settings(self):
        """Test getting clinic settings"""
        success, response = self.run_test("Get Settings", "GET", "settings", 200)
        if success:
            print(f"   Clinic: {response.get('clinic_name', 'N/A')}")
            print(f"   WhatsApp: {response.get('whatsapp_number', 'N/A')}")
            print(f"   Address: {response.get('clinic_address', 'N/A')}")
        return success

    def test_create_appointment(self):
        """Test creating an appointment"""
        appointment_data = {
            "nome": "João Silva Teste",
            "telefone": "923456789",
            "servico": "Consultas Gerais",
            "data_preferida": "2024-12-25",
            "mensagem": "Teste automatizado"
        }
        success, response = self.run_test("Create Appointment", "POST", "appointments", 200, appointment_data)
        if success and response.get('id'):
            self.appointment_id = response['id']
            print(f"   Created appointment ID: {self.appointment_id}")
        return success

    def test_admin_login_invalid(self):
        """Test admin login with invalid credentials"""
        login_data = {"username": "wrong", "password": "wrong"}
        success, response = self.run_test("Admin Login (Invalid)", "POST", "admin/login", 401, login_data)
        return success

    def test_admin_login_valid(self):
        """Test admin login with valid credentials"""
        login_data = {"username": "admin", "password": "admin123"}
        success, response = self.run_test("Admin Login (Valid)", "POST", "admin/login", 200, login_data)
        if success and response.get('token'):
            self.token = response['token']
            print(f"   Token received: {self.token[:20]}...")
        return success

    def test_admin_get_appointments(self):
        """Test getting appointments as admin"""
        if not self.token:
            print("❌ No admin token available - skipping")
            return False
        success, response = self.run_test("Get Admin Appointments", "GET", "admin/appointments", 200)
        if success and isinstance(response, list):
            print(f"   Found {len(response)} appointments")
        return success

    def test_admin_update_appointment_status(self):
        """Test updating appointment status"""
        if not self.token or not self.appointment_id:
            print("❌ No admin token or appointment ID available - skipping")
            return False
        
        status_data = {"status": "confirmado"}
        success, response = self.run_test(
            "Update Appointment Status", 
            "PATCH", 
            f"admin/appointments/{self.appointment_id}", 
            200, 
            status_data
        )
        return success

def main():
    print("🏥 Testando API da Clínica Vida Nova")
    print("=" * 50)
    
    tester = ClinicaVidaNovaAPITester()
    
    # Test public endpoints
    print("\n📋 Testing Public Endpoints:")
    tester.test_root_endpoint()
    tester.test_get_services()
    tester.test_get_doctors()
    tester.test_get_settings()
    tester.test_create_appointment()
    
    # Test admin authentication
    print("\n🔐 Testing Admin Authentication:")
    tester.test_admin_login_invalid()
    tester.test_admin_login_valid()
    
    # Test admin protected endpoints
    print("\n👨‍⚕️ Testing Admin Protected Endpoints:")
    tester.test_admin_get_appointments()
    tester.test_admin_update_appointment_status()
    
    # Print final results
    print("\n" + "=" * 50)
    print(f"📊 RESULTADOS FINAIS:")
    print(f"   Testes executados: {tester.tests_run}")
    print(f"   Testes aprovados: {tester.tests_passed}")
    print(f"   Taxa de sucesso: {(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "0%")
    
    if tester.tests_passed == tester.tests_run:
        print("🎉 Todos os testes passaram!")
        return 0
    else:
        print(f"⚠️  {tester.tests_run - tester.tests_passed} testes falharam")
        return 1

if __name__ == "__main__":
    sys.exit(main())