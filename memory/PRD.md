# Kazuma Ecommerce Platform PRD

## Original Problem Statement
Build a full-fledged ecommerce website for Kazuma, an air cooler brand backed by 40+ years of manufacturing legacy (Vikas Spool Pvt. Ltd.). The website combines corporate trust, product depth, modern ecommerce UX, and high-conversion layouts.

## Brand Identity
- **Name:** Kazuma
- **Tagline:** "Cooling Ka Big Daddy!"
- **Legacy:** 40+ years manufacturing excellence by Vikas Spool Pvt. Ltd.
- **Tone:** Calm, confident, informative (no pushy sales)
- **Target:** Home buyers, semi-commercial buyers, dealers/bulk buyers

## User Personas

### Home Buyer
- Looking for reliable home cooling solution
- Values warranty and brand trust
- Compares specifications before purchase

### Commercial/Semi-Commercial Buyer  
- Needs powerful cooling for offices/shops
- Considers air delivery and tank capacity
- May buy in bulk

### Dealer/Distributor
- Interested in partnership opportunities
- Values margin structure and support
- Needs direct contact with sales team

## Core Requirements (Static)

### Must-Have Features
1. Product catalog with filtering (category, capacity, air delivery)
2. Detailed product pages with specs, images, features
3. Shopping cart with quantity management
4. Checkout flow with guest option
5. User authentication (Google OAuth)
6. Contact form with email notifications
7. Dealer/bulk enquiry form
8. About page with brand story
9. Mobile responsive design

### Technical Requirements
- React frontend with Tailwind CSS
- FastAPI backend with MongoDB
- SEO-friendly URLs
- Fast load times
- Secure forms

## What's Been Implemented (Jan 2026)

### Phase 1 - MVP Complete ✅

**Backend (FastAPI)**
- Product CRUD with filtering and sorting
- Cart operations (add, update, remove)
- Checkout with order creation
- Google OAuth authentication (Kazuma Auth)
- Contact enquiry submission
- Dealer enquiry submission
- Email notifications (Resend integration - MOCKED, key not provided)

**Frontend (React)**
- Homepage with hero, categories, featured products, trust bar
- Shop page with filters (category, sort options)
- Product detail page with gallery, specs, add to cart
- Cart page with quantity controls
- Checkout page with form and COD payment
- About page with founders message, manufacturing legacy
- Support/Contact page with form
- Dealer enquiry page with benefits and form
- User account page with order history
- Responsive design with Oswald + Inter fonts
- Kazuma Blue (#ED3237) brand color

**Products Seeded**
- K Pro 130 (Home Cooling) - ₹24,999
- K Pro 150 (Semi-Commercial) - ₹27,999
- K Pro Max 150 (Commercial) - ₹34,999

## Prioritized Backlog

### P0 - Critical (Next)
- [ ] Razorpay payment integration (live payments)
- [ ] Order tracking functionality
- [ ] Admin dashboard for order management

### P1 - Important
- [ ] Product reviews and ratings
- [ ] Wishlist functionality
- [ ] Email notifications with actual Resend API key
- [ ] Search functionality (header search bar)
- [ ] Product image zoom on PDP

### P2 - Nice to Have
- [ ] Product comparison page (dedicated)
- [ ] Installment/EMI options display
- [ ] Live chat support integration
- [ ] Push notifications for orders
- [ ] Inventory management

## Technical Decisions

### Database Schema
- `products`: product_id, name, slug, specs, images, price
- `carts`: cart_id, items, subtotal, total
- `orders`: order_id, customer info, items, status
- `users`: user_id, email, name, picture
- `user_sessions`: session management
- `contact_enquiries`: enquiry submissions
- `dealer_enquiries`: dealer lead capture

### Authentication
- Kazuma-managed Google OAuth for logged-in users
- Guest checkout for anonymous users
- Session tokens stored in httpOnly cookies

### Mocked/Placeholder Features
- **Payment:** Only COD available, Razorpay placeholders shown
- **Email:** Resend integration code present, API key not configured
- **Product Prices:** Demo prices, not final

## Next Steps
1. Configure Resend API key for email notifications
2. Implement Razorpay for online payments
3. Add admin panel for order management
4. Implement search functionality
5. Add product reviews system

## Files of Reference
- Backend: `/app/backend/server.py`
- Frontend: `/app/frontend/src/App.js`
- Design: `/app/design_guidelines.json`
- Product Images: `/app/frontend/public/products/`
