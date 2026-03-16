import axios from 'axios';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Pexels API - Get your free API key from https://www.pexels.com/api/
const PEXELS_API_KEY = process.env.PEXELS_API_KEY || '33lX4By5KR2eUcgSsGjpMww6ZrZyTU8sXiMwIYAJr4z6mfhotSAslRDb';
const PEXELS_API_URL = 'https://api.pexels.com/v1';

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

// Diverse search queries for variety
const EXTERIOR_QUERIES_HOUSE = [
  'modern house exterior',
  'luxury home exterior',
  'contemporary house facade',
  'beautiful home architecture',
  'residential house design',
  'modern villa exterior',
  'elegant house front',
  'stylish home exterior'
];

// Specific interior room queries
const HALL_QUERIES_HOUSE = [
  'modern house living room',
  'luxury home hall',
  'contemporary house living space',
  'elegant home drawing room',
  'modern house lounge',
  'stylish home hall',
  'cozy house living room',
  'beautiful home hall decor'
];

const BATHROOM_QUERIES_HOUSE = [
  'modern house bathroom',
  'luxury home bathroom',
  'contemporary house bathroom design',
  'elegant home bathroom',
  'modern house washroom',
  'stylish home bathroom',
  'cozy house bathroom',
  'beautiful home bathroom'
];

const KITCHEN_QUERIES_HOUSE = [
  'modern house kitchen',
  'luxury home kitchen',
  'contemporary house kitchen design',
  'elegant home kitchen',
  'modern house kitchen interior',
  'stylish home kitchen',
  'cozy house kitchen',
  'beautiful home kitchen'
];

const BEDROOM_QUERIES_HOUSE = [
  'modern house bedroom',
  'luxury home bedroom',
  'contemporary house bedroom design',
  'elegant home bedroom',
  'modern house master bedroom',
  'stylish home bedroom',
  'cozy house bedroom',
  'beautiful home bedroom'
];

const EXTERIOR_QUERIES_FLAT = [
  'modern apartment building',
  'luxury apartment exterior',
  'contemporary flat building',
  'apartment complex exterior',
  'modern residential building',
  'high-rise apartment',
  'urban apartment building',
  'stylish flat exterior'
];

const HALL_QUERIES_FLAT = [
  'modern apartment living room',
  'luxury flat hall',
  'contemporary apartment living space',
  'elegant flat drawing room',
  'modern apartment lounge',
  'stylish flat hall',
  'cozy apartment living room',
  'beautiful flat hall decor'
];

const BATHROOM_QUERIES_FLAT = [
  'modern apartment bathroom',
  'luxury flat bathroom',
  'contemporary apartment bathroom design',
  'elegant flat bathroom',
  'modern apartment washroom',
  'stylish flat bathroom',
  'cozy apartment bathroom',
  'beautiful flat bathroom'
];

const KITCHEN_QUERIES_FLAT = [
  'modern apartment kitchen',
  'luxury flat kitchen',
  'contemporary apartment kitchen design',
  'elegant flat kitchen',
  'modern apartment kitchen interior',
  'stylish flat kitchen',
  'cozy apartment kitchen',
  'beautiful flat kitchen'
];

const BEDROOM_QUERIES_FLAT = [
  'modern apartment bedroom',
  'luxury flat bedroom',
  'contemporary apartment bedroom design',
  'elegant flat bedroom',
  'modern apartment master bedroom',
  'stylish flat bedroom',
  'cozy apartment bedroom',
  'beautiful flat bedroom'
];

// Fetch exactly 5 images: exterior, hall, bathroom, kitchen, bedroom
async function fetchImages(imageType = 'house', areaIndex = 0) {
  try {
    const images = [];
    const usedPhotoIds = new Set();
    
    // Define image types and their queries
    const imageTypes = [
      { type: 'exterior', queries: imageType === 'house' ? EXTERIOR_QUERIES_HOUSE : EXTERIOR_QUERIES_FLAT },
      { type: 'hall', queries: imageType === 'house' ? HALL_QUERIES_HOUSE : HALL_QUERIES_FLAT },
      { type: 'bathroom', queries: imageType === 'house' ? BATHROOM_QUERIES_HOUSE : BATHROOM_QUERIES_FLAT },
      { type: 'kitchen', queries: imageType === 'house' ? KITCHEN_QUERIES_HOUSE : KITCHEN_QUERIES_FLAT },
      { type: 'bedroom', queries: imageType === 'house' ? BEDROOM_QUERIES_HOUSE : BEDROOM_QUERIES_FLAT },
    ];
    
    // Fetch one image of each type
    for (let i = 0; i < imageTypes.length; i++) {
      const { type, queries } = imageTypes[i];
      const queryIndex = (areaIndex + i) % queries.length;
      const searchQuery = queries[queryIndex];
      
      console.log(`  Searching ${type}: "${searchQuery}"`);
      
      const response = await axios.get(`${PEXELS_API_URL}/search`, {
        params: {
          query: searchQuery,
          per_page: 30,
          orientation: 'landscape',
        },
        headers: {
          'Authorization': PEXELS_API_KEY,
        },
      });

      if (response.data.photos && response.data.photos.length > 0) {
        // Pick a random unique photo
        const availablePhotos = response.data.photos.filter(p => !usedPhotoIds.has(p.id));
        if (availablePhotos.length > 0) {
          const selectedPhoto = availablePhotos[Math.floor(Math.random() * availablePhotos.length)];
          usedPhotoIds.add(selectedPhoto.id);
          images.push({
            url: selectedPhoto.src.large,
            type: type
          });
          console.log(`  ✓ Found unique ${type} image`);
        } else {
          console.log(`  ⚠ No unique ${type} image available`);
        }
      } else {
        console.log(`  ⚠ No ${type} images found`);
      }
      
      // Delay between requests to avoid rate limiting
      if (i < imageTypes.length - 1) {
        await delay(600);
      }
    }

    console.log(`  ✓ Total images fetched: ${images.length}/5 (exterior, hall, bathroom, kitchen, bedroom)`);
    return images.length > 0 ? images : null;
  } catch (error) {
    if (error.response) {
      console.error(`  ✗ API Error [${error.response.status}]:`, error.response.data?.error || error.message);
      if (error.response.status === 401) {
        console.error('  Invalid API key! Please check your PEXELS_API_KEY.');
      }
    } else {
      console.error(`  ✗ Error fetching images:`, error.message);
    }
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
  console.log('Starting image fetch process with Pexels API...\n');
  console.log(`API Key: ${PEXELS_API_KEY.substring(0, 10)}...${PEXELS_API_KEY.substring(PEXELS_API_KEY.length - 5)}\n`);
  
  if (PEXELS_API_KEY === 'YOUR_PEXELS_API_KEY') {
    console.error('⚠️  Please set PEXELS_API_KEY environment variable');
    console.log('Get your free API key from: https://www.pexels.com/api/');
    console.log('Then run: export PEXELS_API_KEY=your_key_here');
    process.exit(1);
  }

  // Test API connection first
  console.log('Testing API connection...');
  try {
    const testResponse = await axios.get(`${PEXELS_API_URL}/search`, {
      params: { query: 'house', per_page: 1 },
      headers: { 'Authorization': PEXELS_API_KEY },
    });
    console.log(`✓ API connection successful! Found ${testResponse.data.total_results} total results.\n`);
  } catch (error) {
    if (error.response) {
      console.error(`✗ API Error [${error.response.status}]:`, error.response.data?.error || error.message);
      console.error('Please check your API key is correct.');
    } else {
      console.error(`✗ Connection error:`, error.message);
    }
    process.exit(1);
  }

  let successCount = 0;
  let failCount = 0;
  let areaIndex = 0;

  for (const areaData of areas) {
    const { state, city, area } = areaData;
    
    console.log(`\nProcessing: ${area}, ${city}, ${state}`);
    console.log('─'.repeat(50));

    // Process house images
    const houseFolder = path.join(__dirname, 'public', state, city, area, 'house');
    if (!fs.existsSync(houseFolder)) {
      console.log(`  Creating house folder: ${houseFolder}`);
      fs.mkdirSync(houseFolder, { recursive: true });
    }
    
    if (fs.existsSync(houseFolder)) {
      try {
        // Fetch exactly 5 images: exterior, hall, bathroom, kitchen, bedroom
        console.log(`  Fetching house images (5 images: exterior, hall, bathroom, kitchen, bedroom)...`);
        const images = await fetchImages('house', areaIndex);
        if (images && images.length > 0) {
          for (let i = 0; i < images.length; i++) {
            const img = images[i];
            const areaSlug = area.toLowerCase().replace(/\s+/g, '-').replace('.', '');
            const citySlug = city.toLowerCase().replace(/\s+/g, '-');
            
            // Save images with specific type names: exterior, hall, bathroom, kitchen, bedroom
            const imageName = `${areaSlug}-${citySlug}-${img.type}.jpg`;
            const imagePath = path.join(houseFolder, imageName);
            
            // Check if file already exists to avoid duplicates
            if (!fs.existsSync(imagePath)) {
              await downloadImage(img.url, imagePath);
              console.log(`  ✓ House ${img.type} image downloaded: ${imageName}`);
              successCount++;
            } else {
              console.log(`  ⚠ House ${img.type} image already exists, skipping: ${imageName}`);
            }
          }
        } else {
          console.log(`  ✗ No house images found`);
          failCount++;
        }

        await delay(800);
      } catch (error) {
        console.error(`  ✗ Error processing house images:`, error.message);
        failCount++;
      }
    }

    // Process flats images
    const flatsFolder = path.join(__dirname, 'public', state, city, area, 'flats');
    if (!fs.existsSync(flatsFolder)) {
      console.log(`  Creating flats folder: ${flatsFolder}`);
      fs.mkdirSync(flatsFolder, { recursive: true });
    }
    
    if (fs.existsSync(flatsFolder)) {
      try {
        // Fetch exactly 5 images: exterior, hall, bathroom, kitchen, bedroom
        console.log(`  Fetching flat images (5 images: exterior, hall, bathroom, kitchen, bedroom)...`);
        const images = await fetchImages('flat', areaIndex);
        if (images && images.length > 0) {
          for (let i = 0; i < images.length; i++) {
            const img = images[i];
            const areaSlug = area.toLowerCase().replace(/\s+/g, '-').replace('.', '');
            const citySlug = city.toLowerCase().replace(/\s+/g, '-');
            
            // Save images with specific type names: exterior, hall, bathroom, kitchen, bedroom
            const imageName = `${areaSlug}-${citySlug}-${img.type}.jpg`;
            const imagePath = path.join(flatsFolder, imageName);
            
            // Check if file already exists to avoid duplicates
            if (!fs.existsSync(imagePath)) {
              await downloadImage(img.url, imagePath);
              console.log(`  ✓ Flat ${img.type} image downloaded: ${imageName}`);
              successCount++;
            } else {
              console.log(`  ⚠ Flat ${img.type} image already exists, skipping: ${imageName}`);
            }
          }
        } else {
          console.log(`  ✗ No flat images found`);
          failCount++;
        }

        await delay(800);
      } catch (error) {
        console.error(`  ✗ Error processing flat images:`, error.message);
        failCount++;
      }
    }

    areaIndex++; // Increment for next area to get different images
    console.log(''); // Empty line for readability
  }

  console.log('\n========================================');
  console.log(`✅ Successfully downloaded: ${successCount} images`);
  console.log(`❌ Failed: ${failCount} images`);
  console.log('========================================\n');
}

// Run the script
fetchAllImages().catch(console.error);
