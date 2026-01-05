from flask import Flask, render_template, request, jsonify, send_from_directory, session, redirect, url_for
import json
import os
from werkzeug.utils import secure_filename
from werkzeug.security import check_password_hash, generate_password_hash
import uuid

app = Flask(__name__)
app.config['UPLOAD_FOLDER'] = 'static/uploads'
app.config['MAX_CONTENT_LENGTH'] = 16 * 1024 * 1024  # 16MB max file size
app.config['ALLOWED_EXTENSIONS'] = {'png', 'jpg', 'jpeg', 'gif', 'webp'}
app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'dev-secret-key-change-in-production')

# Admin password from environment variable or default
# To generate a new password hash, run: python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('your_password'))"
# Set ADMIN_PASSWORD_HASH environment variable in production
ADMIN_PASSWORD_HASH = os.environ.get('ADMIN_PASSWORD_HASH', generate_password_hash('admin123'))  # Default password: admin123

# Ensure upload directory exists
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

DATA_FILE = 'merchandise_data.json'
CUSTOMERS_FILE = 'customers_data.json'

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in app.config['ALLOWED_EXTENSIONS']

def load_data():
    """Load merchandise data from JSON file"""
    if os.path.exists(DATA_FILE):
        with open(DATA_FILE, 'r') as f:
            return json.load(f)
    else:
        # Initialize with three categories
        return {
            "Apparel": [],
            "Accessories": [],
            "Gifts": []
        }

def save_data(data):
    """Save merchandise data to JSON file"""
    with open(DATA_FILE, 'w') as f:
        json.dump(data, f, indent=2)

def load_customers():
    """Load customer data from JSON file"""
    if os.path.exists(CUSTOMERS_FILE):
        with open(CUSTOMERS_FILE, 'r') as f:
            return json.load(f)
    return {}

def save_customers(customers):
    """Save customer data to JSON file"""
    with open(CUSTOMERS_FILE, 'w') as f:
        json.dump(customers, f, indent=2)

def is_admin():
    """Check if current user is logged in as admin"""
    return session.get('is_admin', False)

def is_customer_logged_in():
    """Check if a customer is logged in"""
    return 'customer_email' in session

def get_current_customer():
    """Get current logged in customer data"""
    if is_customer_logged_in():
        customers = load_customers()
        return customers.get(session['customer_email'])
    return None

@app.route('/register', methods=['GET', 'POST'])
def register():
    """Customer registration page"""
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        email = request.form.get('email', '').strip().lower()
        phone = request.form.get('phone', '').strip()
        address = request.form.get('address', '').strip()
        password = request.form.get('password', '')

        # Validation
        if not all([name, email, phone, address, password]):
            return render_template('register.html', error='All fields are required')

        customers = load_customers()

        # Check if email already exists
        if email in customers:
            return render_template('register.html', error='Email already registered')

        # Save customer
        customers[email] = {
            'name': name,
            'email': email,
            'phone': phone,
            'address': address,
            'password_hash': generate_password_hash(password)
        }
        save_customers(customers)

        # Auto-login after registration
        session['customer_email'] = email
        return redirect(url_for('index'))

    return render_template('register.html')

@app.route('/customer-login', methods=['GET', 'POST'])
def customer_login():
    """Customer login page"""
    if request.method == 'POST':
        email = request.form.get('email', '').strip().lower()
        password = request.form.get('password', '')

        customers = load_customers()

        if email in customers and check_password_hash(customers[email]['password_hash'], password):
            session['customer_email'] = email
            return redirect(url_for('index'))
        else:
            return render_template('customer_login.html', error='Invalid email or password')

    return render_template('customer_login.html')

@app.route('/admin-login', methods=['GET', 'POST'])
def admin_login():
    """Admin login page"""
    if request.method == 'POST':
        password = request.form.get('password', '')
        if check_password_hash(ADMIN_PASSWORD_HASH, password):
            session['is_admin'] = True
            return redirect(url_for('index'))
        else:
            return render_template('admin_login.html', error='Invalid password')
    return render_template('admin_login.html')

@app.route('/logout')
def logout():
    """Logout admin or customer"""
    session.pop('is_admin', None)
    session.pop('customer_email', None)
    return redirect(url_for('index'))

@app.route('/')
def index():
    """Render the main page"""
    # Allow anyone to view the store (no login required)
    data = load_data()
    customer = get_current_customer()
    return render_template('index.html',
                          categories=list(data.keys()),
                          is_admin=is_admin(),
                          customer=customer)

@app.route('/api/products/<category>')
def get_products(category):
    """Get all products in a category"""
    data = load_data()
    if category in data:
        return jsonify(data[category])
    return jsonify([])

@app.route('/api/products/<category>', methods=['POST'])
def add_product(category):
    """Add a new product to a category"""
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 401

    data = load_data()

    if category not in data:
        return jsonify({"error": "Category not found"}), 404

    product = {
        "id": str(uuid.uuid4()),
        "name": request.form.get('name', ''),
        "price": request.form.get('price', ''),
        "description": request.form.get('description', ''),
        "image": None
    }

    # Handle image upload
    if 'image' in request.files:
        file = request.files['image']
        if file and file.filename and allowed_file(file.filename):
            filename = secure_filename(file.filename)
            # Add UUID to filename to prevent conflicts
            filename = f"{uuid.uuid4()}_{filename}"
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            product['image'] = filename

    data[category].append(product)
    save_data(data)

    return jsonify(product)

@app.route('/api/products/<category>/<product_id>', methods=['PUT'])
def update_product(category, product_id):
    """Update an existing product"""
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 401

    data = load_data()

    if category not in data:
        return jsonify({"error": "Category not found"}), 404

    # Find the product
    product = None
    for p in data[category]:
        if p['id'] == product_id:
            product = p
            break

    if not product:
        return jsonify({"error": "Product not found"}), 404

    # Update fields
    product['name'] = request.form.get('name', product['name'])
    product['price'] = request.form.get('price', product['price'])
    product['description'] = request.form.get('description', product['description'])

    # Handle image upload
    if 'image' in request.files:
        file = request.files['image']
        if file and file.filename and allowed_file(file.filename):
            # Delete old image if it exists
            if product.get('image'):
                old_image_path = os.path.join(app.config['UPLOAD_FOLDER'], product['image'])
                if os.path.exists(old_image_path):
                    os.remove(old_image_path)

            filename = secure_filename(file.filename)
            filename = f"{uuid.uuid4()}_{filename}"
            file.save(os.path.join(app.config['UPLOAD_FOLDER'], filename))
            product['image'] = filename

    save_data(data)
    return jsonify(product)

@app.route('/api/products/<category>/<product_id>', methods=['DELETE'])
def delete_product(category, product_id):
    """Delete a product"""
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 401

    data = load_data()

    if category not in data:
        return jsonify({"error": "Category not found"}), 404

    # Find and remove the product
    product = None
    for i, p in enumerate(data[category]):
        if p['id'] == product_id:
            product = data[category].pop(i)
            break

    if not product:
        return jsonify({"error": "Product not found"}), 404

    # Delete associated image
    if product.get('image'):
        image_path = os.path.join(app.config['UPLOAD_FOLDER'], product['image'])
        if os.path.exists(image_path):
            os.remove(image_path)

    save_data(data)
    return jsonify({"success": True})

@app.route('/api/products/<category>/<product_id>/delete-image', methods=['POST'])
def delete_product_image(category, product_id):
    """Delete a product's image without deleting the product"""
    if not is_admin():
        return jsonify({"error": "Unauthorized"}), 401

    data = load_data()

    if category not in data:
        return jsonify({"error": "Category not found"}), 404

    # Find the product
    product = None
    for p in data[category]:
        if p['id'] == product_id:
            product = p
            break

    if not product:
        return jsonify({"error": "Product not found"}), 404

    # Delete the image file
    if product.get('image'):
        image_path = os.path.join(app.config['UPLOAD_FOLDER'], product['image'])
        if os.path.exists(image_path):
            os.remove(image_path)
        product['image'] = None
        save_data(data)

    return jsonify({"success": True})

if __name__ == '__main__':
    # For local development only
    # In production, use gunicorn (see Procfile)
    debug_mode = os.environ.get('FLASK_ENV') == 'development'
    app.run(debug=debug_mode, host='0.0.0.0', port=int(os.environ.get('PORT', 5000)))
