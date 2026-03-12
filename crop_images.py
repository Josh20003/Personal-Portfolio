import sys
import os
from PIL import Image

def crop_transparent(image_path):
    print(f"Cropping {image_path}...")
    if not os.path.exists(image_path):
        print(f"File not found: {image_path}")
        return

    # Open image
    img = Image.open(image_path).convert("RGBA")
    
    # Get the bounding box of the non-zero alpha pixels
    bbox = img.getbbox()
    
    if bbox:
        # Crop the image to the bounding box
        img_cropped = img.crop(bbox)
        img_cropped.save(image_path, "PNG")
        print(f"Successfully cropped {image_path} to {bbox}")
    else:
        print(f"Image {image_path} is completely transparent.")

if __name__ == '__main__':
    for f in sys.argv[1:]:
        crop_transparent(f)
