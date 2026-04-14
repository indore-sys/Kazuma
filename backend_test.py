import requests
import sys
import json
from datetime import datetime

class KazumaAPITester:
    def __init__(self, base_url="https://kazuma-ecommerce.preview.Kazumaagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.session = requests.Session()
        self.session.headers.update({'Content-Type': 'application/json'})
        self.tests_run = 0
        self.tests_passed = 0
        self.cart_id = None
        self.product_ids = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
        
        if details:
            print(f"   Details: {details}")

    def test_api_root(self):
        """Test API root endpoint"""
        try:
            response = self.session.get(f"{self.api_url}/")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Message: {data.get('message', 'N/A')}"
            self.log_test("API Root", success, details)
            return success
        except Exception as e:
            self.log_test("API Root", False, str(e))
            return False

    def test_seed_products(self):
        """Test seeding products"""
        try:
            response = self.session.post(f"{self.api_url}/seed")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", {data.get('message', 'N/A')}"
            self.log_test("Seed Products", success, details)
            return success
        except Exception as e:
            self.log_test("Seed Products", False, str(e))
            return False

    def test_get_products(self):
        """Test getting all products"""
        try:
            response = self.session.get(f"{self.api_url}/products")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                self.product_ids = [p['product_id'] for p in data]
                details += f", Found {len(data)} products"
            self.log_test("Get Products", success, details)
            return success, data if success else []
        except Exception as e:
            self.log_test("Get Products", False, str(e))
            return False, []

    def test_get_featured_products(self):
        """Test getting featured products"""
        try:
            response = self.session.get(f"{self.api_url}/products/featured")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Found {len(data)} featured products"
            self.log_test("Get Featured Products", success, details)
            return success
        except Exception as e:
            self.log_test("Get Featured Products", False, str(e))
            return False

    def test_get_categories(self):
        """Test getting categories"""
        try:
            response = self.session.get(f"{self.api_url}/categories")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Found {len(data.get('categories', []))} categories"
            self.log_test("Get Categories", success, details)
            return success
        except Exception as e:
            self.log_test("Get Categories", False, str(e))
            return False

    def test_get_product_by_slug(self):
        """Test getting product by slug"""
        try:
            response = self.session.get(f"{self.api_url}/products/k-pro-130")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Product: {data.get('name', 'N/A')}"
            self.log_test("Get Product by Slug", success, details)
            return success
        except Exception as e:
            self.log_test("Get Product by Slug", False, str(e))
            return False

    def test_get_cart(self):
        """Test getting cart"""
        try:
            response = self.session.get(f"{self.api_url}/cart")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                self.cart_id = data.get('cart_id')
                details += f", Cart ID: {self.cart_id}, Items: {len(data.get('items', []))}"
            self.log_test("Get Cart", success, details)
            return success
        except Exception as e:
            self.log_test("Get Cart", False, str(e))
            return False

    def test_add_to_cart(self):
        """Test adding product to cart"""
        if not self.product_ids:
            self.log_test("Add to Cart", False, "No products available")
            return False
        
        try:
            product_id = self.product_ids[0]  # Use first product
            payload = {
                "product_id": product_id,
                "quantity": 1
            }
            response = self.session.post(f"{self.api_url}/cart/add", json=payload)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Added product {product_id}, Total items: {len(data.get('items', []))}"
            self.log_test("Add to Cart", success, details)
            return success
        except Exception as e:
            self.log_test("Add to Cart", False, str(e))
            return False

    def test_cart_count(self):
        """Test getting cart count"""
        try:
            response = self.session.get(f"{self.api_url}/cart/count")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Count: {data.get('count', 0)}"
            self.log_test("Cart Count", success, details)
            return success
        except Exception as e:
            self.log_test("Cart Count", False, str(e))
            return False

    def test_contact_enquiry(self):
        """Test contact enquiry submission"""
        try:
            payload = {
                "name": "Test User",
                "email": "test@example.com",
                "phone": "9876543210",
                "subject": "Test Enquiry",
                "message": "This is a test message for API testing"
            }
            response = self.session.post(f"{self.api_url}/contact", json=payload)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Enquiry ID: {data.get('enquiry_id', 'N/A')}"
            self.log_test("Contact Enquiry", success, details)
            return success
        except Exception as e:
            self.log_test("Contact Enquiry", False, str(e))
            return False

    def test_dealer_enquiry(self):
        """Test dealer enquiry submission"""
        try:
            payload = {
                "business_name": "Test Business",
                "contact_person": "Test Person",
                "email": "dealer@example.com",
                "phone": "9876543210",
                "city": "Mumbai",
                "state": "Maharashtra",
                "business_type": "Retail",
                "message": "Interested in bulk purchase"
            }
            response = self.session.post(f"{self.api_url}/dealer-enquiry", json=payload)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Enquiry ID: {data.get('enquiry_id', 'N/A')}"
            self.log_test("Dealer Enquiry", success, details)
            return success
        except Exception as e:
            self.log_test("Dealer Enquiry", False, str(e))
            return False

    def test_product_filtering(self):
        """Test product filtering"""
        try:
            # Test category filter
            response = self.session.get(f"{self.api_url}/products?category=home")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Home category products: {len(data)}"
            self.log_test("Product Filtering (Category)", success, details)
            return success
        except Exception as e:
            self.log_test("Product Filtering (Category)", False, str(e))
            return False

    def test_product_sorting(self):
        """Test product sorting"""
        try:
            # Test price sorting
            response = self.session.get(f"{self.api_url}/products?sort_by=price_low")
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Sorted products: {len(data)}"
            self.log_test("Product Sorting (Price Low)", success, details)
            return success
        except Exception as e:
            self.log_test("Product Sorting (Price Low)", False, str(e))
            return False

    def test_checkout_flow(self):
        """Test checkout flow (without completing order)"""
        if not self.cart_id:
            self.log_test("Checkout Flow", False, "No cart available")
            return False
        
        try:
            payload = {
                "cart_id": self.cart_id,
                "customer_name": "Test Customer",
                "email": "customer@example.com",
                "phone": "9876543210",
                "address": "123 Test Street",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pincode": "400001",
                "payment_method": "cod"
            }
            response = self.session.post(f"{self.api_url}/checkout", json=payload)
            success = response.status_code == 200
            details = f"Status: {response.status_code}"
            if success:
                data = response.json()
                details += f", Order ID: {data.get('order_id', 'N/A')}"
            self.log_test("Checkout Flow", success, details)
            return success
        except Exception as e:
            self.log_test("Checkout Flow", False, str(e))
            return False

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Kazuma Ecommerce API Tests")
        print("=" * 50)
        
        # Basic API tests
        self.test_api_root()
        self.test_seed_products()
        
        # Product tests
        success, products = self.test_get_products()
        if success:
            self.test_get_featured_products()
            self.test_get_categories()
            self.test_get_product_by_slug()
            self.test_product_filtering()
            self.test_product_sorting()
        
        # Cart tests
        if self.test_get_cart():
            self.test_add_to_cart()
            self.test_cart_count()
        
        # Enquiry tests
        self.test_contact_enquiry()
        self.test_dealer_enquiry()
        
        # Checkout test (if cart has items)
        self.test_checkout_flow()
        
        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Summary: {self.tests_passed}/{self.tests_run} tests passed")
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        print(f"📈 Success Rate: {success_rate:.1f}%")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("⚠️  Some tests failed")
            return 1

def main():
    tester = KazumaAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())