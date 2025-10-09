import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import './Coco.css';

const Coco = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [language, setLanguage] = useState('en'); // 'en' or 'ml'
  const messagesEndRef = useRef(null);
  const { user } = useAuth();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && messages.length === 0) {
      // Welcome message when first opened
      const welcomeMessage = {
        id: Date.now(),
        text: getWelcomeMessage(),
        sender: 'coco',
        timestamp: new Date()
      };
      setMessages([welcomeMessage]);
    }
  }, [isOpen, user, language]);

  const translations = {
    en: {
      welcome: `Hi ${user?.name || 'there'}! 👋 I'm Coco, your GramConnect assistant. How can I help you today?`,
      quickReplies: [
        { text: 'How do I file a complaint?', icon: '📝' },
        { text: 'Apply for building permit', icon: '🏗️' },
        { text: 'Find jobs', icon: '💼' },
        { text: 'Schedule waste pickup', icon: '♻️' },
        { text: 'Contact support', icon: '📞' },
      ],
      complaint: {
        text: "To file a complaint:\n\n1. Go to 'Complaints' page\n2. Click '+ New Complaint'\n3. Select category (road, waste, water, etc.)\n4. Describe your issue\n5. Add photo (optional) - Use camera for auto-location!\n6. Mark location on map\n7. Submit!\n\nYou can track the status anytime. Need help with anything else?",
        suggestions: ['How to add photo', 'Track complaint', 'Contact officer']
      },
      permit: {
        text: "To apply for a building permit:\n\n1. Navigate to 'Building Permit' page\n2. Click '+ New Application'\n3. Enter property address and ward\n4. Upload building plan (optional)\n5. Submit application\n\nOfficers will review and update the status. Anything else?",
        suggestions: ['Check permit status', 'Upload documents', 'Contact officer']
      },
      jobs: {
        text: "Looking for jobs? Here's how:\n\n1. Go to 'Job Portal'\n2. Use search to find jobs\n3. Filter by category or ward\n4. Click 'Apply Now' on any job\n5. Submit your application\n\nYou can also export job listings! Need more help?",
        suggestions: ['How to apply', 'View my applications', 'Post a job']
      },
      waste: {
        text: "For waste management:\n\n1. Go to 'Waste Management'\n2. Click 'Schedule Pickup' tab\n3. Enter your address and preferred date\n4. Submit request\n\nYou can also view waste bin locations on the map! What else can I help with?",
        suggestions: ['View bin locations', 'Pickup schedule', 'Report issue']
      },
      weather: {
        text: "Check weather alerts:\n\n1. Go to 'Weather Alerts' page\n2. View current weather and 5-day forecast\n3. Check active alerts\n4. Follow safety guidelines\n\nStay safe! Anything else?",
        suggestions: ['Emergency contacts', 'Safety tips', 'Disaster alerts']
      },
      contact: {
        text: "📞 Emergency Contacts:\n\n• Panchayat Office: 0471-2345678\n• Police: 100\n• Ambulance: 108\n• Fire: 101\n\nOffice Hours:\nMon-Fri: 9 AM - 5 PM\nSat: 9 AM - 1 PM\n\nHow else can I assist you?",
        suggestions: ['File complaint', 'Office location', 'Email support']
      },
      account: {
        text: "For account management:\n\n• Update profile: Click your name in navbar\n• Change password: Go to settings\n• Logout: Click logout button\n\nNeed help with something specific?",
        suggestions: ['Reset password', 'Update details', 'Security']
      },
      export: {
        text: "You can export data from most pages:\n\n1. Look for 'Export CSV' button\n2. Click to download\n3. File will save with date stamp\n\nAvailable on jobs, complaints, and user lists! What else?",
        suggestions: ['Export jobs', 'Export complaints', 'Print page']
      },
      photo: {
        text: "To add a photo to your complaint:\n\n📸 Take Photo (Auto-location):\n• Click 'Take Photo' button\n• Allow camera access\n• Snap the issue\n• Location will be tagged automatically!\n\n🖼️ Upload from Gallery:\n• Click 'Upload from Gallery'\n• Select photo\n• Manually mark location on map\n\nPhotos help officers understand the issue better!",
        suggestions: ['File complaint', 'Map location', 'Contact support']
      },
      track: {
        text: "Track your complaint status:\n\n1. Go to 'Complaints' page\n2. View all your submitted complaints\n3. Check status badge:\n   • 🔴 Open - Just submitted\n   • 🟡 In Progress - Being worked on\n   • 🟢 Resolved - Issue fixed\n   • ⚫ Rejected - Not valid\n\nYou'll see updates in real-time!",
        suggestions: ['File new complaint', 'Contact officer', 'View all complaints']
      },
      default: {
        text: "I'm here to help! I can assist you with:\n\n• Filing complaints\n• Building permits\n• Job applications\n• Waste management\n• Weather alerts\n• Contact information\n\nWhat would you like to know more about?",
        suggestions: ['File complaint', 'Find jobs', 'Contact support']
      },
      placeholder: "Type your message...",
      online: "Online",
      poweredBy: "Powered by GramConnect AI"
    },
    ml: {
      welcome: `ഹായ് ${user?.name || 'സുഹൃത്തേ'}! 👋 ഞാൻ കൊക്കോ ആണ്, നിങ്ങളുടെ ഗ്രാംകണക്ട് സഹായി. ഇന്ന് ഞാൻ എങ്ങനെ സഹായിക്കും?`,
      quickReplies: [
        { text: 'പരാതി എങ്ങനെ സമർപ്പിക്കാം?', icon: '📝' },
        { text: 'കെട്ടിട അനുമതിക്ക് അപേക്ഷിക്കുക', icon: '🏗️' },
        { text: 'ജോലി കണ്ടെത്തുക', icon: '💼' },
        { text: 'മാലിന്യ ശേഖരണം ഷെഡ്യൂൾ ചെയ്യുക', icon: '♻️' },
        { text: 'പിന്തുണ ബന്ധപ്പെടുക', icon: '📞' },
      ],
      complaint: {
        text: "പരാതി സമർപ്പിക്കാൻ:\n\n1. 'പരാതികൾ' പേജിലേക്ക് പോകുക\n2. '+ പുതിയ പരാതി' ക്ലിക്ക് ചെയ്യുക\n3. വിഭാഗം തിരഞ്ഞെടുക്കുക (റോഡ്, മാലിന്യം, വെള്ളം, മുതലായവ)\n4. നിങ്ങളുടെ പ്രശ്നം വിവരിക്കുക\n5. ഫോട്ടോ ചേർക്കുക (ഓപ്ഷണൽ) - ഓട്ടോ-ലൊക്കേഷനായി ക്യാമറ ഉപയോഗിക്കുക!\n6. മാപ്പിൽ സ്ഥാനം അടയാളപ്പെടുത്തുക\n7. സമർപ്പിക്കുക!\n\nനിങ്ങൾക്ക് എപ്പോൾ വേണമെങ്കിലും സ്റ്റാറ്റസ് ട്രാക്ക് ചെയ്യാം. മറ്റെന്തെങ്കിലും സഹായം വേണോ?",
        suggestions: ['ഫോട്ടോ എങ്ങനെ ചേർക്കാം', 'പരാതി ട്രാക്ക് ചെയ്യുക', 'ഉദ്യോഗസ്ഥനെ ബന്ധപ്പെടുക']
      },
      permit: {
        text: "കെട്ടിട അനുമതിക്ക് അപേക്ഷിക്കാൻ:\n\n1. 'കെട്ടിട അനുമതി' പേജിലേക്ക് പോകുക\n2. '+ പുതിയ അപേക്ഷ' ക്ലിക്ക് ചെയ്യുക\n3. വസ്തു വിലാസവും വാർഡും നൽകുക\n4. കെട്ടിട പ്ലാൻ അപ്‌ലോഡ് ചെയ്യുക (ഓപ്ഷണൽ)\n5. അപേക്ഷ സമർപ്പിക്കുക\n\nഉദ്യോഗസ്ഥർ അവലോകനം ചെയ്ത് സ്റ്റാറ്റസ് അപ്ഡേറ്റ് ചെയ്യും. മറ്റെന്തെങ്കിലും?",
        suggestions: ['അനുമതി സ്റ്റാറ്റസ് പരിശോധിക്കുക', 'രേഖകൾ അപ്‌ലോഡ് ചെയ്യുക', 'ഉദ്യോഗസ്ഥനെ ബന്ധപ്പെടുക']
      },
      jobs: {
        text: "ജോലി തിരയുകയാണോ? ഇങ്ങനെ:\n\n1. 'ജോലി പോർട്ടൽ' ലേക്ക് പോകുക\n2. ജോലികൾ കണ്ടെത്താൻ തിരയൽ ഉപയോഗിക്കുക\n3. വിഭാഗം അല്ലെങ്കിൽ വാർഡ് അനുസരിച്ച് ഫിൽട്ടർ ചെയ്യുക\n4. ഏതെങ്കിലും ജോലിയിൽ 'ഇപ്പോൾ അപേക്ഷിക്കുക' ക്ലിക്ക് ചെയ്യുക\n5. നിങ്ങളുടെ അപേക്ഷ സമർപ്പിക്കുക\n\nനിങ്ങൾക്ക് ജോലി ലിസ്റ്റിംഗുകൾ എക്സ്പോർട്ട് ചെയ്യാനും കഴിയും! കൂടുതൽ സഹായം വേണോ?",
        suggestions: ['എങ്ങനെ അപേക്ഷിക്കാം', 'എന്റെ അപേക്ഷകൾ കാണുക', 'ജോലി പോസ്റ്റ് ചെയ്യുക']
      },
      waste: {
        text: "മാലിന്യ നിർവഹണത്തിനായി:\n\n1. 'മാലിന്യ നിർവഹണം' ലേക്ക് പോകുക\n2. 'ശേഖരണം ഷെഡ്യൂൾ ചെയ്യുക' ടാബ് ക്ലിക്ക് ചെയ്യുക\n3. നിങ്ങളുടെ വിലാസവും തീയതിയും നൽകുക\n4. അഭ്യർത്ഥന സമർപ്പിക്കുക\n\nമാപ്പിൽ മാലിന്യ ബിൻ സ്ഥാനങ്ങളും കാണാം! മറ്റെന്തെങ്കിലും സഹായം?",
        suggestions: ['ബിൻ സ്ഥാനങ്ങൾ കാണുക', 'ശേഖരണ ഷെഡ്യൂൾ', 'പ്രശ്നം റിപ്പോർട്ട് ചെയ്യുക']
      },
      weather: {
        text: "കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ പരിശോധിക്കുക:\n\n1. 'കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ' പേജിലേക്ക് പോകുക\n2. നിലവിലെ കാലാവസ്ഥയും 5 ദിവസത്തെ പ്രവചനവും കാണുക\n3. സജീവ മുന്നറിയിപ്പുകൾ പരിശോധിക്കുക\n4. സുരക്ഷാ മാർഗ്ഗനിർദ്ദേശങ്ങൾ പിന്തുടരുക\n\nസുരക്ഷിതരായിരിക്കുക! മറ്റെന്തെങ്കിലും?",
        suggestions: ['അടിയന്തര കോൺടാക്റ്റുകൾ', 'സുരക്ഷാ നുറുങ്ങുകൾ', 'ദുരന്ത മുന്നറിയിപ്പുകൾ']
      },
      contact: {
        text: "📞 അടിയന്തര കോൺടാക്റ്റുകൾ:\n\n• പഞ്ചായത്ത് ഓഫീസ്: 0471-2345678\n• പോലീസ്: 100\n• ആംബുലൻസ്: 108\n• അഗ്നിശമന സേന: 101\n\nഓഫീസ് സമയം:\nതിങ്കൾ-വെള്ളി: രാവിലെ 9 - വൈകിട്ട് 5\nശനി: രാവിലെ 9 - ഉച്ച 1\n\nഞാൻ എങ്ങനെ കൂടുതൽ സഹായിക്കും?",
        suggestions: ['പരാതി സമർപ്പിക്കുക', 'ഓഫീസ് സ്ഥാനം', 'ഇമെയിൽ പിന്തുണ']
      },
      account: {
        text: "അക്കൗണ്ട് മാനേജ്മെന്റിനായി:\n\n• പ്രൊഫൈൽ അപ്ഡേറ്റ് ചെയ്യുക: നാവ്ബാറിൽ നിങ്ങളുടെ പേര് ക്ലിക്ക് ചെയ്യുക\n• പാസ്വേഡ് മാറ്റുക: ക്രമീകരണങ്ങളിലേക്ക് പോകുക\n• ലോഗൗട്ട്: ലോഗൗട്ട് ബട്ടൺ ക്ലിക്ക് ചെയ്യുക\n\nപ്രത്യേകമായി എന്തെങ്കിലും സഹായം വേണോ?",
        suggestions: ['പാസ്വേഡ് റീസെറ്റ് ചെയ്യുക', 'വിശദാംശങ്ങൾ അപ്ഡേറ്റ് ചെയ്യുക', 'സുരക്ഷ']
      },
      export: {
        text: "മിക്ക പേജുകളിൽ നിന്നും ഡാറ്റ എക്സ്പോർട്ട് ചെയ്യാം:\n\n1. 'CSV എക്സ്പോർട്ട് ചെയ്യുക' ബട്ടൺ തിരയുക\n2. ഡൗൺലോഡ് ചെയ്യാൻ ക്ലിക്ക് ചെയ്യുക\n3. തീയതി സ്റ്റാമ്പോടെ ഫയൽ സേവ് ചെയ്യും\n\nജോലികൾ, പരാതികൾ, ഉപയോക്തൃ ലിസ്റ്റുകൾ എന്നിവയിൽ ലഭ്യമാണ്! മറ്റെന്തെങ്കിലും?",
        suggestions: ['ജോലികൾ എക്സ്പോർട്ട് ചെയ്യുക', 'പരാതികൾ എക്സ്പോർട്ട് ചെയ്യുക', 'പേജ് പ്രിന്റ് ചെയ്യുക']
      },
      photo: {
        text: "നിങ്ങളുടെ പരാതിയിലേക്ക് ഫോട്ടോ ചേർക്കാൻ:\n\n📸 ഫോട്ടോ എടുക്കുക (ഓട്ടോ-ലൊക്കേഷൻ):\n• 'ഫോട്ടോ എടുക്കുക' ബട്ടൺ ക്ലിക്ക് ചെയ്യുക\n• ക്യാമറ ആക്സസ് അനുവദിക്കുക\n• പ്രശ്നത്തിന്റെ ഫോട്ടോ എടുക്കുക\n• സ്ഥാനം സ്വയമേവ ടാഗ് ചെയ്യപ്പെടും!\n\n🖼️ ഗാലറിയിൽ നിന്ന് അപ്‌ലോഡ് ചെയ്യുക:\n• 'ഗാലറിയിൽ നിന്ന് അപ്‌ലോഡ് ചെയ്യുക' ക്ലിക്ക് ചെയ്യുക\n• ഫോട്ടോ തിരഞ്ഞെടുക്കുക\n• മാപ്പിൽ സ്ഥാനം അടയാളപ്പെടുത്തുക\n\nഫോട്ടോകൾ ഉദ്യോഗസ്ഥരെ പ്രശ്നം നന്നായി മനസ്സിലാക്കാൻ സഹായിക്കും!",
        suggestions: ['പരാതി സമർപ്പിക്കുക', 'മാപ്പ് സ്ഥാനം', 'പിന്തുണ ബന്ധപ്പെടുക']
      },
      track: {
        text: "നിങ്ങളുടെ പരാതി സ്റ്റാറ്റസ് ട്രാക്ക് ചെയ്യുക:\n\n1. 'പരാതികൾ' പേജിലേക്ക് പോകുക\n2. നിങ്ങളുടെ സമർപ്പിച്ച പരാതികൾ കാണുക\n3. സ്റ്റാറ്റസ് ബാഡ്ജ് പരിശോധിക്കുക:\n   • 🔴 തുറന്നത് - ഇപ്പോൾ സമർപ്പിച്ചു\n   • 🟡 പുരോഗതിയിൽ - പ്രവർത്തിക്കുന്നു\n   • 🟢 പരിഹരിച്ചു - പ്രശ്നം പരിഹരിച്ചു\n   • ⚫ നിരസിച്ചു - സാധുവല്ല\n\nനിങ്ങൾക്ക് തത്സമയം അപ്ഡേറ്റുകൾ കാണാം!",
        suggestions: ['പുതിയ പരാതി സമർപ്പിക്കുക', 'ഉദ്യോഗസ്ഥനെ ബന്ധപ്പെടുക', 'എല്ലാ പരാതികളും കാണുക']
      },
      default: {
        text: "ഞാൻ സഹായിക്കാൻ ഇവിടെയുണ്ട്! എനിക്ക് നിങ്ങളെ സഹായിക്കാൻ കഴിയും:\n\n• പരാതികൾ സമർപ്പിക്കൽ\n• കെട്ടിട അനുമതികൾ\n• ജോലി അപേക്ഷകൾ\n• മാലിന്യ നിർവഹണം\n• കാലാവസ്ഥാ മുന്നറിയിപ്പുകൾ\n• കോൺടാക്റ്റ് വിവരങ്ങൾ\n\nഏതിനെക്കുറിച്ച് കൂടുതൽ അറിയാൻ നിങ്ങൾ ആഗ്രഹിക്കുന്നു?",
        suggestions: ['പരാതി സമർപ്പിക്കുക', 'ജോലി കണ്ടെത്തുക', 'പിന്തുണ ബന്ധപ്പെടുക']
      },
      placeholder: "നിങ്ങളുടെ സന്ദേശം ടൈപ്പ് ചെയ്യുക...",
      online: "ഓൺലൈൻ",
      poweredBy: "GramConnect AI പവർഡ്"
    }
  };

  const getWelcomeMessage = () => {
    return translations[language].welcome;
  };

  const getQuickReplies = () => {
    return translations[language].quickReplies;
  };

  const getCocoResponse = (userMessage) => {
    const message = userMessage.toLowerCase();
    const t = translations[language];

    // Photo upload help
    if (message.includes('photo') || message.includes('picture') || message.includes('image') || message.includes('camera') ||
        message.includes('ഫോട്ടോ') || message.includes('ചിത്രം') || message.includes('ക്യാമറ')) {
      return t.photo;
    }

    // Track complaint status
    if (message.includes('track') || message.includes('status') || message.includes('check') ||
        message.includes('ട്രാക്ക്') || message.includes('സ്റ്റാറ്റസ്') || message.includes('പരിശോധിക്കുക')) {
      return t.track;
    }

    // Complaint related (English & Malayalam keywords)
    if (message.includes('complaint') || message.includes('issue') || message.includes('problem') ||
        message.includes('പരാതി') || message.includes('പ്രശ്നം')) {
      return t.complaint;
    }

    // Building permit
    if (message.includes('permit') || message.includes('building') || message.includes('construction') ||
        message.includes('അനുമതി') || message.includes('കെട്ടിട')) {
      return t.permit;
    }

    // Jobs
    if (message.includes('job') || message.includes('employment') || message.includes('work') ||
        message.includes('ജോലി') || message.includes('തൊഴിൽ')) {
      return t.jobs;
    }

    // Waste management
    if (message.includes('waste') || message.includes('garbage') || message.includes('pickup') || message.includes('bin') ||
        message.includes('മാലിന്യ') || message.includes('ശേഖരണ')) {
      return t.waste;
    }

    // Weather
    if (message.includes('weather') || message.includes('forecast') || message.includes('rain') ||
        message.includes('കാലാവസ്ഥ') || message.includes('മഴ')) {
      return t.weather;
    }

    // Contact/Support
    if (message.includes('contact') || message.includes('support') || message.includes('help') || message.includes('phone') ||
        message.includes('ബന്ധപ്പെടുക') || message.includes('പിന്തുണ') || message.includes('സഹായം')) {
      return t.contact;
    }

    // Account/Profile
    if (message.includes('account') || message.includes('profile') || message.includes('password') ||
        message.includes('അക്കൗണ്ട്') || message.includes('പ്രൊഫൈൽ') || message.includes('പാസ്വേഡ്')) {
      return t.account;
    }

    // Export data
    if (message.includes('export') || message.includes('download') || message.includes('csv') ||
        message.includes('എക്സ്പോർട്ട്') || message.includes('ഡൗൺലോഡ്')) {
      return t.export;
    }

    // Default response
    return t.default;
  };

  const handleSendMessage = () => {
    if (!inputMessage.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now(),
      text: inputMessage,
      sender: 'user',
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    // Simulate Coco typing and responding
    setTimeout(() => {
      const response = getCocoResponse(inputMessage);
      const cocoMsg = {
        id: Date.now() + 1,
        text: response.text,
        sender: 'coco',
        timestamp: new Date(),
        suggestions: response.suggestions
      };
      setMessages(prev => [...prev, cocoMsg]);
      setIsTyping(false);
    }, 1000 + Math.random() * 1000);
  };

  const handleQuickReply = (reply) => {
    setInputMessage(reply);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleSuggestionClick = (suggestion) => {
    setInputMessage(suggestion);
    setTimeout(() => handleSendMessage(), 100);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'ml' : 'en';
    setLanguage(newLang);
    
    // Update welcome message
    if (messages.length > 0) {
      const updatedMessages = [...messages];
      updatedMessages[0] = {
        ...updatedMessages[0],
        text: translations[newLang].welcome
      };
      setMessages(updatedMessages);
    }
  };

  return (
    <>
      {/* Chat Button */}
      <button
        className={`coco-button ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open Coco Assistant"
      >
        {isOpen ? '✕' : '🤖'}
        {!isOpen && <span className="coco-badge">Coco</span>}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="coco-chat-window">
          {/* Header */}
          <div className="coco-header">
            <div className="coco-avatar">🤖</div>
            <div className="coco-info">
              <h3>Coco Assistant</h3>
              <p className="coco-status">
                <span className="status-dot"></span>
                {translations[language].online}
              </p>
            </div>
            <button 
              className="coco-lang-toggle" 
              onClick={toggleLanguage}
              title={language === 'en' ? 'Switch to Malayalam' : 'Switch to English'}
            >
              {language === 'en' ? 'മ' : 'EN'}
            </button>
            <button className="coco-close" onClick={() => setIsOpen(false)}>
              ✕
            </button>
          </div>

          {/* Messages */}
          <div className="coco-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`coco-message ${msg.sender}`}>
                {msg.sender === 'coco' && (
                  <div className="message-avatar">🤖</div>
                )}
                <div className="message-content">
                  <div className="message-bubble">
                    {msg.text.split('\n').map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                  <div className="message-time">
                    {msg.timestamp.toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </div>
                  {msg.suggestions && (
                    <div className="message-suggestions">
                      {msg.suggestions.map((suggestion, i) => (
                        <button
                          key={i}
                          className="suggestion-chip"
                          onClick={() => handleSuggestionClick(suggestion)}
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="coco-message coco">
                <div className="message-avatar">🤖</div>
                <div className="message-content">
                  <div className="message-bubble typing">
                    <span></span>
                    <span></span>
                    <span></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Quick Replies */}
          {messages.length === 1 && (
            <div className="coco-quick-replies">
              {getQuickReplies().map((reply, i) => (
                <button
                  key={i}
                  className="quick-reply-btn"
                  onClick={() => handleQuickReply(reply.text)}
                >
                  <span className="quick-reply-icon">{reply.icon}</span>
                  {reply.text}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="coco-input-area">
            <input
              type="text"
              className="coco-input"
              placeholder={translations[language].placeholder}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
            />
            <button
              className="coco-send-btn"
              onClick={handleSendMessage}
              disabled={!inputMessage.trim()}
            >
              ➤
            </button>
          </div>

          {/* Footer */}
          <div className="coco-footer">
            {translations[language].poweredBy}
          </div>
        </div>
      )}
    </>
  );
};

export default Coco;
