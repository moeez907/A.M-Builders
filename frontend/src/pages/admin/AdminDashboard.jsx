import React, { useState, useEffect } from 'react';
import ProjectForm from './ProjectForm';
import TestimonialForm from './TestimonialForm';
import AdminNavbar from './AdminNavbar';
import AdminFAQ from './AdminFAQNew';
import { serviceIcons } from '../../utils/serviceIcons';
import AdminChat from '../../components/AdminChat.tsx';
import AdminChatListener from '../../components/AdminChatListener';

const emptyProject = { id: null, title: '', description: '', status: 'in_progress' };

const statCardStyle = {
  borderRadius: '1rem',
  boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
  background: 'linear-gradient(135deg, #e0eafc 0%, #cfdef3 100%)',
  minWidth: 180,
  margin: '0 1rem 1rem 0',
  flex: 1,
};

const fetchWithAuth = async (url, options = {}) => {
  const token = localStorage.getItem('admin_token');
  
  if (!token) {
    console.error('❌ No admin token found');
    throw new Error('No authentication token');
  }
  
  console.log(`🌐 Fetching: ${url}`);
  
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      'Authorization': 'Bearer ' + token,
      'Content-Type': 'application/json',
    },
  });
  
  console.log(`📡 Response for ${url}:`, {
    status: response.status,
    statusText: response.statusText,
    ok: response.ok
  });
  
  if (!response.ok) {
    if (response.status === 401) {
      console.error('🔐 Unauthorized - invalid token');
      localStorage.removeItem('admin_token');
      window.location.href = '/admin/login';
      throw new Error('Authentication failed');
    }
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  
  return response;
};

const AdminDashboard = () => {
  const [messages, setMessages] = useState([]);
  const [quotes, setQuotes] = useState([]);
  const [projects, setProjects] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [services, setServices] = useState([]);
  const [tab, setTab] = useState('messages');
  // Track which chat session is actively open inside AdminChat to suppress duplicate notifications
  const [activeChatSessionId, setActiveChatSessionId] = useState(null);
  const [pendingOpenChatSessionId, setPendingOpenChatSessionId] = useState(null); // set when clicking chat notification
  const [chatUnreadCounts, setChatUnreadCounts] = useState({}); // {sessionId: number}
  
  // Notification system states
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [lastDataCheck, setLastDataCheck] = useState(() => {
    // Initialize from localStorage to persist across page refreshes
    const stored = localStorage.getItem('admin_lastDataCheck');
    return stored ? JSON.parse(stored) : {
      messages: -1,  // -1 means first load, don't show notifications
      quotes: -1,
      testimonials: -1
    };
  });
  // For FAQ management
  const [faqs, setFaqs] = useState([]);
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');
  const [faqLoading, setFaqLoading] = useState(false);
  const [faqError, setFaqError] = useState('');
  const fetchFaqs = async () => {
    const res = await fetch('http://localhost:8000/faqs');
    if (res.ok) setFaqs(await res.json());
  };
  useEffect(() => { fetchFaqs(); }, []);
  const handleFaqSubmit = async (e) => {
    e.preventDefault();
    setFaqLoading(true);
    setFaqError('');
    const token = localStorage.getItem('admin_token');
    const res = await fetch('http://localhost:8000/faqs', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ question: faqQ, answer: faqA })
    });
    if (res.ok) {
      setFaqQ(''); setFaqA(''); fetchFaqs();
    } else {
      setFaqError('Failed to add FAQ');
    }
    setFaqLoading(false);
  };
  const [editProject, setEditProject] = useState(null);
  const [editForm, setEditForm] = useState(emptyProject);
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [replaceMedia, setReplaceMedia] = useState(false);
  const [existingMedia, setExistingMedia] = useState([]);

  // Services management states
  const [serviceForm, setServiceForm] = useState({
    title: '',
    description: '',
    svg_icon: '',
    is_active: 'active',
    display_order: 1
  });
  const [editingService, setEditingService] = useState(null);
  const [serviceLoading, setServiceLoading] = useState(false);
  const [serviceError, setServiceError] = useState('');

  // Request desktop notification permission on component mount
  useEffect(() => {
    console.log('🔔 Notification status:', Notification.permission);
    
    if ('Notification' in window) {
      if (Notification.permission === 'default') {
        console.log('🔔 Requesting desktop notification permission...');
        Notification.requestPermission().then(permission => {
          if (permission === 'granted') {
            console.log('✅ Desktop notification permission granted!');
            // Show a welcome notification immediately to test
            setTimeout(() => {
              new Notification('🏗️ AM Builders Admin - System Ready!', {
                body: '✅ Desktop notifications are now active. You will receive alerts for new messages, quotes, and reviews.',
                icon: '/favicon.ico',
                tag: 'admin-welcome',
                requireInteraction: false
              });
            }, 1000);
          } else {
            console.log('❌ Desktop notification permission denied');
            alert('⚠️ Desktop notifications disabled. Enable them in browser settings for real-time alerts!');
          }
        });
      } else if (Notification.permission === 'granted') {
        console.log('✅ Desktop notifications already enabled');
        // Show status notification on load
        setTimeout(() => {
          new Notification('🏗️ AM Builders Admin', {
            body: '🔄 Dashboard loaded. Desktop notifications are active.',
            icon: '/favicon.ico',
            tag: 'admin-status'
          });
        }, 2000);
      } else {
        console.log('❌ Desktop notifications blocked by user');
      }
    } else {
      console.log('❌ This browser does not support desktop notifications');
    }
  }, []);

  // Add notification
  const addNotification = (type, title, message, data = null) => {
    const now = new Date();
    
    // Create unique notification ID for duplicate detection
    const notificationKey = `${type}-${title}-${message}`;
    const recentNotifications = JSON.parse(localStorage.getItem('recent_notifications') || '{}');
    
    // Clean old entries (older than 2 minutes)
    const cleanedNotifications = {};
    Object.entries(recentNotifications).forEach(([key, timestamp]) => {
      if (now - new Date(timestamp) < 120000) { // 2 minutes
        cleanedNotifications[key] = timestamp;
      }
    });
    
    // Check for duplicate in recent notifications
    if (cleanedNotifications[notificationKey]) {
      const lastTimestamp = new Date(cleanedNotifications[notificationKey]);
      if (now - lastTimestamp < 60000) { // 1 minute duplicate prevention
        console.log('🔕 Skipping duplicate notification (localStorage check):', { type, title, message, lastSent: lastTimestamp });
        return;
      }
    }
    
    // Additional check for testimonials using name
    if (type === 'testimonial' && data?.testimonialData?.name) {
      const testimonialKey = `testimonial-${data.testimonialData.name}`;
      if (cleanedNotifications[testimonialKey]) {
        const lastTestimonialTime = new Date(cleanedNotifications[testimonialKey]);
        if (now - lastTestimonialTime < 300000) { // 5 minutes for same person
          console.log('🔕 Skipping duplicate testimonial from same person:', data.testimonialData.name);
          return;
        }
      }
      // Record testimonial by name too
      cleanedNotifications[testimonialKey] = now.toISOString();
    }
    
    // Record this notification
    cleanedNotifications[notificationKey] = now.toISOString();
    localStorage.setItem('recent_notifications', JSON.stringify(cleanedNotifications));
    
    const notification = {
      id: Date.now(),
      type, // preserve actual type provided (chat, quote, testimonial, etc.)
      title,
      message,
      data,
      timestamp: new Date(),
      read: false
    };
    
    console.log('🔔 Adding notification:', notification);
    setNotifications(prev => [notification, ...prev.slice(0, 9)]); // Keep last 10 notifications
    
    // Show desktop/mobile browser notification if permission granted
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        // Enhanced notification for different types
  const notificationTitle = type === 'testimonial' ? '⭐ New Review!' 
        : type === 'quote' ? '💰 New Quote Request!'
        : type === 'message' ? '📧 New Message!'
        : type === 'chat' ? '💬 Live Chat Update'
        : '🔔 AM Builders Admin';

        // Create enhanced desktop notification
        const uniqueTag = type === 'chat' && data?.sessionId
          ? `chat-${data.sessionId}-${Date.now()}`
          : `am-builders-${type}-${Date.now()}`;
        const browserNotif = new Notification(notificationTitle, {
          body: `${message}\n\nClick to view in dashboard.`,
          icon: '/favicon.ico',
            badge: '/favicon.ico',
          tag: uniqueTag,
          requireInteraction: type === 'chat',
          silent: false,
          timestamp: Date.now(),
          dir: 'ltr',
          lang: 'en'
        });
        
        console.log('🔔 Desktop notification sent:', { title, message, type });
        
        // Auto close after 10 seconds (good balance)
        setTimeout(() => {
          browserNotif.close();
        }, 10000);
        
        // Enhanced click handler
        browserNotif.onclick = () => {
          console.log('🖱️ Desktop notification clicked - focusing window');
          window.focus(); // Focus the browser window
          
          // Navigate to relevant tab based on notification type
          if (type === 'chat') {
            setTab('chat');
            if (data?.sessionId) {
              setPendingOpenChatSessionId(data.sessionId);
            }
          } else if (type === 'message') {
            setTab('messages');
          } else if (type === 'quote') {
            setTab('quotes');
          } else if (type === 'testimonial') {
            setTab('testimonials');
          }
          
          browserNotif.close();
        };

        // Handle notification errors
        browserNotif.onerror = (error) => {
          console.error('❌ Desktop notification error:', error);
        };

        // Play subtle notification sound
        try {
          // Create a subtle ding sound
          const audioContext = new (window.AudioContext || window.webkitAudioContext)();
          const oscillator = audioContext.createOscillator();
          const gainNode = audioContext.createGain();
          
          oscillator.connect(gainNode);
          gainNode.connect(audioContext.destination);
          
          oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
          oscillator.frequency.setValueAtTime(600, audioContext.currentTime + 0.1);
          
          gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
          gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.2);
          
          oscillator.start(audioContext.currentTime);
          oscillator.stop(audioContext.currentTime + 0.2);
        } catch (e) {
          console.log('🔇 Custom sound not supported, using default');
        }
        
      } catch (error) {
        console.error('❌ Failed to create desktop notification:', error);
      }
    } else if ('Notification' in window && Notification.permission === 'default') {
      // Request permission if not granted yet
      console.log('🔔 Requesting notification permission...');
      Notification.requestPermission().then(permission => {
        if (permission === 'granted') {
          console.log('✅ Notification permission granted! Resending notification...');
          // Retry sending the notification
          setTimeout(() => addNotification(type, title, message, data), 100);
        } else {
          console.log('❌ Notification permission denied');
        }
      });
    } else if (!('Notification' in window)) {
      console.log('❌ Desktop notifications not supported in this browser');
    }
  };

  const markNotificationRead = (notifId) => {
    setNotifications(prev => 
      prev.map(n => n.id === notifId ? { ...n, read: true } : n)
    );
  };

  const handleNotificationClick = (notification) => {
    console.log('🔔 Notification clicked:', notification);
    
    // Mark as read
    markNotificationRead(notification.id);
    
    // Navigate to relevant tab based on notification type
    if (notification.type === 'chat') {
      setTab('chat');
      if (notification.data?.sessionId) {
        setPendingOpenChatSessionId(notification.data.sessionId);
      }
      console.log('💬 Navigating to Chat tab');
    } else if (notification.type === 'message') {
      setTab('messages');
      console.log('📧 Navigating to Messages tab');
    } else if (notification.type === 'quote') {
      setTab('quotes');
      console.log('💰 Navigating to Quotes tab');
    } else if (notification.type === 'testimonial') {
      setTab('testimonials');
      console.log('⭐ Navigating to Testimonials tab');
    }
    
    // Close notifications dropdown
    setShowNotifications(false);
  };

  const clearAllNotifications = () => {
    setNotifications([]);
  };

  const fetchAll = async () => {
    console.log('🔄 Starting data fetch...');
    
    // Test authentication first
    console.log('🔐 Testing authentication...');
    try {
      const authTest = await fetchWithAuth('http://localhost:8000/test/auth');
      const authData = await authTest.json();
      console.log('✅ Authentication successful:', authData.admin);
    } catch (authError) {
      console.error('❌ Authentication failed:', authError);
      localStorage.removeItem('admin_token');
      window.location.href = '/admin/login';
      return;
    }
      
      // Fetch data one by one to debug issues
      console.log('📨 Fetching messages...');
      const messagesRes = await fetchWithAuth('http://localhost:8000/messages/contact');
      const messagesData = messagesRes.ok ? await messagesRes.json() : [];
      console.log('� Messages received:', messagesData.length, messagesData);
      
      // Skip quotes endpoint for now due to backend issues
      console.log('💰 Skipping quotes endpoint (known issue)...');
      // Extract quote requests from messages that contain "QUOTE REQUEST"
      const quoteMessages = messagesData.filter(msg => 
        msg.message && (
          msg.message.includes('QUOTE REQUEST') || 
          msg.message.includes('Service Type:') ||
          msg.email.includes('quote.') ||
          msg.message.includes('Budget:')
        )
      );
      console.log('💰 Found quote requests in messages:', quoteMessages.length, quoteMessages);
      const quotesData = quoteMessages; // Set quotesData to the filtered quote messages
      
      // Remove quote messages from regular messages - keep only non-quote messages
      const nonQuoteMessages = messagesData.filter(msg => 
        !(msg.message && (
          msg.message.includes('QUOTE REQUEST') || 
          msg.message.includes('Service Type:') ||
          msg.email.includes('quote.') ||
          msg.message.includes('Budget:')
        ))
      );
      console.log('📨 Non-quote messages for Messages tab:', nonQuoteMessages.length, nonQuoteMessages);
      
      // Fetch projects with error handling
      console.log('🏗️ Fetching projects...');
      let projectsData = [];
      try {
        const projectsRes = await fetchWithAuth('http://localhost:8000/projects');
        projectsData = projectsRes.ok ? await projectsRes.json() : [];
        console.log('🏗️ Projects received:', projectsData.length);
      } catch (error) {
        console.error('🏗️ Error fetching projects:', error.message);
        console.warn('🏗️ Projects endpoint unavailable - continuing without projects data');
      }
      
      // Fetch testimonials with error handling
      console.log('⭐ Fetching testimonials...');
      let testimonialsData = [];
      try {
        const testimonialsRes = await fetch('http://localhost:8000/testimonials'); // No auth needed for testimonials
        testimonialsData = testimonialsRes.ok ? await testimonialsRes.json() : [];
        console.log('⭐ Testimonials received:', testimonialsData.length);
      } catch (error) {
        console.error('⭐ Error fetching testimonials:', error.message);
        console.warn('⭐ Testimonials endpoint unavailable - continuing without testimonials data');
      }

      // Fetch services with error handling
      console.log('🔧 Fetching services...');
      let servicesData = [];
      try {
        const servicesRes = await fetch('http://localhost:8000/services'); // No auth needed for reading
        servicesData = servicesRes.ok ? await servicesRes.json() : [];
        console.log('🔧 Services received:', servicesData.length);
      } catch (error) {
        console.error('🔧 Error fetching services:', error.message);
        console.warn('🔧 Services endpoint unavailable - continuing without services data');
      }

      console.log('📊 Data loaded successfully:', { 
        messages: nonQuoteMessages.length + ' messages (quotes filtered out)', 
        quotes: quotesData.length + ' quotes', 
        projects: projectsData.length + ' projects',
        testimonials: testimonialsData.length + ' testimonials',
        services: servicesData.length + ' services'
      });

      // Check for new messages (only after first load) - but avoid recent quote submissions
      if (nonQuoteMessages.length > lastDataCheck.messages && lastDataCheck.messages > 0) {
        // Filter out very recent messages that might be quote fallbacks (within last 10 seconds)
        const now = new Date();
        const recentThreshold = new Date(now.getTime() - 10000); // 10 seconds ago
        
        const genuineNewMessages = nonQuoteMessages.filter(msg => {
          const msgDate = new Date(msg.created_at);
          return msgDate < recentThreshold || !msg.message?.includes('QUOTE REQUEST');
        });
        
        if (genuineNewMessages.length > lastDataCheck.messages) {
          const newCount = genuineNewMessages.length - lastDataCheck.messages;
          const latestMessage = genuineNewMessages[genuineNewMessages.length - 1];
          console.log('🔔 NEW GENUINE MESSAGE!', { newCount, from: latestMessage?.name });
          
          addNotification(
            'message', 
            '📧 New Contact Message!', 
            `From: ${latestMessage?.name || 'Someone'} - "${latestMessage?.subject || 'New inquiry'}"`,
            { count: newCount, messageData: latestMessage }
          );
        }
      }

      // Check for new quotes (only after first load)
      if (quotesData.length > lastDataCheck.quotes && lastDataCheck.quotes > 0) {
        const newCount = quotesData.length - lastDataCheck.quotes;
        const latestQuote = quotesData[quotesData.length - 1];
        
        // Extract phone number from message if it's a fallback quote
        let phoneNumber = latestQuote?.phone || 'Not provided';
        if (!phoneNumber || phoneNumber === 'Not provided') {
          // Try to extract phone from email (fallback format: phone@quote.request)
          if (latestQuote?.email && latestQuote.email.includes('@quote.request')) {
            phoneNumber = latestQuote.email.split('@')[0];
          }
          // Try to extract phone from message
          else if (latestQuote?.message) {
            const phoneMatch = latestQuote.message.match(/Phone:\s*([^\n]+)/);
            if (phoneMatch) {
              phoneNumber = phoneMatch[1].trim();
            }
          }
        }
        
        console.log('🔔 NEW QUOTE REQUEST!', { newCount, from: latestQuote?.name, phone: phoneNumber });
        
        // Only show notification for genuinely new quotes (avoid duplicates)
        if (newCount === 1) {
          addNotification(
            'quote', 
            '💰 New Quote Request!', 
            `From: ${latestQuote?.name || 'Someone'} - Phone: ${phoneNumber}`,
            { count: newCount, quoteData: latestQuote }
          );
        }
      }

      // Check for new testimonials (only after first load)
      if (testimonialsData.length > lastDataCheck.testimonials && lastDataCheck.testimonials > 0) {
        const newCount = testimonialsData.length - lastDataCheck.testimonials;
        
        // Only process if there's actually a new testimonial
        if (newCount > 0) {
          // Get the newest testimonials
          const newTestimonials = testimonialsData.slice(-newCount);
          
          // Show notification only for the most recent one to avoid spam
          const latestTestimonial = newTestimonials[newTestimonials.length - 1];
          
          if (latestTestimonial) {
            console.log('🔔 NEW REVIEW!', { 
              newCount, 
              from: latestTestimonial?.name, 
              rating: latestTestimonial?.rating,
              id: latestTestimonial?.id,
              timestamp: latestTestimonial?.created_at
            });
            
            // Create unique message to prevent duplicates
            const reviewMessage = newCount === 1 
              ? `${latestTestimonial?.rating || 5} stars from ${latestTestimonial?.name || 'Customer'}`
              : `${newCount} new reviews! Latest: ${latestTestimonial?.rating || 5} stars from ${latestTestimonial?.name || 'Customer'}`;
              
            addNotification(
              'testimonial', 
              '⭐ New Customer Review!', 
              reviewMessage,
              { count: newCount, testimonialData: latestTestimonial }
            );
          }
        }
      }

      // Update data
      setMessages(nonQuoteMessages); // Use filtered messages without quotes
      setQuotes(quotesData);
      setProjects(projectsData);
      setTestimonials(testimonialsData);
      setServices(servicesData);

      // Update last check counts and save to localStorage
      const newCounts = {
        messages: nonQuoteMessages.length, // Use filtered message count
        quotes: quotesData.length,
        testimonials: testimonialsData.length
      };
      setLastDataCheck(newCounts);
      localStorage.setItem('admin_lastDataCheck', JSON.stringify(newCounts));
      
      console.log('✅ Data fetch completed successfully!');
  };
  useEffect(() => {
    // Check if admin is logged in
    const initializeAuth = async () => {
      let token = localStorage.getItem('admin_token');
      
      if (!token) {
        console.log('❌ No admin token found, redirecting to login...');
        window.location.href = '/admin/login';
        return;
      }
      
      console.log('✅ Admin token found:', token.substring(0, 20) + '...');
      console.log('🚀 Starting admin dashboard initialization...');
      
      // Request notification permission
      if (Notification.permission === 'default') {
        Notification.requestPermission();
      }
      
      // Initial data fetch
      await fetchAll();
    };
    
    initializeAuth();
    
    // Set up polling every 15 seconds for new data (WhatsApp-like responsiveness)
    const interval = setInterval(() => {
      console.log('🔄 Checking for new messages...');
      fetchAll();
    }, 15000);

    // Close notifications when clicking outside
    const handleClickOutside = (event) => {
      if (showNotifications && !event.target.closest('.position-relative')) {
        setShowNotifications(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    
    return () => {
      clearInterval(interval);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showNotifications]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    await fetchWithAuth(`http://localhost:8000/projects/${id}`, { method: 'DELETE' });
    fetchAll();
  };

  const openEdit = async (p) => {
    try {
      const detailRes = await fetch(`http://localhost:8000/projects/${p.id}`);
      let detail = p;
      if (detailRes.ok) {
        detail = await detailRes.json();
      }
      const normMedia = (detail.media || []).map(m => ({
        ...m,
        url: m.url && m.url.startsWith('/') ? `http://localhost:8000${m.url}` : m.url
      }));
      setEditProject(detail);
      setEditForm({ id: detail.id, title: detail.title, description: detail.description, status: detail.status });
      setEditError('');
      setReplaceMedia(false);
      setExistingMedia(normMedia);
    } catch (e) {
      console.error('Failed to load project detail', e);
      // fallback to original p
      setEditProject(p);
      setExistingMedia(p.media || []);
    }
  };

  const closeEdit = () => {
    setEditProject(null);
    setEditForm(emptyProject);
    setEditError('');
    setEditLoading(false);
    setExistingMedia([]);
  };

  const handleEditChange = (e) => {
    setEditForm({ ...editForm, [e.target.name]: e.target.value });
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setEditLoading(true);
    setEditError('');
    const token = localStorage.getItem('admin_token');
    // Update project details
    const res = await fetch(`http://localhost:8000/projects/${editForm.id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ title: editForm.title, description: editForm.description, status: editForm.status })
    });
    // Upload new media if any
    const files = e.target.media && e.target.media.files;
    if (files && files.length > 0) {
      // Delete existing media if replace option is checked
      if (replaceMedia) {
        await fetch(`http://localhost:8000/projects/${editForm.id}/media`, {
          method: 'DELETE',
          headers: { 'Authorization': 'Bearer ' + token }
        });
      }
      
      for (let file of files) {
        const fd = new FormData();
        fd.append('media_type', file.type.startsWith('video') ? 'video' : 'image');
        fd.append('file', file);
        await fetch(`http://localhost:8000/projects/${editForm.id}/media`, {
          method: 'POST',
          headers: { 'Authorization': 'Bearer ' + token },
          body: fd
        });
      }
    }
    if (res.ok) {
      closeEdit();
      fetchAll();
    } else {
      setEditError('Failed to update project');
    }
    setEditLoading(false);
  };

  // Service management functions
  const handleServiceSubmit = async (e) => {
    e.preventDefault();
    setServiceLoading(true);
    setServiceError('');

    try {
      const method = editingService ? 'PUT' : 'POST';
      const url = editingService 
        ? `http://localhost:8000/services/${editingService}` 
        : 'http://localhost:8000/services';

      const res = await fetchWithAuth(url, {
        method,
        body: JSON.stringify(serviceForm)
      });

      if (res.ok) {
        setServiceForm({
          title: '',
          description: '',
          svg_icon: '',
          is_active: 'active',
          display_order: 1
        });
        setEditingService(null);
        fetchAll();
      } else {
        setServiceError('Failed to save service');
      }
    } catch (error) {
      setServiceError('Error: ' + error.message);
    }
    setServiceLoading(false);
  };

  const editService = (service) => {
    setServiceForm({
      title: service.title,
      description: service.description,
      svg_icon: service.svg_icon || '',
      is_active: service.is_active,
      display_order: service.display_order
    });
    setEditingService(service.id);
  };

  const deleteService = async (id) => {
    if (!confirm('Delete this service?')) return;
    
    try {
      const res = await fetchWithAuth(`http://localhost:8000/services/${id}`, {
        method: 'DELETE'
      });
      
      if (res.ok) {
        fetchAll();
      } else {
        alert('Failed to delete service');
      }
    } catch (error) {
      alert('Error deleting service: ' + error.message);
    }
  };

  const cancelServiceEdit = () => {
    setServiceForm({
      title: '',
      description: '',
      svg_icon: '',
      is_active: 'active',
      display_order: 1
    });
    setEditingService(null);
    setServiceError('');
  };

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_lastDataCheck'); // Clear notification counts on logout
    window.location.reload();
  };

  const tokenHeader = () => ({ 'Authorization': 'Bearer ' + localStorage.getItem('admin_token') });
  const handleDeleteMedia = async (mediaId) => {
    if (!window.confirm('Delete this media item?')) return;
    console.log('🗑️ Deleting media', { project: editForm.id, mediaId, existingIds: existingMedia.map(m=>m.id) });
    // Pre-fetch project to ensure media list & confirm endpoint availability
    try {
      const pre = await fetch(`http://localhost:8000/projects/${editForm.id}`);
      if (pre.ok) {
        const pdata = await pre.json();
        const mediaIds = (pdata.media || []).map(m=>m.id);
        console.log('📥 Prefetch project media ids before delete:', mediaIds);
        if (!mediaIds.includes(mediaId)) {
          alert('Media already removed or ID mismatch – refreshing list.');
          setExistingMedia(mediaIds.map(id => pdata.media.find(m=>m.id===id)).map(m => ({ ...m, url: m.url && m.url.startsWith('/') ? `http://localhost:8000${m.url}` : m.url })));
          return;
        }
      } else {
        console.warn('⚠️ Prefetch project failed status', pre.status);
      }
    } catch (e) {
      console.warn('⚠️ Prefetch project exception', e);
    }
    // Optimistic UI
    setExistingMedia(prev => prev.map(m => m.id === mediaId ? { ...m, _deleting: true } : m));
    try {
      const res = await fetch(`http://localhost:8000/projects/${editForm.id}/media/${mediaId}`, { method: 'DELETE', headers: tokenHeader() });
      if (!res.ok) {
        let bodyText = '';
        try { bodyText = await res.text(); } catch {}
        console.error('❌ Delete failed', res.status, bodyText);
        if (res.status === 404) {
          if (bodyText.includes('Not Found')) {
            alert('Delete endpoint 404 Not Found. Backend may not have updated route or container needs rebuild.');
          } else {
            alert('Media not found (maybe already deleted). Refreshing list.');
          }
        } else {
          alert('Delete failed: ' + res.status);
        }
        setExistingMedia(prev => prev.map(m => ({ ...m, _deleting: false })));
        return;
      }
      console.log('✅ Delete success, refreshing project');
      const ref = await fetch(`http://localhost:8000/projects/${editForm.id}`);
      if (ref.ok) {
        const data = await ref.json();
        setExistingMedia((data.media || []).map(m => ({ ...m, url: m.url && m.url.startsWith('/') ? `http://localhost:8000${m.url}` : m.url })));
      } else {
        // Fallback remove
        setExistingMedia(prev => prev.filter(m => m.id !== mediaId));
      }
    } catch (e) {
      console.error('❌ Delete exception', e);
      alert('Delete error: ' + e.message);
      setExistingMedia(prev => prev.map(m => ({ ...m, _deleting: false })));
    }
  };
  const handleReplaceMedia = async (mediaId, file) => {
    if (!file) return;
    console.log('♻️ Replacing media', { project: editForm.id, mediaId, file: file.name, existingIds: existingMedia.map(m=>m.id) });
    // Prefetch like delete to confirm existence
    try {
      const pre = await fetch(`http://localhost:8000/projects/${editForm.id}`);
      if (pre.ok) {
        const pdata = await pre.json();
        const mediaIds = (pdata.media || []).map(m=>m.id);
        if (!mediaIds.includes(mediaId)) {
          alert('Media already missing – cannot replace. Refreshing.');
          setExistingMedia((pdata.media||[]).map(m=>({ ...m, url: m.url && m.url.startsWith('/') ? `http://localhost:8000${m.url}` : m.url })));
          return;
        }
      }
    } catch {}
    setExistingMedia(prev => prev.map(m => m.id === mediaId ? { ...m, _replacing: true } : m));
    try {
      const delRes = await fetch(`http://localhost:8000/projects/${editForm.id}/media/${mediaId}`, { method: 'DELETE', headers: tokenHeader() });
      if (!delRes.ok) {
        let bodyText = '';
        try { bodyText = await delRes.text(); } catch {}
        console.error('❌ Replace delete step failed', delRes.status, bodyText);
        alert('Replace failed (delete step): ' + delRes.status);
        setExistingMedia(prev => prev.map(m => ({ ...m, _replacing: false })));
        return;
      }
      const fd = new FormData();
      fd.append('media_type', file.type.startsWith('video') ? 'video' : 'image');
      fd.append('file', file);
      const upRes = await fetch(`http://localhost:8000/projects/${editForm.id}/media`, { method: 'POST', headers: tokenHeader(), body: fd });
      if (!upRes.ok) {
        console.error('❌ Upload after replace failed', upRes.status);
        alert('Upload failed: ' + upRes.status);
        setExistingMedia(prev => prev.map(m => ({ ...m, _replacing: false })));
        return;
      }
      console.log('✅ Replace upload success, refreshing project');
      const ref = await fetch(`http://localhost:8000/projects/${editForm.id}`);
      if (ref.ok) {
        const data = await ref.json();
        setExistingMedia((data.media || []).map(m => ({ ...m, url: m.url && m.url.startsWith('/') ? `http://localhost:8000${m.url}` : m.url })));
      }
    } catch (e) {
      console.error('❌ Replace exception', e);
      alert('Replace error: ' + e.message);
      setExistingMedia(prev => prev.map(m => ({ ...m, _replacing: false })));
    }
  };

  // Helper to build safe media src (avoid using API delete endpoints as file paths)
  const buildMediaSrc = (rawUrl) => {
    if (!rawUrl) return '';
    // Already absolute
    if (rawUrl.startsWith('http://') || rawUrl.startsWith('https://')) return rawUrl;
    // Correct static path pattern
    if (rawUrl.startsWith('/media/')) return `http://localhost:8000${rawUrl}`;
    // Detected probable API route (e.g., /projects/5/media/2) – cannot display file
    if (/^\/projects\/\d+\/media\/\d+/.test(rawUrl)) {
      console.warn('⚠️ Media URL looks like an API endpoint, not a file path. Re-upload media to fix.', rawUrl);
      return '';
    }
    // Fallback: prefix and hope it's correct
    return `http://localhost:8000${rawUrl}`;
  };

  return (
    <div style={{background: 'linear-gradient(135deg, #f8fafc 0%, #e0eafc 100%)', minHeight: '100vh'}}>
      {/* Global Chat Listener for notifications even when Chat tab not active */}
      <AdminChatListener
        adminId="admin1_listener"
        // Suppress notifications only for the currently open chat session when Chat tab is active
        suppressSessionId={tab === 'chat' ? activeChatSessionId : null}
        onNewChatEvent={({ type, sessionId, from, message, timestamp }) => {
          console.log('[Dashboard] ChatListener event', { type, sessionId, from, message, timestamp, activeChatSessionId });
          if (type === 'new_chat') {
            addNotification(
              'chat',
              '💬 New Live Chat Started',
              `${from} started a chat (Session ${sessionId.slice(0,6)}...)`,
              { sessionId, from, timestamp }
            );
            // initialize unread count as 0 (no messages yet) unless away
            setChatUnreadCounts(prev => ({ ...prev, [sessionId]: 0 }));
          } else if (type === 'new_message') {
            // Increase unread only if not currently active/open
            setChatUnreadCounts(prev => {
              if (tab === 'chat' && activeChatSessionId === sessionId) return prev; // active chat -> no unread increment
              const current = prev[sessionId] || 0;
              return { ...prev, [sessionId]: current + 1 };
            });
            addNotification(
              'chat',
              '💬 New Chat Message',
              `${from}: ${message?.slice(0,80)}`,
              { sessionId, from, message, timestamp }
            );
          }
        }}
      />
      <AdminNavbar onLogout={logout} dashboard />
      
      <div className="container-fluid p-4">
        {/* Header with Notification Bell */}
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h2 className="mb-0">Admin Dashboard</h2>
          
          <div className="d-flex gap-2">
        {/* Manual Refresh Button */}
        <button 
          className="btn btn-outline-success" 
          onClick={() => {
            console.log('🔄 Manual refresh requested');
            fetchAll();
          }}
          title="Check for new messages now"
        >
          <i className="bi bi-arrow-clockwise"></i>
        </button>





        <div className="position-relative">
          <button 
            className={`btn btn-outline-primary position-relative ${
              notifications.filter(n => !n.read).length > 0 ? 'notification-bell-shake' : ''
            }`}
            onClick={() => setShowNotifications(!showNotifications)}
          >
            <i className="bi bi-bell"></i>
            {notifications.filter(n => !n.read).length > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
                {notifications.filter(n => !n.read).length}
              </span>
            )}
          </button>
          
          {showNotifications && (
            <div 
              className="position-absolute bg-white border rounded shadow-lg p-0" 
              style={{ 
                top: '100%', 
                right: '0', 
                width: '350px', 
                maxHeight: '400px', 
                overflowY: 'auto',
                zIndex: 1050,
                marginTop: '5px'
              }}
            >
            <div className="d-flex justify-content-between align-items-center p-3 border-bottom">
              <h6 className="mb-0">Notifications</h6>
              {notifications.length > 0 && (
                <button 
                  className="btn btn-sm btn-outline-secondary"
                  onClick={clearAllNotifications}
                >
                  Clear All
                </button>
              )}
            </div>
            
            {notifications.length === 0 ? (
              <div className="p-3 text-center text-muted">
                <i className="bi bi-bell-slash fs-3 d-block mb-2"></i>
                No notifications
              </div>
            ) : (
              notifications.map(notification => (
                <div 
                  key={notification.id}
                  className={`p-3 border-bottom notification-item ${!notification.read ? 'bg-light' : ''}`}
                  onClick={() => handleNotificationClick(notification)}
                  style={{ cursor: 'pointer' }}
                >
                  <div className="d-flex">
                    <div className="me-3">
                      {notification.type === 'chat' && <i className="bi bi-chat-dots-fill text-primary"></i>}
                      {notification.type === 'message' && <i className="bi bi-envelope-fill text-success"></i>}
                      {notification.type === 'quote' && <i className="bi bi-file-earmark-text-fill text-info"></i>}
                      {notification.type === 'testimonial' && <i className="bi bi-star-fill text-warning"></i>}
                    </div>
                    <div className="flex-grow-1">
                      <div className="fw-semibold">{notification.title}</div>
                      <div className="small text-muted">{notification.message}</div>
                      <div className="small text-muted">
                        {notification.timestamp.toLocaleTimeString()}
                      </div>
                    </div>
                    {!notification.read && (
                      <div className="ms-2">
                        <span className="badge bg-primary rounded-pill">New</span>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
            </div>
          )}
        </div>
          </div>
        </div>
        {/* Stats Row */}
        <div className="d-flex flex-wrap mb-4" style={{gap: '1rem'}}>
          <div 
            style={{...statCardStyle,transition:'transform .2s,box-shadow .2s',cursor:'pointer'}} 
            className="p-4 text-center stat-card"
            onClick={() => setTab('projects')}
          >
            <div className="fs-3 fw-bold text-primary">{projects.length}</div>
            <div className="fw-semibold">Projects</div>
          </div>
          <div 
            style={{...statCardStyle,transition:'transform .2s,box-shadow .2s',cursor:'pointer'}} 
            className="p-4 text-center stat-card"
            onClick={() => setTab('messages')}
          >
            <div className="fs-3 fw-bold text-success">{messages.length}</div>
            <div className="fw-semibold">Messages</div>
          </div>
          <div 
            style={{...statCardStyle,transition:'transform .2s,box-shadow .2s',cursor:'pointer'}} 
            className="p-4 text-center stat-card"
            onClick={() => setTab('quotes')}
          >
            <div className="fs-3 fw-bold text-info">{quotes.length}</div>
            <div className="fw-semibold">Quotes</div>
          </div>
          <div 
            style={{...statCardStyle,transition:'transform .2s,box-shadow .2s',cursor:'pointer'}} 
            className="p-4 text-center stat-card"
            onClick={() => setTab('testimonials')}
          >
            <div className="fs-3 fw-bold text-warning">{testimonials.length}</div>
            <div className="fw-semibold">Reviews</div>
          </div>
        </div>

        <ul className="nav nav-tabs mb-4 bg-white rounded-3 shadow-sm px-2" style={{overflowX:'auto'}}>
        <li className="nav-item"><button className={`nav-link${tab==='messages'?' active':''}`} onClick={()=>setTab('messages')}>Messages</button></li>
        <li className="nav-item"><button className={`nav-link${tab==='quotes'?' active':''}`} onClick={()=>setTab('quotes')}>Quotes</button></li>
        <li className="nav-item"><button className={`nav-link${tab==='chat'?' active':''}`} onClick={()=>setTab('chat')}>
          Live Chat {Object.values(chatUnreadCounts).reduce((a,b)=>a+b,0) > 0 && (
            <span className="badge bg-danger ms-1">{Object.values(chatUnreadCounts).reduce((a,b)=>a+b,0)}</span>
          )}
        </button></li>
        <li className="nav-item"><button className={`nav-link${tab==='projects'?' active':''}`} onClick={()=>setTab('projects')}>Projects</button></li>
        <li className="nav-item"><button className={`nav-link${tab==='services'?' active':''}`} onClick={()=>setTab('services')}>Services</button></li>
        <li className="nav-item"><button className={`nav-link${tab==='testimonials'?' active':''}`} onClick={()=>setTab('testimonials')}>Testimonials</button></li>
  <li className="nav-item"><button className={`nav-link${tab==='faq'?' active':''}`} onClick={()=>setTab('faq')}>FAQs</button></li>
  </ul>
      {tab==='messages' && (
        <div>
          <h4>User Messages</h4>
          {messages.length === 0 ? (
            <div className="alert alert-info">No messages yet.</div>
          ) : (
            <ul className="list-group">
              {messages.map(m => (
                <li className="list-group-item" key={m.id}>
                  <div className="d-flex justify-content-between align-items-start">
                    <div className="flex-grow-1">
                      <strong>{m.name}</strong> <span className="text-muted">({m.email})</span>
                      <div className="mt-2">{m.message}</div>
                      
                      {/* Location Information */}
                      {(m.location_name || (m.location_latitude && m.location_longitude)) && (
                        <div className="mt-3 p-3 bg-light rounded">
                          <h6 className="mb-2 text-primary">
                            <i className="bi bi-geo-alt-fill me-2"></i>
                            Project Location
                          </h6>
                          {m.location_name && (
                            <div className="mb-1">
                              <strong>Address:</strong> {m.location_name}
                            </div>
                          )}
                          {m.location_latitude && m.location_longitude && (
                            <div className="mb-2">
                              <strong>Coordinates:</strong> {m.location_latitude.toFixed(6)}, {m.location_longitude.toFixed(6)}
                              <a 
                                href={`https://www.google.com/maps?q=${m.location_latitude},${m.location_longitude}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="btn btn-sm btn-outline-primary ms-2"
                                title="View on Google Maps"
                              >
                                <i className="bi bi-map"></i> View on Map
                              </a>
                            </div>
                          )}
                        </div>
                      )}
                      
                      <div className="text-muted small mt-2">
                        <i className="bi bi-clock me-1"></i>
                        {new Date(m.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {tab==='quotes' && (
        <div>
          <h4>Quote Requests</h4>
          {quotes.length === 0 ? (
            <div className="alert alert-info">No quote requests yet.</div>
          ) : (
            <ul className="list-group">
              {quotes.map(q => (
                <li className="list-group-item" key={q.id}>
                  <strong>{q.name}</strong> ({q.email})<br/>
                  <div className="text-muted">
                    <pre style={{fontSize: '0.9em', whiteSpace: 'pre-wrap', margin: 0}}>
                      {q.message}
                    </pre>
                  </div>
                  <div className="text-muted small mt-2">{new Date(q.created_at).toLocaleString()}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
      {tab==='chat' && (
        <div>
          <h4>Live Chat Management</h4>
          <div className="alert alert-info">
            <strong>Live Chat System</strong><br/>
            Manage real-time conversations with website visitors. Users can start chat sessions by providing their name, email, and phone number.
          </div>
          <div className="card">
            <div className="card-header bg-primary text-white d-flex justify-content-between align-items-center">
              <h5 className="card-title mb-0">Chat Sessions</h5>
              <button className="btn btn-sm btn-light" onClick={()=>fetchAll()}>Refresh</button>
            </div>
            <div className="card-body" style={{padding:0}}>
              <AdminChat
                adminUser={{id: 'admin1', name: 'Admin'}}
                externalActiveSessionId={pendingOpenChatSessionId}
                externalUnreadCounts={chatUnreadCounts}
                onActiveSessionChange={(sessionId) => {
                  setActiveChatSessionId(sessionId);
                  if (sessionId) {
                    setChatUnreadCounts(prev => ({ ...prev, [sessionId]: 0 }));
                  }
                  if (sessionId && pendingOpenChatSessionId === sessionId) {
                    setPendingOpenChatSessionId(null); // clear after applying
                  }
                  console.log('🟢 Active chat session changed:', sessionId);
                }}
              />
            </div>
          </div>
        </div>
      )}
      {tab==='projects' && (
        <div>
          <h4>Projects</h4>
          <ProjectForm onSuccess={fetchAll} />
          {projects.length === 0 ? (
            <div className="alert alert-info">No projects yet. Use the form above to add your first project.</div>
          ) : (
            <ul className="list-group">
              {projects.map(p => (
                <li className="list-group-item" key={p.id}>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <strong>{p.title}</strong> <span className="badge bg-info">{p.status}</span><br/>
                      {p.description}
                      <div className="text-muted small">{new Date(p.created_at).toLocaleString()}</div>
                      {p.media && p.media.length > 0 && (
                        <div className="mt-2">
                          {p.media.map(m => {
                            const safeSrc = buildMediaSrc(m.url);
                            if (!safeSrc) {
                              return (
                                <span key={m.id} className="badge bg-warning text-dark me-2" title="Invalid media URL – re-upload">Missing File</span>
                              );
                            }
                            return m.media_type === 'image' ? (
                              <img key={m.id} src={safeSrc} alt="media" style={{maxWidth:100, maxHeight:60, marginRight:8, objectFit:'cover'}} />
                            ) : (
                              <video key={m.id} src={safeSrc} controls style={{maxWidth:100, maxHeight:60, marginRight:8}} />
                            );
                          })}
                        </div>
                      )}
                    </div>
                    <div className="d-flex flex-column gap-2 ms-3">
                      <button className="btn btn-sm btn-outline-primary" onClick={()=>openEdit(p)}>Edit</button>
                      <button className="btn btn-sm btn-outline-danger" onClick={()=>handleDelete(p.id)}>Delete</button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
          {/* Edit Modal */}
          {editProject && (
            <div className="modal fade show" style={{display:'block',background:'#0008'}} tabIndex="-1">
              <div className="modal-dialog">
                <div className="modal-content">
                  <form onSubmit={handleEditSubmit}>
                    <div className="modal-header">
                      <h5 className="modal-title">Edit Project</h5>
                      <button type="button" className="btn-close" onClick={closeEdit}></button>
                    </div>
                    <div className="modal-body">
                      {editError && <div className="alert alert-danger">{editError}</div>}
                      <div className="mb-2">
                        <label className="form-label">Title</label>
                        <input className="form-control" name="title" value={editForm.title} onChange={handleEditChange} required />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Description</label>
                        <textarea className="form-control" name="description" value={editForm.description} onChange={handleEditChange} />
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Status</label>
                        <select className="form-select" name="status" value={editForm.status} onChange={handleEditChange}>
                          <option value="in_progress">In Progress</option>
                          <option value="completed">Completed</option>
                          <option value="for_sale">For Sale</option>
                        </select>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Add Images/Videos (optional)</label>
                        <input className="form-control" name="media" type="file" accept="image/*,video/*" multiple />
                        <div className="form-text">Uploading new files will add them to this project.</div>
                      </div>
                      <div className="mb-2">
                        <label className="form-label">Replace Existing Media?</label>
                        <div className="form-check">
                          <input className="form-check-input" type="checkbox" id="replaceMediaChk" checked={replaceMedia} onChange={e=>setReplaceMedia(e.target.checked)} />
                          <label className="form-check-label" htmlFor="replaceMediaChk">If checked, existing images/videos will be deleted before uploading new ones.</label>
                        </div>
                      </div>

                      {existingMedia.length > 0 && (
                        <div className="mb-3">
                          <label className="form-label">Existing Media</label>
                          <div className="row g-3">
                            {existingMedia.map(m => (
                              <div className="col-6" key={m.id}>
                                <div className="border rounded p-2 position-relative">
                                  {(() => {
                                    const safeSrc = buildMediaSrc(m.url);
                                    if (!safeSrc) {
                                      return <div className="alert alert-warning p-2 mb-2">Missing file reference<br/><small>Re-upload required</small></div>;
                                    }
                                    return m.media_type === 'video' ? (
                                      <video src={safeSrc} style={{width:'100%', borderRadius:4}} controls />
                                    ) : (
                                      <img src={safeSrc} alt="media" style={{width:'100%', borderRadius:4, objectFit:'cover', maxHeight:150}} />
                                    );
                                  })()}
                                  <div className="d-flex mt-2 gap-2">
                                    <button type="button" className="btn btn-sm btn-danger" onClick={()=>handleDeleteMedia(m.id)}>Delete</button>
                                    <label className="btn btn-sm btn-outline-secondary mb-0">
                                      Replace
                                      <input type="file" hidden accept="image/*,video/*" onChange={e=>{ if(e.target.files[0]) handleReplaceMedia(m.id,e.target.files[0]); }} />
                                    </label>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="modal-footer">
                      <button type="button" className="btn btn-secondary" onClick={closeEdit}>Cancel</button>
                      <button type="submit" className="btn btn-primary" disabled={editLoading}>{editLoading ? 'Saving...' : 'Save Changes'}</button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
      {tab==='faq' && (
        <AdminFAQ />
      )}
      {tab==='testimonials' && (
        <div>
          <h4>Testimonials</h4>
          {testimonials.length === 0 ? (
            <div className="alert alert-info">No testimonials yet.</div>
          ) : (
            <ul className="list-group">
              {testimonials.map(t => (
                <li className="list-group-item" key={t.id}>
                  <strong>{t.name}</strong> <span className="badge bg-warning text-dark">{t.rating}★</span><br/>
                  {t.review}
                  {t.photo && <img src={`http://localhost:8000${t.photo}`} alt="testimonial" className="rounded-circle ms-2" style={{width:40, height:40, objectFit:'cover'}} />}
                  <div className="text-muted small">{new Date(t.created_at).toLocaleString()}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {tab==='services' && (
        <div>
          <div className="d-flex justify-content-between align-items-center mb-4">
            <h4>Services Management</h4>
          </div>

          {/* Service Form */}
          <div className="card mb-4">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-plus-circle me-2"></i>
                {editingService ? 'Edit Service' : 'Add New Service'}
              </h5>
            </div>
            <div className="card-body">
              <form onSubmit={handleServiceSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Service Title *</label>
                    <input
                      type="text"
                      className="form-control"
                      value={serviceForm.title}
                      onChange={(e) => setServiceForm({...serviceForm, title: e.target.value})}
                      required
                      placeholder="e.g., Residential Construction"
                    />
                  </div>
                  
                  <div className="col-md-3">
                    <label className="form-label">Status</label>
                    <select
                      className="form-select"
                      value={serviceForm.is_active}
                      onChange={(e) => setServiceForm({...serviceForm, is_active: e.target.value})}
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>

                  <div className="col-md-3">
                    <label className="form-label">Display Order</label>
                    <input
                      type="number"
                      min="1"
                      className="form-control"
                      value={serviceForm.display_order}
                      onChange={(e) => setServiceForm({...serviceForm, display_order: parseInt(e.target.value) || 1})}
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Description *</label>
                    <textarea
                      className="form-control"
                      rows="3"
                      value={serviceForm.description}
                      onChange={(e) => setServiceForm({...serviceForm, description: e.target.value})}
                      required
                      placeholder="Describe the service in detail..."
                    />
                  </div>

                  <div className="col-12">
                    <label className="form-label">Service Icon</label>
                    <select
                      className="form-select"
                      value={serviceForm.svg_icon}
                      onChange={(e) => setServiceForm({...serviceForm, svg_icon: e.target.value})}
                    >
                      <option value="">-- Select Icon --</option>
                      <option value="house-door">🏠 House/Residential</option>
                      <option value="building">🏢 Commercial Building</option>
                      <option value="hammer">🔨 Renovation/Construction</option>
                      <option value="bricks">🧱 Masonry/Brickwork</option>
                      <option value="lightning">⚡ Electrical Work</option>
                      <option value="droplet">💧 Plumbing</option>
                      <option value="tools">🔧 General Tools</option>
                      <option value="wrench">🔩 Maintenance</option>
                      <option value="palette">🎨 Interior Design</option>
                      <option value="gear">⚙️ Mechanical Services</option>
                    </select>
                    
                    {/* Icon Preview */}
                    {serviceForm.svg_icon && (
                      <div className="mt-2 p-3 border rounded bg-light d-flex align-items-center">
                        <div 
                          className="text-primary me-3 d-flex align-items-center justify-content-center"
                          style={{ 
                            width: '48px', 
                            height: '48px',
                            minWidth: '48px',
                            minHeight: '48px'
                          }}
                          dangerouslySetInnerHTML={{ 
                            __html: serviceForm.svg_icon && serviceIcons[serviceForm.svg_icon] 
                              ? serviceIcons[serviceForm.svg_icon].svg.replace('width="64"', 'width="40"').replace('height="64"', 'height="40"')
                              : '<svg width="40" height="40" fill="currentColor"><circle cx="20" cy="20" r="15" fill="#ccc"/><text x="20" y="25" text-anchor="middle" font-size="20">?</text></svg>' 
                          }}
                        />
                        <div>
                          <div className="fw-medium text-dark">
                            {serviceForm.svg_icon && serviceIcons[serviceForm.svg_icon] 
                              ? serviceIcons[serviceForm.svg_icon].name 
                              : 'Unknown Icon'}
                          </div>
                          <small className="text-muted">Selected: {serviceForm.svg_icon}</small>
                        </div>
                      </div>
                    )}
                  </div>

                  {serviceError && (
                    <div className="col-12">
                      <div className="alert alert-danger">{serviceError}</div>
                    </div>
                  )}

                  <div className="col-12">
                    <div className="d-flex gap-2">
                      <button
                        type="submit"
                        className="btn btn-primary"
                        disabled={serviceLoading}
                      >
                        <i className={`bi bi-${serviceLoading ? 'hourglass-split' : 'check-circle'} me-1`}></i>
                        {serviceLoading ? 'Saving...' : editingService ? 'Update Service' : 'Add Service'}
                      </button>
                      
                      {editingService && (
                        <button
                          type="button"
                          className="btn btn-secondary"
                          onClick={cancelServiceEdit}
                        >
                          <i className="bi bi-x-circle me-1"></i>
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>

          {/* Services List */}
          <div className="card">
            <div className="card-header">
              <h5 className="mb-0">
                <i className="bi bi-list-ul me-2"></i>
                Existing Services ({services.length})
              </h5>
            </div>
            <div className="card-body">
              {services.length === 0 ? (
                <div className="text-center text-muted py-4">
                  <i className="bi bi-inbox display-4 mb-3"></i>
                  <div>No services created yet. Add your first service above!</div>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover">
                    <thead>
                      <tr>
                        <th>Icon</th>
                        <th>Title</th>
                        <th>Description</th>
                        <th>Status</th>
                        <th>Order</th>
                        <th>Created</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {services.map(service => (
                        <tr key={service.id}>
                          <td>
                            {service.svg_icon && serviceIcons[service.svg_icon] ? (
                              <div 
                                className="text-primary d-flex align-items-center justify-content-center"
                                style={{ width: '32px', height: '32px' }}
                                dangerouslySetInnerHTML={{ 
                                  __html: serviceIcons[service.svg_icon].svg.replace('width="64"', 'width="24"').replace('height="64"', 'height="24"')
                                }}
                              />
                            ) : (
                              <div className="text-muted d-flex align-items-center justify-content-center" style={{ width: '32px', height: '32px' }}>
                                <i className="bi bi-image fs-5"></i>
                              </div>
                            )}
                          </td>
                          <td>
                            <strong>{service.title}</strong>
                          </td>
                          <td>
                            <div style={{ maxWidth: '200px' }}>
                              {service.description.length > 100 
                                ? service.description.substring(0, 100) + '...' 
                                : service.description}
                            </div>
                          </td>
                          <td>
                            <span className={`badge ${service.is_active === 'active' ? 'bg-success' : 'bg-secondary'}`}>
                              {service.is_active}
                            </span>
                          </td>
                          <td>#{service.display_order}</td>
                          <td>
                            <small className="text-muted">
                              {new Date(service.created_at).toLocaleDateString()}
                            </small>
                          </td>
                          <td>
                            <div className="d-flex gap-1">
                              <button
                                className="btn btn-sm btn-outline-primary"
                                onClick={() => editService(service)}
                                title="Edit Service"
                              >
                                <i className="bi bi-pencil"></i>
                              </button>
                              <button
                                className="btn btn-sm btn-outline-danger"
                                onClick={() => deleteService(service.id)}
                                title="Delete Service"
                              >
                                <i className="bi bi-trash"></i>
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      
      {/* Notification Styles */}
      <style>{`
        .notification-item:hover {
          background-color: #f8f9fa !important;
        }
        
        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 20px rgba(0,0,0,0.12);
        }
        
        .dropdown-menu.show {
          display: block;
        }
        
        .notification-bell-shake {
          animation: bellShake 0.5s ease-in-out infinite;
        }
        
        @keyframes bellShake {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(10deg); }
          75% { transform: rotate(-10deg); }
        }
        
        .card.project-card {
          transition: box-shadow .2s, transform .2s;
        }
        .card.project-card:hover {
          box-shadow: 0 8px 32px #00c6ff22, 0 2px 12px #0001;
          transform: translateY(-4px) scale(1.02);
        }
      `}</style>
      </div>
    </div>
  );
};

export default AdminDashboard;
