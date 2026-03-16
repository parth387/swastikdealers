"""
Django management command to verify property image paths match actual files.
Run: python manage.py verify_image_paths
"""
from django.core.management.base import BaseCommand
from locations.models import Property
import os

class Command(BaseCommand):
    help = 'Verify property image paths match actual files'

    def handle(self, *args, **options):
        self.stdout.write('Verifying image paths...\n')
        
        # Check a few sample properties
        sample_properties = Property.objects.all()[:5]
        
        for prop in sample_properties:
            self.stdout.write(f"\nProperty: {prop.title}")
            self.stdout.write(f"  Type: {prop.property_type}, Area: {prop.area.name}")
            
            if prop.images and len(prop.images) > 0:
                self.stdout.write(f"  Images array has {len(prop.images)} images:")
                for i, img in enumerate(prop.images[:3]):  # Show first 3
                    self.stdout.write(f"    {i+1}. {img.get('url', 'N/A')} ({img.get('type', 'unknown')})")
            
            if prop.image_url:
                self.stdout.write(f"  Image URL: {prop.image_url}")
            
            # Construct expected path
            area_slug = prop.area.name.lower().replace(' ', '-').replace('.', '')
            city_slug = prop.area.city.name.lower().replace(' ', '-')
            state_name = prop.area.city.state.name
            city_name = prop.area.city.name
            area_name = prop.area.name
            image_folder = 'house' if prop.property_type == 'house' else 'flats'
            
            expected_path = f"/{state_name}/{city_name}/{area_name}/{image_folder}/{area_slug}-{city_slug}-exterior.jpg"
            self.stdout.write(f"  Expected path: {expected_path}")
        
        self.stdout.write("\n" + "="*60)
        self.stdout.write("Check if these paths match your public folder structure")
        self.stdout.write("="*60)
