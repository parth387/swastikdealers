#!/bin/bash

echo "========================================"
echo "Fixing Database Migrations"
echo "========================================"
echo ""
echo "WARNING: This will delete your database!"
read -p "Press Enter to continue or Ctrl+C to cancel..."

echo ""
echo "Deleting database..."
rm db.sqlite3

echo ""
echo "Running migrations..."
python manage.py migrate

echo ""
echo "========================================"
echo "Migration complete!"
echo "========================================"
echo ""
echo "You can now create a superuser with:"
echo "python manage.py createsuperuser"
echo ""
