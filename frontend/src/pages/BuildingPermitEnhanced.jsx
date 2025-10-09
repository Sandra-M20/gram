import { useState, useEffect } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

const BuildingPermit = () => {
  const [permits, setPermits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  
  const [formData, setFormData] = useState({
    // Applicant Details
    applicantName: '',
    applicantPhone: '',
    applicantEmail: '',
    applicantAddress: '',
    
    // Property Details
    propertyAddress: '',
    ward: '',
    surveyNumber: '',
    plotArea: '',
    buildingType: 'Residential',
    
    // Construction Details
    proposedArea: '',
    floors: '',
    estimatedCost: '',
    startDate: '',
    completionDate: '',
    
    // Architect Details
    architectName: '',
    architectLicense: '',
    architectContact: '',
    
    // Documents
    buildingPlan: null,
    sitePlan: null,
    ownershipProof: null,
    
    // Previews
    buildingPlanPreview: null,
    sitePlanPreview: null,
    ownershipProofPreview: null
  });

  useEffect(() => {
    fetchPermits();
  }, []);

  const fetchPermits = async () => {
    try {
      const { data } = await api.get('/building-permits');
      setPermits(data);
    } catch (error) {
      toast.error('Failed to load permits');
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e, fieldName) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please select a PDF file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error('File size should be less than 10MB');
      return;
    }

    setFormData(prev => ({
      ...prev,
      [fieldName]: file,
      [`${fieldName}Preview`]: file.name
    }));
  };

  const uploadPDFToCloudinary = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('upload_preset', 'gramconnect'); // Create this in Cloudinary
    formData.append('resource_type', 'raw'); // For PDF files
    
    try {
      const response = await fetch(
        `https://api.cloudinary.com/v1_1/YOUR_CLOUD_NAME/raw/upload`,
        {
          method: 'POST',
          body: formData
        }
      );
      const data = await response.json();
      return data.secure_url;
    } catch (error) {
      console.error('Cloudinary upload error:', error);
      throw error;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      // Upload documents to Cloudinary
      let buildingPlanUrl = null;
      let sitePlanUrl = null;
      let ownershipProofUrl = null;

      if (formData.buildingPlan) {
        toast.info('Uploading building plan...');
        buildingPlanUrl = await uploadPDFToCloudinary(formData.buildingPlan);
      }

      if (formData.sitePlan) {
        toast.info('Uploading site plan...');
        sitePlanUrl = await uploadPDFToCloudinary(formData.sitePlan);
      }

      if (formData.ownershipProof) {
        toast.info('Uploading ownership proof...');
        ownershipProofUrl = await uploadPDFToCloudinary(formData.ownershipProof);
      }

      const permitData = {
        applicant: {
          name: formData.applicantName,
          phone: formData.applicantPhone,
          email: formData.applicantEmail,
          address: formData.applicantAddress
        },
        property: {
          address: formData.propertyAddress,
          ward: formData.ward,
          surveyNumber: formData.surveyNumber,
          plotArea: parseFloat(formData.plotArea),
          buildingType: formData.buildingType
        },
        construction: {
          proposedArea: parseFloat(formData.proposedArea),
          floors: parseInt(formData.floors),
          estimatedCost: parseFloat(formData.estimatedCost),
          startDate: formData.startDate,
          completionDate: formData.completionDate
        },
        architect: {
          name: formData.architectName,
          license: formData.architectLicense,
          contact: formData.architectContact
        },
        documents: {
          buildingPlan: buildingPlanUrl,
          sitePlan: sitePlanUrl,
          ownershipProof: ownershipProofUrl
        }
      };

      const { data } = await api.post('/building-permits', permitData);
      
      toast.success(`Application submitted! ID: ${data.applicationId || data._id}`);
      
      // Reset form
      setFormData({
        applicantName: '',
        applicantPhone: '',
        applicantEmail: '',
        applicantAddress: '',
        propertyAddress: '',
        ward: '',
        surveyNumber: '',
        plotArea: '',
        buildingType: 'Residential',
        proposedArea: '',
        floors: '',
        estimatedCost: '',
        startDate: '',
        completionDate: '',
        architectName: '',
        architectLicense: '',
        architectContact: '',
        buildingPlan: null,
        sitePlan: null,
        ownershipProof: null,
        buildingPlanPreview: null,
        sitePlanPreview: null,
        ownershipProofPreview: null
      });
      
      setShowForm(false);
      fetchPermits();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setUploading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      submitted: 'primary',
      under_review: 'warning',
      approved: 'success',
      rejected: 'danger'
    };
    return badges[status] || 'secondary';
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="spinner"></div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🏗️ Building Permit</h1>
        <p>Apply for building permits and track your application status</p>
      </div>

      <div className="flex-between mb-3">
        <h2>Your Applications</h2>
        <button className="btn primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Apply for Permit'}
        </button>
      </div>

      {showForm && (
        <div className="card mb-3">
          <h3 className="card-header">New Building Permit Application</h3>
          <form onSubmit={handleSubmit}>
            {/* APPLICANT DETAILS */}
            <div className="mb-4">
              <h4 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Applicant Details</h4>
              
              <div className="form-group">
                <label className="form-label">Applicant Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Full name"
                  value={formData.applicantName}
                  onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Phone *</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="10-digit phone number"
                    value={formData.applicantPhone}
                    onChange={(e) => setFormData({ ...formData, applicantPhone: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="email@example.com"
                    value={formData.applicantEmail}
                    onChange={(e) => setFormData({ ...formData, applicantEmail: e.target.value })}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Address *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Current address"
                  value={formData.applicantAddress}
                  onChange={(e) => setFormData({ ...formData, applicantAddress: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* PROPERTY DETAILS */}
            <div className="mb-4">
              <h4 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Property Details</h4>
              
              <div className="form-group">
                <label className="form-label">Property Address *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Complete property address"
                  value={formData.propertyAddress}
                  onChange={(e) => setFormData({ ...formData, propertyAddress: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Ward *</label>
                  <select
                    className="form-select"
                    value={formData.ward}
                    onChange={(e) => setFormData({ ...formData, ward: e.target.value })}
                    required
                  >
                    <option value="">Select Ward</option>
                    {[...Array(15)].map((_, i) => (
                      <option key={i + 1} value={i + 1}>Ward {i + 1}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Survey Number *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., SY/456/2024"
                    value={formData.surveyNumber}
                    onChange={(e) => setFormData({ ...formData, surveyNumber: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Plot Area (sq.ft) *</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g., 2000"
                    value={formData.plotArea}
                    onChange={(e) => setFormData({ ...formData, plotArea: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Building Type *</label>
                  <select
                    className="form-select"
                    value={formData.buildingType}
                    onChange={(e) => setFormData({ ...formData, buildingType: e.target.value })}
                    required
                  >
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Mixed Use">Mixed Use</option>
                    <option value="Renovation">Renovation</option>
                  </select>
                </div>
              </div>
            </div>

            {/* CONSTRUCTION DETAILS */}
            <div className="mb-4">
              <h4 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Construction Details</h4>
              
              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Proposed Construction Area (sq.ft) *</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g., 1500"
                    value={formData.proposedArea}
                    onChange={(e) => setFormData({ ...formData, proposedArea: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Number of Floors *</label>
                  <input
                    type="number"
                    className="form-input"
                    placeholder="e.g., 2"
                    value={formData.floors}
                    onChange={(e) => setFormData({ ...formData, floors: e.target.value })}
                    required
                    min="1"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Estimated Cost (₹) *</label>
                <input
                  type="number"
                  className="form-input"
                  placeholder="e.g., 4500000"
                  value={formData.estimatedCost}
                  onChange={(e) => setFormData({ ...formData, estimatedCost: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">Construction Start Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Expected Completion Date *</label>
                  <input
                    type="date"
                    className="form-input"
                    value={formData.completionDate}
                    onChange={(e) => setFormData({ ...formData, completionDate: e.target.value })}
                    required
                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>
            </div>

            {/* ARCHITECT DETAILS */}
            <div className="mb-4">
              <h4 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Architect Details</h4>
              
              <div className="form-group">
                <label className="form-label">Architect Name *</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="Full name"
                  value={formData.architectName}
                  onChange={(e) => setFormData({ ...formData, architectName: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-2">
                <div className="form-group">
                  <label className="form-label">License Number *</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="e.g., ARC/KL/2024/001"
                    value={formData.architectLicense}
                    onChange={(e) => setFormData({ ...formData, architectLicense: e.target.value })}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Contact Number *</label>
                  <input
                    type="tel"
                    className="form-input"
                    placeholder="10-digit phone number"
                    value={formData.architectContact}
                    onChange={(e) => setFormData({ ...formData, architectContact: e.target.value })}
                    required
                  />
                </div>
              </div>
            </div>

            {/* DOCUMENTS */}
            <div className="mb-4">
              <h4 style={{ color: 'var(--primary-blue)', marginBottom: '1rem' }}>Documents (PDF only)</h4>
              
              <div className="form-group">
                <label className="form-label">Building Plan *</label>
                <input
                  type="file"
                  className="form-input"
                  accept=".pdf"
                  onChange={(e) => handleFileChange(e, 'buildingPlan')}
                  required
                />
                {formData.buildingPlanPreview && (
                  <div className="mt-2" style={{ color: 'var(--success)' }}>
                    ✓ {formData.buildingPlanPreview}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Site Plan *</label>
                <input
                  type="file"
                  className="form-input"
                  accept=".pdf"
                  onChange={(e) => handleFileChange(e, 'sitePlan')}
                  required
                />
                {formData.sitePlanPreview && (
                  <div className="mt-2" style={{ color: 'var(--success)' }}>
                    ✓ {formData.sitePlanPreview}
                  </div>
                )}
              </div>

              <div className="form-group">
                <label className="form-label">Ownership Proof *</label>
                <input
                  type="file"
                  className="form-input"
                  accept=".pdf"
                  onChange={(e) => handleFileChange(e, 'ownershipProof')}
                  required
                />
                {formData.ownershipProofPreview && (
                  <div className="mt-2" style={{ color: 'var(--success)' }}>
                    ✓ {formData.ownershipProofPreview}
                  </div>
                )}
              </div>
            </div>

            <button type="submit" className="btn primary btn-lg" disabled={uploading}>
              {uploading ? 'Submitting Application...' : 'Submit Application'}
            </button>
          </form>
        </div>
      )}

      {/* Applications List */}
      <h3 className="mb-3">My Applications</h3>
      <div className="grid">
        {permits.length === 0 ? (
          <div className="card text-center">
            <p>No permit applications yet</p>
          </div>
        ) : (
          permits.map((permit) => (
            <div key={permit._id} className="card">
              <div className="flex-between mb-2">
                <h3 style={{ color: 'var(--primary-blue)' }}>Building Permit</h3>
                <span className={`badge ${getStatusBadge(permit.status)}`}>
                  {permit.status?.replace('_', ' ')}
                </span>
              </div>

              {permit.applicationId && (
                <div className="mb-2" style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--primary-blue)' }}>
                  ID: {permit.applicationId}
                </div>
              )}

              <div className="mb-2">
                <strong>Applicant:</strong> {permit.applicant?.name || 'N/A'}
              </div>
              <div className="mb-2">
                <strong>Property:</strong> {permit.property?.address || permit.address}
              </div>
              <div className="mb-2">
                <strong>Type:</strong> {permit.property?.buildingType || 'N/A'}
              </div>
              
              {permit.property?.ward && (
                <div className="mb-2">
                  <span className="badge secondary">📍 Ward {permit.property.ward}</span>
                </div>
              )}

              {permit.documents && (
                <div className="flex gap-2 mt-2" style={{ flexWrap: 'wrap' }}>
                  {permit.documents.buildingPlan && (
                    <a href={permit.documents.buildingPlan} target="_blank" rel="noopener noreferrer" className="btn btn-sm outline">
                      📄 Building Plan
                    </a>
                  )}
                  {permit.documents.sitePlan && (
                    <a href={permit.documents.sitePlan} target="_blank" rel="noopener noreferrer" className="btn btn-sm outline">
                      📄 Site Plan
                    </a>
                  )}
                  {permit.documents.ownershipProof && (
                    <a href={permit.documents.ownershipProof} target="_blank" rel="noopener noreferrer" className="btn btn-sm outline">
                      📄 Ownership Proof
                    </a>
                  )}
                </div>
              )}

              <div className="mt-2" style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                Applied on {new Date(permit.createdAt).toLocaleDateString()}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default BuildingPermit;
