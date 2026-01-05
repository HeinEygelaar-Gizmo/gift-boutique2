# Deployment Guide for Gift and Style Boutique

This guide will help you deploy your Flask app to **giftandstyleboutique.co.za**

## Pre-Deployment Checklist

✅ Files created:
- `requirements.txt` - Python dependencies
- `Procfile` - Server configuration
- `.gitignore` - Files to exclude from Git
- Production-ready `app.py`

## Option 1: Railway.app (Recommended - Easy & Free)

### Step 1: Prepare Your Code

1. Initialize Git repository (if not already):
```bash
cd MerchandiseStore
git init
git add .
git commit -m "Initial commit for deployment"
```

### Step 2: Deploy to Railway

1. Go to [railway.app](https://railway.app)
2. Click "Start a New Project"
3. Choose "Deploy from GitHub repo" (or "Deploy from local repo")
4. Connect your GitHub account and select your repository
5. Railway will automatically detect your Flask app

### Step 3: Set Environment Variables

In Railway dashboard, go to Variables tab and add:
- `SECRET_KEY` = (generate a random string, e.g., use: `python -c "import secrets; print(secrets.token_hex(32))"`)
- `ADMIN_PASSWORD_HASH` = (generate using: `python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('YourStrongPassword'))"`)
- `FLASK_ENV` = `production`

### Step 4: Configure Custom Domain

1. In Railway project settings → Domains
2. Click "Add Custom Domain"
3. Enter: `giftandstyleboutique.co.za`
4. Railway will show you DNS records to add

### Step 5: Update DNS at Your Domain Registrar

Go to where you registered your domain and add these DNS records:

**Type: CNAME**
- Name/Host: `www`
- Value: (Railway will provide this, e.g., `your-app.up.railway.app`)

**Type: A Record** (for root domain)
- Name/Host: `@` or blank
- Value: (Railway will provide the IP)

---

## Option 2: Render.com (Also Easy & Free)

### Step 1: Push to GitHub

```bash
cd MerchandiseStore
git init
git add .
git commit -m "Initial commit"
# Create a repo on GitHub, then:
git remote add origin https://github.com/yourusername/gift-boutique.git
git push -u origin main
```

### Step 2: Deploy on Render

1. Go to [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repository
4. Configure:
   - **Name**: giftandstyleboutique
   - **Environment**: Python 3
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn app:app`

### Step 3: Add Environment Variables

In Render dashboard → Environment:
- `SECRET_KEY` = (random string)
- `ADMIN_PASSWORD_HASH` = (password hash)
- `PYTHON_VERSION` = `3.11.0`

### Step 4: Custom Domain

1. In Render → Settings → Custom Domain
2. Add `giftandstyleboutique.co.za`
3. Update your domain's DNS:
   - **CNAME**: `www` → (Render provides)
   - **A Record**: `@` → (Render provides)

---

## Option 3: PythonAnywhere (Flask-Specific)

### Step 1: Create Account

1. Sign up at [pythonanywhere.com](https://www.pythonanywhere.com)
2. Choose a plan (free tier available)

### Step 2: Upload Files

1. Use "Files" tab to upload your MerchandiseStore folder
2. Or use Git:
```bash
git clone https://github.com/yourusername/gift-boutique.git
```

### Step 3: Set Up Web App

1. Go to "Web" tab → "Add a new web app"
2. Choose "Manual configuration" → Python 3.10
3. Set source code path to your MerchandiseStore folder
4. Edit WSGI configuration file:

```python
import sys
path = '/home/yourusername/MerchandiseStore'
if path not in sys.path:
    sys.path.append(path)

from app import app as application
```

5. Set up virtualenv and install requirements:
```bash
mkvirtualenv --python=/usr/bin/python3.10 myenv
pip install -r requirements.txt
```

### Step 4: Configure Domain

1. In PythonAnywhere "Web" tab → "Add custom domain"
2. Enter `giftandstyleboutique.co.za`
3. Update DNS at your registrar:
   - **CNAME**: `www` → `webapp-yourusername.pythonanywhere.com`

---

## DNS Configuration at Your Domain Registrar

Wherever you registered `giftandstyleboutique.co.za`, add these records:

### For Railway/Render:
```
Type: CNAME
Host: www
Value: [provided by hosting platform]

Type: A
Host: @
Value: [IP provided by hosting platform]
```

### Common Domain Registrars:
- **GoDaddy**: DNS Management → Add Record
- **Namecheap**: Advanced DNS → Add New Record
- **Cloudflare**: DNS → Add Record
- **Register.co.za**: DNS Management

**Note**: DNS changes can take 24-48 hours to propagate globally.

---

## Security Checklist Before Going Live

1. **Generate Secure Keys**:
```bash
# Secret Key
python -c "import secrets; print(secrets.token_hex(32))"

# Admin Password Hash
python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('YourStrongPassword123!'))"
```

2. **Set Environment Variables** on your hosting platform (not in code!)

3. **Enable HTTPS**: Most platforms (Railway, Render) provide free SSL automatically

4. **Test Admin Login**: Use your new secure password

5. **Backup Data**: Keep copies of `merchandise_data.json` and `customers_data.json`

---

## Post-Deployment

### Testing Your Site

1. Visit: `https://giftandstyleboutique.co.za`
2. Test:
   - ✅ Customer registration
   - ✅ Customer login
   - ✅ Product browsing
   - ✅ Admin login (via `https://giftandstyleboutique.co.za/admin-login`)
   - ✅ Add/edit/delete products (admin)
   - ✅ Image uploads
   - ✅ Image lightbox (double-click)

### Monitoring

- Check your hosting platform's logs for errors
- Monitor uptime
- Set up email alerts for downtime

---

## Troubleshooting

### Site Not Loading
- Check DNS propagation: [whatsmydns.net](https://whatsmydns.net)
- Verify hosting platform shows "running"
- Check logs on hosting dashboard

### Images Not Showing
- Ensure `static/uploads` folder exists
- Check file permissions
- Verify upload size limits (currently 16MB)

### Admin Login Not Working
- Verify `ADMIN_PASSWORD_HASH` environment variable is set
- Try generating a new hash

---

## Recommended: Railway.app

**Why Railway?**
- ✅ Easiest setup
- ✅ Free tier generous
- ✅ Auto-SSL/HTTPS
- ✅ Great performance
- ✅ Easy domain setup
- ✅ GitHub integration
- ✅ Simple environment variables

**Estimated deployment time**: 15-30 minutes

---

## Need Help?

1. Check hosting platform documentation
2. Verify all environment variables are set
3. Check application logs
4. Test locally first: `python app.py`

Good luck with your deployment! 🚀
