import React, { useState } from 'react';

const sampleDoulas = [
  { id: 1, name: 'Maria Santos', specialty: 'First-time mothers', experience: '8 years', languages: 'English, Spanish', photo: '👩🏽‍⚕️' },
  { id: 2, name: 'Keisha Williams', specialty: 'High-risk pregnancies', experience: '12 years', languages: 'English', photo: '👩🏿‍⚕️' },
  { id: 3, name: 'Sarah Chen', specialty: 'Natural birth support', experience: '6 years', languages: 'English, Mandarin', photo: '👩🏻‍⚕️' },
  { id: 4, name: 'Aisha Patel', specialty: 'Postpartum care', experience: '10 years', languages: 'English, Hindi, Gujarati', photo: '👩🏾‍⚕️' },
  { id: 5, name: 'Jennifer Moore', specialty: 'VBAC support', experience: '9 years', languages: 'English', photo: '👩🏼‍⚕️' },
  { id: 6, name: 'Rosa Martinez', specialty: 'Teen mothers', experience: '7 years', languages: 'English, Spanish', photo: '👩🏽‍⚕️' },
];

const services = {
  birth: [
    'Prenatal visits',
    'Labor & delivery support',
    'Postpartum care',
    'Lactation support',
    'Childbirth education',
    'Emotional support',
  ],
  loss: [
    'Emotional support during loss',
    'Hospital accompaniment',
    'Postpartum recovery support',
    'Grief counseling referrals',
    'Return to work support',
  ],
  abortion: [
    'Pre-procedure support',
    'Procedure accompaniment',
    'Post-procedure care',
    'Emotional support',
    'Recovery planning',
  ],
};

const coverageDetails = {
  'medi-cal': {
    title: 'Medi-Cal Doula Benefit (DHCS)',
    visits: [
      { name: 'Initial intake visit', description: '90-minute comprehensive assessment' },
      { name: 'Prenatal & postpartum visits', description: 'Up to 8 additional visits (any combination)' },
      { name: 'Labor & delivery support', description: 'Continuous support during birth, stillbirth, miscarriage, or abortion' },
      { name: 'Extended postpartum visits', description: 'Up to 2 three-hour visits after pregnancy ends' },
      { name: 'Additional postpartum care', description: 'Up to 9 more visits with provider recommendation' },
    ],
    notes: 'No prior authorization required. Standing recommendation from DHCS Medical Director covers initial services.',
  },
  'anthem': {
    title: 'Anthem Blue Cross',
    visits: [
      { name: 'Prenatal visits', description: 'Varies by plan - typically 4-6 visits' },
      { name: 'Labor & delivery support', description: 'Continuous support during birth' },
      { name: 'Postpartum visits', description: 'Typically 2-4 visits covered' },
    ],
    notes: 'Coverage varies by specific plan. We\'ll verify your exact benefits.',
  },
  'kaiser': {
    title: 'Kaiser Permanente',
    visits: [
      { name: 'Doula services', description: 'Limited coverage - varies by region' },
    ],
    notes: 'Kaiser has in-network doula programs in some regions. We\'ll check availability.',
  },
  'blueshield': {
    title: 'Blue Shield of California',
    visits: [
      { name: 'Prenatal support', description: 'Varies by plan' },
      { name: 'Birth support', description: 'May require pre-authorization' },
      { name: 'Postpartum support', description: 'Varies by plan' },
    ],
    notes: 'Coverage depends on your specific plan type.',
  },
  'healthnet': {
    title: 'Health Net',
    visits: [
      { name: 'Doula services', description: 'Coverage through Medi-Cal managed care' },
    ],
    notes: 'For Medi-Cal members, full DHCS doula benefit applies.',
  },
  'molina': {
    title: 'Molina Healthcare',
    visits: [
      { name: 'Full doula benefit', description: 'Medi-Cal doula benefit covered' },
    ],
    notes: 'DHCS doula benefit applies for Medi-Cal managed care members.',
  },
  'lacare': {
    title: 'L.A. Care Health Plan',
    visits: [
      { name: 'Initial visit', description: '90-minute intake' },
      { name: 'Prenatal & postpartum', description: 'Up to 8 visits' },
      { name: 'Labor support', description: 'Continuous birth support' },
      { name: 'Extended postpartum', description: 'Up to 2 three-hour visits' },
    ],
    notes: 'Full DHCS Medi-Cal doula benefit. Contact Member Services for doula directory.',
  },
  'other': {
    title: 'Other Insurance',
    visits: [
      { name: 'Coverage varies', description: 'We\'ll verify your specific benefits' },
    ],
    notes: 'Many plans now cover doula services. We\'ll check with your insurance.',
  },
};

export default function PatientOnboarding() {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    contactPreference: 'email',
    supportType: null, // 'birth', 'loss', 'abortion'
    address: '',
    city: '',
    state: '',
    zip: '',
    deliveryLocation: '',
    deliveryUnknown: false,
    dob: '',
    babyDueDate: '',
    wantInsuranceCheck: null,
    insuranceProvider: '',
    memberId: '',
    insuranceFront: null,
    insuranceBack: null,
    selectedServices: [],
    doulaPreferences: '',
    hasSpecificDoula: null,
    specificDoulaName: '',
    rankedDoulas: [],
    acknowledgedNoVerification: false,
  });
  const [verificationStatus, setVerificationStatus] = useState(null);
  const [showMoreDoulas, setShowMoreDoulas] = useState(false);
  const [continueWithoutVerification, setContinueWithoutVerification] = useState(null);
  const [showCoverageDetails, setShowCoverageDetails] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const totalSteps = 14;

  const updateForm = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleService = (service) => {
    setFormData(prev => ({
      ...prev,
      selectedServices: prev.selectedServices.includes(service)
        ? prev.selectedServices.filter(s => s !== service)
        : [...prev.selectedServices, service]
    }));
  };

  const simulateVerification = () => {
    setIsVerifying(true);
    setTimeout(() => {
      setIsVerifying(false);
      setVerificationStatus(Math.random() > 0.3 ? 'verified' : 'pending');
    }, 3000);
  };

  const addToRanking = (doula) => {
    if (!formData.rankedDoulas.find(d => d.id === doula.id)) {
      setFormData(prev => ({
        ...prev,
        rankedDoulas: [...prev.rankedDoulas, doula]
      }));
    }
  };

  const removeFromRanking = (doulaId) => {
    setFormData(prev => ({
      ...prev,
      rankedDoulas: prev.rankedDoulas.filter(d => d.id !== doulaId)
    }));
  };

  const moveInRanking = (index, direction) => {
    const newRanking = [...formData.rankedDoulas];
    const newIndex = index + direction;
    if (newIndex >= 0 && newIndex < newRanking.length) {
      [newRanking[index], newRanking[newIndex]] = [newRanking[newIndex], newRanking[index]];
      setFormData(prev => ({ ...prev, rankedDoulas: newRanking }));
    }
  };

  const getSupportTypeLabel = () => {
    switch (formData.supportType) {
      case 'birth': return 'birth';
      case 'loss': return 'pregnancy loss';
      case 'abortion': return 'abortion';
      default: return 'care';
    }
  };

  const getDateLabel = () => {
    switch (formData.supportType) {
      case 'birth': return "Baby's due date (or birth date if already born)";
      case 'loss': return 'Date of loss (or expected date)';
      case 'abortion': return 'Scheduled procedure date (if known)';
      default: return 'Relevant date';
    }
  };

  const ProgressBar = () => (
    <div style={styles.progressContainer}>
      <div style={styles.progressTrack}>
        <div style={{ ...styles.progressFill, width: `${(step / (totalSteps - 1)) * 100}%` }} />
      </div>
      <span style={styles.progressText}>Step {step + 1} of {totalSteps}</span>
    </div>
  );

  const NavigationButtons = ({ canContinue = true, onNext, backDisabled = false }) => (
    <div style={styles.navButtons}>
      {step > 0 && (
        <button 
          style={styles.backButton} 
          onClick={() => setStep(s => s - 1)}
          disabled={backDisabled}
        >
          ← Back
        </button>
      )}
      <button 
        style={{ ...styles.nextButton, opacity: canContinue ? 1 : 0.5 }}
        onClick={onNext || (() => setStep(s => s + 1))}
        disabled={!canContinue}
      >
        Continue →
      </button>
    </div>
  );

  const CoverageDropdown = () => {
    const coverage = coverageDetails[formData.insuranceProvider] || coverageDetails['other'];
    
    return (
      <div style={styles.coverageSection}>
        <button 
          style={styles.coverageToggle}
          onClick={() => setShowCoverageDetails(!showCoverageDetails)}
        >
          <span>📋 View typical coverage details</span>
          <span style={{ transform: showCoverageDetails ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }}>▼</span>
        </button>
        
        {showCoverageDetails && (
          <div style={styles.coverageDetails}>
            <h4 style={styles.coverageTitle}>{coverage.title}</h4>
            <div style={styles.coverageList}>
              {coverage.visits.map((visit, idx) => (
                <div key={idx} style={styles.coverageItem}>
                  <span style={styles.coverageItemName}>{visit.name}</span>
                  <span style={styles.coverageItemDesc}>{visit.description}</span>
                </div>
              ))}
            </div>
            <p style={styles.coverageNote}>{coverage.notes}</p>
          </div>
        )}
      </div>
    );
  };

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Welcome to Raya Health 🌸</h2>
            <p style={styles.stepSubtitle}>Let's get you set up with doula care. First, what's your name?</p>
            <div style={styles.inputGroup}>
              <label style={styles.label}>First Name</label>
              <input
                style={styles.input}
                type="text"
                value={formData.firstName}
                onChange={(e) => updateForm('firstName', e.target.value)}
                placeholder="Enter your first name"
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Last Name</label>
              <input
                style={styles.input}
                type="text"
                value={formData.lastName}
                onChange={(e) => updateForm('lastName', e.target.value)}
                placeholder="Enter your last name"
              />
            </div>
            <NavigationButtons canContinue={formData.firstName && formData.lastName} />
          </div>
        );

      case 1:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>What type of support are you looking for?</h2>
            <p style={styles.stepSubtitle}>Doulas provide care for many different journeys.</p>
            <div style={styles.supportTypeCards}>
              <button
                style={{ ...styles.supportCard, ...(formData.supportType === 'birth' ? styles.supportCardActive : {}) }}
                onClick={() => updateForm('supportType', 'birth')}
              >
                <span style={styles.supportIcon}>👶</span>
                <span style={styles.supportTitle}>Birth Support</span>
                <span style={styles.supportDesc}>Pregnancy, labor, delivery & postpartum care</span>
              </button>
              <button
                style={{ ...styles.supportCard, ...(formData.supportType === 'loss' ? styles.supportCardActive : {}) }}
                onClick={() => updateForm('supportType', 'loss')}
              >
                <span style={styles.supportIcon}>🤍</span>
                <span style={styles.supportTitle}>Pregnancy Loss</span>
                <span style={styles.supportDesc}>Support for miscarriage or stillbirth</span>
              </button>
              <button
                style={{ ...styles.supportCard, ...(formData.supportType === 'abortion' ? styles.supportCardActive : {}) }}
                onClick={() => updateForm('supportType', 'abortion')}
              >
                <span style={styles.supportIcon}>💜</span>
                <span style={styles.supportTitle}>Abortion Support</span>
                <span style={styles.supportDesc}>Care before, during & after your procedure</span>
              </button>
            </div>
            <NavigationButtons canContinue={formData.supportType !== null} />
          </div>
        );

      case 2:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>How can we reach you?</h2>
            <p style={styles.stepSubtitle}>We'll use this to send you updates about your care.</p>
            <div style={styles.toggleGroup}>
              <button
                style={{ ...styles.toggleButton, ...(formData.contactPreference === 'email' ? styles.toggleActive : {}) }}
                onClick={() => updateForm('contactPreference', 'email')}
              >
                Email
              </button>
              <button
                style={{ ...styles.toggleButton, ...(formData.contactPreference === 'phone' ? styles.toggleActive : {}) }}
                onClick={() => updateForm('contactPreference', 'phone')}
              >
                Phone
              </button>
            </div>
            {formData.contactPreference === 'email' ? (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Email Address</label>
                <input
                  style={styles.input}
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  placeholder="you@example.com"
                />
              </div>
            ) : (
              <div style={styles.inputGroup}>
                <label style={styles.label}>Phone Number</label>
                <input
                  style={styles.input}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateForm('phone', e.target.value)}
                  placeholder="(555) 123-4567"
                />
              </div>
            )}
            <NavigationButtons 
              canContinue={formData.contactPreference === 'email' ? formData.email : formData.phone} 
            />
          </div>
        );

      case 3:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Where are you located?</h2>
            <p style={styles.stepSubtitle}>We need this to verify your insurance coverage.</p>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Street Address</label>
              <input
                style={styles.input}
                type="text"
                value={formData.address}
                onChange={(e) => updateForm('address', e.target.value)}
                placeholder="123 Main Street"
              />
            </div>
            <div style={styles.row}>
              <div style={{ ...styles.inputGroup, flex: 2 }}>
                <label style={styles.label}>City</label>
                <input
                  style={styles.input}
                  type="text"
                  value={formData.city}
                  onChange={(e) => updateForm('city', e.target.value)}
                  placeholder="Los Angeles"
                />
              </div>
              <div style={{ ...styles.inputGroup, flex: 1 }}>
                <label style={styles.label}>State</label>
                <input
                  style={styles.input}
                  type="text"
                  value={formData.state}
                  onChange={(e) => updateForm('state', e.target.value)}
                  placeholder="CA"
                  maxLength={2}
                />
              </div>
              <div style={{ ...styles.inputGroup, flex: 1 }}>
                <label style={styles.label}>ZIP</label>
                <input
                  style={styles.input}
                  type="text"
                  value={formData.zip}
                  onChange={(e) => updateForm('zip', e.target.value)}
                  placeholder="90001"
                  maxLength={5}
                />
              </div>
            </div>
            <NavigationButtons canContinue={formData.address && formData.city && formData.state && formData.zip} />
          </div>
        );

      case 4:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>
              {formData.supportType === 'birth' 
                ? 'Where do you plan to deliver?' 
                : formData.supportType === 'abortion'
                ? 'Where will your procedure take place?'
                : 'Where are you receiving care?'}
            </h2>
            <p style={styles.stepSubtitle}>Hospital, birth center, or clinic name</p>
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Location</label>
              <input
                style={{ ...styles.input, opacity: formData.deliveryUnknown ? 0.5 : 1 }}
                type="text"
                value={formData.deliveryLocation}
                onChange={(e) => updateForm('deliveryLocation', e.target.value)}
                placeholder="e.g., Cedar-Sinai Medical Center"
                disabled={formData.deliveryUnknown}
              />
            </div>
            
            <label style={styles.checkboxLabel}>
              <input
                type="checkbox"
                checked={formData.deliveryUnknown}
                onChange={(e) => {
                  updateForm('deliveryUnknown', e.target.checked);
                  if (e.target.checked) updateForm('deliveryLocation', '');
                }}
                style={styles.checkboxInput}
              />
              <span style={styles.checkboxCustom}>
                {formData.deliveryUnknown && '✓'}
              </span>
              <span style={styles.checkboxText}>I don't know yet</span>
            </label>
            
            <NavigationButtons canContinue={formData.deliveryLocation || formData.deliveryUnknown} />
          </div>
        );

      case 5:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Tell us about you</h2>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Your Date of Birth</label>
              <input
                style={styles.input}
                type="date"
                value={formData.dob}
                onChange={(e) => updateForm('dob', e.target.value)}
              />
            </div>
            <div style={styles.inputGroup}>
              <label style={styles.label}>{getDateLabel()}</label>
              <input
                style={styles.input}
                type="date"
                value={formData.babyDueDate}
                onChange={(e) => updateForm('babyDueDate', e.target.value)}
              />
            </div>
            <NavigationButtons canContinue={formData.dob && formData.babyDueDate} />
          </div>
        );

      case 6:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Would you like us to check if your insurance covers the doula benefit?</h2>
            <p style={styles.stepSubtitle}>Many insurance plans, including Medi-Cal, cover doula services at no cost to you.</p>
            <div style={styles.optionCards}>
              <button
                style={{ ...styles.optionCard, ...(formData.wantInsuranceCheck === true ? styles.optionCardActive : {}) }}
                onClick={() => updateForm('wantInsuranceCheck', true)}
              >
                <span style={styles.optionEmoji}>✓</span>
                <span style={styles.optionText}>Yes, check my coverage</span>
              </button>
              <button
                style={{ ...styles.optionCard, ...(formData.wantInsuranceCheck === false ? styles.optionCardActive : {}) }}
                onClick={() => updateForm('wantInsuranceCheck', false)}
              >
                <span style={styles.optionEmoji}>→</span>
                <span style={styles.optionText}>No, I'll self-pay</span>
              </button>
            </div>
            <NavigationButtons 
              canContinue={formData.wantInsuranceCheck !== null} 
              onNext={() => setStep(formData.wantInsuranceCheck ? 7 : 9)}
            />
          </div>
        );

      case 7:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Insurance Details</h2>
            <div style={styles.inputGroup}>
              <label style={styles.label}>Insurance Provider</label>
              <select
                style={styles.select}
                value={formData.insuranceProvider}
                onChange={(e) => updateForm('insuranceProvider', e.target.value)}
              >
                <option value="">Select your provider</option>
                <option value="medi-cal">Medi-Cal</option>
                <option value="anthem">Anthem Blue Cross</option>
                <option value="kaiser">Kaiser Permanente</option>
                <option value="blueshield">Blue Shield of CA</option>
                <option value="healthnet">Health Net</option>
                <option value="molina">Molina Healthcare</option>
                <option value="lacare">L.A. Care Health Plan</option>
                <option value="other">Other</option>
              </select>
            </div>
            
            {formData.insuranceProvider && <CoverageDropdown />}
            
            <div style={styles.inputGroup}>
              <label style={styles.label}>Member ID</label>
              <input
                style={styles.input}
                type="text"
                value={formData.memberId}
                onChange={(e) => updateForm('memberId', e.target.value)}
                placeholder="Enter your member ID"
              />
            </div>
            <NavigationButtons canContinue={formData.insuranceProvider && formData.memberId} />
          </div>
        );

      case 8:
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Upload Insurance Card</h2>
            <p style={styles.stepSubtitle}>Please upload photos of your insurance card (front and back).</p>
            <div style={styles.uploadArea}>
              <div style={styles.uploadBox}>
                <input
                  type="file"
                  accept="image/*"
                  id="front-upload"
                  style={{ display: 'none' }}
                  onChange={(e) => updateForm('insuranceFront', e.target.files[0]?.name || null)}
                />
                <label htmlFor="front-upload" style={styles.uploadLabel}>
                  <span style={styles.uploadIcon}>📄</span>
                  <span>{formData.insuranceFront || 'Front of Card'}</span>
                  <span style={styles.uploadHint}>Click to upload</span>
                </label>
              </div>
              <div style={styles.uploadBox}>
                <input
                  type="file"
                  accept="image/*"
                  id="back-upload"
                  style={{ display: 'none' }}
                  onChange={(e) => updateForm('insuranceBack', e.target.files[0]?.name || null)}
                />
                <label htmlFor="back-upload" style={styles.uploadLabel}>
                  <span style={styles.uploadIcon}>📄</span>
                  <span>{formData.insuranceBack || 'Back of Card'}</span>
                  <span style={styles.uploadHint}>Click to upload</span>
                </label>
              </div>
            </div>
            <NavigationButtons 
              canContinue={true} 
              onNext={() => {
                setStep(9);
                simulateVerification();
              }}
            />
          </div>
        );

      case 9:
        if (formData.wantInsuranceCheck && (isVerifying || verificationStatus === null)) {
          return (
            <div style={styles.stepContent}>
              <div style={styles.verifyingBox}>
                <div style={styles.spinner}></div>
                <h2 style={styles.stepTitle}>Verifying Your Benefit...</h2>
                <p style={styles.verifyingText}>
                  We're checking your {formData.insuranceProvider === 'medi-cal' ? 'Medi-Cal' : 'insurance'} coverage for doula services.
                </p>
                <div style={styles.verifyingSteps}>
                  <div style={styles.verifyingStep}>
                    <span style={styles.verifyingCheck}>✓</span>
                    <span>Confirming member ID</span>
                  </div>
                  <div style={styles.verifyingStep}>
                    <span style={styles.verifyingCheck}>✓</span>
                    <span>Checking plan eligibility</span>
                  </div>
                  <div style={{ ...styles.verifyingStep, opacity: 0.5 }}>
                    <span style={styles.verifyingPending}>○</span>
                    <span>Retrieving benefit details</span>
                  </div>
                </div>
              </div>
            </div>
          );
        }

        if (verificationStatus === 'verified') {
          const verifiedBenefits = [
            {
              name: 'One initial visit',
              desc: '90 minutes'
            },
            {
              name: 'Up to 8 additional visits',
              desc: 'Any combination of prenatal and postpartum visits (minimum 1 hour each)'
            },
            {
              name: 'Support during labor and delivery',
              desc: 'Including labor and delivery resulting in a stillbirth, abortion, or miscarriage'
            },
            {
              name: 'Up to 2 extended postpartum visits',
              desc: 'Three-hour visits after the end of pregnancy'
            },
          ];
          
          return (
            <div style={styles.stepContent}>
              <div style={styles.successBox}>
                <span style={styles.successIcon}>🎉</span>
                <h2 style={styles.stepTitle}>Congratulations!</h2>
                <p style={styles.successText}>You're covered for the doula benefit!</p>
                <div style={styles.benefitsList}>
                  <h4 style={styles.benefitsTitle}>This is what you get:</h4>
                  <div style={styles.benefitsGrid}>
                    {verifiedBenefits.map((benefit, idx) => (
                      <div key={idx} style={styles.benefitItem}>
                        <span style={styles.benefitCheck}>✓</span>
                        <div>
                          <span style={styles.benefitName}>{benefit.name}</span>
                          <span style={styles.benefitDesc}>{benefit.desc}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <NavigationButtons />
            </div>
          );
        }

        if (verificationStatus === 'pending' || !formData.wantInsuranceCheck) {
          if (continueWithoutVerification === null && formData.wantInsuranceCheck) {
            return (
              <div style={styles.stepContent}>
                <div style={styles.pendingBox}>
                  <span style={styles.pendingIcon}>🤔</span>
                  <h2 style={styles.stepTitle}>Hmm, we couldn't verify your benefit</h2>
                  <p style={styles.pendingText}>
                    But our team will double check with your health plan in case.
                  </p>
                </div>
                <p style={styles.questionText}>Would you like to continue?</p>
                <div style={styles.optionCards}>
                  <button
                    style={styles.optionCard}
                    onClick={() => { setContinueWithoutVerification(true); }}
                  >
                    <span style={styles.optionText}>Yes</span>
                  </button>
                  <button
                    style={styles.optionCard}
                    onClick={() => setContinueWithoutVerification(false)}
                  >
                    <span style={styles.optionText}>No</span>
                  </button>
                </div>
                {continueWithoutVerification === false && (
                  <div style={styles.acknowledgment}>
                    <p>No problem! We'll reach out once we've verified your benefits.</p>
                  </div>
                )}
              </div>
            );
          }
          
          if (continueWithoutVerification === true && formData.wantInsuranceCheck) {
            return (
              <div style={styles.stepContent}>
                <div style={styles.acknowledgeBox}>
                  <h2 style={styles.stepTitle}>Before we continue</h2>
                  <p style={styles.acknowledgeText}>
                    Since we couldn't verify your benefit right now, please acknowledge the following:
                  </p>
                  <label style={styles.acknowledgeLabel}>
                    <input
                      type="checkbox"
                      checked={formData.acknowledgedNoVerification}
                      onChange={(e) => updateForm('acknowledgedNoVerification', e.target.checked)}
                      style={styles.checkboxInput}
                    />
                    <span style={styles.acknowledgeCheckbox}>
                      {formData.acknowledgedNoVerification && '✓'}
                    </span>
                    <span style={styles.acknowledgeCheckText}>
                      I acknowledge that I may not have the doula benefit covered by my insurance, and I may be responsible for payment if coverage is not confirmed.
                    </span>
                  </label>
                </div>
                <NavigationButtons 
                  canContinue={formData.acknowledgedNoVerification} 
                  onNext={() => setStep(10)}
                />
              </div>
            );
          }
          // Self-pay flow - just continue
          return (
            <div style={styles.stepContent}>
              <div style={styles.selfPayBox}>
                <span style={styles.selfPayIcon}>💳</span>
                <h2 style={styles.stepTitle}>Self-Pay Options</h2>
                <p style={styles.selfPayText}>
                  We offer flexible payment plans for doula services. Your doula will discuss pricing during your first meeting.
                </p>
              </div>
              <NavigationButtons />
            </div>
          );
        }
        return null;

      case 10:
        const currentServices = services[formData.supportType] || services.birth;
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>What services are you interested in?</h2>
            <p style={styles.stepSubtitle}>Select all that apply</p>
            <div style={styles.checkboxGrid}>
              {currentServices.map(service => (
                <button
                  key={service}
                  style={{ 
                    ...styles.checkboxButton, 
                    ...(formData.selectedServices.includes(service) ? styles.checkboxActive : {}) 
                  }}
                  onClick={() => toggleService(service)}
                >
                  <span style={styles.checkbox}>
                    {formData.selectedServices.includes(service) ? '✓' : ''}
                  </span>
                  {service}
                </button>
              ))}
            </div>
            <div style={{ ...styles.inputGroup, marginTop: 24 }}>
              <label style={styles.label}>What are you looking for in a doula?</label>
              <textarea
                style={{ ...styles.input, minHeight: 100 }}
                value={formData.doulaPreferences}
                onChange={(e) => updateForm('doulaPreferences', e.target.value)}
                placeholder="Tell us what's important to you... (e.g., experience with first-time moms, speaks Spanish, calm demeanor)"
              />
            </div>
            <NavigationButtons canContinue={formData.selectedServices.length > 0} />
          </div>
        );

      case 11:
        return (
          <div style={styles.stepContent}>
            <div style={styles.signInBox}>
              <span style={styles.signInIcon}>🔐</span>
              <h2 style={styles.stepTitle}>Sign in or set up an account to see your matches</h2>
              <p style={styles.signInText}>
                Create an account to view your personalized doula recommendations and save your preferences.
              </p>
            </div>
            <div style={styles.signInButtons}>
              <button style={styles.primaryButton}>
                <span style={styles.buttonIcon}>✨</span>
                Create an account
              </button>
              <div style={styles.dividerRow}>
                <div style={styles.dividerLine}></div>
                <span style={styles.dividerText}>or</span>
                <div style={styles.dividerLine}></div>
              </div>
              <button style={styles.secondaryButton}>
                <span style={styles.buttonIcon}>👤</span>
                Sign in
              </button>
            </div>
            <button 
              style={styles.skipLink}
              onClick={() => setStep(12)}
            >
              Continue as guest →
            </button>
          </div>
        );

      case 12:
        const displayedDoulas = showMoreDoulas ? sampleDoulas : sampleDoulas.slice(0, 3);
        
        return (
          <div style={styles.stepContent}>
            <h2 style={styles.stepTitle}>Choose Your Doula(s)</h2>
            <p style={styles.stepSubtitle}>Based on your preferences, we recommend these doulas. Click to add them to your list, then rank your top choices.</p>
            
            <div style={styles.doulaSection}>
              <h3 style={styles.sectionTitle}>Recommended Doulas</h3>
              <div style={styles.doulaGrid}>
                {displayedDoulas.map(doula => (
                  <div 
                    key={doula.id} 
                    style={{ 
                      ...styles.doulaCard,
                      ...(formData.rankedDoulas.find(d => d.id === doula.id) ? styles.doulaCardSelected : {})
                    }}
                    onClick={() => addToRanking(doula)}
                  >
                    <span style={styles.doulaPhoto}>{doula.photo}</span>
                    <h4 style={styles.doulaName}>{doula.name}</h4>
                    <p style={styles.doulaDetail}>{doula.specialty}</p>
                    <p style={styles.doulaDetail}>{doula.experience} experience</p>
                    <p style={styles.doulaDetail}>{doula.languages}</p>
                    {formData.rankedDoulas.find(d => d.id === doula.id) && (
                      <span style={styles.addedBadge}>✓ Added</span>
                    )}
                  </div>
                ))}
              </div>
              {!showMoreDoulas && (
                <button style={styles.showMoreButton} onClick={() => setShowMoreDoulas(true)}>
                  See more options →
                </button>
              )}
            </div>

            {formData.rankedDoulas.length > 0 && (
              <div style={styles.rankingSection}>
                <h3 style={styles.sectionTitle}>Your Rankings</h3>
                <div style={styles.rankingList}>
                  {formData.rankedDoulas.map((doula, index) => (
                    <div key={doula.id} style={styles.rankingItem}>
                      <span style={styles.rankNumber}>{index + 1}</span>
                      <span style={styles.rankPhoto}>{doula.photo}</span>
                      <span style={styles.rankName}>{doula.name}</span>
                      <div style={styles.rankControls}>
                        <button 
                          style={styles.rankButton} 
                          onClick={() => moveInRanking(index, -1)}
                          disabled={index === 0}
                        >↑</button>
                        <button 
                          style={styles.rankButton} 
                          onClick={() => moveInRanking(index, 1)}
                          disabled={index === formData.rankedDoulas.length - 1}
                        >↓</button>
                        <button 
                          style={styles.removeButton} 
                          onClick={() => removeFromRanking(doula.id)}
                        >✕</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <NavigationButtons canContinue={formData.rankedDoulas.length > 0} />
          </div>
        );

      default:
        return (
          <div style={styles.stepContent}>
            <div style={styles.completeBox}>
              <span style={styles.completeIcon}>✨</span>
              <h2 style={styles.stepTitle}>You're All Set!</h2>
              <p style={styles.completeText}>
                We've reached out to your selected doula(s) and will confirm availability within <strong>24-48 hours</strong>.
              </p>
              <p style={styles.completeSubtext}>
                You'll receive a notification once we've matched you with your doula.
              </p>
            </div>
            <div style={styles.finalButtons}>
              <button style={styles.primaryButton}>
                <span style={styles.buttonIcon}>👤</span>
                Set up your account
              </button>
              <button style={styles.secondaryButton}>
                <span style={styles.buttonIcon}>📚</span>
                Explore Raya Health's additional resources
              </button>
            </div>
          </div>
        );
    }
  };

  return (
    <div style={styles.container}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Fraunces:wght@600;700&display=swap');
        
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
      
      <header style={styles.header}>
        <div style={styles.logo}>
          <span style={styles.logoIcon}>🌸</span>
          <span style={styles.logoText}>Raya Health</span>
        </div>
      </header>

      <main style={styles.main}>
        <ProgressBar />
        <div style={styles.card}>
          {renderStep()}
        </div>
      </main>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #FDF6F0 0%, #FFF9F5 50%, #F5EBE6 100%)',
    fontFamily: '"DM Sans", sans-serif',
  },
  header: {
    padding: '20px 32px',
    borderBottom: '1px solid rgba(180, 140, 120, 0.15)',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
  },
  logoIcon: {
    fontSize: 28,
  },
  logoText: {
    fontFamily: '"Fraunces", serif',
    fontSize: 22,
    fontWeight: 700,
    color: '#6B4F4F',
  },
  main: {
    maxWidth: 640,
    margin: '0 auto',
    padding: '32px 24px',
  },
  progressContainer: {
    marginBottom: 24,
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  progressTrack: {
    flex: 1,
    height: 6,
    background: 'rgba(180, 140, 120, 0.2)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #D4A59A, #C4857A)',
    borderRadius: 3,
    transition: 'width 0.4s ease',
  },
  progressText: {
    fontSize: 13,
    color: '#8B7070',
    whiteSpace: 'nowrap',
  },
  card: {
    background: '#FFFFFF',
    borderRadius: 20,
    padding: 40,
    boxShadow: '0 4px 24px rgba(107, 79, 79, 0.08)',
    animation: 'fadeIn 0.4s ease',
  },
  stepContent: {
    animation: 'fadeIn 0.3s ease',
  },
  stepTitle: {
    fontFamily: '"Fraunces", serif',
    fontSize: 26,
    fontWeight: 600,
    color: '#4A3636',
    marginBottom: 8,
    marginTop: 0,
  },
  stepSubtitle: {
    fontSize: 15,
    color: '#8B7070',
    marginBottom: 28,
    lineHeight: 1.5,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    display: 'block',
    fontSize: 13,
    fontWeight: 600,
    color: '#6B4F4F',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  input: {
    width: '100%',
    padding: '14px 16px',
    fontSize: 16,
    border: '2px solid #E8DDD8',
    borderRadius: 12,
    background: '#FDFBFA',
    color: '#4A3636',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    padding: '14px 16px',
    fontSize: 16,
    border: '2px solid #E8DDD8',
    borderRadius: 12,
    background: '#FDFBFA',
    color: '#4A3636',
    outline: 'none',
    cursor: 'pointer',
  },
  row: {
    display: 'flex',
    gap: 12,
  },
  toggleGroup: {
    display: 'flex',
    gap: 12,
    marginBottom: 24,
  },
  toggleButton: {
    flex: 1,
    padding: '14px 20px',
    fontSize: 15,
    fontWeight: 500,
    border: '2px solid #E8DDD8',
    borderRadius: 12,
    background: '#FDFBFA',
    color: '#6B4F4F',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  toggleActive: {
    background: '#D4A59A',
    borderColor: '#D4A59A',
    color: '#FFFFFF',
  },
  supportTypeCards: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    marginBottom: 24,
  },
  supportCard: {
    padding: 20,
    border: '2px solid #E8DDD8',
    borderRadius: 16,
    background: '#FDFBFA',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    gap: 16,
    textAlign: 'left',
  },
  supportCardActive: {
    borderColor: '#D4A59A',
    background: 'rgba(212, 165, 154, 0.1)',
  },
  supportIcon: {
    fontSize: 32,
    flexShrink: 0,
  },
  supportTitle: {
    fontSize: 16,
    fontWeight: 600,
    color: '#4A3636',
    display: 'block',
  },
  supportDesc: {
    fontSize: 13,
    color: '#8B7070',
    display: 'block',
    marginTop: 4,
  },
  optionCards: {
    display: 'flex',
    gap: 16,
    marginBottom: 24,
  },
  optionCard: {
    flex: 1,
    padding: 24,
    border: '2px solid #E8DDD8',
    borderRadius: 16,
    background: '#FDFBFA',
    cursor: 'pointer',
    transition: 'all 0.2s',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
  },
  optionCardActive: {
    borderColor: '#D4A59A',
    background: 'rgba(212, 165, 154, 0.1)',
  },
  optionEmoji: {
    fontSize: 28,
  },
  optionText: {
    fontSize: 15,
    fontWeight: 500,
    color: '#4A3636',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    cursor: 'pointer',
    marginTop: 16,
  },
  checkboxInput: {
    display: 'none',
  },
  checkboxCustom: {
    width: 24,
    height: 24,
    borderRadius: 6,
    border: '2px solid #D4A59A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 700,
    color: '#D4A59A',
    flexShrink: 0,
    background: '#FDFBFA',
  },
  checkboxText: {
    fontSize: 15,
    color: '#4A3636',
  },
  navButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: 32,
    gap: 16,
  },
  backButton: {
    padding: '14px 28px',
    fontSize: 15,
    fontWeight: 600,
    border: '2px solid #E8DDD8',
    borderRadius: 12,
    background: 'transparent',
    color: '#6B4F4F',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  nextButton: {
    padding: '14px 32px',
    fontSize: 15,
    fontWeight: 600,
    border: 'none',
    borderRadius: 12,
    background: 'linear-gradient(135deg, #D4A59A 0%, #C4857A 100%)',
    color: '#FFFFFF',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginLeft: 'auto',
  },
  uploadArea: {
    display: 'flex',
    gap: 16,
  },
  uploadBox: {
    flex: 1,
  },
  uploadLabel: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: 8,
    padding: 32,
    border: '2px dashed #D4A59A',
    borderRadius: 16,
    background: 'rgba(212, 165, 154, 0.05)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'center',
  },
  uploadIcon: {
    fontSize: 36,
  },
  uploadHint: {
    fontSize: 12,
    color: '#8B7070',
  },
  coverageSection: {
    marginBottom: 20,
  },
  coverageToggle: {
    width: '100%',
    padding: '12px 16px',
    border: '1px solid #E8DDD8',
    borderRadius: 10,
    background: '#FDFBFA',
    cursor: 'pointer',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    fontSize: 14,
    color: '#6B4F4F',
  },
  coverageDetails: {
    marginTop: 12,
    padding: 20,
    background: 'rgba(212, 165, 154, 0.08)',
    borderRadius: 12,
  },
  coverageTitle: {
    fontSize: 15,
    fontWeight: 600,
    color: '#4A3636',
    marginTop: 0,
    marginBottom: 12,
  },
  coverageList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 10,
  },
  coverageItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  coverageItemName: {
    fontSize: 14,
    fontWeight: 600,
    color: '#4A3636',
  },
  coverageItemDesc: {
    fontSize: 13,
    color: '#8B7070',
  },
  coverageNote: {
    fontSize: 12,
    color: '#8B7070',
    marginTop: 12,
    marginBottom: 0,
    fontStyle: 'italic',
  },
  checkboxGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: 12,
  },
  checkboxButton: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '14px 16px',
    border: '2px solid #E8DDD8',
    borderRadius: 12,
    background: '#FDFBFA',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontSize: 14,
    color: '#4A3636',
    textAlign: 'left',
  },
  checkboxActive: {
    borderColor: '#D4A59A',
    background: 'rgba(212, 165, 154, 0.1)',
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    border: '2px solid #D4A59A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 700,
    color: '#D4A59A',
    flexShrink: 0,
  },
  verifyingBox: {
    textAlign: 'center',
    padding: '32px 0',
  },
  spinner: {
    width: 56,
    height: 56,
    border: '4px solid #E8DDD8',
    borderTopColor: '#D4A59A',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
    margin: '0 auto 24px',
  },
  verifyingText: {
    fontSize: 15,
    color: '#8B7070',
    marginBottom: 24,
  },
  verifyingSteps: {
    textAlign: 'left',
    maxWidth: 280,
    margin: '0 auto',
  },
  verifyingStep: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '8px 0',
    fontSize: 14,
    color: '#4A3636',
  },
  verifyingCheck: {
    color: '#4CAF50',
    fontWeight: 700,
  },
  verifyingPending: {
    color: '#D4A59A',
    animation: 'pulse 1.5s infinite',
  },
  successBox: {
    textAlign: 'center',
    padding: '24px 0',
  },
  successIcon: {
    fontSize: 56,
    display: 'block',
    marginBottom: 16,
  },
  successText: {
    fontSize: 18,
    color: '#4A3636',
    marginBottom: 24,
  },
  benefitsList: {
    background: 'rgba(212, 165, 154, 0.1)',
    borderRadius: 16,
    padding: 24,
    textAlign: 'left',
  },
  benefitsTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: '#6B4F4F',
    marginBottom: 16,
    marginTop: 0,
  },
  benefitsGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
  },
  benefitItem: {
    display: 'flex',
    gap: 12,
  },
  benefitCheck: {
    color: '#4CAF50',
    fontWeight: 700,
    flexShrink: 0,
  },
  benefitName: {
    display: 'block',
    fontSize: 14,
    fontWeight: 600,
    color: '#4A3636',
  },
  benefitDesc: {
    display: 'block',
    fontSize: 13,
    color: '#8B7070',
  },
  benefitNote: {
    fontSize: 12,
    color: '#8B7070',
    marginTop: 16,
    marginBottom: 0,
    fontStyle: 'italic',
  },
  pendingBox: {
    textAlign: 'center',
    padding: '24px 0',
  },
  pendingIcon: {
    fontSize: 56,
    display: 'block',
    marginBottom: 16,
  },
  pendingText: {
    fontSize: 15,
    color: '#8B7070',
    lineHeight: 1.6,
  },
  acknowledgeBox: {
    padding: '24px 0',
  },
  acknowledgeText: {
    fontSize: 15,
    color: '#8B7070',
    lineHeight: 1.6,
    marginBottom: 24,
  },
  acknowledgeLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 14,
    cursor: 'pointer',
    padding: 20,
    background: 'rgba(212, 165, 154, 0.08)',
    borderRadius: 12,
    border: '2px solid #E8DDD8',
  },
  acknowledgeCheckbox: {
    width: 24,
    height: 24,
    minWidth: 24,
    borderRadius: 6,
    border: '2px solid #D4A59A',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 700,
    color: '#D4A59A',
    background: '#FFFFFF',
    marginTop: 2,
  },
  acknowledgeCheckText: {
    fontSize: 14,
    color: '#4A3636',
    lineHeight: 1.5,
  },
  selfPayBox: {
    textAlign: 'center',
    padding: '24px 0',
  },
  selfPayIcon: {
    fontSize: 56,
    display: 'block',
    marginBottom: 16,
  },
  selfPayText: {
    fontSize: 15,
    color: '#8B7070',
    lineHeight: 1.6,
  },
  signInBox: {
    textAlign: 'center',
    padding: '32px 0',
  },
  signInIcon: {
    fontSize: 56,
    display: 'block',
    marginBottom: 16,
  },
  signInText: {
    fontSize: 15,
    color: '#8B7070',
    lineHeight: 1.6,
    maxWidth: 360,
    margin: '0 auto',
  },
  signInButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
    marginTop: 8,
  },
  dividerRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    background: '#E8DDD8',
  },
  dividerText: {
    fontSize: 13,
    color: '#8B7070',
  },
  skipLink: {
    display: 'block',
    margin: '24px auto 0',
    padding: '10px 20px',
    border: 'none',
    background: 'transparent',
    color: '#8B7070',
    fontSize: 14,
    cursor: 'pointer',
    textDecoration: 'underline',
  },
  questionText: {
    fontSize: 16,
    fontWeight: 600,
    color: '#4A3636',
    textAlign: 'center',
    marginBottom: 16,
  },
  acknowledgment: {
    textAlign: 'center',
    padding: 20,
    background: 'rgba(212, 165, 154, 0.1)',
    borderRadius: 12,
    color: '#6B4F4F',
  },
  doulaSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 600,
    color: '#6B4F4F',
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
  },
  doulaGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 16,
  },
  doulaCard: {
    padding: 20,
    border: '2px solid #E8DDD8',
    borderRadius: 16,
    background: '#FDFBFA',
    cursor: 'pointer',
    transition: 'all 0.2s',
    textAlign: 'center',
    position: 'relative',
  },
  doulaCardSelected: {
    borderColor: '#D4A59A',
    background: 'rgba(212, 165, 154, 0.1)',
  },
  doulaPhoto: {
    fontSize: 40,
    display: 'block',
    marginBottom: 12,
  },
  doulaName: {
    fontSize: 15,
    fontWeight: 600,
    color: '#4A3636',
    marginBottom: 8,
    marginTop: 0,
  },
  doulaDetail: {
    fontSize: 12,
    color: '#8B7070',
    margin: '4px 0',
  },
  addedBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    background: '#D4A59A',
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 600,
    padding: '4px 8px',
    borderRadius: 8,
  },
  showMoreButton: {
    display: 'block',
    margin: '16px auto 0',
    padding: '10px 20px',
    border: 'none',
    background: 'transparent',
    color: '#C4857A',
    fontSize: 14,
    fontWeight: 600,
    cursor: 'pointer',
  },
  rankingSection: {
    borderTop: '1px solid #E8DDD8',
    paddingTop: 24,
  },
  rankingList: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  rankingItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 16px',
    background: '#FDFBFA',
    border: '1px solid #E8DDD8',
    borderRadius: 12,
  },
  rankNumber: {
    width: 28,
    height: 28,
    background: '#D4A59A',
    color: '#FFFFFF',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: 14,
    fontWeight: 600,
  },
  rankPhoto: {
    fontSize: 24,
  },
  rankName: {
    flex: 1,
    fontSize: 15,
    fontWeight: 500,
    color: '#4A3636',
  },
  rankControls: {
    display: 'flex',
    gap: 4,
  },
  rankButton: {
    width: 28,
    height: 28,
    border: '1px solid #E8DDD8',
    borderRadius: 6,
    background: '#FFFFFF',
    cursor: 'pointer',
    fontSize: 12,
  },
  removeButton: {
    width: 28,
    height: 28,
    border: '1px solid #E8DDD8',
    borderRadius: 6,
    background: '#FFFFFF',
    cursor: 'pointer',
    fontSize: 12,
    color: '#C4857A',
  },
  completeBox: {
    textAlign: 'center',
    padding: '32px 0',
  },
  completeIcon: {
    fontSize: 64,
    display: 'block',
    marginBottom: 20,
  },
  completeText: {
    fontSize: 17,
    color: '#4A3636',
    lineHeight: 1.6,
    marginBottom: 8,
  },
  completeSubtext: {
    fontSize: 14,
    color: '#8B7070',
  },
  finalButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: 12,
    marginTop: 32,
  },
  primaryButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '18px 24px',
    fontSize: 16,
    fontWeight: 600,
    border: 'none',
    borderRadius: 12,
    background: 'linear-gradient(135deg, #D4A59A 0%, #C4857A 100%)',
    color: '#FFFFFF',
    cursor: 'pointer',
  },
  secondaryButton: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: '18px 24px',
    fontSize: 16,
    fontWeight: 600,
    border: '2px solid #D4A59A',
    borderRadius: 12,
    background: 'transparent',
    color: '#C4857A',
    cursor: 'pointer',
  },
  buttonIcon: {
    fontSize: 18,
  },
};
