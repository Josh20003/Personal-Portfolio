import sys
import os
from PIL import Image

def remove_background(image_path):
    print(f"Processing {image_path}...")
    if not os.path.exists(image_path):
        print(f"File not found: {image_path}")
        return

    img = Image.open(image_path).convert("RGBA")
    width, height = img.size
    
    # Identify background colors from the top edge
    bg_colors = set()
    for x in range(width):
        bg_colors.add(img.getpixel((x, 0))[:3])
        bg_colors.add(img.getpixel((x, 1))[:3])
    
    print(f"Detected background colors on top edge: {bg_colors}")
    
    def color_dist(c1, c2):
        return sum(abs(a - b) for a, b in zip(c1[:3], c2[:3]))
        
    tolerance = 20 # Lower tolerance because we know exact bg colors now
    
    visited = set()
    # Start flood fill from the entire top edge
    queue = [(x, 0) for x in range(width)]
    
    pixels = img.load()
    
    while queue:
        x, y = queue.pop(0)
        
        if (x, y) in visited:
            continue
            
        if x < 0 or x >= width or y < 0 or y >= height:
            continue
            
        visited.add((x, y))
        
        current_color = pixels[x, y]
        if current_color[3] == 0:
            continue
            
        # Check against any of the known background colors
        is_bg = any(color_dist(current_color, target_color) <= tolerance for target_color in bg_colors)
        
        if is_bg:
            pixels[x, y] = (current_color[0], current_color[1], current_color[2], 0) # Set alpha to 0
            queue.extend([(x+1, y), (x-1, y), (x, y+1), (x, y-1)])

    img.save(image_path, "PNG")
    print(f"Successfully removed checkerboard background from {image_path}")

if __name__ == '__main__':
    for f in sys.argv[1:]:
        remove_background(f)
