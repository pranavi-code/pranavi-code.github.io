#!/bin/bash

# ===== GITHUB PAGES QUICK DEPLOYMENT SCRIPT =====
# This script automates the initial setup for GitHub Pages deployment

echo "🚀 GitHub Pages Quick Deployment Script"
echo "========================================"
echo ""

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Git is not installed. Please install Git first:"
    echo "   https://git-scm.com/downloads"
    exit 1
fi

# Get user input
echo "📝 Please provide the following information:"
echo ""
read -p "🔸 Your GitHub username: " GITHUB_USERNAME
read -p "🔸 Your full name: " FULL_NAME
read -p "🔸 Your email: " EMAIL
read -p "🔸 Your professional title (e.g., Web Developer): " JOB_TITLE
read -p "🔸 Your phone number (optional): " PHONE
read -p "🔸 Your location (e.g., San Francisco, CA): " LOCATION

echo ""
echo "📋 Configuration Summary:"
echo "   GitHub Username: $GITHUB_USERNAME"
echo "   Full Name: $FULL_NAME"
echo "   Email: $EMAIL"
echo "   Job Title: $JOB_TITLE"
echo "   Phone: $PHONE"
echo "   Location: $LOCATION"
echo ""

read -p "✅ Does this look correct? (y/n): " CONFIRM

if [ "$CONFIRM" != "y" ]; then
    echo "❌ Setup cancelled. Please run the script again."
    exit 1
fi

echo ""
echo "🔧 Setting up your portfolio website..."

# Create directory for the project
REPO_NAME="${GITHUB_USERNAME}.github.io"
mkdir -p "$REPO_NAME"
cd "$REPO_NAME"

# Initialize Git repository
git init
echo "✅ Initialized Git repository"

# Configure Git if not already configured
git config user.name "$FULL_NAME" 2>/dev/null || true
git config user.email "$EMAIL" 2>/dev/null || true
echo "✅ Configured Git user settings"

# Create initial README
cat > README.md << EOF
# $FULL_NAME - Portfolio Website

## 🌐 Live Website
**URL**: https://${GITHUB_USERNAME}.github.io

## 📖 About
This is my professional portfolio website hosted on GitHub Pages.

## 🛠️ Technologies Used
- HTML5
- CSS3 (Grid, Flexbox, CSS Variables)
- JavaScript (ES6+)
- GitHub Pages for hosting

## 📱 Features
- Responsive design
- Modern UI/UX
- Contact form
- SEO optimized
- Custom 404 page

## 🚀 Deployment
This website is automatically deployed via GitHub Pages when changes are pushed to the main branch.

## 📧 Contact
- **Email**: $EMAIL
- **GitHub**: [@$GITHUB_USERNAME](https://github.com/$GITHUB_USERNAME)

---
*Built with ❤️ and deployed on GitHub Pages*
EOF

echo "✅ Created README.md"

# Add remote origin
echo ""
echo "🔗 Next steps:"
echo "1. Create a new repository on GitHub named: $REPO_NAME"
echo "2. Run the following commands:"
echo ""
echo "   git remote add origin https://github.com/$GITHUB_USERNAME/$REPO_NAME.git"
echo "   git add ."
echo "   git commit -m "Initial commit: Setup portfolio website""
echo "   git branch -M main"
echo "   git push -u origin main"
echo ""
echo "3. Enable GitHub Pages in repository settings"
echo "4. Your website will be live at: https://${GITHUB_USERNAME}.github.io"
echo ""
echo "🎉 Setup complete! Don't forget to:"
echo "   - Add your website files to this directory"
echo "   - Customize the content with your information"
echo "   - Test your website locally before pushing"
echo ""

# Optionally open GitHub
read -p "🌐 Open GitHub in browser to create repository? (y/n): " OPEN_GITHUB
if [ "$OPEN_GITHUB" == "y" ]; then
    if command -v xdg-open &> /dev/null; then
        xdg-open "https://github.com/new"
    elif command -v open &> /dev/null; then
        open "https://github.com/new"
    else
        echo "Please manually visit: https://github.com/new"
    fi
fi

echo ""
echo "📚 For detailed instructions, see the README.md file"
echo "🆘 Need help? Check: https://docs.github.com/en/pages"
