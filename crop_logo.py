from PIL import Image, ImageDraw
import os

def crop_logo():
    # Load the original image
    img_path = r'd:\am_builders\frontend\public\images\am-builders-original-logo.jpg'
    output_path = r'd:\am_builders\frontend\public\images\am-builders-cropped-logo.png'
    
    try:
        # Open the image
        img = Image.open(img_path)
        print(f"Original image size: {img.size}")
        
        # The logo appears to be in the center-bottom area of the image
        # Based on the screenshot, the logo seems to be approximately in this area
        width, height = img.size
        
        # Estimate the logo position (center-bottom area)
        # The logo looks like it's roughly in the lower portion
        logo_size = min(width, height) // 3  # Adjust this if needed
        
        # Center coordinates for cropping
        center_x = width // 2
        center_y = int(height * 0.7)  # Logo appears to be in lower area
        
        # Calculate crop box (make it square for circular logo)
        left = center_x - logo_size // 2
        top = center_y - logo_size // 2
        right = center_x + logo_size // 2
        bottom = center_y + logo_size // 2
        
        # Ensure crop box is within image bounds
        left = max(0, left)
        top = max(0, top)
        right = min(width, right)
        bottom = min(height, bottom)
        
        print(f"Crop box: ({left}, {top}, {right}, {bottom})")
        
        # Crop the image
        cropped = img.crop((left, top, right, bottom))
        
        # Convert to RGBA for transparency support
        cropped = cropped.convert("RGBA")
        
        # Save the cropped logo
        cropped.save(output_path, "PNG")
        print(f"Cropped logo saved as: {output_path}")
        
        # Also create a circular mask version
        create_circular_logo(cropped, r'd:\am_builders\frontend\public\images\am-builders-circular-logo.png')
        
    except Exception as e:
        print(f"Error: {e}")

def create_circular_logo(img, output_path):
    """Create a circular version of the logo"""
    # Make sure image is square
    size = min(img.size)
    img = img.resize((size, size), Image.Resampling.LANCZOS)
    
    # Create a circular mask
    mask = Image.new('L', (size, size), 0)
    draw = ImageDraw.Draw(mask)
    draw.ellipse((0, 0, size, size), fill=255)
    
    # Apply the mask
    img.putalpha(mask)
    
    # Save circular logo
    img.save(output_path, "PNG")
    print(f"Circular logo saved as: {output_path}")

if __name__ == "__main__":
    crop_logo()