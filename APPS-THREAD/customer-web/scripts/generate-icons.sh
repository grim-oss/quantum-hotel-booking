#!/bin/bash
# APPS-THREAD/customer-web/scripts/generate-icons.sh

echo "🎨 Generating Quantum Icons..."

# Install dependencies if needed
if ! command -v convert &> /dev/null; then
    echo "Installing ImageMagick..."
    if [[ "$OSTYPE" == "darwin"* ]]; then
        brew install imagemagick
    elif [[ "$OSTYPE" == "linux-gnu"* ]]; then
        sudo apt-get install imagemagick
    fi
fi

# Create icons directory
mkdir -p public/icons

# Base SVG for all icons (quantum design)
cat > public/icons/quantum-base.svg << 'EOF'
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="quantumGradient" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#6366f1"/>
      <stop offset="50%" stop-color="#8b5cf6"/>
      <stop offset="100%" stop-color="#ec4899"/>
    </linearGradient>
    <radialGradient id="quantumGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.8"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0.2"/>
    </radialGradient>
  </defs>
  
  <!-- Background -->
  <circle cx="256" cy="256" r="256" fill="url(#quantumGradient)"/>
  
  <!-- Quantum wave -->
  <path d="M100,256 
           C150,150 350,350 412,256
           C450,200 480,300 412,256" 
        stroke="url(#quantumGlow)" 
        stroke-width="30" 
        fill="none" 
        stroke-linecap="round"/>
  
  <!-- Quantum dots -->
  <circle cx="150" cy="200" r="20" fill="#ffffff" opacity="0.8">
    <animate attributeName="r" values="20;25;20" dur="2s" repeatCount="indefinite"/>
  </circle>
  <circle cx="350" cy="300" r="20" fill="#ffffff" opacity="0.8">
    <animate attributeName="r" values="20;25;20" dur="2s" repeatCount="indefinite" begin="0.5s"/>
  </circle>
  <circle cx="250" cy="150" r="15" fill="#ffffff" opacity="0.6">
    <animate attributeName="r" values="15;20;15" dur="1.5s" repeatCount="indefinite" begin="1s"/>
  </circle>
  
  <!-- EVIA text -->
  <text x="256" y="380" 
        text-anchor="middle" 
        font-family="Arial, sans-serif" 
        font-size="48" 
        fill="#ffffff" 
        font-weight="bold">
    EVIA
  </text>
</svg>
EOF

# Generate all icon sizes
sizes=(72 96 128 144 152 192 384 512)

for size in "${sizes[@]}"; do
    echo "Generating ${size}x${size} icon..."
    convert -background none -resize "${size}x${size}" \
            public/icons/quantum-base.svg \
            "public/icons/icon-${size}x${size}.png"
    
    # Create maskable version
    convert -background none -resize "${size}x${size}" \
            -gravity center -extent "${size}x${size}" \
            public/icons/quantum-base.svg \
            "public/icons/icon-maskable-${size}x${size}.png"
done

# Generate specific icons for shortcuts
shortcut_sizes=(96 192)
for size in "${shortcut_sizes[@]}"; do
    # Search icon
    convert -background '#4f46e5' -size "${size}x${size}" \
            -fill white -font Arial -pointsize $((size/3)) \
            -gravity center label:🔍 \
            "public/icons/search-quantum-${size}x${size}.png"
    
    # AI icon
    convert -background '#10b981' -size "${size}x${size}" \
            -fill white -font Arial -pointsize $((size/3)) \
            -gravity center label:🤖 \
            "public/icons/ai-assistant-${size}x${size}.png"
    
    # NFT icon
    convert -background '#f59e0b' -size "${size}x${size}" \
            -fill white -font Arial -pointsize $((size/3)) \
            -gravity center label:🖼️ \
            "public/icons/nft-gallery-${size}x${size}.png"
    
    # AR icon
    convert -background '#3b82f6' -size "${size}x${size}" \
            -fill white -font Arial -pointsize $((size/3)) \
            -gravity center label:👓 \
            "public/icons/ar-view-${size}x${size}.png"
done

# Generate Apple touch icons
apple_sizes=(180 167 152 120)
for size in "${apple_sizes[@]}"; do
    convert -background '#0f172a' -resize "${size}x${size}" \
            -gravity center -extent "${size}x${size}" \
            public/icons/quantum-base.svg \
            "public/apple-touch-icon-${size}x${size}.png"
done

# Generate Windows tile icons
convert -background '#6366f1' -resize "144x144" \
        -gravity center -extent "144x144" \
        public/icons/quantum-base.svg \
        public/mstile-144x144.png

# Generate browserconfig.xml
cat > public/browserconfig.xml << 'EOF'
<?xml version="1.0" encoding="utf-8"?>
<browserconfig>
  <msapplication>
    <tile>
      <square70x70logo src="/mstile-70x70.png"/>
      <square150x150logo src="/mstile-150x150.png"/>
      <square310x310logo src="/mstile-310x310.png"/>
      <wide310x150logo src="/mstile-310x150.png"/>
      <TileColor>#6366f1</TileColor>
      <TileImage src="/mstile-144x144.png"/>
    </tile>
  </msapplication>
</browserconfig>
EOF

echo "✅ All quantum icons generated!"