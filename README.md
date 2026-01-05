
# Merchandise Store Manager

A modern web application for managing your merchandise store products with a beautiful, responsive interface.

## Features

- **Tabbed Categories**: Organize products into Apparel, Accessories, and Gifts
- **Product Management**: Add, edit, and delete products easily
- **Image Upload**: Upload, update, and delete product images
- **Modern UI**: Beautiful gradient design with smooth animations
- **Responsive**: Works on desktop, tablet, and mobile devices
- **Data Persistence**: All data saved automatically to JSON file

## Installation

1. Install dependencies:
```bash
pip install -r requirements.txt
```

## Running the Application

1. Start the Flask server:
```bash
python app.py
```

2. Open your web browser and navigate to:
```
http://localhost:5000
```

## Usage

### Adding a Product
1. Click on a category tab (Apparel, Accessories, or Gifts)
2. Click the "Add New Product" button
3. Fill in the product details:
   - Product Name
   - Price (e.g., $29.99)
   - Description
   - Upload an image (optional)
4. Click "Save Product"

### Editing a Product
1. Click the "Edit" button on any product card
2. Update the desired fields
3. Upload a new image or delete the existing one
4. Click "Save Product"

### Deleting a Product
1. Click the "Delete" button on any product card
2. Confirm the deletion

### Managing Images
- **Upload**: Click on the upload area or drag and drop an image
- **Update**: While editing, upload a new image to replace the old one
- **Delete**: Click "Delete Image" button while editing

## Technical Details

- **Backend**: Flask (Python)
- **Frontend**: HTML5, CSS3, JavaScript
- **Data Storage**: JSON file (merchandise_data.json)
- **Image Storage**: static/uploads/ folder
- **Supported Image Formats**: PNG, JPG, JPEG, GIF, WEBP
- **Max Image Size**: 16MB

## File Structure

```
MerchandiseStore/
├── app.py                      # Flask application
├── requirements.txt            # Python dependencies
├── merchandise_data.json       # Product data (auto-created)
├── templates/
│   └── index.html             # Main HTML template
├── static/
│   ├── style.css              # CSS styling
│   ├── script.js              # JavaScript functionality
│   └── uploads/               # Uploaded product images
└── README.md                  # This file
```

## Customization

### Adding More Categories
Edit the `load_data()` function in `app.py` to add more categories:

```python
return {
    "Apparel": [],
    "Accessories": [],
    "Gifts": [],
    "YourNewCategory": []
}
```

### Changing Colors
Edit the CSS variables in `static/style.css`:

```css
:root {
    --primary: #6366f1;
    --secondary: #10b981;
    /* etc. */
}
```

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Notes

- All product data is stored in `merchandise_data.json`
- Images are stored in `static/uploads/`
- The application runs on port 5000 by default
- Set `debug=False` in `app.py` for production use

## Author

Hein Eygelaar
