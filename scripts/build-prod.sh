#!/bin/bash
set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 RampView Event Viewer - Production Build${NC}"
echo "=========================================="
echo ""

# Configuration
BUILD_DIR="dist/frontend"
DEPLOY_DIR="../backend/src/main/webapp/angular"
VERSION=$(node -p "require('./package.json').version")
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_DIR="build-backups"

echo -e "Version: ${GREEN}$VERSION${NC}"
echo -e "Build Time: ${GREEN}$TIMESTAMP${NC}"
echo ""

# Parse arguments
TO_WAR=false
SKIP_TESTS=false
SKIP_LINT=false

while [[ $# -gt 0 ]]; do
    case $1 in
        --to-war)
            TO_WAR=true
            shift
            ;;
        --skip-tests)
            SKIP_TESTS=true
            shift
            ;;
        --skip-lint)
            SKIP_LINT=true
            shift
            ;;
        *)
            echo -e "${RED}Unknown option: $1${NC}"
            echo "Usage: $0 [--to-war] [--skip-tests] [--skip-lint]"
            exit 1
            ;;
    esac
done

# Step 1: Clean previous builds
echo -e "${BLUE}🧹 Cleaning previous builds...${NC}"
rm -rf $BUILD_DIR
if [ -d "$DEPLOY_DIR" ] && [ "$TO_WAR" = true ]; then
    echo "Backing up previous deployment..."
    mkdir -p $BACKUP_DIR
    tar -czf "$BACKUP_DIR/deploy_backup_$TIMESTAMP.tar.gz" $DEPLOY_DIR 2>/dev/null || true
    rm -rf $DEPLOY_DIR
fi
echo -e "${GREEN}✓ Clean complete${NC}"
echo ""

# Step 2: Install dependencies
echo -e "${BLUE}📦 Installing dependencies...${NC}"
if [ ! -d "node_modules" ]; then
    echo "Fresh install (node_modules not found)..."
    npm ci
else
    echo "Dependencies already installed, skipping..."
fi
echo -e "${GREEN}✓ Dependencies ready${NC}"
echo ""

# Step 3: Run linting
if [ "$SKIP_LINT" = false ]; then
    echo -e "${BLUE}🔍 Linting code...${NC}"
    npm run lint 2>/dev/null || {
        echo -e "${YELLOW}⚠ Linting not configured or failed${NC}"
    }
    echo -e "${GREEN}✓ Linting complete${NC}"
    echo ""
fi

# Step 4: Run tests
if [ "$SKIP_TESTS" = false ]; then
    echo -e "${BLUE}🧪 Running tests...${NC}"
    npm run test:ci || {
        echo -e "${RED}❌ Tests failed!${NC}"
        echo "Use --skip-tests to bypass tests"
        exit 1
    }
    echo -e "${GREEN}✓ All tests passed${NC}"
    echo ""
fi

# Step 5: Build application
echo -e "${BLUE}🔨 Building application for production...${NC}"
npm run build:prod || {
    echo -e "${RED}❌ Build failed!${NC}"
    exit 1
}
echo -e "${GREEN}✓ Build successful${NC}"
echo ""

# Step 6: Verify build
if [ ! -d "$BUILD_DIR" ]; then
    echo -e "${RED}❌ Build verification failed - output directory not found${NC}"
    exit 1
fi

# Step 7: Display build statistics
echo -e "${BLUE}📊 Build Statistics:${NC}"
echo "----------------------------------------"
TOTAL_SIZE=$(du -sh $BUILD_DIR | awk '{print $1}')
echo -e "Total Size: ${GREEN}$TOTAL_SIZE${NC}"
echo ""
echo "JavaScript Bundles:"
ls -lh $BUILD_DIR/*.js 2>/dev/null | awk '{printf "  %-30s %s\n", $9, $5}' | sed 's/.*\///'
echo ""
echo "Stylesheets:"
ls -lh $BUILD_DIR/*.css 2>/dev/null | awk '{printf "  %-30s %s\n", $9, $5}' | sed 's/.*\///'
echo ""

# Step 8: Check bundle sizes against limits
echo -e "${BLUE}⚖️  Checking bundle sizes...${NC}"
MAIN_JS_SIZE=$(ls -l $BUILD_DIR/main.*.js 2>/dev/null | awk '{print $5}')
MAX_SIZE=$((1024 * 1024))  # 1MB

if [ ! -z "$MAIN_JS_SIZE" ] && [ "$MAIN_JS_SIZE" -gt "$MAX_SIZE" ]; then
    echo -e "${YELLOW}⚠ Warning: Main bundle exceeds 1MB${NC}"
    echo "Consider:"
    echo "  - Enabling lazy loading for routes"
    echo "  - Running bundle analyzer: npm run analyze"
else
    echo -e "${GREEN}✓ Bundle sizes within limits${NC}"
fi
echo ""

# Step 9: Security audit (quick)
echo -e "${BLUE}🔒 Running security audit...${NC}"
npm audit --production --audit-level=high 2>/dev/null || {
    echo -e "${YELLOW}⚠ Security vulnerabilities detected${NC}"
    echo "Run 'npm audit' for details"
}
echo ""

# Step 10: Copy to Java webapp (if requested)
if [ "$TO_WAR" = true ]; then
    echo -e "${BLUE}📂 Copying to Java webapp...${NC}"
    mkdir -p $DEPLOY_DIR
    cp -r $BUILD_DIR/* $DEPLOY_DIR/
    echo -e "${GREEN}✅ Files copied to: $DEPLOY_DIR${NC}"
    
    # Create deployment manifest
    cat > "$DEPLOY_DIR/MANIFEST.txt" <<EOF
Build Information
-----------------
Version: $VERSION
Build Date: $TIMESTAMP
Build Type: Production
Build Script: build-prod.sh
Total Size: $TOTAL_SIZE

Deployment Notes:
- Ensure backend API is running
- Update web.xml if needed
- Configure CORS settings
- Test authentication flow
EOF
    echo -e "${GREEN}✓ Deployment manifest created${NC}"
    echo ""
fi

# Step 11: Create build report
REPORT_FILE="build-reports/build_${TIMESTAMP}.txt"
mkdir -p build-reports
cat > "$REPORT_FILE" <<EOF
RampView Event Viewer - Build Report
=====================================

Build Information:
------------------
Version:     $VERSION
Date:        $TIMESTAMP
Environment: Production
Status:      SUCCESS

Configuration:
--------------
Skip Tests:  $SKIP_TESTS
Skip Lint:   $SKIP_LINT
Deploy WAR:  $TO_WAR

Build Output:
-------------
Directory:   $BUILD_DIR
Total Size:  $TOTAL_SIZE

Files Generated:
$(ls -lh $BUILD_DIR | tail -n +2)

Build Command:
--------------
$0 ${*}

Next Steps:
-----------
1. Verify build output in $BUILD_DIR
2. Test locally: npm start
3. Run smoke tests
4. Deploy to staging environment
5. Run E2E tests
6. Deploy to production

EOF

echo -e "${GREEN}✓ Build report created: $REPORT_FILE${NC}"
echo ""

# Success summary
echo "=========================================="
echo -e "${GREEN}✅ BUILD COMPLETED SUCCESSFULLY!${NC}"
echo "=========================================="
echo ""
echo -e "📦 Output Directory: ${BLUE}$BUILD_DIR${NC}"
echo -e "🏷️  Version: ${BLUE}$VERSION${NC}"
echo -e "📊 Total Size: ${BLUE}$TOTAL_SIZE${NC}"
if [ "$TO_WAR" = true ]; then
    echo -e "📂 Deployed To: ${BLUE}$DEPLOY_DIR${NC}"
fi
echo -e "📄 Build Report: ${BLUE}$REPORT_FILE${NC}"
echo ""
echo "Next Steps:"
echo "  1. Review build output in $BUILD_DIR"
echo "  2. Test deployment locally"
echo "  3. Deploy to target environment"
echo ""
