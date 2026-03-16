import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// All areas from database
const areas = [
  { state: 'Delhi', city: 'Delhi', area: 'Rohini' },
  { state: 'Delhi', city: 'Delhi', area: 'South Delhi' },
  { state: 'Gujrat', city: 'Ahmedabad', area: 'Bopal' },
  { state: 'Gujrat', city: 'Ahmedabad', area: 'Navrangpura' },
  { state: 'Gujrat', city: 'Ahmedabad', area: 'S.G Highway' },
  { state: 'Gujrat', city: 'Ahmedabad', area: 'Satellite' },
  { state: 'Gujrat', city: 'Dhrangadhra', area: 'Club Road' },
  { state: 'Gujrat', city: 'Dhrangadhra', area: 'Halvad Road' },
  { state: 'Gujrat', city: 'Jamnagar', area: 'Patel Colony' },
  { state: 'Gujrat', city: 'Jamnagar', area: 'Ranjit Sagar Road' },
  { state: 'Gujrat', city: 'Kutch', area: 'Bhuj' },
  { state: 'Gujrat', city: 'Kutch', area: 'Gandhidham' },
  { state: 'Gujrat', city: 'Rajkot', area: 'Kalavad Road' },
  { state: 'Gujrat', city: 'Rajkot', area: 'University road' },
  { state: 'Gujrat', city: 'Surat', area: 'Adajan' },
  { state: 'Gujrat', city: 'Surat', area: 'Vesu' },
  { state: 'Gujrat', city: 'Surendranagar', area: 'Ratanpar' },
  { state: 'Gujrat', city: 'Surendranagar', area: 'Wadhwan' },
  { state: 'Gujrat', city: 'Vadodara', area: 'Alkapuri' },
  { state: 'Gujrat', city: 'Vadodara', area: 'Gotri' },
  { state: 'Karnataka', city: 'Banglore', area: 'Electronic City' },
  { state: 'Karnataka', city: 'Banglore', area: 'Indiranagar' },
  { state: 'Karnataka', city: 'Banglore', area: 'Whitefield' },
  { state: 'Maharashtra', city: 'Mumbai', area: 'Andheri West' },
  { state: 'Maharashtra', city: 'Mumbai', area: 'Bandra' },
  { state: 'Maharashtra', city: 'Mumbai', area: 'Borivali' },
  { state: 'Maharashtra', city: 'Pune', area: 'Baner' },
  { state: 'Maharashtra', city: 'Pune', area: 'Hinjewadi' },
  { state: 'Maharashtra', city: 'Pune', area: 'Wakad' },
  { state: 'Rajasthan', city: 'Jesalmer', area: 'Fort Area' },
  { state: 'Rajasthan', city: 'Jesalmer', area: 'Hanuman Circle' },
  { state: 'Rajasthan', city: 'Udaipur', area: 'Fatehpura' },
  { state: 'Rajasthan', city: 'Udaipur', area: 'Hiran Margi' },
  { state: 'Rajasthan', city: 'jaipur', area: 'Malviya Nagar' },
  { state: 'Rajasthan', city: 'jaipur', area: 'Vaishali Nagar' },
  { state: 'Tamil Nadu', city: 'Chennai', area: 'Anna Nagar' },
  { state: 'Tamil Nadu', city: 'Chennai', area: 'Velachery' },
  { state: 'Telangana', city: 'Hyderabad', area: 'Gachibowli' },
  { state: 'Telangana', city: 'Hyderabad', area: 'Hitech City' },
  { state: 'West Bengal', city: 'Kolkata', area: 'New Town' },
  { state: 'West Bengal', city: 'Kolkata', area: 'Salt Lake' },
];

const imageTypes = ['exterior', 'hall', 'bathroom', 'kitchen', 'bedroom'];
const propertyTypes = ['house', 'flats'];

console.log('Verifying images in public folder...\n');
console.log('='.repeat(60));

let totalExpected = 0;
let totalFound = 0;
let missingAreas = [];

for (const areaData of areas) {
  const { state, city, area } = areaData;
  
  for (const propType of propertyTypes) {
    const folder = path.join(__dirname, 'public', state, city, area, propType);
    const areaSlug = area.toLowerCase().replace(/\s+/g, '-').replace('.', '');
    const citySlug = city.toLowerCase().replace(/\s+/g, '-');
    
    let foundCount = 0;
    const missingImages = [];
    
    for (const imgType of imageTypes) {
      totalExpected++;
      const imageName = `${areaSlug}-${citySlug}-${imgType}.jpg`;
      const imagePath = path.join(folder, imageName);
      
      if (fs.existsSync(imagePath)) {
        foundCount++;
        totalFound++;
      } else {
        missingImages.push(imgType);
      }
    }
    
    if (foundCount < imageTypes.length) {
      missingAreas.push({
        state,
        city,
        area,
        type: propType,
        found: foundCount,
        total: imageTypes.length,
        missing: missingImages
      });
    }
  }
}

console.log(`\nSummary:`);
console.log(`  Total images expected: ${totalExpected}`);
console.log(`  Total images found: ${totalFound}`);
console.log(`  Missing: ${totalExpected - totalFound}`);
console.log(`  Coverage: ${((totalFound / totalExpected) * 100).toFixed(1)}%`);

if (missingAreas.length > 0) {
  console.log(`\n⚠️  Missing images in ${missingAreas.length} location(s):`);
  missingAreas.slice(0, 10).forEach(item => {
    console.log(`  - ${item.area}, ${item.city} (${item.type}): ${item.found}/${item.total} images`);
    if (item.missing.length > 0) {
      console.log(`    Missing: ${item.missing.join(', ')}`);
    }
  });
  if (missingAreas.length > 10) {
    console.log(`  ... and ${missingAreas.length - 10} more`);
  }
} else {
  console.log('\n✅ All images are present!');
}

console.log('\n' + '='.repeat(60));
console.log('\nNext steps:');
console.log('1. If images are missing, run: npm run fetch-images-pexels');
console.log('2. Update database paths by running in backend:');
console.log('   python manage.py fix_property_images');
console.log('3. Restart your frontend dev server to see the images');
