import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Unsplash API - Get your free API key from https://unsplash.com/developers
// For demo, using demo access key (limited requests)
const UNSPLASH_ACCESS_KEY = process.env.UNSPLASH_ACCESS_KEY || 'YOUR_UNSPLASH_ACCESS_KEY';
const UNSPLASH_API_URL = 'https://api.unsplash.com';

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

// Delay function to avoid rate limiting
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Fetch image from Unsplash
async function fetchImage(searchQuery, imageType = 'house') {
  try {
    const query = imageType === 'house' 
      ? `${searchQuery} house exterior modern`
      : `${searchQuery} apartment interior modern`;
    
    const response = await axios.get(`${UNSPLASH_API_URL}/search/photos`, {
      params: {
        query: query,
        per_page: 1,
        orientation: 'landscape',
      },
      headers: {
        'Authorization': `Client-ID ${UNSPLASH_ACCESS_KEY}`,
      },
    });

    if (response.data.results && response.data.results.length > 0) {
      return response.data.results[0].urls.regular; // Use 'regular' size (1080px)
    }
    return null;
  } catch (error) {
    console.error(`Error fetching image for ${searchQuery}:`, error.message);
    return null;
  }
}

// Download image from URL
async function downloadImage(imageUrl, filePath) {
  try {
    const response = await axios({
      method: 'GET',
      url: imageUrl,
      responseType: 'stream',
    });

    const writer = fs.createWriteStream(filePath);
    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  } catch (error) {
    console.error(`Error downloading image:`, error.message);
    throw error;
  }
}

// Process all areas
async function fetchAllImages() {
  console.log('Starting image fetch process...\n');
  
  if (UNSPLASH_ACCESS_KEY === 'YOUR_UNSPLASH_ACCESS_KEY') {
    console.error('⚠️  Please set UNSPLASH_ACCESS_KEY environment variable');
    console.log('Get your free API key from: https://unsplash.com/developers');
    console.log('Then run: export UNSPLASH_ACCESS_KEY=your_key_here');
    process.exit(1);
  }

  let successCount = 0;
  let failCount = 0;

  for (const areaData of areas) {
    const { state, city, area } = areaData;
    const searchQuery = `${area} ${city} India`;
    
    console.log(`Processing: ${area}, ${city}, ${state}`);

    // Process house images
    const houseFolder = path.join(__dirname, 'public', state, city, area, 'house');
    if (fs.existsSync(houseFolder)) {
      try {
        // Fetch exterior image
        const exteriorUrl = await fetchImage(searchQuery, 'house');
        if (exteriorUrl) {
          const exteriorPath = path.join(houseFolder, `${area.toLowerCase().replace(/\s+/g, '-')}-${city.toLowerCase()}-exterior.jpg`);
          await downloadImage(exteriorUrl, exteriorPath);
          console.log(`  ✓ House exterior downloaded`);
          successCount++;
        }

        await delay(1000); // Rate limit delay

        // Fetch interior image
        const interiorUrl = await fetchImage(`${searchQuery} interior`, 'house');
        if (interiorUrl) {
          const interiorPath = path.join(houseFolder, `${area.toLowerCase().replace(/\s+/g, '-')}-${city.toLowerCase()}-interior.jpg`);
          await downloadImage(interiorUrl, interiorPath);
          console.log(`  ✓ House interior downloaded`);
          successCount++;
        }

        await delay(1000);
      } catch (error) {
        console.error(`  ✗ Error processing house images:`, error.message);
        failCount++;
      }
    }

    // Process flats images
    const flatsFolder = path.join(__dirname, 'public', state, city, area, 'flats');
    if (fs.existsSync(flatsFolder)) {
      try {
        // Fetch exterior image
        const exteriorUrl = await fetchImage(searchQuery, 'flat');
        if (exteriorUrl) {
          const exteriorPath = path.join(flatsFolder, `${area.toLowerCase().replace(/\s+/g, '-')}-${city.toLowerCase()}-exterior.jpg`);
          await downloadImage(exteriorUrl, exteriorPath);
          console.log(`  ✓ Flat exterior downloaded`);
          successCount++;
        }

        await delay(1000);

        // Fetch interior image
        const interiorUrl = await fetchImage(`${searchQuery} apartment interior`, 'flat');
        if (interiorUrl) {
          const interiorPath = path.join(flatsFolder, `${area.toLowerCase().replace(/\s+/g, '-')}-${city.toLowerCase()}-interior.jpg`);
          await downloadImage(interiorUrl, interiorPath);
          console.log(`  ✓ Flat interior downloaded`);
          successCount++;
        }

        await delay(1000);
      } catch (error) {
        console.error(`  ✗ Error processing flat images:`, error.message);
        failCount++;
      }
    }

    console.log(''); // Empty line for readability
  }

  console.log('\n========================================');
  console.log(`✅ Successfully downloaded: ${successCount} images`);
  console.log(`❌ Failed: ${failCount} images`);
  console.log('========================================\n');
}

// Run the script
fetchAllImages().catch(console.error);
