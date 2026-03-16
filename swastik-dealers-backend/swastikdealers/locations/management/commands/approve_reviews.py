"""
Django management command to approve reviews after delay period.
Run: python manage.py approve_reviews
This should be run daily via cron job or scheduled task.
"""
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from locations.models import Review


class Command(BaseCommand):
    help = 'Approve reviews that have passed the approval delay period'

    def add_arguments(self, parser):
        parser.add_argument(
            '--days',
            type=int,
            default=3,
            help='Number of days before reviews are approved (default: 3)',
        )

    def handle(self, *args, **options):
        delay_days = options['days']
        cutoff_date = timezone.now() - timedelta(days=delay_days)
        
        self.stdout.write(f'Approving reviews submitted before {cutoff_date.date()}...\n')
        
        # Find reviews that haven't been approved and were submitted before cutoff
        pending_reviews = Review.objects.filter(
            is_approved=False,
            submitted_at__lte=cutoff_date
        )
        
        count = pending_reviews.count()
        
        if count == 0:
            self.stdout.write(self.style.SUCCESS('No reviews to approve.'))
            return
        
        approved_count = 0
        for review in pending_reviews:
            review.is_approved = True
            review.approved_at = timezone.now()
            review.save()
            
            # Update property's star rating
            property_obj = review.property
            all_reviews = property_obj.pending_reviews.filter(is_approved=True)
            
            if all_reviews.exists():
                avg_rating = sum(r.rating for r in all_reviews) / all_reviews.count()
                property_obj.star_rating = round(avg_rating, 2)
                property_obj.save()
            
            approved_count += 1
            self.stdout.write(f"  ✓ Approved review by {review.name} for {review.property.title}")
        
        self.stdout.write('\n' + '='*60)
        self.stdout.write(self.style.SUCCESS(f'✅ Successfully approved {approved_count} review(s)!'))
        self.stdout.write('='*60 + '\n')
