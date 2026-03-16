"""
Django management command to update rental properties with pricing options.
Run: python manage.py update_rental_pricing
"""
from django.core.management.base import BaseCommand
from locations.models import Property


class Command(BaseCommand):
    help = 'Update rental properties with proper pricing options for PG, bachelors, and family rentals'

    def generate_rental_pricing_options(self, monthly_rent, rental_type):
        """Generate rental pricing options for PG, bachelors, and family rentals"""
        if not monthly_rent:
            return {}
        
        rent = float(monthly_rent)
        
        # Security deposit varies by rental type
        # PG: 1-2 months, Bachelor: 2-3 months, Family: 3-6 months
        if rental_type in ['boys_pg', 'girls_pg']:
            security_months = 1
            maintenance_per_month = rent * 0.05  # 5% of rent
        elif rental_type == 'bachelor':
            security_months = 2
            maintenance_per_month = rent * 0.08  # 8% of rent
        else:  # family
            security_months = 3
            maintenance_per_month = rent * 0.10  # 10% of rent
        
        security_deposit = rent * security_months
        
        # Quarterly rent (3 months) - 2% discount
        quarterly_rent = rent * 3 * 0.98
        quarterly_per_month = quarterly_rent / 3
        
        # Half-yearly rent (6 months) - 5% discount
        half_yearly_rent = rent * 6 * 0.95
        half_yearly_per_month = half_yearly_rent / 6
        
        # Yearly rent (12 months) - 10% discount
        yearly_rent = rent * 12 * 0.90
        yearly_per_month = yearly_rent / 12
        
        return {
            'monthly': {
                'rent': rent,
                'maintenance': maintenance_per_month,
                'total_per_month': rent + maintenance_per_month,
                'security_deposit': security_deposit,
                'label': 'Monthly Rent',
                'description': f'Monthly rent with {security_months} month(s) security deposit',
                'discount': 0
            },
            'quarterly': {
                'rent': quarterly_rent,
                'per_month': quarterly_per_month,
                'maintenance': maintenance_per_month * 3,
                'total_amount': quarterly_rent + (maintenance_per_month * 3),
                'security_deposit': security_deposit,
                'label': 'Quarterly Rent',
                'description': 'Pay for 3 months and save 2%',
                'discount': 0.02
            },
            'half_yearly': {
                'rent': half_yearly_rent,
                'per_month': half_yearly_per_month,
                'maintenance': maintenance_per_month * 6,
                'total_amount': half_yearly_rent + (maintenance_per_month * 6),
                'security_deposit': security_deposit,
                'label': 'Half-Yearly Rent',
                'description': 'Pay for 6 months and save 5%',
                'discount': 0.05
            },
            'yearly': {
                'rent': yearly_rent,
                'per_month': yearly_per_month,
                'maintenance': maintenance_per_month * 12,
                'total_amount': yearly_rent + (maintenance_per_month * 12),
                'security_deposit': security_deposit,
                'label': 'Yearly Rent',
                'description': 'Pay for 12 months and save 10%',
                'discount': 0.10
            },
            'security_deposit': {
                'amount': security_deposit,
                'months': security_months,
                'label': 'Security Deposit',
                'description': f'Refundable security deposit (equivalent to {security_months} month(s) rent)',
                'refundable': True
            }
        }

    def handle(self, *args, **options):
        self.stdout.write('Updating rental properties with pricing options...\n')
        
        # Get all rental properties
        rental_properties = Property.objects.filter(is_rental=True, monthly_rent__isnull=False)
        
        if not rental_properties.exists():
            self.stdout.write(self.style.WARNING('No rental properties found in the database.'))
            return
        
        updated_count = 0
        skipped_count = 0
        
        for prop in rental_properties:
            # Skip if already has pricing options
            if prop.pricing_options and isinstance(prop.pricing_options, dict) and len(prop.pricing_options) > 0:
                self.stdout.write(f"  [SKIP] {prop.title} - Already has pricing options")
                skipped_count += 1
                continue
            
            # Generate rental pricing options
            pricing_options = self.generate_rental_pricing_options(
                prop.monthly_rent, 
                prop.rental_type
            )
            
            # Update property
            prop.pricing_options = pricing_options
            prop.save()
            
            updated_count += 1
            self.stdout.write(f"  [UPDATED] {prop.title} ({prop.rental_type})")
            self.stdout.write(f"    Monthly Rent: ₹{prop.monthly_rent:,.2f}")
            self.stdout.write(f"    Security Deposit: ₹{pricing_options['security_deposit']['amount']:,.2f}")
        
        self.stdout.write('\n' + '='*60)
        self.stdout.write(self.style.SUCCESS(f'✅ Successfully updated {updated_count} rental properties!'))
        self.stdout.write(f'⚠️  Skipped {skipped_count} properties (already have pricing options)')
        self.stdout.write('='*60 + '\n')
        
        # Show summary by rental type
        self.stdout.write('\nRental Properties Summary:')
        rental_types = Property.objects.filter(is_rental=True).values_list('rental_type', flat=True).distinct()
        for rental_type in rental_types:
            if rental_type != 'not_rental':
                count = Property.objects.filter(is_rental=True, rental_type=rental_type).count()
                self.stdout.write(f"  {rental_type.replace('_', ' ').title()}: {count} properties")
