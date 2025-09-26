#!/usr/bin/env python3
"""
Test script to debug Paperless NGX integration
Run this script to test your Paperless configuration
"""

import os
import requests
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configuration
PAPERLESS_TOKEN = os.getenv('PAPERLESS_TOKEN', '')
PAPERLESS_BASE_URL = os.getenv('PAPERLESS_BASE_URL', 'http://localhost:8001')
HEADERS = {"Authorization": f"Token {PAPERLESS_TOKEN}"}
PAPERLESS_URL = f"{PAPERLESS_BASE_URL}/api/documents/post_document/"
TAGS_URL = f"{PAPERLESS_BASE_URL}/api/tags/"

def test_paperless_connection():
    """Test basic connection to Paperless NGX"""
    print("🔍 Testing Paperless NGX Connection...")
    print(f"Base URL: {PAPERLESS_BASE_URL}")
    print(f"Token: {'*' * len(PAPERLESS_TOKEN) if PAPERLESS_TOKEN else 'NOT SET'}")
    print(f"Headers: {HEADERS}")
    
    if not PAPERLESS_TOKEN:
        print("❌ PAPERLESS_TOKEN not set in environment variables")
        return False
    
    if not PAPERLESS_BASE_URL:
        print("❌ PAPERLESS_BASE_URL not set in environment variables")
        return False
    
    # Test connection to Paperless
    try:
        response = requests.get(f"{PAPERLESS_BASE_URL}/api/", headers=HEADERS)
        print(f"Connection test response: {response.status_code}")
        
        if response.status_code == 200:
            print("✅ Successfully connected to Paperless NGX")
            return True
        else:
            print(f"❌ Connection failed: {response.status_code} - {response.text}")
            return False
            
    except requests.exceptions.ConnectionError:
        print("❌ Cannot connect to Paperless NGX - is it running?")
        return False
    except Exception as e:
        print(f"❌ Error connecting to Paperless: {e}")
        return False

def test_tags_api():
    """Test tags API"""
    print("\n🏷️  Testing Tags API...")
    
    try:
        response = requests.get(TAGS_URL, headers=HEADERS)
        print(f"Tags API response: {response.status_code}")
        
        if response.status_code == 200:
            tags = response.json()
            print(f"✅ Tags API working - found {len(tags.get('results', []))} tags")
            return True
        else:
            print(f"❌ Tags API failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing tags API: {e}")
        return False

def test_create_tag():
    """Test creating a tag"""
    print("\n➕ Testing Tag Creation...")
    
    test_tag_name = "test_tag_hms"
    
    try:
        # Try to create a test tag
        response = requests.post(
            TAGS_URL,
            headers=HEADERS,
            json={"name": test_tag_name}
        )
        
        print(f"Create tag response: {response.status_code}")
        print(f"Response: {response.text}")
        
        if response.status_code == 201:
            tag_id = response.json().get("id")
            print(f"✅ Successfully created tag '{test_tag_name}' with ID: {tag_id}")
            
            # Clean up - delete the test tag
            delete_response = requests.delete(
                f"{TAGS_URL}{tag_id}/",
                headers=HEADERS
            )
            if delete_response.status_code == 204:
                print(f"✅ Cleaned up test tag")
            
            return True
        else:
            print(f"❌ Failed to create tag: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ Error testing tag creation: {e}")
        return False

def main():
    print("🚀 Paperless NGX Integration Test")
    print("=" * 50)
    
    # Test connection
    if not test_paperless_connection():
        print("\n❌ Basic connection failed. Please check:")
        print("1. Paperless NGX is running")
        print("2. PAPERLESS_BASE_URL is correct")
        print("3. PAPERLESS_TOKEN is valid")
        return
    
    # Test tags API
    if not test_tags_api():
        print("\n❌ Tags API failed. Please check your token permissions.")
        return
    
    # Test tag creation
    if not test_create_tag():
        print("\n❌ Tag creation failed. Please check your token permissions.")
        return
    
    print("\n✅ All tests passed! Paperless NGX integration should work.")
    print("\n📝 Next steps:")
    print("1. Make sure your .env file has the correct PAPERLESS_TOKEN and PAPERLESS_BASE_URL")
    print("2. Check Django logs when creating patients to see detailed upload information")
    print("3. Verify that Paperless NGX is accessible from your Django server")

if __name__ == "__main__":
    main()
