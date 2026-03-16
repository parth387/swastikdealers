"""
Django management command to check which properties are missing images.
Run: python manage.py check_missing_images
"""
from django.core.management.base import BaseCommand
from locations.models import Property
import os

class Command(BaseCommand):
    help = 'Check which properties have missing image files'

    def handle(self, *args, **options):
        self.stdout.write('Checking for missing images...\n')
        
        properties = Property.objects.all()
        missing_count = 0
        found_count = 0
        
        # Get the public folder path (adjust this to your actual path)
        public_folder = r"C:\parth\swastik dealers\swastik-dealers-frontend\public"
        
        for prop in properties:
            if not prop.images or len(prop.images) == 0:
                self.stdout.write(self.style.WARNING(f"  [NO IMAGES ARRAY] {prop.title}"))
                missing_count += 1
                continue
            
            # Check first image
            first_image = prop.images[0]
            image_path = first_image.get('url', '')
            
            if not image_path or not image_path.startswith('/'):
                self.stdout.write(self.style.WARNING(f"  [INVALID PATH] {prop.title}: {image_path}"))
                missing_count += 1
                continue
            
            # Convert URL path to file system path
            # Remove leading / and convert to Windows path
            fs_path = image_path.lstrip('/').replace('/', '\\')
            full_path = os.path.join(public_folder, fs_path)
            
            if os.path.exists(full_path):
                found_count += 1
            else:
                missing_count += 1
                self.stdout.write(self.style.ERROR(f"  [MISSING] {prop.title}"))
                self.stdout.write(f"    Expected: {full_path}")
                self.stdout.write(f"    URL: {image_path}")
                
                # Check if folder exists
                folder_path = os.path.dirname(full_path)
                if not os.path.exists(folder_path):
                    self.stdout.write(f"    [FOLDER MISSING] {folder_path}")
                else:
                    # Folder exists, list what's in it
                    try:
                        files = os.listdir(folder_path)
                        self.stdout.write(f"    [FOLDER EXISTS] Files: {', '.join(files[:5])}")
                    except:
                        pass
        
        self.stdout.write("\n" + "="*60)
        self.stdout.write(self.style.SUCCESS(f"Found: {found_count}"))
        self.stdout.write(self.style.ERROR(f"Missing: {missing_count}"))
        self.stdout.write("="*60)
