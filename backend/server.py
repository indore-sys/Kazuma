from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from sqlalchemy import (
    MetaData,
    Table,
    Column,
    String,
    Integer,
    Float,
    Boolean,
    DateTime,
    JSON,
    select,
    and_,
    delete,
    update,
    insert,
    desc,
    asc,
)
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.dialects.mysql import insert as mysql_insert
import os
import logging
import asyncio
from pathlib import Path
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# SQLite connection for temporary use
SQLITE_URL = "sqlite+aiosqlite:///./kazuma.db"
engine = create_async_engine(SQLITE_URL, pool_pre_ping=True)
SessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)
metadata = MetaData()

products_table = Table(
    "products",
    metadata,
    Column("product_id", String(64), primary_key=True),
    Column("name", String(255), nullable=False),
    Column("slug", String(255), nullable=False, unique=True),
    Column("category", String(64), nullable=False),
    Column("short_description", String(1000), nullable=False),
    Column("description", String(5000), nullable=False),
    Column("price", Float, nullable=False),
    Column("original_price", Float, nullable=True),
    Column("images", JSON, nullable=False),
    Column("tank_capacity", Integer, nullable=False),
    Column("air_delivery", Integer, nullable=False),
    Column("fan_size", String(64), nullable=False),
    Column("power_consumption", Integer, nullable=False),
    Column("warranty", String(255), nullable=False),
    Column("features", JSON, nullable=False),
    Column("specs", JSON, nullable=False),
    Column("in_stock", Boolean, nullable=False, default=True),
    Column("color_variant", String(64), nullable=False, default="Grey Orange"),
    Column("created_at", DateTime, nullable=False),
)

carts_table = Table(
    "carts",
    metadata,
    Column("cart_id", String(64), primary_key=True),
    Column("items", JSON, nullable=False),
    Column("subtotal", Float, nullable=False),
    Column("total", Float, nullable=False),
    Column("created_at", DateTime, nullable=False),
    Column("updated_at", DateTime, nullable=False),
)

orders_table = Table(
    "orders",
    metadata,
    Column("order_id", String(64), primary_key=True),
    Column("cart_id", String(64), nullable=False),
    Column("customer_name", String(255), nullable=False),
    Column("email", String(255), nullable=False),
    Column("phone", String(32), nullable=False),
    Column("address", String(1000), nullable=False),
    Column("city", String(128), nullable=False),
    Column("state", String(128), nullable=False),
    Column("pincode", String(16), nullable=False),
    Column("items", JSON, nullable=False),
    Column("subtotal", Float, nullable=False),
    Column("shipping", Float, nullable=False),
    Column("total", Float, nullable=False),
    Column("payment_method", String(32), nullable=False),
    Column("payment_status", String(32), nullable=False),
    Column("order_status", String(32), nullable=False),
    Column("created_at", DateTime, nullable=False),
    Column("user_id", String(64), nullable=True, index=True),
)

users_table = Table(
    "users",
    metadata,
    Column("user_id", String(64), primary_key=True),
    Column("email", String(255), nullable=False, unique=True),
    Column("name", String(255), nullable=False),
    Column("picture", String(1000), nullable=True),
    Column("created_at", DateTime, nullable=False),
    Column("updated_at", DateTime, nullable=True),
)

user_sessions_table = Table(
    "user_sessions",
    metadata,
    Column("session_token", String(128), primary_key=True),
    Column("user_id", String(64), nullable=False, index=True),
    Column("expires_at", DateTime, nullable=False, index=True),
    Column("created_at", DateTime, nullable=False),
)

contact_enquiries_table = Table(
    "contact_enquiries",
    metadata,
    Column("enquiry_id", String(64), primary_key=True),
    Column("name", String(255), nullable=False),
    Column("email", String(255), nullable=False),
    Column("phone", String(32), nullable=False),
    Column("subject", String(255), nullable=False),
    Column("message", String(5000), nullable=False),
    Column("created_at", DateTime, nullable=False),
)

dealer_enquiries_table = Table(
    "dealer_enquiries",
    metadata,
    Column("enquiry_id", String(64), primary_key=True),
    Column("business_name", String(255), nullable=False),
    Column("contact_person", String(255), nullable=False),
    Column("email", String(255), nullable=False),
    Column("phone", String(32), nullable=False),
    Column("city", String(128), nullable=False),
    Column("state", String(128), nullable=False),
    Column("business_type", String(128), nullable=False),
    Column("message", String(5000), nullable=False),
    Column("created_at", DateTime, nullable=False),
)

# Email config
RESEND_API_KEY = os.environ.get('RESEND_API_KEY', '')
SENDER_EMAIL = os.environ.get('SENDER_EMAIL', 'onboarding@resend.dev')
NOTIFICATION_EMAIL = os.environ.get('NOTIFICATION_EMAIL', 'connect@kazuma.in')

# Resend setup
try:
    import resend
    if RESEND_API_KEY:
        resend.api_key = RESEND_API_KEY
except ImportError:
    resend = None

# Create the main app
app = FastAPI(title="Kazuma Ecommerce API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    product_id: str
    name: str
    slug: str
    category: str
    short_description: str
    description: str
    price: float
    original_price: Optional[float] = None
    images: List[str]
    tank_capacity: int
    air_delivery: int
    fan_size: str
    power_consumption: int
    warranty: str
    features: List[str]
    specs: dict
    in_stock: bool = True
    color_variant: str = "Grey Orange"

class ProductCreate(BaseModel):
    name: str
    slug: str
    category: str
    short_description: str
    description: str
    price: float
    original_price: Optional[float] = None
    images: List[str]
    tank_capacity: int
    air_delivery: int
    fan_size: str
    power_consumption: int
    warranty: str
    features: List[str]
    specs: dict
    in_stock: bool = True
    color_variant: str = "Grey Orange"

class CartItem(BaseModel):
    product_id: str
    quantity: int
    color_variant: Optional[str] = None

class CartItemResponse(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    image: str
    color_variant: Optional[str] = None

class Cart(BaseModel):
    cart_id: str
    items: List[CartItemResponse]
    subtotal: float
    total: float

class AddToCartRequest(BaseModel):
    product_id: str
    quantity: int = 1
    color_variant: Optional[str] = None

class UpdateCartItemRequest(BaseModel):
    quantity: int

class CheckoutRequest(BaseModel):
    cart_id: str
    customer_name: str
    email: EmailStr
    phone: str
    address: str
    city: str
    state: str
    pincode: str
    payment_method: str = "cod"

class Order(BaseModel):
    model_config = ConfigDict(extra="ignore")
    order_id: str
    cart_id: str
    customer_name: str
    email: str
    phone: str
    address: str
    city: str
    state: str
    pincode: str
    items: List[CartItemResponse]
    subtotal: float
    shipping: float
    total: float
    payment_method: str
    payment_status: str
    order_status: str
    created_at: datetime
    user_id: Optional[str] = None

class ContactEnquiry(BaseModel):
    enquiry_id: str
    name: str
    email: str
    phone: str
    subject: str
    message: str
    created_at: datetime

class ContactEnquiryRequest(BaseModel):
    name: str
    email: EmailStr
    phone: str
    subject: str
    message: str

class DealerEnquiry(BaseModel):
    enquiry_id: str
    business_name: str
    contact_person: str
    email: str
    phone: str
    city: str
    state: str
    business_type: str
    message: str
    created_at: datetime

class DealerEnquiryRequest(BaseModel):
    business_name: str
    contact_person: str
    email: EmailStr
    phone: str
    city: str
    state: str
    business_type: str
    message: str

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    email: str
    name: str
    picture: Optional[str] = None
    created_at: datetime

class UserSession(BaseModel):
    user_id: str
    session_token: str
    expires_at: datetime
    created_at: datetime

# ==================== HELPER FUNCTIONS ====================

async def get_db_session() -> AsyncSession:
    async with SessionLocal() as session:
        yield session

def _utcnow() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)

def _parse_dt(value) -> Optional[datetime]:
    if value is None:
        return None
    if isinstance(value, datetime):
        return value
    if isinstance(value, str):
        try:
            dt = datetime.fromisoformat(value)
            return dt.replace(tzinfo=None)
        except Exception:
            return None
    return None

def _dt_to_iso(dt: Optional[datetime]) -> Optional[str]:
    if dt is None:
        return None
    if isinstance(dt, str):
        return dt
    return dt.replace(tzinfo=timezone.utc).isoformat()

async def send_email_notification(to_email: str, subject: str, html_content: str):
    """Send email notification using Resend"""
    if not RESEND_API_KEY or not resend:
        logger.warning("Email not configured - skipping notification")
        return None
    
    try:
        params = {
            "from": SENDER_EMAIL,
            "to": [to_email],
            "subject": subject,
            "html": html_content
        }
        email = await asyncio.to_thread(resend.Emails.send, params)
        logger.info(f"Email sent to {to_email}")
        return email
    except Exception as e:
        logger.error(f"Failed to send email: {str(e)}")
        return None

async def get_current_user(request: Request, session: AsyncSession = Depends(get_db_session)) -> Optional[User]:
    """Get current user from session token cookie or header"""
    session_token = request.cookies.get("session_token")
    if not session_token:
        auth_header = request.headers.get("Authorization")
        if auth_header and auth_header.startswith("Bearer "):
            session_token = auth_header.replace("Bearer ", "")
    
    if not session_token:
        return None
    
    result = await session.execute(
        select(user_sessions_table).where(user_sessions_table.c.session_token == session_token)
    )
    session_row = result.mappings().first()

    if not session_row:
        return None

    expires_at = session_row.get("expires_at")
    if isinstance(expires_at, datetime):
        expires_at = expires_at.replace(tzinfo=timezone.utc)
    if expires_at is None or expires_at < datetime.now(timezone.utc):
        return None

    result = await session.execute(
        select(users_table).where(users_table.c.user_id == session_row["user_id"])
    )
    user_row = result.mappings().first()

    if not user_row:
        return None

    user_dict = dict(user_row)
    user_dict["created_at"] = _dt_to_iso(user_dict.get("created_at"))
    return User(**user_dict)

def get_cart_id(request: Request) -> str:
    """Get or create cart ID from cookie"""
    return request.cookies.get("cart_id", str(uuid.uuid4()))

# ==================== PRODUCT ENDPOINTS ====================

@api_router.get("/")
async def root():
    return {"message": "Kazuma Ecommerce API", "version": "1.0.0"}

@api_router.get("/products", response_model=List[Product])
async def get_products(
    category: Optional[str] = None,
    min_capacity: Optional[int] = None,
    max_capacity: Optional[int] = None,
    min_air_delivery: Optional[int] = None,
    sort_by: Optional[str] = None,
    session: AsyncSession = Depends(get_db_session)
):
    """Get all products with optional filters"""
    query = []
    
    if category:
        query.append(products_table.c.category == category)
    
    if min_capacity:
        query.append(products_table.c.tank_capacity >= min_capacity)
    
    if max_capacity:
        query.append(products_table.c.tank_capacity <= max_capacity)
    
    if min_air_delivery:
        query.append(products_table.c.air_delivery >= min_air_delivery)
    
    sort_field = [products_table.c.created_at.desc()]
    if sort_by == "price_low":
        sort_field = [products_table.c.price.asc()]
    elif sort_by == "price_high":
        sort_field = [products_table.c.price.desc()]
    elif sort_by == "capacity":
        sort_field = [products_table.c.tank_capacity.desc()]
    elif sort_by == "air_delivery":
        sort_field = [products_table.c.air_delivery.desc()]

    stmt = select(products_table)
    if query:
        stmt = stmt.where(and_(*query))
    stmt = stmt.order_by(*sort_field).limit(100)

    result = await session.execute(stmt)
    rows = result.mappings().all()
    return [dict(r) for r in rows]

@api_router.get("/products/featured", response_model=List[Product])
async def get_featured_products(session: AsyncSession = Depends(get_db_session)):
    """Get featured products for homepage"""
    result = await session.execute(
        select(products_table).order_by(products_table.c.created_at.desc()).limit(4)
    )
    rows = result.mappings().all()
    return [dict(r) for r in rows]

@api_router.get("/products/{slug}", response_model=Product)
async def get_product(slug: str, session: AsyncSession = Depends(get_db_session)):
    """Get single product by slug"""
    result = await session.execute(
        select(products_table).where(products_table.c.slug == slug)
    )
    product = result.mappings().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return dict(product)

@api_router.get("/products/id/{product_id}", response_model=Product)
async def get_product_by_id(product_id: str, session: AsyncSession = Depends(get_db_session)):
    """Get single product by ID"""
    result = await session.execute(
        select(products_table).where(products_table.c.product_id == product_id)
    )
    product = result.mappings().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    return dict(product)

@api_router.get("/categories")
async def get_categories():
    """Get all product categories"""
    return {
        "categories": [
            {"id": "home", "name": "Home Cooling", "description": "Perfect for living rooms and bedrooms"},
            {"id": "semi-commercial", "name": "Semi-Commercial", "description": "Ideal for offices and small shops"},
            {"id": "commercial", "name": "Large Space Cooling", "description": "Powerful cooling for large areas"}
        ]
    }

# ==================== CART ENDPOINTS ====================

@api_router.get("/cart", response_model=Cart)
async def get_cart(request: Request, response: Response, session: AsyncSession = Depends(get_db_session)):
    """Get current cart"""
    cart_id = get_cart_id(request)

    result = await session.execute(
        select(carts_table).where(carts_table.c.cart_id == cart_id)
    )
    cart_row = result.mappings().first()

    if not cart_row:
        cart_doc = {
            "cart_id": cart_id,
            "items": [],
            "subtotal": 0,
            "total": 0
        }
    else:
        cart_doc = dict(cart_row)
    
    # Set cart_id cookie
    response.set_cookie(
        key="cart_id",
        value=cart_id,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=60*60*24*30  # 30 days
    )
    
    return cart_doc

@api_router.post("/cart/add", response_model=Cart)
async def add_to_cart(request: Request, response: Response, item: AddToCartRequest, session: AsyncSession = Depends(get_db_session)):
    """Add item to cart"""
    cart_id = get_cart_id(request)

    result = await session.execute(
        select(products_table).where(products_table.c.product_id == item.product_id)
    )
    product = result.mappings().first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    result = await session.execute(
        select(carts_table).where(carts_table.c.cart_id == cart_id)
    )
    cart_row = result.mappings().first()

    if not cart_row:
        cart_doc = {
            "cart_id": cart_id,
            "items": [],
            "subtotal": 0,
            "total": 0
        }
    else:
        cart_doc = dict(cart_row)
    
    # Check if item already in cart
    item_found = False
    for cart_item in cart_doc["items"]:
        if cart_item["product_id"] == item.product_id:
            cart_item["quantity"] += item.quantity
            item_found = True
            break
    
    if not item_found:
        cart_doc["items"].append({
            "product_id": product["product_id"],
            "name": product["name"],
            "price": product["price"],
            "quantity": item.quantity,
            "image": product["images"][0] if product["images"] else "",
            "color_variant": item.color_variant or product.get("color_variant", "Grey Orange")
        })
    
    # Calculate totals
    subtotal = sum(i["price"] * i["quantity"] for i in cart_doc["items"])
    cart_doc["subtotal"] = subtotal
    cart_doc["total"] = subtotal  # Free shipping

    now = _utcnow()
    if not cart_row:
        cart_doc_db = {
            "cart_id": cart_id,
            "items": cart_doc["items"],
            "subtotal": cart_doc["subtotal"],
            "total": cart_doc["total"],
            "created_at": now,
            "updated_at": now,
        }
    else:
        cart_doc_db = {
            "cart_id": cart_id,
            "items": cart_doc["items"],
            "subtotal": cart_doc["subtotal"],
            "total": cart_doc["total"],
            "created_at": cart_row.get("created_at") or now,
            "updated_at": now,
        }

    await session.execute(
        mysql_insert(carts_table).values(**cart_doc_db).on_duplicate_key_update(
            items=cart_doc_db["items"],
            subtotal=cart_doc_db["subtotal"],
            total=cart_doc_db["total"],
            updated_at=cart_doc_db["updated_at"],
        )
    )
    await session.commit()
    
    response.set_cookie(
        key="cart_id",
        value=cart_id,
        httponly=True,
        secure=True,
        samesite="none",
        max_age=60*60*24*30
    )
    
    return cart_doc

@api_router.put("/cart/{product_id}", response_model=Cart)
async def update_cart_item(request: Request, product_id: str, update: UpdateCartItemRequest, session: AsyncSession = Depends(get_db_session)):
    """Update cart item quantity"""
    cart_id = get_cart_id(request)

    result = await session.execute(
        select(carts_table).where(carts_table.c.cart_id == cart_id)
    )
    cart_row = result.mappings().first()
    if not cart_row:
        raise HTTPException(status_code=404, detail="Cart not found")

    cart_doc = dict(cart_row)
    
    if update.quantity <= 0:
        # Remove item
        cart_doc["items"] = [i for i in cart_doc["items"] if i["product_id"] != product_id]
    else:
        # Update quantity
        for item in cart_doc["items"]:
            if item["product_id"] == product_id:
                item["quantity"] = update.quantity
                break
    
    # Recalculate totals
    subtotal = sum(i["price"] * i["quantity"] for i in cart_doc["items"])
    cart_doc["subtotal"] = subtotal
    cart_doc["total"] = subtotal
    
    now = _utcnow()
    await session.execute(
        update(carts_table)
        .where(carts_table.c.cart_id == cart_id)
        .values(items=cart_doc["items"], subtotal=cart_doc["subtotal"], total=cart_doc["total"], updated_at=now)
    )
    await session.commit()
    
    return cart_doc

@api_router.delete("/cart/{product_id}", response_model=Cart)
async def remove_from_cart(request: Request, product_id: str, session: AsyncSession = Depends(get_db_session)):
    """Remove item from cart"""
    cart_id = get_cart_id(request)

    result = await session.execute(
        select(carts_table).where(carts_table.c.cart_id == cart_id)
    )
    cart_row = result.mappings().first()
    if not cart_row:
        raise HTTPException(status_code=404, detail="Cart not found")

    cart_doc = dict(cart_row)
    
    cart_doc["items"] = [i for i in cart_doc["items"] if i["product_id"] != product_id]
    
    subtotal = sum(i["price"] * i["quantity"] for i in cart_doc["items"])
    cart_doc["subtotal"] = subtotal
    cart_doc["total"] = subtotal
    
    await session.execute(
        update(carts_table)
        .where(carts_table.c.cart_id == cart_id)
        .values(items=cart_doc["items"], subtotal=cart_doc["subtotal"], total=cart_doc["total"])
    )
    await session.commit()
    
    return cart_doc

@api_router.get("/cart/count")
async def get_cart_count(request: Request, session: AsyncSession = Depends(get_db_session)):
    """Get cart item count"""
    cart_id = get_cart_id(request)

    result = await session.execute(
        select(carts_table.c.items).where(carts_table.c.cart_id == cart_id)
    )
    row = result.first()
    if not row:
        return {"count": 0}
    items = row[0] or []
    count = sum(i.get("quantity", 0) for i in items)
    return {"count": count}

# ==================== CHECKOUT ENDPOINTS ====================

@api_router.post("/checkout", response_model=Order)
async def create_order(request: Request, checkout: CheckoutRequest, session: AsyncSession = Depends(get_db_session)):
    """Create order from cart"""

    result = await session.execute(
        select(carts_table).where(carts_table.c.cart_id == checkout.cart_id)
    )
    cart_row = result.mappings().first()
    if not cart_row or not cart_row.get("items"):
        raise HTTPException(status_code=400, detail="Cart is empty")

    cart_doc = dict(cart_row)

    # Get current user if logged in
    user = await get_current_user(request, session)
    
    order_id = f"KZ{datetime.now().strftime('%Y%m%d')}{uuid.uuid4().hex[:6].upper()}"
    
    shipping = 0  # Free shipping
    
    order = {
        "order_id": order_id,
        "cart_id": checkout.cart_id,
        "customer_name": checkout.customer_name,
        "email": checkout.email,
        "phone": checkout.phone,
        "address": checkout.address,
        "city": checkout.city,
        "state": checkout.state,
        "pincode": checkout.pincode,
        "items": cart_doc["items"],
        "subtotal": cart_doc["subtotal"],
        "shipping": shipping,
        "total": cart_doc["total"] + shipping,
        "payment_method": checkout.payment_method,
        "payment_status": "pending" if checkout.payment_method != "cod" else "cod",
        "order_status": "confirmed",
        "created_at": _utcnow(),
        "user_id": user.user_id if user else None
    }

    await session.execute(
        insert(orders_table).values(**order)
    )
    await session.execute(
        delete(carts_table).where(carts_table.c.cart_id == checkout.cart_id)
    )
    await session.commit()
    
    # Send order confirmation email
    items_html = "".join([
        f"<tr><td>{item['name']}</td><td>{item['quantity']}</td><td>₹{item['price']:,.0f}</td></tr>"
        for item in cart_doc["items"]
    ])
    
    email_html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #ED3237;">Order Confirmed!</h1>
        <p>Dear {checkout.customer_name},</p>
        <p>Thank you for your order. Your order ID is: <strong>{order_id}</strong></p>
        <h3>Order Details:</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <tr style="background: #f8f9fa;"><th style="padding: 10px; text-align: left;">Product</th><th>Qty</th><th>Price</th></tr>
            {items_html}
        </table>
        <p style="font-size: 18px; margin-top: 20px;"><strong>Total: ₹{order['total']:,.0f}</strong></p>
        <p>Payment Method: {checkout.payment_method.upper()}</p>
        <hr>
        <p>Shipping Address:</p>
        <p>{checkout.address}, {checkout.city}, {checkout.state} - {checkout.pincode}</p>
        <hr>
        <p style="color: #666;">For any queries, contact us at connect@kazuma.in or +91 9873031507</p>
        <p>Best regards,<br>Team Kazuma</p>
    </div>
    """
    
    await send_email_notification(checkout.email, f"Order Confirmed - {order_id}", email_html)

    order["created_at"] = _dt_to_iso(order["created_at"])
    return order

@api_router.get("/orders", response_model=List[Order])
async def get_user_orders(request: Request, session: AsyncSession = Depends(get_db_session)):
    """Get orders for current user"""
    user = await get_current_user(request, session)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")

    result = await session.execute(
        select(orders_table)
        .where(orders_table.c.user_id == user.user_id)
        .order_by(desc(orders_table.c.created_at))
        .limit(100)
    )
    rows = result.mappings().all()
    orders = [dict(r) for r in rows]
    for o in orders:
        o["created_at"] = _dt_to_iso(o.get("created_at"))
    return orders

@api_router.get("/orders/{order_id}", response_model=Order)
async def get_order(order_id: str, session: AsyncSession = Depends(get_db_session)):
    """Get order by ID"""
    result = await session.execute(
        select(orders_table).where(orders_table.c.order_id == order_id)
    )
    order = result.mappings().first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    order_dict = dict(order)
    order_dict["created_at"] = _dt_to_iso(order_dict.get("created_at"))
    return order_dict

# ==================== AUTH ENDPOINTS ====================

@api_router.post("/auth/session")
async def create_session(request: Request, response: Response, session: AsyncSession = Depends(get_db_session)):
    """Exchange session_id for session data"""
    body = await request.json()
    session_id = body.get("session_id")
    
    if not session_id:
        raise HTTPException(status_code=400, detail="session_id required")
    
    # Call Kazuma Auth API
    async with httpx.AsyncClient() as client:
        try:
            auth_response = await client.get(
                "https://demobackend.Kazumaagent.com/auth/v1/env/oauth/session-data",
                headers={"X-Session-ID": session_id}
            )
            
            if auth_response.status_code != 200:
                raise HTTPException(status_code=401, detail="Invalid session")
            
            user_data = auth_response.json()
        except Exception as e:
            logger.error(f"Auth error: {str(e)}")
            raise HTTPException(status_code=401, detail="Authentication failed")
    
    # Create or update user
    user_id = f"user_{uuid.uuid4().hex[:12]}"
    existing_result = await session.execute(
        select(users_table).where(users_table.c.email == user_data["email"])
    )
    existing_user = existing_result.mappings().first()

    now = _utcnow()
    if existing_user:
        user_id = existing_user["user_id"]
        await session.execute(
            update(users_table)
            .where(users_table.c.user_id == user_id)
            .values(name=user_data["name"], picture=user_data.get("picture"), updated_at=now)
        )
    else:
        await session.execute(
            insert(users_table).values(
                user_id=user_id,
                email=user_data["email"],
                name=user_data["name"],
                picture=user_data.get("picture"),
                created_at=now,
            )
        )
    
    # Create session
    session_token = user_data.get("session_token", str(uuid.uuid4()))
    expires_at = datetime.now(timezone.utc) + timedelta(days=7)
    
    await session.execute(
        insert(user_sessions_table).values(
            user_id=user_id,
            session_token=session_token,
            expires_at=expires_at.replace(tzinfo=None),
            created_at=now,
        )
    )
    await session.commit()
    
    # Set cookie
    response.set_cookie(
        key="session_token",
        value=session_token,
        httponly=True,
        secure=True,
        samesite="none",
        path="/",
        max_age=60*60*24*7  # 7 days
    )
    
    existing_result = await session.execute(
        select(users_table).where(users_table.c.user_id == user_id)
    )
    user_row = existing_result.mappings().first()
    if not user_row:
        raise HTTPException(status_code=500, detail="User not found")
    user_dict = dict(user_row)
    user_dict["created_at"] = _dt_to_iso(user_dict.get("created_at"))
    return user_dict

@api_router.get("/auth/me", response_model=User)
async def get_current_user_endpoint(request: Request, session: AsyncSession = Depends(get_db_session)):
    """Get current authenticated user"""
    user = await get_current_user(request, session)
    if not user:
        raise HTTPException(status_code=401, detail="Not authenticated")
    return user

@api_router.post("/auth/logout")
async def logout(request: Request, response: Response, session: AsyncSession = Depends(get_db_session)):
    """Logout user"""
    session_token = request.cookies.get("session_token")

    if session_token:
        await session.execute(
            delete(user_sessions_table).where(user_sessions_table.c.session_token == session_token)
        )
        await session.commit()
    
    response.delete_cookie(
        key="session_token",
        path="/",
        secure=True,
        samesite="none"
    )
    
    return {"message": "Logged out successfully"}

# ==================== ENQUIRY ENDPOINTS ====================

@api_router.post("/contact")
async def submit_contact(enquiry: ContactEnquiryRequest, session: AsyncSession = Depends(get_db_session)):
    """Submit contact enquiry"""
    enquiry_id = f"CE{uuid.uuid4().hex[:8].upper()}"
    
    doc = {
        "enquiry_id": enquiry_id,
        "name": enquiry.name,
        "email": enquiry.email,
        "phone": enquiry.phone,
        "subject": enquiry.subject,
        "message": enquiry.message,
        "created_at": _utcnow()
    }
    
    await session.execute(
        insert(contact_enquiries_table).values(
            enquiry_id=enquiry_id,
            name=enquiry.name,
            email=str(enquiry.email),
            phone=enquiry.phone,
            subject=enquiry.subject,
            message=enquiry.message,
            created_at=_utcnow(),
        )
    )
    await session.commit()
    
    # Send notification email
    email_html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2 style="color: #ED3237;">New Contact Enquiry</h2>
        <p><strong>Name:</strong> {enquiry.name}</p>
        <p><strong>Email:</strong> {enquiry.email}</p>
        <p><strong>Phone:</strong> {enquiry.phone}</p>
        <p><strong>Subject:</strong> {enquiry.subject}</p>
        <p><strong>Message:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px;">{enquiry.message}</p>
        <hr>
        <p style="color: #666; font-size: 12px;">Enquiry ID: {enquiry_id}</p>
    </div>
    """
    
    await send_email_notification(NOTIFICATION_EMAIL, f"New Contact Enquiry - {enquiry.subject}", email_html)
    
    return {"message": "Enquiry submitted successfully", "enquiry_id": enquiry_id}

@api_router.post("/dealer-enquiry")
async def submit_dealer_enquiry(enquiry: DealerEnquiryRequest, session: AsyncSession = Depends(get_db_session)):
    """Submit dealer/bulk purchase enquiry"""
    enquiry_id = f"DE{uuid.uuid4().hex[:8].upper()}"
    
    doc = {
        "enquiry_id": enquiry_id,
        "business_name": enquiry.business_name,
        "contact_person": enquiry.contact_person,
        "email": enquiry.email,
        "phone": enquiry.phone,
        "city": enquiry.city,
        "state": enquiry.state,
        "business_type": enquiry.business_type,
        "message": enquiry.message,
        "created_at": _utcnow()
    }
    
    await session.execute(
        insert(dealer_enquiries_table).values(
            enquiry_id=enquiry_id,
            business_name=enquiry.business_name,
            contact_person=enquiry.contact_person,
            email=str(enquiry.email),
            phone=enquiry.phone,
            city=enquiry.city,
            state=enquiry.state,
            business_type=enquiry.business_type,
            message=enquiry.message,
            created_at=_utcnow(),
        )
    )
    await session.commit()
    
    # Send notification email
    email_html = f"""
    <div style="font-family: Arial, sans-serif; max-width: 600px;">
        <h2 style="color: #ED3237;">New Dealer/Bulk Enquiry</h2>
        <p><strong>Business Name:</strong> {enquiry.business_name}</p>
        <p><strong>Contact Person:</strong> {enquiry.contact_person}</p>
        <p><strong>Email:</strong> {enquiry.email}</p>
        <p><strong>Phone:</strong> {enquiry.phone}</p>
        <p><strong>Location:</strong> {enquiry.city}, {enquiry.state}</p>
        <p><strong>Business Type:</strong> {enquiry.business_type}</p>
        <p><strong>Message:</strong></p>
        <p style="background: #f8f9fa; padding: 15px; border-radius: 5px;">{enquiry.message}</p>
        <hr>
        <p style="color: #666; font-size: 12px;">Enquiry ID: {enquiry_id}</p>
    </div>
    """
    
    await send_email_notification(NOTIFICATION_EMAIL, f"New Dealer Enquiry - {enquiry.business_name}", email_html)
    
    return {"message": "Dealer enquiry submitted successfully", "enquiry_id": enquiry_id}

# ==================== COMPARISON ENDPOINT ====================

@api_router.get("/compare")
async def compare_products(ids: str = Query(..., description="Comma-separated product IDs"), session: AsyncSession = Depends(get_db_session)):
    """Compare multiple products"""
    product_ids = [pid.strip() for pid in ids.split(",")]

    result = await session.execute(
        select(products_table).where(products_table.c.product_id.in_(product_ids)).limit(10)
    )
    rows = result.mappings().all()
    return {"products": [dict(r) for r in rows]}

# ==================== SEED DATA ENDPOINT ====================

@api_router.post("/seed")
async def seed_products(session: AsyncSession = Depends(get_db_session)):
    """Seed initial product data"""
    # Check if products already exist
    existing_result = await session.execute(
        select(products_table.c.product_id).limit(1)
    )
    existing = existing_result.first()
    if existing:
        count_result = await session.execute(
            select(products_table.c.product_id)
        )
        count = len(count_result.all())
        return {"message": "Products already seeded", "count": count}
    
    products = [
        {
            "product_id": "kpro130",
            "name": "K Pro 130",
            "slug": "k-pro-130",
            "category": "home",
            "short_description": "Comfort You Can Count On",
            "description": "A cooling experience that feels natural and reassuring. Its balanced airflow surrounds the room gently, maintaining comfort without distraction. Designed for long hours and daily use, it ensures a consistent sense of ease across homes and semi-commercial spaces.",
            "price": 24999,
            "original_price": 29999,
            "images": [
                "/products/COLOR_2/VSPL_24in_GREY_ORANGE_1.png",
                "/products/COLOR_2/VSPL_24in_GREY_ORANGE_2.png",
                "/products/COLOR_2/VSPL_24in_GREY_ORANGE_3.png",
                "/products/COLOR_2/VSPL_24in_GREY_ORANGE_4.png"
            ],
            "tank_capacity": 130,
            "air_delivery": 9000,
            "fan_size": "465 MM (18.5\")",
            "power_consumption": 375,
            "warranty": "2 Years Warranty on Motor and Pump",
            "features": [
                "Mega Air Flow - 9000 CMH",
                "18.5-inch High Endurance Metal Blade Fan",
                "Energy Efficient Cooling - 375W",
                "Rugged Build for Long Life",
                "Designed for Peak Indian Summers",
                "8X Strength 100% Virgin Plastic Body",
                "High ADN (Air Delivery to Noise) Ratio",
                "100% In-house Manufacturing & Assembly"
            ],
            "specs": {
                "Air Cooler Category": "Home and Commercial",
                "Tank Capacity": "130 L",
                "Power Consumption": "375 W",
                "Air Delivery": "9000 CMH (Peak)",
                "Fan Type": "High Endurance Metal Blades",
                "Fan Size": "465 MM (18.5\")",
                "No. Of Leaf": "4",
                "Cooling Media": "Kazuma ZenCool Pads",
                "3 Pin Power Cord With Earthing": "Yes",
                "Thermal Overload Protection": "Yes",
                "Air Deflection": "8-Way Grill | 4-Way Louvers",
                "Speed Levels": "3 Speed (62 dBA)",
                "Horizontal Louvers": "Manual",
                "Vertical Louver": "Motorized",
                "Water Inlet Provision": "Yes (Manual + Float Valve)",
                "Water Level Indicator": "Inbuilt",
                "Cooling Pads": "Choice of 1 or 1 + 2",
                "Portability": "5 Heavy Duty Industrial Castors",
                "Product Dimension": "80 x 60 x 143 cm"
            },
            "in_stock": True,
            "color_variant": "Grey Orange",
            "created_at": _utcnow()
        },
        {
            "product_id": "kpro150",
            "name": "K Pro 150",
            "slug": "k-pro-150",
            "category": "semi-commercial",
            "short_description": "Comfort You Can Count On",
            "description": "Enhanced capacity for larger rooms. A cooling experience that feels natural and reassuring. Its balanced airflow surrounds the room gently, maintaining comfort without distraction. Designed for long hours and daily use with 150L tank capacity.",
            "price": 27999,
            "original_price": 32999,
            "images": [
                "/products/COLOR_3/VSPL_24in_BLACK_1.png",
                "/products/COLOR_3/VSPL_24in_BLACK_2.png",
                "/products/COLOR_3/VSPL_24in_BLACK_3.png",
                "/products/COLOR_3/VSPL_24in_BLACK_4.png"
            ],
            "tank_capacity": 150,
            "air_delivery": 9000,
            "fan_size": "465 MM (18.5\")",
            "power_consumption": 375,
            "warranty": "2 Years Warranty on Motor and Pump",
            "features": [
                "Mega Air Flow - 9000 CMH",
                "18.5-inch High Endurance Metal Blade Fan",
                "Energy Efficient Cooling - 375W",
                "Larger 150L Tank Capacity",
                "Rugged Build for Long Life",
                "Designed for Peak Indian Summers",
                "8X Strength 100% Virgin Plastic Body",
                "High ADN (Air Delivery to Noise) Ratio"
            ],
            "specs": {
                "Air Cooler Category": "Home and Commercial",
                "Tank Capacity": "150 L",
                "Power Consumption": "375 W",
                "Air Delivery": "9000 CMH (Peak)",
                "Fan Type": "High Endurance Metal Blades",
                "Fan Size": "465 MM (18.5\")",
                "No. Of Leaf": "4",
                "Cooling Media": "Kazuma ZenCool Pads",
                "3 Pin Power Cord With Earthing": "Yes",
                "Thermal Overload Protection": "Yes",
                "Air Deflection": "8-Way Grill | 4-Way Louvers",
                "Speed Levels": "3 Speed (62 dBA)",
                "Horizontal Louvers": "Manual",
                "Vertical Louver": "Motorized",
                "Water Inlet Provision": "Yes (Manual + Float Valve)",
                "Water Level Indicator": "Inbuilt",
                "Cooling Pads": "Choice of 1 or 1 + 2",
                "Portability": "5 Heavy Duty Industrial Castors",
                "Product Dimension": "80 x 60 x 151 cm"
            },
            "in_stock": True,
            "color_variant": "Black",
            "created_at": _utcnow()
        },
        {
            "product_id": "kpromax150",
            "name": "K Pro Max 150",
            "slug": "k-pro-max-150",
            "category": "commercial",
            "short_description": "Power You Can Feel",
            "description": "5 seconds to feel the power. K PRO MAX is built for larger spaces and heavier cooling demands. With a larger 24-inch fan and enhanced 15000 CMH airflow delivery, it doesn't just cool - it commands the space.",
            "price": 34999,
            "original_price": 39999,
            "images": [
                "/products/COLOR_4/VSPL_24in_GREY_1.png",
                "/products/COLOR_4/VSPL_24in_GREY_2.png",
                "/products/COLOR_4/VSPL_24in_GREY_3.png",
                "/products/COLOR_4/VSPL_24in_GREY_4.png"
            ],
            "tank_capacity": 150,
            "air_delivery": 15000,
            "fan_size": "605 MM (24\")",
            "power_consumption": 475,
            "warranty": "2 Years Warranty on Motor and Pump",
            "features": [
                "Giga Air Flow - 15000 CMH",
                "24-inch High Endurance Metal Blade Fan",
                "High-impact Airflow for Large Areas",
                "Energy Efficient Cooling - 475W",
                "150L Tank Capacity",
                "Rugged Build for Long Life",
                "8X Strength 100% Virgin Plastic Body",
                "360 Degree Air Deflection Option"
            ],
            "specs": {
                "Air Cooler Category": "Home and Commercial",
                "Tank Capacity": "150 L",
                "Power Consumption": "475 W",
                "Air Delivery": "15000 CMH (Peak)",
                "Fan Type": "High Endurance Metal Blades",
                "Fan Size": "605 MM (24\")",
                "No. Of Leaf": "4",
                "Cooling Media": "Kazuma ZenCool Pads",
                "3 Pin Power Cord With Earthing": "Yes",
                "Thermal Overload Protection": "Yes",
                "Air Deflection": "360 Degree-Grill | 4-Way Louvers",
                "Speed Levels": "3 Speed",
                "Horizontal Louvers": "Manual",
                "Vertical Louver": "Motorized",
                "Water Inlet Provision": "Yes (Manual + Float Valve)",
                "Water Level Indicator": "Inbuilt",
                "Cooling Pads": "Choice of 1 or 1 + 2",
                "Portability": "5 Heavy Duty Industrial Castors",
                "Product Dimension": "108 x 60 x 158 cm"
            },
            "in_stock": True,
            "color_variant": "Grey",
            "created_at": _utcnow()
        }
    ]
    
    await session.execute(
        insert(products_table), products
    )
    await session.commit()

    return {"message": "Products seeded successfully", "count": len(products)}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    await engine.dispose()

@app.on_event("startup")
async def startup_db():
    async with engine.begin() as conn:
        await conn.run_sync(metadata.create_all)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
