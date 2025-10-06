import { Link } from 'react-router-dom';
import './Home.css';

const Home = () => {
  const services = [
    {
      title: 'Job Portal',
      description: 'Find local employment opportunities in your panchayat',
      icon: '💼',
      link: '/jobs',
      color: '#0b5ed7'
    },
    {
      title: 'File Complaint',
      description: 'Report issues related to roads, waste, water, and more',
      icon: '📝',
      link: '/complaints',
      color: '#dc3545'
    },
    {
      title: 'Building Permit',
      description: 'Apply for building permits and track application status',
      icon: '🏗️',
      link: '/building-permit',
      color: '#198754'
    },
    {
      title: 'Waste Management',
      description: 'Schedule waste pickups and view bin locations',
      icon: '♻️',
      link: '/waste',
      color: '#20c997'
    },
    {
      title: 'Weather Alerts',
      description: 'Get real-time weather updates and disaster alerts',
      icon: '🌦️',
      link: '/weather',
      color: '#fd7e14'
    },
    {
      title: 'Panchayat Info',
      description: 'View ward details, contact information, and office hours',
      icon: '📍',
      link: '#',
      color: '#6f42c1'
    }
  ];

  return (
    <div className="page-container">
      <div className="hero-section">
        <h1 className="hero-title">Welcome to GramConnect</h1>
        <p className="hero-subtitle">
          Your one-stop portal for all panchayat services and citizen engagement
        </p>
      </div>

      <div className="services-grid">
        {services.map((service, index) => (
          <Link
            key={index}
            to={service.link}
            className="service-card"
            style={{ '--card-color': service.color }}
          >
            <div className="service-icon">{service.icon}</div>
            <h3 className="service-title">{service.title}</h3>
            <p className="service-description">{service.description}</p>
            <div className="service-arrow">→</div>
          </Link>
        ))}
      </div>

      <div className="info-section">
        <div className="info-card">
          <h3>📞 Emergency Contacts</h3>
          <div className="contact-list">
            <div className="contact-item">
              <strong>Panchayat Office:</strong> 0471-2345678
            </div>
            <div className="contact-item">
              <strong>Police:</strong> 100
            </div>
            <div className="contact-item">
              <strong>Ambulance:</strong> 108
            </div>
            <div className="contact-item">
              <strong>Fire:</strong> 101
            </div>
          </div>
        </div>

        <div className="info-card">
          <h3>🕐 Office Hours</h3>
          <div className="office-hours">
            <div><strong>Monday - Friday:</strong> 9:00 AM - 5:00 PM</div>
            <div><strong>Saturday:</strong> 9:00 AM - 1:00 PM</div>
            <div><strong>Sunday:</strong> Closed</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
