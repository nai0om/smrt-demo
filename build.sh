#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}╔════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║   SMRT Chatbot Production Build       ║${NC}"
echo -e "${BLUE}╚════════════════════════════════════════╝${NC}"
echo ""

# Get script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check for Node.js
if ! command_exists node; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js first.${NC}"
    exit 1
fi

# Check for npm
if ! command_exists npm; then
    echo -e "${RED}❌ npm is not installed. Please install npm first.${NC}"
    exit 1
fi

# Load environment variables from backend/.env
if [ -f "$SCRIPT_DIR/backend/.env" ]; then
    echo -e "${BLUE}📄 Loading environment from backend/.env${NC}"
    set -a
    source "$SCRIPT_DIR/backend/.env"
    set +a
else
    echo -e "${YELLOW}⚠️  No backend/.env file found${NC}"
fi

echo -e "${YELLOW}📦 Installing dependencies...${NC}"
echo ""

# Install backend dependencies
echo -e "${BLUE}📥 Installing backend dependencies...${NC}"
cd "$SCRIPT_DIR/backend"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install backend dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Backend dependencies installed${NC}"
echo ""

# Install frontend dependencies
echo -e "${BLUE}📥 Installing frontend dependencies...${NC}"
cd "$SCRIPT_DIR/frontend"
npm install
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
echo ""

echo -e "${YELLOW}🔨 Building applications...${NC}"
echo ""

# Build frontend (VITE_* variables are already exported from backend/.env)
echo -e "${BLUE}🏗️  Building frontend...${NC}"
cd "$SCRIPT_DIR/frontend"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to build frontend${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Frontend built successfully${NC}"
echo ""

# Copy frontend dist to backend public folder
echo -e "${BLUE}📁 Copying frontend to backend/public...${NC}"
rm -rf "$SCRIPT_DIR/backend/public"
cp -r "$SCRIPT_DIR/frontend/dist" "$SCRIPT_DIR/backend/public"
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to copy frontend files${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Frontend copied to backend/public${NC}"
echo ""

# Build backend
echo -e "${BLUE}🏗️  Building backend...${NC}"
cd "$SCRIPT_DIR/backend"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Failed to build backend${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Backend built successfully${NC}"
echo ""

echo -e "${GREEN}╔════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║   ✅ Build completed successfully!    ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}To run in production:${NC}"
echo -e "  cd backend && npm start"
echo ""
echo -e "${BLUE}Or with custom port:${NC}"
echo -e "  cd backend && PORT=8080 npm start"
echo ""
