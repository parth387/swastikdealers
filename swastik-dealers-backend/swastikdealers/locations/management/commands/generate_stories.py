from django.core.management.base import BaseCommand
from locations.models import State, City, Area, NeighbourhoodStory

# Story data matching the frontend data file
NEIGHBOURHOOD_DATA = [
    {
        "state": "Maharashtra",
        "city": "Pune",
        "area": "Baner",
        "title": "Peaceful Living in Baner",
        "description": "🌳 Green surroundings and open spaces. 🏫 Close to schools and IT parks. ☕ Cafes, parks, peaceful lifestyle.",
        "lifestyle_tags": ["peaceful", "family"]
    },
    {
        "state": "Maharashtra",
        "city": "Mumbai",
        "area": "Bandra",
        "title": "Vibrant City Life in Bandra",
        "description": "🏙 Fast-paced city life. 🚇 Excellent metro connectivity. 🎭 Entertainment & nightlife.",
        "lifestyle_tags": ["city", "investment"]
    },
    {
        "state": "Gujarat",
        "city": "Ahmedabad",
        "area": "Satellite",
        "title": "Well-Planned Satellite Area",
        "description": "🏡 Well-planned residential area. 🛍 Close to malls & markets. 🛣 Smooth connectivity.",
        "lifestyle_tags": ["peaceful", "family"]
    },
    {
        "state": "Gujarat",
        "city": "Ahmedabad",
        "area": "Bopal",
        "title": "Calm Family Locality in Bopal",
        "description": "🌿 Calm and developing locality. 🏫 Good schools nearby. 🏘 Ideal for families.",
        "lifestyle_tags": ["peaceful", "family"]
    },
    {
        "state": "Maharashtra",
        "city": "Mumbai",
        "area": "Andheri West",
        "title": "Metro Connected Andheri West",
        "description": "🏙 Fast-paced city life. 🚇 Excellent metro connectivity. 🎭 Entertainment & nightlife.",
        "lifestyle_tags": ["city", "investment"]
    },
    {
        "state": "Tamil Nadu",
        "city": "Chennai",
        "area": "Velachery",
        "title": "IT Hub in Velachery",
        "description": "🏙 IT hub nearby. 🚉 Excellent transport. 🏠 High rental demand.",
        "lifestyle_tags": ["city", "investment"]
    },
    {
        "state": "Karnataka",
        "city": "Bangalore",
        "area": "Whitefield",
        "title": "Tech Corridors of Whitefield",
        "description": "💻 Tech corridors. 🏘 Modern apartments. 📈 High investment growth.",
        "lifestyle_tags": ["city", "investment"]
    },
    {
        "state": "Rajasthan",
        "city": "Jaipur",
        "area": "Vaishali Nagar",
        "title": "Peaceful Residential Zone",
        "description": "🏡 Peaceful residential zone. 🛍 Markets & malls nearby. 🌇 Good infrastructure.",
        "lifestyle_tags": ["peaceful", "family"]
    },
    {
        "state": "Uttar Pradesh",
        "city": "Noida",
        "area": "Sector 62",
        "title": "Corporate Hub Sector 62",
        "description": "💼 Corporate offices nearby. 🚇 Metro connectivity. 🏠 High rental yield.",
        "lifestyle_tags": ["city", "investment"]
    },
    {
        "state": "Delhi",
        "city": "Delhi",
        "area": "Rohini",
        "title": "Family-Friendly Rohini",
        "description": "🏡 Well-planned residential area. 🏫 Good schools nearby. 🛍 Shopping centers close by.",
        "lifestyle_tags": ["peaceful", "family"]
    },
    {
        "state": "Maharashtra",
        "city": "Pune",
        "area": "Wakad",
        "title": "Growing IT Hub Wakad",
        "description": "💻 IT companies nearby. 🏘 Modern residential complexes. 🛍 Shopping malls and restaurants.",
        "lifestyle_tags": ["city", "investment"]
    },
    {
        "state": "Gujarat",
        "city": "Ahmedabad",
        "area": "S.G Highway",
        "title": "Prime Location S.G Highway",
        "description": "🏢 Business district. 🛍 Premium malls. 🏡 Luxury apartments. 📈 High investment value.",
        "lifestyle_tags": ["city", "investment"]
    },
]

class Command(BaseCommand):
    help = 'Generate neighborhood stories from predefined data'

    def handle(self, *args, **options):
        created_count = 0
        skipped_count = 0

        for story_data in NEIGHBOURHOOD_DATA:
            try:
                # Get or create State
                state, _ = State.objects.get_or_create(name=story_data["state"])
                
                # Get or create City
                city, _ = City.objects.get_or_create(
                    name=story_data["city"],
                    state=state
                )
                
                # Get or create Area
                area, _ = Area.objects.get_or_create(
                    name=story_data["area"],
                    city=city
                )
                
                # Create story if it doesn't exist
                story, created = NeighbourhoodStory.objects.get_or_create(
                    area=area,
                    title=story_data["title"],
                    defaults={
                        "description": story_data["description"],
                        "lifestyle_tags": story_data["lifestyle_tags"],
                        "is_active": True
                    }
                )
                
                if created:
                    created_count += 1
                    self.stdout.write(
                        self.style.SUCCESS(f'[OK] Created: {story.title} - {area.name}')
                    )
                else:
                    skipped_count += 1
                    self.stdout.write(
                        self.style.WARNING(f'[SKIP] Skipped (exists): {story.title} - {area.name}')
                    )
                    
            except Exception as e:
                self.stdout.write(
                    self.style.ERROR(f'[ERROR] Error creating story for {story_data["area"]}: {str(e)}')
                )

        self.stdout.write(
            self.style.SUCCESS(
                f'\n[SUCCESS] Created {created_count} stories, skipped {skipped_count} existing stories!'
            )
        )
