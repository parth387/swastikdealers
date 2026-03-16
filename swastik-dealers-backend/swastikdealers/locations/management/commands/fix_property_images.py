"""
Django management command to fix property image paths.
Run: python manage.py fix_property_images
"""
from django.core.management.base import BaseCommand
from locations.models import Property
import os
import re

class Command(BaseCommand):
    help = 'Fix property image paths to match actual files in public folder'

    def handle(self, *args, **options):
        self.stdout.write('Fixing property image paths...\n')
        
        # Path to public folder
        public_folder = r"C:\parth\swastik dealers\swastik-dealers-frontend\public"
        
        properties = Property.objects.all()
        fixed_count = 0
        
        for prop in properties:
            updated = False
            state_name = prop.area.city.state.name
            city_name = prop.area.city.name
            area_name = prop.area.name
            image_folder = 'house' if prop.property_type == 'house' else 'flats'
            base_path = f"/{state_name}/{city_name}/{area_name}/{image_folder}"
            
            # Check what files actually exist
            folder_path = os.path.join(public_folder, state_name, city_name, area_name, image_folder)
            
            # Try to find the actual file naming pattern
            area_slug_variants = [
                prop.area.name.lower().replace(' ', '-'),  # Keep dots: "s.g-highway"
                prop.area.name.lower().replace(' ', '-').replace('.', ''),  # Remove dots: "sg-highway"
            ]
            city_slug = prop.area.city.name.lower().replace(' ', '-')
            
            # Find which variant matches actual files (check for exterior as reference)
            actual_slug = None
            
            if os.path.exists(folder_path):
                files = os.listdir(folder_path)
                for variant in area_slug_variants:
                    # Check if exterior image exists with this variant
                    exterior_pattern = f"{variant}-{city_slug}-exterior.jpg"
                    if exterior_pattern in files:
                        actual_slug = variant
                        break
                
                # If no match found, use first variant (with dots)
                if not actual_slug:
                    actual_slug = area_slug_variants[0]
            else:
                # Folder doesn't exist, use default (with dots)
                actual_slug = area_slug_variants[0]
            
            # Use the variant that matches (or default to first)
            area_slug = actual_slug
            
            # Fix images array - exactly 5 images: exterior, hall, bathroom, kitchen, bedroom
            new_images = []
            image_types = ['exterior', 'hall', 'bathroom', 'kitchen', 'bedroom']
            
            for img_type in image_types:
                image_path = f"{base_path}/{area_slug}-{city_slug}-{img_type}.jpg"
                # Check if file exists
                if os.path.exists(folder_path):
                    file_name = f"{area_slug}-{city_slug}-{img_type}.jpg"
                    if file_name in os.listdir(folder_path):
                        new_images.append({
                            'url': image_path,
                            'type': img_type
                        })
                else:
                    # Add anyway if folder doesn't exist (might be created later)
                    new_images.append({
                        'url': image_path,
                        'type': img_type
                    })
            
            prop.images = new_images
            updated = True
            
            # Always update image_url to match first image (fixes wrong suffix issue)
            if prop.images and len(prop.images) > 0:
                prop.image_url = prop.images[0]['url']
                updated = True
            
            if updated:
                prop.save()
                fixed_count += 1
                self.stdout.write(f"  [OK] Fixed: {prop.title} (slug: {area_slug})")
        
        self.stdout.write(self.style.SUCCESS(f'\n[SUCCESS] Fixed {fixed_count} properties!'))
        self.stdout.write('\nNow refresh your browser to see the images.')
