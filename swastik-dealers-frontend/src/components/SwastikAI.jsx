import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppSelector } from '../store/hooks';
import { selectUser, selectUserRole } from '../store/slices/authSlice';
import swastikLogo from '../assets/swastik-logo.png';
import { chatAPI, propertiesAPI } from '../store/services/api';
import './swastikAI.css';

// Check if message is property-related
const isPropertyRelated = (message) => {
  const lowerMessage = message.toLowerCase();
  const propertyKeywords = [
    'property', 'house', 'flat', 'apartment', 'home', 'rent', 'rental', 'buy', 'purchase', 'sell',
    'bhk', 'bedroom', 'price', 'cost', 'location', 'area', 'city', 'pg', 'bachelor', 'family',
    'document', 'payment', 'loan', 'emi', 'rule', 'regulation', 'water', 'cleanliness', 'timing',
    'swastik', 'broker', 'real estate', 'property search', 'property type', 'rental type',
    'maintenance', 'security deposit', 'down payment', 'installment', 'affordable', 'budget',
    'verified', 'title', 'ownership', 'seller', 'buyer', 'tenant', 'landlord'
  ];
  
  return propertyKeywords.some(keyword => lowerMessage.includes(keyword));
};

const welcomeMessage = {
  role: 'assistant',
  content: 'Namaste! I\'m Swastik AI, your real estate consultant. How can I help you today? I can assist you with property search, pricing, rental information, and answer any questions about our services.',
  timestamp: new Date()
};

function SwastikAI() {
  const user = useAppSelector(selectUser);
  const userRole = useAppSelector(selectUserRole);
  const canChat = userRole === 'buyer' || userRole === 'seller' || userRole === 'agent';
  const userId = user?.id || null;
  const sessionId = userId || `guest_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  
  const [messages, setMessages] = useState([welcomeMessage]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [chatHistory, setChatHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(true); // Show history by default
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Load messages from database on mount
  useEffect(() => {
    const loadMessages = async () => {
      if (!userId) {
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      try {
        const { data, error } = await chatAPI.getMessages(userId);
        if (error) {
          console.error('Error loading messages:', error);
          setIsLoading(false);
          return;
        }
        
        if (data && data.length > 0) {
          // Convert database messages to component format
          const loadedMessages = data.map(msg => ({
            role: msg.role,
            content: msg.content,
            timestamp: new Date(msg.created_at)
          }));
          setMessages(loadedMessages);
          
          // Group messages by date for history
          const groups = {};
          loadedMessages.forEach(msg => {
            const date = new Date(msg.timestamp).toLocaleDateString();
            if (!groups[date]) {
              groups[date] = [];
            }
            groups[date].push(msg);
          });
          const grouped = Object.entries(groups).map(([date, messages]) => ({ date, messages }));
          setChatHistory(grouped);
        } else {
          // No messages found, use welcome message
          setMessages([welcomeMessage]);
        }
      } catch (error) {
        console.error('Error loading messages:', error);
      } finally {
        setIsLoading(false);
      }
    };
    
    loadMessages();
  }, [userId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Generate personalized response based on scenario
  const generateScenarioResponse = (details, originalMessage) => {
    let response = 'Perfect! Based on your situation, here are my recommendations:\n\n';

    // Build personalized response
    if (details.situation) {
      response += `**Your Situation:** ${details.situation.charAt(0).toUpperCase() + details.situation.slice(1)}\n\n`;
    }

    if (details.bhk) {
      response += `**Property Size:** ${details.bhk}BHK\n`;
      response += `This is ideal for ${details.bhk === '1' ? 'singles or couples' : 
                   details.bhk === '2' ? 'small families or couples' : 
                   details.bhk === '3' ? 'medium families' : 'large families'}.\n\n`;
    }

    if (details.location) {
      const cityName = details.location.charAt(0).toUpperCase() + details.location.slice(1);
      response += `**Location:** ${cityName}\n`;
      response += `We have excellent properties in ${cityName} across various prime areas.\n\n`;
    }

    if (details.budget) {
      response += `**Budget:** ${details.budget}\n`;
      response += `Great! We have properties within your budget range.\n\n`;
    }

    if (details.propertyType) {
      const typeName = details.propertyType.charAt(0).toUpperCase() + details.propertyType.slice(1);
      response += `**Property Type:** ${typeName}\n\n`;
    }

    if (details.rentalType) {
      const rentalName = details.rentalType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
      response += `**Rental Type:** ${rentalName}\n\n`;
    }

    // Add recommendations based on situation
    response += '**My Recommendations:**\n\n';

    if (details.situation === 'working professional') {
      response += '✅ **Properties near business districts**\n';
      response += '✅ **Good metro/bus connectivity**\n';
      response += '✅ **Modern amenities** (WiFi, security, parking)\n';
      if (!details.bhk) {
        response += '✅ **1BHK or 2BHK** would be perfect for you\n';
      }
      if (!details.rentalType) {
        response += '✅ **Bachelor or PG accommodations** available\n';
      }
    } else if (details.situation === 'student') {
      response += '✅ **Properties near educational institutions**\n';
      response += '✅ **Affordable PG accommodations**\n';
      response += '✅ **Safe and secure areas**\n';
      response += '✅ **Good public transport** connectivity\n';
    } else if (details.situation === 'family') {
      response += '✅ **Properties in family-friendly neighborhoods**\n';
      response += '✅ **Near good schools and hospitals**\n';
      response += '✅ **2BHK or 3BHK** spacious options\n';
      response += '✅ **Parks and recreational facilities** nearby\n';
      response += '✅ **Safe and secure** residential areas\n';
    } else if (details.situation === 'couple') {
      response += '✅ **2BHK properties** for comfortable living\n';
      response += '✅ **Modern apartments** with amenities\n';
      response += '✅ **Privacy-focused** locations\n';
      response += '✅ **Near shopping and entertainment** areas\n';
    } else if (details.situation === 'single') {
      response += '✅ **1BHK or studio apartments**\n';
      response += '✅ **Affordable options**\n';
      response += '✅ **Well-connected areas**\n';
      response += '✅ **Low maintenance** properties\n';
    }

    // Add requirements-based suggestions
    if (details.requirements.length > 0) {
      response += '\n**Based on your requirements:**\n';
      details.requirements.forEach(req => {
        response += `✅ ${req.charAt(0).toUpperCase() + req.slice(1)}\n`;
      });
    }

    // Add call to action
    response += '\n**Next Steps:**\n';
    response += '1. Browse properties on our homepage with your filters\n';
    if (details.location) {
      response += `2. Filter by location: ${details.location.charAt(0).toUpperCase() + details.location.slice(1)}\n`;
    }
    if (details.bhk) {
      response += `3. Filter by BHK: ${details.bhk}BHK\n`;
    }
    if (details.budget) {
      response += `4. Set price range around ${details.budget}\n`;
    }
    response += '5. View property details and contact us for viewings\n\n';

    response += 'Would you like me to help you refine your search further? I can provide more specific recommendations based on your preferences! 😊';

    return response;
  };

  // Extract scenario details from user message
  const extractScenarioDetails = (message) => {
    const lowerMessage = message.toLowerCase();
    const details = {
      bhk: null,
      budget: null,
      location: null,
      state: null,
      city: null,
      propertyType: null,
      rentalType: null,
      is_rental: null,
      situation: null,
      requirements: []
    };

    // Extract BHK
    const bhkMatch = lowerMessage.match(/(\d)\s*bhk/i);
    if (bhkMatch) {
      details.bhk = bhkMatch[1];
    }

    // Extract budget (in lakhs, crores, or numbers)
    const budgetMatch = lowerMessage.match(/(\d+(?:\.\d+)?)\s*(lakh|lakhs|crore|crores|lac|cr)/i) || 
                       lowerMessage.match(/budget.*?(\d+(?:\.\d+)?)\s*(lakh|lakhs|crore|crores|lac|cr)/i) ||
                       lowerMessage.match(/(\d+(?:\.\d+)?)\s*(lakh|lakhs|crore|crores|lac|cr)/i);
    if (budgetMatch) {
      details.budget = budgetMatch[1] + ' ' + budgetMatch[2];
    }

    // Map state/region names (e.g. gujarat, gujarati -> Gujarat)
    const stateMap = {
      gujarat: 'Gujarat', gujarati: 'Gujarat',
      rajasthan: 'Rajasthan', maharashtra: 'Maharashtra',
      'tamil nadu': 'Tamil Nadu', tamilnadu: 'Tamil Nadu', tamil: 'Tamil Nadu',
      karnataka: 'Karnataka', kerala: 'Kerala', malayalam: 'Kerala',
      'west bengal': 'West Bengal', bengal: 'West Bengal',
      delhi: 'Delhi', 'up': 'Uttar Pradesh', 'uttar pradesh': 'Uttar Pradesh',
      telangana: 'Telangana',
    };
    const cityMap = { kolkata: 'Kolkata', hyderabad: 'Hyderabad', ahmedabad: 'Ahmedabad', chennai: 'Chennai', bangalore: 'Bangalore', bengaluru: 'Bangalore', mumbai: 'Mumbai', pune: 'Pune', jaipur: 'Jaipur' };
    for (const [key, value] of Object.entries(stateMap)) {
      if (lowerMessage.includes(key)) {
        details.location = value;
        details.state = value;
        break;
      }
    }
    if (!details.state) {
      for (const [key, value] of Object.entries(cityMap)) {
        if (lowerMessage.includes(key)) {
          details.location = details.location || value;
          details.city = value;
          break;
        }
      }
    }

    // Extract city if not already set by state
    const cities = ['delhi', 'mumbai', 'pune', 'bangalore', 'bengaluru', 'ahmedabad', 'surat', 'rajkot',
      'udaipur', 'jaipur', 'chennai', 'hyderabad', 'kolkata', 'gurgaon', 'noida', 'faridabad'];
    if (!details.location) {
      for (const city of cities) {
        if (lowerMessage.includes(city)) {
          details.location = city;
          details.city = city;
          break;
        }
      }
    }

    // Extract area if mentioned
    const areaMatch = lowerMessage.match(/(?:in|at|near|area|location).*?([A-Za-z][A-Za-z\s]+?)(?:\s+for|\s+we|\s+family|\.|,|$)/);
    if (areaMatch && !details.location) {
      details.location = areaMatch[1].trim();
    }

    // Extract "X members" / "we are 5" for family size -> suggest BHK
    const membersMatch = lowerMessage.match(/(?:we\s+are|family\s+of|(\d+)\s+members?|members?\s*[=:]?\s*(\d+))/i);
    if (membersMatch) {
      const num = parseInt(membersMatch[1] || membersMatch[2] || '2', 10);
      if (num >= 1 && num <= 2) details.bhk = details.bhk || '1';
      else if (num <= 4) details.bhk = details.bhk || '2';
      else if (num <= 6) details.bhk = details.bhk || '3';
      else details.bhk = details.bhk || '3';
    }

    // Extract property type
    if (lowerMessage.includes('house') || lowerMessage.includes('villa')) {
      details.propertyType = 'house';
    } else if (lowerMessage.includes('flat')) {
      details.propertyType = 'flat';
    } else if (lowerMessage.includes('apartment')) {
      details.propertyType = 'apartment';
    }

    // Extract rental intent and type
    if (lowerMessage.includes('rent') || lowerMessage.includes('rental') || lowerMessage.includes('for rent')) {
      details.is_rental = true;
    }
    if (lowerMessage.includes('pg') || lowerMessage.includes('paying guest')) {
      details.rentalType = lowerMessage.includes('girl') ? 'girls_pg' : 'boys_pg';
    } else if (lowerMessage.includes('bachelor')) {
      details.rentalType = 'bachelor';
    } else if (lowerMessage.includes('family') || lowerMessage.includes('members')) {
      details.rentalType = details.rentalType || 'family';
    }

    // Extract situation/context
    if (lowerMessage.includes('working') || lowerMessage.includes('professional') || lowerMessage.includes('job')) {
      details.situation = 'working professional';
      details.requirements.push('near office', 'good connectivity');
    }
    if (lowerMessage.includes('student')) {
      details.situation = 'student';
      details.requirements.push('near college/university', 'affordable');
    }
    if (lowerMessage.includes('family') && !lowerMessage.includes('rental')) {
      details.situation = 'family';
      details.requirements.push('schools nearby', 'family-friendly area');
    }
    if (lowerMessage.includes('married') || lowerMessage.includes('couple')) {
      details.situation = 'couple';
      details.requirements.push('privacy', '2BHK or more');
    }
    if (lowerMessage.includes('single') || lowerMessage.includes('alone')) {
      details.situation = 'single';
      details.requirements.push('1BHK or studio', 'affordable');
    }

    // Extract additional requirements
    if (lowerMessage.includes('near') || lowerMessage.includes('close to')) {
      const nearMatch = lowerMessage.match(/near\s+(.+?)(?:\s|$|,|\.)/i);
      if (nearMatch) {
        details.requirements.push(`near ${nearMatch[1]}`);
      }
    }
    if (lowerMessage.includes('school') || lowerMessage.includes('education')) {
      details.requirements.push('schools nearby');
    }
    if (lowerMessage.includes('hospital') || lowerMessage.includes('medical')) {
      details.requirements.push('hospitals nearby');
    }
    if (lowerMessage.includes('metro') || lowerMessage.includes('transport')) {
      details.requirements.push('good connectivity');
    }
    if (lowerMessage.includes('park') || lowerMessage.includes('garden')) {
      details.requirements.push('parks/gardens nearby');
    }

    return details;
  };

  const getAIResponse = async (userMessage) => {
    // Simulate AI thinking
    setIsTyping(true);
    await new Promise(resolve => setTimeout(resolve, 800 + Math.random() * 400));

    const lowerMessage = userMessage.toLowerCase().trim();
    let response = '';

    // Get current time for contextual greetings
    const currentHour = new Date().getHours();
    const timeOfDay = currentHour < 12 ? 'morning' : currentHour < 17 ? 'afternoon' : currentHour < 21 ? 'evening' : 'night';

    // Check if this is a scenario-based query
    const scenarioDetails = extractScenarioDetails(userMessage);
    const isScenarioQuery = scenarioDetails.bhk || scenarioDetails.budget || scenarioDetails.location ||
                           scenarioDetails.state || scenarioDetails.city || scenarioDetails.is_rental ||
                           scenarioDetails.rentalType || scenarioDetails.situation || scenarioDetails.requirements.length > 0;

    // Handle scenario-based queries: fetch real properties and return list + text
    if (isScenarioQuery && isPropertyRelated(userMessage)) {
      const filters = {};
      if (scenarioDetails.state) filters.state = scenarioDetails.state;
      if (scenarioDetails.city) filters.city = scenarioDetails.city;
      if (!scenarioDetails.state && !scenarioDetails.city && scenarioDetails.location) {
        const loc = scenarioDetails.location;
        if (['Gujarat', 'Rajasthan', 'Maharashtra', 'Tamil Nadu', 'Karnataka', 'Kerala', 'West Bengal', 'Delhi', 'Uttar Pradesh', 'Telangana'].includes(loc)) {
          filters.state = loc;
        } else {
          filters.city = loc;
        }
      }
      if (scenarioDetails.is_rental === true) filters.is_rental = true;
      if (scenarioDetails.rentalType) filters.rental_type = scenarioDetails.rentalType;
      if (scenarioDetails.bhk) filters.bhk = scenarioDetails.bhk;

      let suggestedProperties = [];
      try {
        const { data: list } = await propertiesAPI.fetchProperties(filters);
        if (Array.isArray(list)) suggestedProperties = list;
      } catch (_) {}

      response = generateScenarioResponse(scenarioDetails, userMessage);
      if (suggestedProperties.length > 0) {
        response += '\n\n**Suggested properties for you:**\nClick any listing below to view details.';
      }
      setIsTyping(false);
      return { content: response, suggestedProperties };
    }

    // Greetings and time-based responses
    if (lowerMessage.match(/^(good\s)?(morning|afternoon|evening|night|day)$/i) || 
        lowerMessage.includes('good morning') || lowerMessage.includes('good afternoon') || 
        lowerMessage.includes('good evening') || lowerMessage.includes('good night')) {
      const greeting = lowerMessage.includes('morning') ? 'Good morning' : 
                      lowerMessage.includes('afternoon') ? 'Good afternoon' :
                      lowerMessage.includes('evening') ? 'Good evening' :
                      lowerMessage.includes('night') ? 'Good night' :
                      `Good ${timeOfDay}`;
      response = `${greeting}! 🌅 I'm Swastik AI, your real estate consultant. How can I assist you today? Are you looking to buy, rent, or explore properties?`;
    }
    // Casual greetings
    else if (lowerMessage.match(/^(hi|hello|hey|namaste|namaskar|sup|what's up)/i)) {
      const greetings = ['Hello!', 'Hi there!', 'Hey!', 'Namaste!', 'Hi!'];
      const randomGreeting = greetings[Math.floor(Math.random() * greetings.length)];
      response = `${randomGreeting} 👋 Welcome to Swastik! I'm here to help you with all your real estate needs. What can I help you find today?`;
    }
    // Property search queries
    else if (lowerMessage.includes('property') || lowerMessage.includes('house') || lowerMessage.includes('flat') || lowerMessage.includes('apartment') || lowerMessage.includes('home')) {
      if (lowerMessage.includes('rent') || lowerMessage.includes('rental') || lowerMessage.includes('renting')) {
        response = 'Great! We have excellent rental options available. We offer:\n\n🏠 **PG Accommodations** - Boys PG and Girls PG\n👨‍👩‍👧 **Family Rentals** - Perfect for families\n👔 **Bachelor Pads** - Ideal for working professionals\n\nYou can filter properties by rental type on our homepage. What type of rental are you looking for, and which area interests you?';
      } else if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('how much')) {
        response = 'Property prices depend on several factors:\n\n📍 **Location** - Prime areas command higher prices\n🏘️ **BHK Size** - 1BHK to 5BHK options available\n🏗️ **Property Type** - Houses, flats, and apartments\n\nWe offer flexible payment options:\n💰 Full payment (5% discount)\n🏦 Home loans (20% down payment)\n💳 Credit card EMI (0% interest)\n\nFor rentals, we have monthly, quarterly, half-yearly, and yearly plans with attractive discounts. Which area are you considering?';
      } else if (lowerMessage.includes('bhk') || lowerMessage.includes('bedroom') || lowerMessage.includes('bed room')) {
        const bhkMatch = lowerMessage.match(/(\d)\s*bhk/i);
        if (bhkMatch) {
          const bhk = bhkMatch[1];
          response = `Perfect! We have ${bhk}BHK properties available across multiple locations. ${bhk}BHK properties are great for ${bhk === '1' ? 'singles or couples' : bhk === '2' ? 'small families' : bhk === '3' ? 'medium families' : 'large families'}. Which city or area are you interested in? I can help you find the best ${bhk}BHK options!`;
        } else {
          response = 'We have properties ranging from 1BHK to 5BHK to suit different needs:\n\n🏠 1BHK - Perfect for singles or couples\n🏠 2BHK - Ideal for small families\n🏠 3BHK - Great for medium families\n🏠 4-5BHK - Spacious homes for large families\n\nWhat size are you looking for? I can help you find the perfect match!';
        }
      } else if (lowerMessage.includes('buy') || lowerMessage.includes('purchase') || lowerMessage.includes('sale')) {
        response = 'Excellent! We have a wide selection of properties for sale including houses, flats, and apartments across major cities. Our properties come with:\n\n✅ Verified documents\n✅ Transparent pricing\n✅ Multiple payment options\n✅ Prime locations\n\nWhich city or area are you interested in? I can help you explore the best options!';
      } else {
        response = 'Absolutely! We have a diverse range of properties available:\n\n🏘️ **Houses** - Independent homes\n🏢 **Flats** - Modern apartments\n🏗️ **Apartments** - Premium living spaces\n\nYou can browse by:\n📍 Location (city/area)\n🏠 BHK type (1BHK to 5BHK)\n💰 Price range\n🏘️ Property type\n\nWhat are you looking for specifically? I\'d be happy to help you find the perfect property!';
      }
    }
    // Pricing queries
    else if (lowerMessage.includes('price') || lowerMessage.includes('cost') || lowerMessage.includes('rent') || lowerMessage.includes('affordable') || lowerMessage.includes('cheap') || lowerMessage.includes('budget')) {
      if (lowerMessage.includes('rent') || lowerMessage.includes('rental')) {
        response = 'Our rental prices are very competitive! Here\'s what we offer:\n\n📅 **Monthly Plan** - Standard rates\n📅 **Quarterly Plan** - 2% discount\n📅 **Half-Yearly Plan** - 5% discount\n📅 **Yearly Plan** - 10% discount (Best value!)\n\nAll rentals include:\n✅ Maintenance charges\n✅ Security deposit (refundable)\n✅ Basic amenities\n\nWhat\'s your budget range? I can show you properties that fit perfectly!';
      } else {
        response = 'Our pricing is transparent and competitive! For sale properties:\n\n💰 **Full Payment** - Get 5% discount\n🏦 **Home Loan** - 20% down payment, 8.5% interest rate\n💳 **Credit Card EMI** - 0% interest for 6-12 months\n\nPrices vary by:\n📍 Location (city/area)\n🏠 Size (BHK)\n🏗️ Property type\n\nWhat\'s your budget? I can help you find properties within your range!';
      }
    }
    // Location queries
    else if (lowerMessage.includes('location') || lowerMessage.includes('area') || lowerMessage.includes('city') || lowerMessage.includes('where') || lowerMessage.includes('place')) {
      const cityMatch = lowerMessage.match(/(delhi|mumbai|pune|bangalore|ahmedabad|surat|rajkot|udaipur|jaipur|chennai|hyderabad|kolkata|bengaluru)/i);
      if (cityMatch) {
        const city = cityMatch[1];
        response = `Great choice! ${city.charAt(0).toUpperCase() + city.slice(1)} is an excellent location. We have properties in multiple areas of ${city}. Some popular areas include prime locations with good connectivity, schools, hospitals, and shopping centers nearby.\n\nWhat type of property are you looking for in ${city}? (House, Flat, or Apartment) And what's your preferred BHK size?`;
      } else {
        response = 'We have properties in major cities across India:\n\n🏙️ **North**: Delhi\n🏙️ **West**: Mumbai, Pune, Ahmedabad, Surat, Rajkot, Udaipur\n🏙️ **South**: Bangalore, Chennai, Hyderabad\n🏙️ **East**: Kolkata\n🏙️ **Central**: Jaipur\n\nEach city has multiple areas with various property options. Which city interests you? I can help you explore the best areas!';
      }
    }
    // Rental rules queries
    else if (lowerMessage.includes('rule') || lowerMessage.includes('regulation') || lowerMessage.includes('water') || lowerMessage.includes('cleanliness') || lowerMessage.includes('timing') || lowerMessage.includes('restriction')) {
      response = 'Our rental properties have clear and fair rules:\n\n💧 **Water Supply** - Specific timings for water availability\n🧹 **Cleanliness** - Maintain cleanliness standards\n👥 **Visitors** - Visitor timings and guest policies\n🔇 **Noise** - Quiet hours for peaceful living\n🚗 **Parking** - Designated parking spaces\n🏘️ **Society Rules** - Community guidelines\n\nThese rules are displayed on each property detail page. They ensure a comfortable living environment for everyone. Would you like to know about a specific property\'s rules?';
    }
    // Document queries
    else if (lowerMessage.includes('document') || lowerMessage.includes('paper') || lowerMessage.includes('proof') || lowerMessage.includes('id') || lowerMessage.includes('verification')) {
      response = 'Document requirements depend on whether you\'re buying or selling:\n\n**For Sellers:**\n📄 Property documents\n📋 Ownership papers\n📝 Legal verification documents\n\n**For Buyers:**\n🆔 Government ID proof (Aadhaar, PAN, etc.)\n📸 Selfie with ID\n📋 Income proof (for loans)\n\nAll documents are securely stored and verified. You can submit documents through the payment request page on any property. Everything is handled with complete confidentiality and security! 🔒';
    }
    // Payment queries
    else if (lowerMessage.includes('payment') || lowerMessage.includes('pay') || lowerMessage.includes('emi') || lowerMessage.includes('loan') || lowerMessage.includes('installment') || lowerMessage.includes('down payment')) {
      response = 'We offer flexible payment options to suit your needs:\n\n💰 **Full Payment**\n   • Get 5% discount\n   • Best for cash buyers\n\n🏦 **Home Loan**\n   • 20% down payment\n   • 8.5% interest rate\n   • Flexible tenure\n\n💳 **Credit Card EMI**\n   • 0% interest for 6-12 months\n   • Easy monthly installments\n\n**For Rentals:**\n📅 Monthly, Quarterly (2% off), Half-yearly (5% off), Yearly (10% off)\n\nWhich payment option works best for you? I can provide more details!';
    }
    // Help and support
    else if (lowerMessage.includes('help') || lowerMessage.includes('support') || lowerMessage.includes('assist') || lowerMessage.includes('guide')) {
      response = 'I\'m here to help! I can assist you with:\n\n🔍 **Property Search** - Find properties by location, BHK, type\n💰 **Pricing Information** - Understand costs and payment options\n🏠 **Rental Details** - PG, bachelor, family rentals\n📋 **Document Requirements** - What you need to submit\n📏 **Property Features** - Size, amenities, nearby places\n📍 **Location Info** - Cities, areas, connectivity\n\nWhat would you like to know? Just ask me anything! 😊';
    }
    // Thank you responses
    else if (lowerMessage.includes('thank') || lowerMessage.includes('thanks') || lowerMessage.includes('appreciate')) {
      const thanksResponses = [
        'You\'re very welcome! Happy to help! 😊',
        'My pleasure! Feel free to ask if you need anything else! 🏠',
        'You\'re welcome! Wishing you the best in finding your perfect property! ✨',
        'Anytime! I\'m here whenever you need assistance! 🙏',
        'Glad I could help! Good luck with your property search! 🎉'
      ];
      response = thanksResponses[Math.floor(Math.random() * thanksResponses.length)];
    }
    // Goodbye
    else if (lowerMessage.includes('bye') || lowerMessage.includes('goodbye') || lowerMessage.includes('see you') || lowerMessage.includes('tata')) {
      response = 'Goodbye! 👋 It was great helping you today. Feel free to come back anytime if you have more questions. Best of luck with your property search! 🏠✨';
    }
    // Questions about Swastik/company
    else if (lowerMessage.includes('swastik') || lowerMessage.includes('company') || lowerMessage.includes('about') || lowerMessage.includes('who are you')) {
      response = 'I\'m Swastik AI, your friendly real estate consultant! 🕉️\n\nSwastik is a trusted real estate platform helping people find their perfect homes. We offer:\n\n✅ Verified properties\n✅ Transparent pricing\n✅ Multiple payment options\n✅ Expert guidance\n✅ Secure transactions\n\nWe operate across major cities in India, connecting buyers, sellers, and tenants with the best real estate opportunities.\n\nHow can I help you today?';
    }
    // General conversational responses - check if property-related first
    else {
      // Check if the question is property-related
      if (!isPropertyRelated(userMessage)) {
        response = `I apologize, but I'm specifically designed to help with real estate and property-related questions only. 😊\n\nFor questions about "${userMessage}", I'd suggest:\n\n• Using ChatGPT or other general AI assistants for broader topics\n• Consulting relevant experts for specialized advice\n• Using search engines for general information\n\nHowever, I'm here to help you with:\n\n🏠 Property search and listings\n💰 Real estate pricing and payments\n🏘️ Rental information and rules\n📍 Location details and areas\n📋 Property documents and procedures\n\nWhat property-related question can I help you with today?`;
      } else {
        // Try to provide helpful response based on keywords
        if (lowerMessage.includes('how') || lowerMessage.includes('what') || lowerMessage.includes('when') || lowerMessage.includes('where') || lowerMessage.includes('why')) {
          response = `That's a great question! "${userMessage}"\n\nI'd be happy to help you with that. Could you provide a bit more context? Are you asking about:\n\n🏠 Properties (buying/renting)\n💰 Pricing or payment options\n📍 Locations or areas\n📋 Documents or procedures\n\nOr feel free to browse our properties on the homepage to explore your options!`;
        } else {
          response = `I understand you're asking about "${userMessage}". That's interesting! 🤔\n\nI'm here to help with all things real estate. I can assist you with:\n\n🏠 Finding properties (houses, flats, apartments)\n💰 Understanding pricing and payment options\n🏘️ Rental information (PG, bachelor, family)\n📍 Location details and areas\n📋 Document requirements\n\nCould you rephrase your question, or would you like me to help you browse properties? I'm here to make your property search easy! 😊`;
        }
      }
    }

    setIsTyping(false);
    return { content: response, suggestedProperties: null };
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setInput('');

    // Add user message
    const newUserMessage = {
      role: 'user',
      content: userMessage,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, newUserMessage]);

    // Save user message to database (only if logged in)
    if (userId) {
      try {
        await chatAPI.saveMessage(userId, 'user', userMessage);
      } catch (error) {
        console.error('Error saving user message:', error);
      }
    }

    // Get AI response (may be string or { content, suggestedProperties })
    const aiResult = await getAIResponse(userMessage);
    const content = typeof aiResult === 'string' ? aiResult : (aiResult?.content ?? '');
    const suggestedProperties = typeof aiResult === 'object' && aiResult?.suggestedProperties;

    const newAIMessage = {
      role: 'assistant',
      content,
      timestamp: new Date(),
      ...(Array.isArray(suggestedProperties) && suggestedProperties.length > 0 ? { suggestedProperties } : {})
    };
    setMessages(prev => [...prev, newAIMessage]);

    // Save AI response to database (only if logged in) - store text only
    if (userId) {
      try {
        await chatAPI.saveMessage(userId, 'assistant', content);
      } catch (error) {
        console.error('Error saving AI message:', error);
      }
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
  };

  const quickQuestions = [
    'Show me rental properties',
    'What are the payment options?',
    'Tell me about PG accommodations',
    'How to submit documents?',
  ];

  const handleQuickQuestion = (question) => {
    setInput(question);
  };

  if (!canChat) {
    return (
      <div className="chat-container" style={{ padding: '40px 20px', textAlign: 'center' }}>
        <div className="ai-header">
          <h1>Swastik AI</h1>
          <p className="ai-subtitle">Your Real Estate Consultant</p>
        </div>
        <p className="payment-restricted-msg" style={{ maxWidth: '500px', margin: '20px auto' }}>
          Chat is available only for <strong>Buyers</strong>, <strong>Sellers</strong>, and <strong>Agents</strong>. Visitors can only view properties, details, and pricing.
        </p>
      </div>
    );
  }

  return (
    <>
    
    
      <div>
        <div className="ai-header">
        <div className="ai-title-section">
          <div className="ai-logo-wrapper">
            <img 
              src={swastikLogo} 
              alt="Swastik" 
              className="ai-logo" 
              onError={(e) => { e.target.onerror = null; e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24"%3E%3Ctext x="12" y="16" text-anchor="middle" font-size="14"%3E🕉%3C/text%3E%3C/svg%3E'; e.target.alt = 'Swastik'; }}
            />
          </div>
          <div>
            <h1>Swastik AI</h1>
            <p className="ai-subtitle">Your Real Estate Consultant</p>
          </div>
        </div>
        <p className="ai-description">
          Ask me anything about properties, pricing, rentals, or our services. I'm here to help!
        </p>
      </div>

      <div className="chat-container">
        <div className="messages-container">
          {messages.map((message, index) => (
            <div key={index} className={`message ${message.role}`}>
              <div className="message-content">
                {message.role === 'assistant' && (
                  <div className="ai-avatar">
                    <img src={swastikLogo} alt="Swastik" onError={(e) => { e.target.onerror = null; e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"%3E%3Ctext x="12" y="16" text-anchor="middle" font-size="12"%3E🕉%3C/text%3E%3C/svg%3E'; }} />
                  </div>
                )}
                <div className="message-bubble">
                  <p className="message-text" dangerouslySetInnerHTML={{
                    __html: (message.content || '')
                      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                      .replace(/\n/g, '<br />')
                  }}></p>
                  {message.suggestedProperties && message.suggestedProperties.length > 0 && (
                    <div className="suggested-properties-list">
                      {message.suggestedProperties.slice(0, 15).map((prop) => (
                        <Link
                          key={prop.id}
                          to={`/properties/${prop.id}`}
                          className="suggested-property-link"
                        >
                          <span className="suggested-property-title">{prop.title}</span>
                          <span className="suggested-property-meta">
                            {prop.area}{prop.city ? `, ${prop.city}` : ''} · {prop.bhk}BHK
                            {prop.monthly_rent != null ? ` · ₹${Number(prop.monthly_rent).toLocaleString()}/mo` : prop.price != null ? ` · ₹${Number(prop.price).toLocaleString()}` : ''}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
                  <span className="message-time">{formatTime(message.timestamp)}</span>
                </div>
              </div>
            </div>
          ))}
          
          {isTyping && (
            <div className="message assistant">
              <div className="message-content">
                <div className="ai-avatar">
                  <img src={swastikLogo} alt="Swastik" onError={(e) => { e.target.onerror = null; e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"%3E%3Ctext x="12" y="16" text-anchor="middle" font-size="12"%3E🕉%3C/text%3E%3C/svg%3E'; }} />
                </div>
                <div className="message-bubble typing">
                  <div className="typing-indicator">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

      

        {/* Quick Questions */}
        {!isLoading && messages.length === 1 && (
          <div className="quick-questions">
            <p className="quick-questions-label">Quick Questions:</p>
            <div className="quick-questions-buttons">
              {quickQuestions.map((question, index) => (
                <button
                  key={index}
                  className="quick-question-btn"
                  onClick={() => handleQuickQuestion(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          </div>
        )}

        <form onSubmit={handleSend} className="chat-input-form">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask me anything about properties..."
            className="chat-input"
            disabled={isTyping}
          />
          <button type="submit" className="send-button" disabled={isTyping || !input.trim()}>
            {isTyping ? '⏳' : '📤'}
          </button>
        </form>
      </div>
    </div>
    </>
  );
}

export default SwastikAI;
