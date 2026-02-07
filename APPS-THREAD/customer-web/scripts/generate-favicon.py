# APPS-THREAD/customer-web/scripts/generate-favicon.py
#!/usr/bin/env python3

from PIL import Image, ImageDraw
import base64
import io

# Create quantum-themed favicon (16x16, 32x32, 48x48, 64x64, 128x128)
def generate_quantum_favicon():
    sizes = [(16, 16), (32, 32), (48, 48), (64, 64), (128, 128)]
    images = []
    
    for size in sizes:
        # Create base image with gradient
        img = Image.new('RGBA', size, (0, 0, 0, 0))
        draw = ImageDraw.Draw(img)
        
        # Quantum wave background
        width, height = size
        for x in range(width):
            for y in range(height):
                # Create quantum interference pattern
                r = int(128 + 127 * ((x/width) * (y/height) * 2))
                g = int(64 + 64 * (((x+y)/(width+height)) * 3))
                b = int(200 + 55 * ((x*y)/(width*height)))
                a = 255
                draw.point((x, y), fill=(r, g, b, a))
        
        # Draw quantum symbol (Q with wave)
        draw.ellipse([(2, 2), (width-2, height-2)], 
                    outline=(255, 255, 255, 255), 
                    width=max(1, width//16))
        
        # Draw wave through Q (quantum superposition)
        wave_points = []
        for i in range(width):
            y = height//2 + int((height//4) * 
                ((i/(width-1)) * 2 - 1))
            wave_points.append((i, y))
        
        if len(wave_points) > 1:
            draw.line(wave_points, 
                     fill=(100, 200, 255, 255), 
                     width=max(2, width//8))
        
        # Add quantum dots
        num_dots = max(3, width//8)
        for i in range(num_dots):
            x = int(width * (i+1)/(num_dots+1))
            y = int(height * (i%3 + 1)/4)
            radius = max(1, width//16)
            draw.ellipse([(x-radius, y-radius), (x+radius, y+radius)], 
                        fill=(255, 100, 100, 255))
        
        images.append(img)
    
    # Save as ICO with multiple sizes
    images[0].save('public/favicon.ico', 
                   format='ICO', 
                   sizes=[(img.width, img.height) for img in images],
                   append_images=images[1:])
    
    print("✅ Quantum favicon generated!")
    
    # Also generate PNG versions
    for i, img in enumerate(images):
        img.save(f'public/favicon-{img.width}x{img.height}.png', 'PNG')
    
    # Create base64 for embedding
    with open('public/favicon.ico', 'rb') as f:
        ico_data = f.read()
        b64_encoded = base64.b64encode(ico_data).decode('utf-8')
        
        with open('public/favicon.base64.txt', 'w') as b64_file:
            b64_file.write(b64_encoded)
        
        print(f"📐 Favicon sizes: {[img.size for img in images]}")
        print(f"📦 Base64 length: {len(b64_encoded)} characters")

if __name__ == '__main__':
    generate_quantum_favicon()