@echo off
echo ========================================
echo Fixing Database Migrations
echo ========================================
echo.
echo WARNING: This will delete your database!
echo Press Ctrl+C to cancel, or
pause

echo.
echo Deleting database...
del db.sqlite3

echo.
echo Running migrations...
python manage.py migrate

echo.
echo ========================================
echo Migration complete!
echo ========================================
echo.
echo You can now create a superuser with:
echo python manage.py createsuperuser
echo.
pause
