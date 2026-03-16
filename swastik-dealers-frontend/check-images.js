import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Check if images exist in public folder
function checkImages() {
  const publicPath = path.join(__dirname, 'public');
  const areas = [
    { state: 'Gujrat', city: 'Ahmedabad', area: 'Satellite' },
    { state: 'Maharashtra', city: 'Mumbai', area: 'Bandra' },
  ];

  console.log('Checking for images in public folder...\n');

  let totalFound = 0;
  let totalMissing = 0;

  for (const areaData of areas) {
    const { state, city, area } = areaData;
    
    console.log(`\n📍 ${area}, ${city}, ${state}`);
    console.log('─'.repeat(50));

    // Check house images
    const houseFolder = path.join(publicPath, state, city, area, 'house');
    if (fs.existsSync(houseFolder)) {
      const files = fs.readdirSync(houseFolder);
      const imageFiles = files.filter(f => f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.png'));
      console.log(`  🏠 House folder: ${imageFiles.length} images found`);
      if (imageFiles.length > 0) {
        imageFiles.forEach(file => {
          console.log(`     ✓ ${file}`);
          totalFound++;
        });
      } else {
        console.log(`     ✗ No images found`);
        totalMissing++;
      }
    } else {
      console.log(`  🏠 House folder: Does not exist`);
      totalMissing++;
    }

    // Check flats images
    const flatsFolder = path.join(publicPath, state, city, area, 'flats');
    if (fs.existsSync(flatsFolder)) {
      const files = fs.readdirSync(flatsFolder);
      const imageFiles = files.filter(f => f.endsWith('.jpg') || f.endsWith('.jpeg') || f.endsWith('.png'));
      console.log(`  🏢 Flats folder: ${imageFiles.length} images found`);
      if (imageFiles.length > 0) {
        imageFiles.forEach(file => {
          console.log(`     ✓ ${file}`);
          totalFound++;
        });
      } else {
        console.log(`     ✗ No images found`);
        totalMissing++;
      }
    } else {
      console.log(`  🏢 Flats folder: Does not exist`);
      totalMissing++;
    }
  }

  console.log('\n' + '='.repeat(50));
  console.log(`✅ Total images found: ${totalFound}`);
  console.log(`❌ Total missing: ${totalMissing}`);
  console.log('='.repeat(50));

  if (totalFound === 0) {
    console.log('\n⚠️  No images found! You need to run the image fetching script:');
    console.log('   1. Set PEXELS_API_KEY environment variable');
    console.log('   2. Run: npm run fetch-images-pexels');
  }
}

checkImages();
