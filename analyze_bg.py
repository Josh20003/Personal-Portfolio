from PIL import Image
import sys

def analyze_corners(image_path):
    print(f"Analyzing {image_path}...")
    try:
        img = Image.open(image_path).convert("RGBA")
        width, height = img.size
        pixels = img.load()
        
        # Check a 10x10 block in the top-left corner
        colors = set()
        for x in range(10):
            for y in range(10):
                colors.add(pixels[x, y][:3])
                
        print(f"Colors found in top-left 10x10 block: {colors}")
    except Exception as e:
        print(f"Error analyzing {image_path}: {e}")

if __name__ == '__main__':
    for f in sys.argv[1:]:
        analyze_corners(f)
