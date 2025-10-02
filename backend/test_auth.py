import requests
import json

import requests
import os

# Test admin login
def test_admin_login():
    url = "http://localhost:8000/auth/token"
    
    # Login data
    # Use environment variables for testing
    admin_username = os.getenv('ADMIN_USERNAME', 'admin')
    admin_password = os.getenv('ADMIN_PASSWORD', 'test123')
    
    data = {
        "username": admin_username,
        "password": admin_password
    }
    
    # Send login request
    response = requests.post(
        url,
        data=data,
        headers={"Content-Type": "application/x-www-form-urlencoded"}
    )
    
    print(f"🔐 Login Response: {response.status_code}")
    
    if response.status_code == 200:
        token_data = response.json()
        print(f"✅ Login successful!")
        print(f"🎫 Token: {token_data.get('access_token', 'No token')[:50]}...")
        
        # Test authenticated endpoint
        token = token_data.get('access_token')
        if token:
            test_authenticated_requests(token)
    else:
        print(f"❌ Login failed: {response.text}")

def test_authenticated_requests(token):
    print("\n🧪 Testing authenticated endpoints...")
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    endpoints = [
        "http://localhost:8000/messages/contact",
        "http://localhost:8000/messages/quote", 
        "http://localhost:8000/projects",
        "http://localhost:8000/testimonials"
    ]
    
    for endpoint in endpoints:
        try:
            response = requests.get(endpoint, headers=headers)
            print(f"📡 {endpoint}: {response.status_code}")
            
            if response.status_code == 200:
                data = response.json()
                print(f"   ✅ Data length: {len(data)}")
            else:
                print(f"   ❌ Error: {response.text[:100]}")
                
        except Exception as e:
            print(f"   💥 Exception: {e}")

if __name__ == "__main__":
    test_admin_login()