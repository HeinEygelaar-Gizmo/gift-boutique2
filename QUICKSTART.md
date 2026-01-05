# Quick Start - Deploy in 10 Minutes

## Fastest Path: Railway.app

### 1️⃣ Generate Security Keys (Run These First!)

```bash
# Generate SECRET_KEY
python -c "import secrets; print(secrets.token_hex(32))"

# Generate ADMIN_PASSWORD_HASH (replace 'MySecurePassword123!' with your password)
python -c "from werkzeug.security import generate_password_hash; print(generate_password_hash('MySecurePassword123!'))"
```

**Save these outputs!** You'll need them in step 4.

---

### 2️⃣ Push to GitHub

```bash
cd C:\Users\heine\PycharmProjects\PythonProject\MerchandiseStore

git init
git add .
git commit -m "Ready for deployment"

# Create a NEW repository on GitHub.com, then:
git remote add origin https://github.com/YOUR_USERNAME/gift-boutique.git
git branch -M main
git push -u origin main
```

---

### 3️⃣ Deploy on Railway

1. Go to: **https://railway.app**
2. Click "Start a New Project"
3. Choose "Deploy from GitHub repo"
4. Sign in with GitHub
5. Select your `gift-boutique` repository
6. Railway automatically detects and deploys!

---

### 4️⃣ Set Environment Variables

In Railway dashboard:
1. Click your project
2. Go to "Variables" tab
3. Add these:

```
SECRET_KEY = [paste from step 1]
ADMIN_PASSWORD_HASH = [paste from step 1]
FLASK_ENV = production
```

---

### 5️⃣ Add Your Domain

In Railway:
1. Go to "Settings" → "Domains"
2. Click "Custom Domain"
3. Enter: `giftandstyleboutique.co.za`
4. Railway shows DNS records

---

### 6️⃣ Update DNS

Go to your domain registrar (where you bought the domain):

**Add these records:**

| Type | Host/Name | Value (Railway provides) |
|------|-----------|-------------------------|
| CNAME | www | your-app.up.railway.app |
| A | @ | [IP from Railway] |

**Common registrars:**
- Register.co.za → DNS Management
- GoDaddy → DNS Management
- Namecheap → Advanced DNS

---

### 7️⃣ Wait for DNS (15 mins - 48 hrs)

Check propagation: https://www.whatsmydns.net

Enter: `giftandstyleboutique.co.za`

---

### 8️⃣ Test Your Site!

Visit: `https://giftandstyleboutique.co.za`

**Admin login:** `https://giftandstyleboutique.co.za/admin-login`

---

## Alternative: Render.com

Same steps, but use https://render.com instead of Railway.

Configure:
- **Build Command**: `pip install -r requirements.txt`
- **Start Command**: `gunicorn app:app`

---

## Troubleshooting

**Site not loading?**
- Wait for DNS to propagate (up to 48 hours)
- Check Railway/Render shows "Running"

**Admin login fails?**
- Make sure ADMIN_PASSWORD_HASH environment variable is set
- Use the password you entered in step 1 (not the hash!)

**Images not uploading?**
- Check Railway logs for errors
- Verify file size < 16MB

---

## Your URLs

- **Main site**: https://giftandstyleboutique.co.za
- **Admin login**: https://giftandstyleboutique.co.za/admin-login
- **Customer registration**: https://giftandstyleboutique.co.za/register
- **Customer login**: https://giftandstyleboutique.co.za/customer-login

---

🎉 **That's it! Your online store is live!**
