  import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import './i18n';

  // --- Data Constants ---
  const sampleDoulas = [
    { id: 1, name: 'Maria Santos', specialty: 'First-time Mothers', experience: '8 years', languages: 'English, Spanish', photo: '👩🏽‍⚕️' },
    { id: 2, name: 'Keisha Williams', specialty: 'High-risk Pregnancies', experience: '12 years', languages: 'English', photo: '👩🏿‍⚕️' },
    { id: 3, name: 'Sarah Chen', specialty: 'Natural Birth Support', experience: '6 years', languages: 'English, Mandarin', photo: '👩🏻‍⚕️' },
    { id: 4, name: 'Aisha Patel', specialty: 'Postpartum Care', experience: '10 years', languages: 'English, Hindi, Gujarati', photo: '👩🏾‍⚕️' },
    { id: 5, name: 'Jennifer Moore', specialty: 'VBAC Support', experience: '9 years', languages: 'English', photo: '👩🏼‍⚕️' },
    { id: 6, name: 'Rosa Martinez', specialty: 'Teen Mothers', experience: '7 years', languages: 'English, Spanish', photo: '👩🏽‍⚕️' },
  ];

  const services = {
    birth: ['Prenatal Visits', 'Labor & Delivery Support', 'Postpartum Care', 'Lactation Support', 'Emotional Support'],
    postpartum: ['Postpartum Recovery Support', 'Lactation Support', 'Newborn Care Education', 'Emotional Support', 'Sleep Support', 'Return To Work Planning'],
    loss: ['Emotional Support During Loss', 'Hospital Accompaniment', 'Postpartum Recovery Support', 'Grief Counseling Referrals', 'Return To Work Support'],
    abortion: ['Pre-procedure Support', 'Procedure Accompaniment', 'Post-procedure Care', 'Emotional Support', 'Recovery Planning'],
  };

  const insuranceProviders = [
    { value: 'kaiser', label: 'Kaiser Permanente', type: 'All Patients' },
    { value: 'anthem', label: 'Anthem Blue Cross', type: 'All Patients' },
    { value: 'blueshield', label: 'Blue Shield of California', type: 'Medi-Cal & Commercial (with prior auth)' },
    { value: 'blueshield-promise', label: 'Blue Shield Promise Plan', type: 'Medi-Cal Only' },
    { value: 'healthnet', label: 'Health Net', type: 'Medi-Cal Only' },
    { value: 'molina', label: 'Molina Healthcare', type: 'All Patients' },
    { value: 'lacare', label: 'L.A. Care Health Plan', type: 'Medi-Cal, LACC & LACC Direct' },
    { value: 'aetna', label: 'Aetna', type: 'All Patients' },
    { value: 'cigna', label: 'Cigna', type: 'All Patients' },
    { value: 'united', label: 'United Healthcare', type: 'All Patients' },
    { value: 'bcbs', label: 'Blue Cross Blue Shield', type: 'All Patients' },
    { value: 'iehp', label: 'Inland Empire Health Plan', type: 'Medi-Cal Only' },
    { value: 'ccah', label: 'Central California Alliance for Health', type: 'Medi-Cal Only' },
    { value: 'hpsj', label: 'Health Plan of San Joaquin', type: 'Medi-Cal Only' },
    { value: 'partnership', label: 'Partnership Health Plan', type: 'Medi-Cal Only' },
    { value: 'cchp', label: 'Contra Costa Health Plan', type: 'All Patients' },
    { value: 'calviva', label: 'CalViva Health', type: 'Medi-Cal Only' },
    { value: 'sharp', label: 'SHARP', type: 'Prior Auth Required' },
    { value: 'sutter', label: 'Sutter Health Plus', type: 'Select Patients with Doula Coverage' },
    { value: 'medi-cal', label: 'Medi-Cal (Fee-for-Service)', type: 'All Medi-Cal Patients' },
    { value: 'other', label: 'Other', type: '' },
  ];

  const featuredLogos = ['Kaiser', 'Anthem', 'Health Net', 'Molina', 'L.A. Care', 'Blue Shield'];

  const coverageDetails = {
    default: {
      title: 'Typical Doula Benefit Coverage',
      description: 'Most insurance plans that cover doula services include:',
      visits: [
        { name: 'One initial visit', desc: '90 minutes' },
        { name: 'Up to 8 additional visits', desc: 'Any combination of prenatal and postpartum visits (minimum 1 hour each)' },
        { name: 'Support during labor and delivery', desc: 'Including labor and delivery resulting in a stillbirth, abortion, or miscarriage' },
        { name: 'Up to 2 extended postpartum visits', desc: '3 hour visits after delivery' },
      ],
      note: 'Coverage varies by plan. Raya Health will verify your specific benefits.',
    },
    'medi-cal': {
      title: 'Medi-Cal Doula Benefit',
      description: 'California Medi-Cal covers comprehensive doula services:',
      visits: [
        { name: 'One initial visit', desc: '90 minutes' },
        { name: 'Up to 8 additional visits', desc: 'Any combination of prenatal and postpartum visits (minimum 1 hour each)' },
        { name: 'Support during labor and delivery', desc: 'Including labor and delivery resulting in a stillbirth, abortion, or miscarriage' },
        { name: 'Up to 2 extended postpartum visits', desc: '3 hour visits after delivery' },
        { name: '9 additional postpartum visits', desc: 'With provider recommendation (Medi-Cal exclusive benefit)' },
      ],
      note: 'No prior authorization required. Standing recommendation from DHCS Medical Director covers initial services.',
    },
  };

  const convertToBase64 = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result;
        const text = typeof result === 'string' ? result : '';
        const base64 = text.split(',')[1] || '';
        resolve(base64);
      };
      reader.onerror = (error) => reject(error);
    });

  // --- Helper Component: Date Input with Picker ---
  const DateInputWithPicker = ({ label, value, onChange, error }) => {
    const pickerRef = useRef(null);

    // 1. Handle Manual Typing (Display Format: MM/DD/YYYY)
    const handleTextChange = (e) => {
      let text = e.target.value;
      // Allow numbers and slashes only
      text = text.replace(/[^0-9/]/g, '');

      // Auto-formatting slashes
      if (text.length === 2 && value.length === 1) text += '/';
      if (text.length === 5 && value.length === 4) text += '/';

      if (text.length <= 10) onChange(text);
    };

    // 2. Handle Calendar Selection (Browser returns YYYY-MM-DD)
    const handlePickerChange = (e) => {
      const dateVal = e.target.value; // YYYY-MM-DD
      if (dateVal) {
        const [year, month, day] = dateVal.split('-');
        // Convert to Display Format: MM/DD/YYYY
        onChange(`${month}/${day}/${year}`);
      }
    };

    return (
      <div style={styles.inputGroup}>
        <label style={styles.label}>{label}</label>
        <div style={styles.dateFieldWrapper}>
          <input
            style={{ ...styles.input, paddingRight: 52, ...(error ? styles.inputError : {}) }}
            type="text"
            value={value}
            onChange={handleTextChange}
            placeholder="mm/dd/yyyy"
            maxLength={10}
          />

          {/* Hidden Date Picker (Triggers via Ref) */}
          <input
            type="date"
            ref={pickerRef}
            onChange={handlePickerChange}
            style={{
              position: 'absolute', right: 0, bottom: 0,
              width: 40, height: '100%', opacity: 0, zIndex: 0
            }}
            tabIndex={-1}
          />

          <span
            style={{ ...styles.dateIcon, cursor: 'pointer', pointerEvents: 'auto' }}
            onClick={() => {
              // Try/Catch for browser compatibility
              try { pickerRef.current.showPicker(); }
              catch { pickerRef.current.focus(); }
            }}
          >
            📅
          </span>
        </div>
        {error ? <p style={styles.errorText}>{error}</p> : null}
      </div>
    );
  };

  // --- Main Component ---
  export default function PatientOnboarding({ apiUrl }) {
    const [step, setStep] = useState(0);
    const [formData, setFormData] = useState({
      firstName: '', lastName: '', phone: '', email: '',
      supportType: null,
      address: '', city: '', state: '', zip: '',
      deliveryLocation: '', deliveryUnknown: null, deliveryNotes: '',
      dob: '', babyDueDate: '',
      wantInsuranceCheck: null,
      insuranceProvider: '', otherInsurance: '', memberId: '',
      insuranceFront: null, insuranceBack: null,
      insuranceFrontBase64: null, insuranceBackBase64: null,
      selectedServices: [], doulaPreferences: '',
      rankedDoulas: [],
      otp: '',
      smsConsent: false,
      preferredContactMethod: '', // 'text', 'email', or 'phone'
      ageComplianceStatus: null, // 'under12', 'minor_12_17', or 'adult'
      isCaliforniaMinor: false
    });

    const [verificationStatus, setVerificationStatus] = useState(null);
    const [showMoreDoulas, setShowMoreDoulas] = useState(false);
    const [isVerifying, setIsVerifying] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    // New state for partial saves
    const [isSaving, setIsSaving] = useState(false);

    const [showNotAFitMessage, setShowNotAFitMessage] = useState(false);
    const [showCoverageDetails, setShowCoverageDetails] = useState(false);
    const [accountCreated, setAccountCreated] = useState(false);
    
    // Translation hook
    const { t, i18n } = useTranslation();
    
    // Language selector
    const changeLanguage = (lng) => {
      i18n.changeLanguage(lng);
    };
    const [salesforceAccountId, setSalesforceAccountId] = useState(null);
    const [hasWelcomedUser, setHasWelcomedUser] = useState(false);
    const [welcomeMessage, setWelcomeMessage] = useState(null);
    const [dateErrors, setDateErrors] = useState({ dob: '', babyDueDate: '' });

    const totalSteps = 11;

    // Debug: Log form data changes
    useEffect(() => {
      console.log("Form Data updated:", formData);
    }, [formData]);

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
        setVerificationStatus('verified'); // Force verified for demo
      }, 2500);
    };

    // ... (Ranking logic omitted for brevity, logic remains same)

    const handleNotAFit = () => {
      setShowNotAFitMessage(true);
      console.log("Triggering email to Care Coordinator: Patient dislikes options.");
    };

    const SF_ENDPOINT = apiUrl || 'https://findraya--uitpartial.sandbox.my.site.com/services/apexrest/PatientIntake/v1/';

    function parseDateParts(dateStr) {
      if (!dateStr) return null;
      if (!dateStr.includes('/')) return null;
      const parts = dateStr.split('/');
      if (parts.length !== 3) return null;
      const [mmStr, ddStr, yyyyStr] = parts.map((p) => p.trim());
      if (!mmStr || !ddStr || !yyyyStr) return null;
      if (yyyyStr.length !== 4) return null;
      const month = Number(mmStr);
      const day = Number(ddStr);
      const year = Number(yyyyStr);
      if (Number.isNaN(month) || Number.isNaN(day) || Number.isNaN(year)) return null;
      const date = new Date(year, month - 1, day);
      if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
      ) {
        return null;
      }
      return { date, year, month, day };
    }

    function validateDob(dob) {
      if (!dob) return 'Date of birth is required';
      const parsed = parseDateParts(dob);
      if (!parsed) return 'Enter a valid date in MM/DD/YYYY format';
      const { date, year } = parsed;
      const today = new Date();
      if (year < 1900 || year > today.getFullYear()) return 'Enter a realistic birth year';
      if (date > today) return 'Birth date cannot be in the future';
      return '';
    }

    function validateRelevantDate(value) {
      if (!value) return 'This date is required';
      const parsed = parseDateParts(value);
      if (!parsed) return 'Enter a valid date in MM/DD/YYYY format';
      const { year } = parsed;
      const currentYear = new Date().getFullYear();
      if (year < 1900 || year > currentYear + 1) return 'Enter a realistic year';
      return '';
    }

    const calculateAge = (dobStr) => {
      const parsed = parseDateParts(dobStr);
      if (!parsed) return null;
      const { date } = parsed;
      const today = new Date();
      let age = today.getFullYear() - date.getFullYear();
      const monthDiff = today.getMonth() - date.getMonth();
      if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < date.getDate())) {
        age--;
      }
      return age;
    };

    const formatDateForSF = (dateStr) => {
      const parsed = parseDateParts(dateStr);
      if (!parsed) return null;
      const { year, month, day } = parsed;
      const yyyy = String(year).padStart(4, '0');
      const mm = String(month).padStart(2, '0');
      const dd = String(day).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };

    // Helper function to convert Salesforce date (YYYY-MM-DD) to form format (MM/DD/YYYY)
    const formatDateFromSF = (sfDate) => {
      if (!sfDate) return '';
      console.log('formatDateFromSF input:', sfDate);
      const [year, month, day] = sfDate.split('-');
      const formatted = `${month}/${day}/${year}`;
      console.log('formatDateFromSF output:', formatted);
      return formatted;
    };

    // Helper function to map Salesforce Support Type to form value
    const mapSupportTypeToForm = (sfType) => {
      if (!sfType) return '';
      const lower = sfType.toLowerCase();
      if (lower.includes('birth')) return 'birth';
      if (lower.includes('postpartum')) return 'postpartum';
      if (lower.includes('loss') || lower.includes('miscarriage')) return 'loss';
      if (lower.includes('abortion')) return 'abortion';
      return '';
    };

    // Helper function to map Salesforce Contact Method to form value
    const mapContactMethodToForm = (sfMethod) => {
      if (!sfMethod) return '';
      const lower = sfMethod.toLowerCase();
      if (lower.includes('text')) return 'text';
      if (lower.includes('phone') && !lower.includes('text')) return 'phone';
      if (lower.includes('email')) return 'email';
      return '';
    };

    const saveProgress = async (status = 'Partial', dataOverrides = {}) => {
      setIsSaving(true);
      console.log(`Attempting ${status} save...`);

      // Merge overrides with current state
      const mergedData = { ...formData, ...dataOverrides };

      // Prepare Payload
      const payload = {
        ...mergedData,
        dob: formatDateForSF(mergedData.dob),
        babyDueDate: formatDateForSF(mergedData.babyDueDate),
        selectedServices: mergedData.selectedServices,
        formStatus: status,
        // Pass the ID if we have it. If null, Salesforce uses Email to deduplicate.
        accountId: salesforceAccountId,
        // New fields for enhanced tracking
        smsConsent: mergedData.smsConsent,
        preferredContactMethod: mergedData.preferredContactMethod,
        ageComplianceStatus: mergedData.ageComplianceStatus || null,
        isCaliforniaMinor: mergedData.isCaliforniaMinor || false,
      };

      try {
        const response = await fetch(SF_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        if (!response.ok) {
          let errorMessage = `Salesforce error (${response.status})`;
          try {
            const text = await response.text();
            if (text) {
              try {
                const body = JSON.parse(text);
                if (body && body.message) {
                  errorMessage = body.message;
                } else {
                  errorMessage = text;
                }
              } catch {
                errorMessage = text;
              }
            }
          } catch {
          }
          console.error("Salesforce saveProgress error", errorMessage);
          setIsSaving(false);
          return { error: true, message: errorMessage };
        }

        const data = await response.json().catch(() => null);
        console.log("Salesforce saveProgress response body", data);
        if (data && data.id) {
          // Check for returning user (Duplicate Found)
          if (data.isExisting === 'true') {
             setWelcomeMessage("Welcome back! We've found your existing account and loaded your information.");
             setHasWelcomedUser(true);
             
             // Map existing data to form if available
             if (data.existingData) {
               const existing = data.existingData;
               console.log("Mapping existing data to form:", existing);
               
               // Debug date conversion
               console.log('Raw DOB from SF:', existing.dob);
               console.log('Raw babyDueDate from SF:', existing.babyDueDate);
               const convertedDob = formatDateFromSF(existing.dob);
               const convertedBabyDueDate = formatDateFromSF(existing.babyDueDate);
               console.log('Converted DOB:', convertedDob);
               console.log('Converted babyDueDate:', convertedBabyDueDate);
               
               setFormData(prev => ({
                 ...prev,
                 // Basic Info - only update if we don't already have it
                 firstName: existing.firstName || prev.firstName,
                 lastName: existing.lastName || prev.lastName,
                 email: existing.email || prev.email,
                 phone: existing.phone || prev.phone,
                 
                 // Address
                 address: existing.address || prev.address,
                 city: existing.city || prev.city,
                 state: existing.state || prev.state,
                 zip: existing.zip || prev.zip,
                 
                 // Support Type
                 supportType: mapSupportTypeToForm(existing.supportType) || prev.supportType,
                 
                 // Dates - convert from YYYY-MM-DD to MM/DD/YYYY
                 dob: convertedDob || prev.dob,
                 babyDueDate: convertedBabyDueDate || prev.babyDueDate,
                 
                 // Delivery Location
                 deliveryLocation: existing.deliveryLocation || prev.deliveryLocation,
                 deliveryUnknown: existing.deliveryUnknown ?? prev.deliveryUnknown,
                 deliveryNotes: existing.deliveryNotes || prev.deliveryNotes,
                 
                 // Services - already an array from Salesforce
                 selectedServices: existing.selectedServices || prev.selectedServices,
                 
                 // Doula Preferences
                 doulaPreferences: existing.doulaPreferences || prev.doulaPreferences,
                 
                 // Contact Preferences
                 preferredContactMethod: mapContactMethodToForm(existing.preferredContactMethod) || prev.preferredContactMethod,
                 smsConsent: existing.smsConsent ?? prev.smsConsent,
                 
                 // Age Compliance
                 ageComplianceStatus: existing.ageComplianceStatus || prev.ageComplianceStatus,
                 isCaliforniaMinor: existing.isCaliforniaMinor ?? prev.isCaliforniaMinor,
                 
                 // Insurance
                 insuranceProvider: existing.insuranceProvider || prev.insuranceProvider,
                 memberId: existing.memberId || prev.memberId,
                 wantInsuranceCheck: existing.wantInsuranceCheck ?? prev.wantInsuranceCheck,
                 
                 // Other
                 otherInsurance: existing.otherInsurance || prev.otherInsurance,
               }));
               
               console.log('Form data updated with existing data');
             }
          }
          setSalesforceAccountId(data.id);
          console.log(`${status} save success. SF ID:`, data.id);
          if (formData.insuranceFrontBase64 || formData.insuranceBackBase64) {
            setFormData(prev => ({
              ...prev,
              insuranceFrontBase64: null,
              insuranceBackBase64: null,
            }));
          }
        }
        setIsSaving(false);
        return data || { status: 'success' };
      } catch (error) {
        console.error("saveProgress error", error);
        setIsSaving(false);
        return { error: true, message: error instanceof Error ? error.message : 'Network error' };
      }
    };

    const handleSubmit = async () => {
      if (accountCreated) {
        window.location.href = 'https://care.findraya.com/';
        return;
      }

      setIsSubmitting(true);

      try {
        const result = await saveProgress('Complete');

        if (!result || result.error) {
          setIsSubmitting(false);
          const msg = result && result.message
            ? result.message
            : "Something went wrong sending your information. Please try again.";
          alert(msg);
          return;
        }

        setAccountCreated(true);
        window.location.href = 'https://care.findraya.com/';
      } catch (error) {
        console.error("Submission error", error);
        setIsSubmitting(false);
        alert("Something went wrong sending your information. Please try again.");
      }
    };

    const isMediCal = () => {
      const provider = formData.insuranceProvider.toLowerCase();
      return provider.includes('medi-cal') ||
        provider === 'healthnet' ||
        provider === 'lacare' ||
        provider === 'blueshield-promise' ||
        provider === 'iehp' ||
        provider === 'ccah' ||
        provider === 'hpsj' ||
        provider === 'partnership' ||
        provider === 'calviva';
    };

    const getDateLabel = () => {
      switch (formData.supportType) {
        case 'birth': return "Baby's Due Date";
        case 'postpartum': return "Baby's Birth Date";
        case 'loss': return 'Date of Loss';
        case 'abortion': return 'Procedure Date';
        default: return 'Relevant Date';
      }
    };

    const isValidEmail = (email) => {
      if (!email) return false;
      const trimmed = email.trim();
      const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return regex.test(trimmed);
    };

    const formatPhoneInput = (value) => {
      const digits = value.replace(/\D/g, '').slice(0, 10);
      if (digits.length === 0) return '';
      if (digits.length < 4) return `(${digits}`;
      if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    };

    const isValidPhone = (phone) => {
      if (!phone) return false;
      const regex = /^\(\d{3}\) \d{3}-\d{4}$/;
      return regex.test(phone.trim());
    };

    const formatCityInput = (value) => {
      return value.replace(/[^a-zA-Z\s'-]/g, '');
    };

    const formatZipInput = (value) => {
      return value.replace(/\D/g, '').slice(0, 5);
    };

    // --- Subcomponents ---

    const ProgressBar = () => (
      <div style={styles.progressContainer}>
        <div style={styles.progressTrack}>
          <div style={{ ...styles.progressFill, width: `${(step / (totalSteps - 1)) * 100}%` }} />
        </div>
        <span style={styles.progressText}>{t('common.step')} {step + 1} {t('common.of')} {totalSteps}</span>
      </div>
    );

    const NavigationButtons = ({ canContinue = true, onNext, showBack = true, nextLabel, onBack, isLoading = false }) => (
      <div style={styles.navButtons}>
        {step > 0 && showBack && (
          <button
            style={styles.backButton}
            onClick={onBack || (() => setStep(s => s - 1))}
            disabled={isLoading}
          >
            {t('nav.back')}
          </button>
        )}
        <button
          style={{ ...styles.nextButton, opacity: canContinue ? 1 : 0.5 }}
          onClick={onNext || (() => setStep(s => s + 1))}
          disabled={!canContinue || isLoading}
        >
          {isLoading && (
            <span style={styles.buttonSpinner} />
          )}
          <span>{nextLabel || t('nav.continue')}</span>
        </button>
      </div>
    );

    const InsuranceLogos = () => (
      <div style={styles.logoSection}>
        <p style={styles.logoLabel}>{t('insurance.plansTitle')}</p>
        <div style={styles.logoGrid}>
          {featuredLogos.map((logo, idx) => (
            <div key={idx} style={styles.logoItem}>{logo}</div>
          ))}
        </div>
      </div>
    );

    const CoverageDropdown = () => {
      const isMediCalPlan = isMediCal();
      const coverage = isMediCalPlan ? coverageDetails['medi-cal'] : coverageDetails['default'];
      return (
        <div style={styles.coverageSection}>
          <button style={styles.coverageToggle} onClick={() => setShowCoverageDetails(!showCoverageDetails)}>
            <span>View typical coverage details</span>
            <span>{showCoverageDetails ? '▲' : '▼'}</span>
          </button>
          {showCoverageDetails && (
            <div style={styles.coverageDetails}>
              <h4 style={styles.coverageTitle}>{coverage.title}</h4>
              <p style={styles.coverageDesc}>{coverage.description}</p>
              <div style={styles.coverageList}>
                {coverage.visits.map((visit, idx) => (
                  <div key={idx} style={styles.coverageItem}>
                    <span style={styles.coverageCheck}>✓</span>
                    <div><span style={styles.coverageItemName}>{visit.name}</span><span style={styles.coverageItemDesc}>{visit.desc}</span></div>
                  </div>
                ))}
              </div>
              <p style={styles.coverageNote}>{coverage.note}</p>
            </div>
          )}
        </div>
      );
    };

    // --- Render Steps ---

    const renderStep = () => {
      switch (step) {
        case 0:
          return (
            <div style={styles.stepContent}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <span style={{ fontSize: 48 }}>🌸</span>
              </div>
              <h2 style={{ ...styles.stepTitle, textAlign: 'center' }}>{t('welcome.title')}</h2>
              <p style={{ ...styles.stepSubtitle, textAlign: 'center' }}>{t('welcome.subtitle')}</p>
              <div style={styles.inputGroup}>
                <label style={styles.label}>{t('welcome.firstName')}</label>
                <input style={styles.input} type="text" value={formData.firstName} onChange={(e) => updateForm('firstName', e.target.value)} placeholder={t('welcome.firstNamePlaceholder')} />
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>{t('welcome.lastName')}</label>
                <input style={styles.input} type="text" value={formData.lastName} onChange={(e) => updateForm('lastName', e.target.value)} placeholder={t('welcome.lastNamePlaceholder')} />
              </div>
              <NavigationButtons canContinue={formData.firstName && formData.lastName} />
            </div>
          );

        case 1:
          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('supportType.title')}</h2>
              <p style={styles.stepSubtitle}>{t('supportType.subtitle')}</p>
              <div style={styles.supportTypeCards}>
                {[
                  { type: 'birth', icon: '👶', title: t('supportType.birth'), desc: t('supportType.birthDesc') },
                  { type: 'postpartum', icon: '🤱', title: t('supportType.postpartum'), desc: t('supportType.postpartumDesc') },
                  { type: 'loss', icon: '🤍', title: t('supportType.loss'), desc: t('supportType.lossDesc') },
                  { type: 'abortion', icon: '💜', title: t('supportType.abortion'), desc: t('supportType.abortionDesc') },
                ].map(({ type, icon, title, desc }) => (
                  <button key={type} style={{ ...styles.supportCard, ...(formData.supportType === type ? styles.supportCardActive : {}) }} onClick={() => { updateForm('supportType', type); setTimeout(() => setStep(2), 300); }}>
                    <span style={styles.supportIcon}>{icon}</span>
                    <div><span style={styles.supportTitle}>{title}</span><span style={styles.supportDesc}>{desc}</span></div>
                  </button>
                ))}
              </div>
            </div>
          );

        case 2: {
          // --- STEP 2: EMAIL & PHONE (Partial Save Trigger) ---
          // Explicit Validation Logic
          const email = formData.email ? formData.email.trim() : '';
          const phone = formData.phone ? formData.phone.trim() : '';
          
          const hasEmail = email.length > 0;
          const hasPhone = phone.length > 0;
          
          const isEmailValid = !hasEmail || isValidEmail(email);
          const isPhoneValid = !hasPhone || isValidPhone(phone);
          
          const pref = formData.preferredContactMethod;
          
          // Preference Validation
          let isPreferenceSatisfied = false;
          let showPreferenceError = false;
          let showEmailPreferenceError = false;

          if (pref === 'email') {
            isPreferenceSatisfied = hasEmail && isEmailValid;
            if (!hasEmail) showEmailPreferenceError = true;
          } else if (pref === 'text' || pref === 'phone') {
            isPreferenceSatisfied = hasPhone && isPhoneValid;
            if (!hasPhone) showPreferenceError = true;
          }
          
          // SMS Consent Validation
          // Only strict if preference is TEXT.
          const isSmsConsentValid = (pref !== 'text') || formData.smsConsent;

          // Double check: We need a preference selected to continue
          const canContinue = isPreferenceSatisfied && isEmailValid && isPhoneValid && isSmsConsentValid && !!pref;

          // Error Flags for UI
          const showEmailError = hasEmail && !isEmailValid;
          const showPhoneError = hasPhone && !isPhoneValid;

          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('contact.title')}</h2>
              <p style={styles.stepSubtitle}>{t('contact.subtitle')}</p>
              <div style={styles.inputGroup}>
                <label style={styles.label}>✉️ {t('contact.email')}</label>
                <input
                  style={{ ...styles.input, ...(showEmailError ? styles.inputError : {}) }}
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateForm('email', e.target.value)}
                  placeholder={t('contact.emailPlaceholder')}
                />
                {showEmailError && (
                  <p style={styles.errorText}>{t('contact.emailError', 'Please enter a valid email address')}</p>
                )}
              </div>
              <div style={styles.andOrDivider}>
                <div style={styles.dividerLine}></div>
                <span style={styles.andOrText}>{t('common.andOr')}</span>
                <div style={styles.dividerLine}></div>
              </div>
              <div style={styles.inputGroup}>
                <label style={styles.label}>📱 {t('contact.phone')}</label>
                <input
                  style={{ ...styles.input, ...(showPhoneError ? styles.inputError : {}) }}
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => updateForm('phone', formatPhoneInput(e.target.value))}
                  placeholder={t('contact.phonePlaceholder')}
                />
                <p style={styles.inputHint}>{t('contact.phoneHint')}</p>
                {showPhoneError && (
                  <p style={styles.errorText}>{t('contact.phoneError', 'Please enter a valid phone number')}</p>
                )}
              </div>

              <div style={styles.inputGroup}>
                <label style={styles.label}>{t('contact.preferredMethod')}</label>
                <div style={styles.radioGroup}>
                   <label style={styles.radioLabel}>
                     <input
                       type="radio"
                       name="contactMethod"
                       value="email"
                       checked={formData.preferredContactMethod === 'email'}
                       onChange={(e) => updateForm('preferredContactMethod', e.target.value)}
                       style={styles.radioInput}
                     />
                     {t('contact.emailMethod')}
                   </label>
                   <label style={styles.radioLabel}>
                     <input
                       type="radio"
                       value="text"
                       name="contactMethod"
                       checked={formData.preferredContactMethod === 'text'}
                       onChange={(e) => updateForm('preferredContactMethod', e.target.value)}
                       style={styles.radioInput}
                     />
                     {t('contact.textMethod')}
                   </label>
                   <label style={styles.radioLabel}>
                     <input
                       type="radio"
                       value="phone"
                       name="contactMethod"
                       checked={formData.preferredContactMethod === 'phone'}
                       onChange={(e) => updateForm('preferredContactMethod', e.target.value)}
                       style={styles.radioInput}
                     />
                     {t('contact.phoneMethod')}
                   </label>
                </div>
                {showPreferenceError && (
                  <p style={styles.errorText}>{t('contact.phoneRequiredForPreference', 'Phone number required for this method')}</p>
                )}
                {showEmailPreferenceError && (
                  <p style={styles.errorText}>{t('contact.emailRequiredForPreference', 'Email address required for this method')}</p>
                )}
              </div>
              
              {/* TCPA Consent Checkbox */}
              {/* TCPA Consent Checkbox */}
              {formData.preferredContactMethod === 'text' && (
                <>
                  <label style={styles.checkboxLabel}>
                    <input
                      type="checkbox"
                      checked={formData.smsConsent}
                      onChange={(e) => updateForm('smsConsent', e.target.checked)}
                      style={styles.checkboxInput}
                    />
                    <span style={styles.checkboxCustom}>{formData.smsConsent && '✓'}</span>
                    <span style={styles.checkboxText}>
                      {t('contact.consent')}
                    </span>
                  </label>
                  <p style={{ ...styles.inputHint, marginTop: 8 }}>{t('contact.consentNote')}</p>
                </>
              )}

              {/* UPDATED NAVIGATION:
                1. Triggers saveProgress('Partial')
                2. Passes isLoading state to disable button while saving
                3. Delays step transition for returning users to show welcome message
              */}
              <NavigationButtons
                canContinue={canContinue}
                isLoading={isSaving}
                onNext={async () => {
                  const result = await saveProgress('Partial');

                  if (!result || result.error) {
                    const msg = result && result.message
                      ? result.message
                      : "We could not save your info. Please try again.";
                    alert(msg);
                    return;
                  }

                  // If returning user, set welcome message FIRST, then delay step transition
                  // This ensures the message is visible before navigating away
                  if (result.isExisting === 'true') {
                    console.log('Returning user detected - showing welcome message first');
                    // Welcome message is already set in saveProgress when isExisting is true
                    // Give user 3 seconds to read the welcome message before transitioning
                    setTimeout(() => setStep(3), 3000); // 3 second delay for better visibility
                  } else {
                    setStep(3);
                  }
                }}
              />
            </div>
          );
        }

        case 3:
          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('address.title')}</h2>
              <p style={styles.stepSubtitle}>{t('address.subtitle')}</p>
              <div style={styles.inputGroup}>
                <label style={styles.label}>📍 Zip Code</label>
                <input
                  style={styles.input}
                  type="text"
                  value={formData.zip}
                  onChange={(e) => updateForm('zip', formatZipInput(e.target.value))}
                  placeholder={t('address.zipPlaceholder')}
                  maxLength={5}
                />
              </div>
              <NavigationButtons
                canContinue={formData.zip && formData.zip.length === 5}
                onNext={() => {
                  setStep(4);
                }}
              />
            </div>
          );

        case 4: {
          // Conditional logic based on support type
          const getCareLocationText = () => {
            switch (formData.supportType) {
              case 'birth':
                return {
                  title: t('careLocation.birthTitle'),
                  subtitle: t('careLocation.birthSubtitle'),
                  placeholder: t('careLocation.placeholder')
                };
              case 'abortion':
                return {
                  title: t('careLocation.abortionTitle'),
                  subtitle: t('careLocation.abortionSubtitle'),
                  placeholder: t('careLocation.placeholder')
                };
              case 'postpartum':
                return {
                  title: t('careLocation.postpartumTitle'),
                  subtitle: t('careLocation.postpartumSubtitle'),
                  placeholder: t('careLocation.placeholder')
                };
              case 'loss':
                return {
                  title: t('careLocation.lossTitle'),
                  subtitle: t('careLocation.lossSubtitle'),
                  placeholder: t('careLocation.placeholder')
                };
              default:
                return {
                  title: t('careLocation.birthTitle'),
                  subtitle: t('careLocation.birthSubtitle'),
                  placeholder: t('careLocation.placeholder')
                };
            }
          };

          const locationText = getCareLocationText();
          
          // Skip this step for loss support type
          if (!locationText) {
            setStep(5);
            return null;
          }

          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{locationText.title}</h2>
              <p style={styles.stepSubtitle}>{locationText.subtitle}</p>
              <div style={styles.inputGroup}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={styles.label}>📍 {t('careLocation.location')}</label>
                  {formData.deliveryLocation && !formData.deliveryUnknown && (
                    <button
                      type="button"
                      style={styles.clearLink}
                      onClick={() => {
                        updateForm('deliveryLocation', '');
                        updateForm('deliveryNotes', '');
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>
                <div style={styles.mapInputWrapper}>
                  <input
                    style={{ ...styles.input, ...styles.mapInput, opacity: formData.deliveryUnknown ? 0.5 : 1 }}
                    type="text"
                    value={formData.deliveryLocation}
                    onChange={(e) => updateForm('deliveryLocation', e.target.value)}
                    placeholder={locationText.placeholder}
                    disabled={formData.deliveryUnknown}
                    list="hospitals"
                  />
                  <datalist id="hospitals">
                    <option value="Cedars-Sinai Medical Center, Los Angeles" />
                    <option value="UCLA Medical Center, Los Angeles" />
                    <option value="Kaiser Permanente Los Angeles Medical Center" />
                    <option value="Providence Saint John's Health Center, Santa Monica" />
                    <option value="Good Samaritan Hospital, Los Angeles" />
                    <option value="Huntington Hospital, Pasadena" />
                    <option value="Long Beach Memorial Medical Center" />
                    <option value="Hoag Hospital, Newport Beach" />
                    <option value="Sharp Mary Birch Hospital, San Diego" />
                    <option value="UCSD Medical Center, San Diego" />
                    <option value="Stanford Health Care, Palo Alto" />
                    <option value="UCSF Medical Center, San Francisco" />
                    <option value="Sutter Health CPMC, San Francisco" />
                    <option value="Kaiser Permanente San Francisco" />
                    <option value="John Muir Medical Center, Walnut Creek" />
                    <option value="Community Regional Medical Center, Fresno" />
                    <option value="UC Davis Medical Center, Sacramento" />
                    <option value="Loma Linda University Medical Center" />
                    <option value="Riverside Community Hospital" />
                    <option value="Kaiser Permanente Riverside" />
                    <option value="Birth Center (specify in notes)" />
                    <option value="Home Birth" />
                    <option value="At Home" />
                    <option value="Other (specify in notes)" />
                  </datalist>
                </div>
                <p style={styles.inputHint}>{t('careLocation.hint')}</p>
              </div>
              {formData.deliveryLocation && formData.deliveryLocation.toLowerCase().includes('specify in notes') && (
                <div style={{ ...styles.inputGroup, marginTop: 16 }}>
                  <label style={styles.label}>Notes (optional)</label>
                  <textarea
                    style={{ ...styles.input, minHeight: 80 }}
                    value={formData.deliveryNotes}
                    onChange={(e) => updateForm('deliveryNotes', e.target.value)}
                    placeholder={t('careLocation.notesPlaceholder')}
                  />
                </div>
              )}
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
                <span style={styles.checkboxCustom}>{formData.deliveryUnknown && '✓'}</span>
                <span style={styles.checkboxText}>{t('careLocation.unknownCheckbox')}</span>
              </label>
              <NavigationButtons
                canContinue={formData.deliveryLocation || formData.deliveryUnknown}
                onNext={() => {
                  setStep(5);
                }}
              />
            </div>
          );
        }

        case 5: {
          // Calculate age for compliance check
          const age = calculateAge(formData.dob);
          const ageUnder12 = age !== null && age < 12;
          const ageMinor = age !== null && age >= 12 && age < 18;
          const isCaliforniaMinor = formData.state === 'CA' && ageMinor;
          
          // Get care-type-specific title and subtitle
          const getCareTypeText = () => {
            switch (formData.supportType) {
              case 'birth':
                return {
                  title: t('careType.birth.title'),
                  subtitle: "",
                  dateLabel: t('careType.birth.dateLabel'),
                  dateSubtitle: t('careType.birth.dateSubtitle'),
                  icon: '👶🏻'
                };
              case 'abortion':
                return {
                  title: t('careType.abortion.title'),
                  subtitle: "",
                  dateLabel: t('careType.abortion.dateLabel'),
                  dateSubtitle: t('careType.abortion.dateSubtitle'),
                  icon: '📅'
                };
              case 'loss':
                return {
                  title: t('careType.loss.title'),
                  subtitle: "",
                  dateLabel: t('careType.loss.dateLabel'),
                  dateSubtitle: t('careType.loss.dateSubtitle'),
                  icon: '🤍'
                };
              case 'postpartum':
                return {
                  title: t('careType.postpartum.title'),
                  subtitle: "",
                  dateLabel: t('careType.postpartum.dateLabel'),
                  dateSubtitle: t('careType.postpartum.dateSubtitle'),
                  icon: '👶🏻'
                };
              default:
                return {
                  title: t('dates.title'),
                  subtitle: "",
                  dateLabel: t('careType.birth.dateLabel'),
                  dateSubtitle: "",
                  icon: '👶🏻'
                };
            }
          };

          const careTypeText = getCareTypeText();
          
          // Debug: Log what supportType is being used
          console.log('Step 5 - supportType:', formData.supportType);
          console.log('Step 5 - careTypeText:', careTypeText);
          
          // Determine if conditional date is required
          const isDateOptional = formData.supportType === 'abortion' || formData.supportType === 'loss';
          const skipConditionalDate = ageUnder12; // Skip for under 12
          
          // Validation
          const dobError = dateErrors.dob;
          const babyDueDateError = dateErrors.babyDueDate;
          
          // Can continue logic
          let canContinue = Boolean(formData.dob);
          if (!skipConditionalDate && !isDateOptional) {
            // Required for birth and postpartum (unless under 12)
            canContinue = canContinue && Boolean(formData.babyDueDate);
          }
          
          // Hide continue button for under 12
          const hideContinueButton = ageUnder12;

          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{careTypeText.title}</h2>
              <p style={styles.stepSubtitle}>{careTypeText.subtitle}</p>

              <DateInputWithPicker
                label={`👩🏻 ${t('dates.dobLabel')}`}
                value={formData.dob}
                onChange={(val) => {
                  updateForm('dob', val);
                  if (dateErrors.dob) {
                    setDateErrors((prev) => ({ ...prev, dob: '' }));
                  }
                }}
                error={dobError}
              />
              
              {/* Age Compliance Messages */}
              {ageUnder12 && (
                <div style={{ padding: 16, background: 'rgba(217, 48, 37, 0.1)', borderRadius: 8, marginTop: 16, marginBottom: 16 }}>
                  <p style={{ fontSize: 14, color: '#D93025', margin: 0, fontWeight: 600 }}>
                    {t('dates.ageComplianceUnder12Title')}
                  </p>
                  <p style={{ fontSize: 13, color: '#5A6B5A', margin: '8px 0 0 0' }}>
                    {t('dates.ageComplianceUnder12Text')}
                  </p>
                </div>
              )}
              
              {isCaliforniaMinor && age === 12 && (
                <div style={{ padding: 16, background: 'rgba(74, 93, 74, 0.08)', borderRadius: 8, marginTop: 16, marginBottom: 16 }}>
                  <p style={{ fontSize: 14, color: '#2D3A2D', margin: 0, fontWeight: 600 }}>
                    {t('dates.ageComplianceUnder12Title')}
                  </p>
                  <p style={{ fontSize: 13, color: '#2D3A2D', margin: '8px 0 0 0' }}>
                    {t('dates.ageComplianceUnder12Text')}
                  </p>
                </div>
              )}
              
              {isCaliforniaMinor && age > 12 && age < 18 && (
                <div style={{ padding: 16, background: 'rgba(74, 93, 74, 0.08)', borderRadius: 8, marginTop: 16, marginBottom: 16 }}>
                  <p style={{ fontSize: 14, color: '#2D3A2D', margin: 0, fontWeight: 600 }}>
                    {t('dates.ageComplianceMinorTitle')}
                  </p>
                  <p style={{ fontSize: 13, color: '#2D3A2D', margin: '8px 0 0 0' }}>
                    {t('dates.ageComplianceMinorText')}
                  </p>
                  <p style={{ fontSize: 13, color: '#2D3A2D', margin: '8px 0 0 0' }}>
                    {t('dates.ageComplianceMinorHelp')}
                  </p>
                </div>
              )}
              
              {ageMinor && !isCaliforniaMinor && (
                <div style={{ padding: 16, background: 'rgba(74, 93, 74, 0.08)', borderRadius: 8, marginTop: 16, marginBottom: 16 }}>
                  <p style={{ fontSize: 13, color: '#2D3A2D', margin: 0 }}>
                    {t('dates.ageComplianceGenericMinor')}
                  </p>
                </div>
              )}

              {/* Conditional Date Field - Skip for under 12 */}
              {!skipConditionalDate && (
                <DateInputWithPicker
                  label={`${careTypeText.icon} ${careTypeText.dateLabel}`}
                  value={formData.babyDueDate}
                  onChange={(val) => {
                    updateForm('babyDueDate', val);
                    if (dateErrors.babyDueDate) {
                      setDateErrors((prev) => ({ ...prev, babyDueDate: '' }));
                    }
                  }}
                  error={babyDueDateError}
                />
              )}
              
              {!skipConditionalDate && careTypeText.dateSubtitle && (
                <p style={styles.inputHint}>{careTypeText.dateSubtitle}</p>
              )}

              {/* Navigation - Hide continue button for under 12 */}
              {!hideContinueButton && (
                <NavigationButtons
                  canContinue={canContinue}
                  onNext={async () => {
                    const dobValidation = validateDob(formData.dob);
                    let babyDateValidation = '';
                    
                    // Only validate conditional date if not skipped and not optional or has value
                    if (!skipConditionalDate) {
                      if (!isDateOptional) {
                        // Required for birth and postpartum
                        babyDateValidation = validateRelevantDate(formData.babyDueDate);
                      } else if (formData.babyDueDate) {
                        // Optional but validate if provided
                        babyDateValidation = validateRelevantDate(formData.babyDueDate);
                      }
                    }
                    
                    if (dobValidation || babyDateValidation) {
                      setDateErrors({
                        dob: dobValidation,
                        babyDueDate: babyDateValidation,
                      });
                      return;
                    }
                    
                    // Store age compliance status
                    if (age < 12) {
                      updateForm('ageComplianceStatus', 'under12');
                      updateForm('isCaliforniaMinor', false);
                      // Auto-submit partial data for under 12
                      const result = await saveProgress('Partial - Age Compliance');
                      if (!result || result.error) {
                        alert('We could not save your information. Please try again.');
                        return;
                      }
                      // Show blocking screen (will be Step 5.5)
                      setStep(5.5);
                    } else if (age >= 12 && age < 18) {
                      updateForm('ageComplianceStatus', 'minor_12_17');
                      updateForm('isCaliforniaMinor', formData.state === 'CA');
                      setStep(6);
                    } else {
                      updateForm('ageComplianceStatus', 'adult');
                      updateForm('isCaliforniaMinor', false);
                      setStep(6);
                    }
                  }}
                />
              )}
              
              {/* Back button always visible */}
              {/* Special Navigation for Under 12: Back + Explicit Submit */}
              {hideContinueButton && (
                <div style={styles.navButtons}>
                  <button
                    style={styles.backButton}
                    onClick={() => setStep(s => s - 1)}
                  >
                    {t('nav.back')}
                  </button>
                  <button
                    style={styles.primaryButton}
                    disabled={isSaving}
                    onClick={async () => {
                      // Explicitly set flags and save with overrides
                      updateForm('ageComplianceStatus', 'under12');
                      updateForm('isCaliforniaMinor', false);
                      
                      const result = await saveProgress('Partial - Age Compliance', {
                        ageComplianceStatus: 'under12',
                        isCaliforniaMinor: false
                      });
                      
                      if (!result || result.error) {
                        alert('We could not save your information. Please check your connection and try again.');
                        return;
                      }
                      
                      // Proceed to blocking screen
                      setStep(5.5);
                    }}
                  >
                    {isSaving ? (
                      <div style={styles.buttonSpinner} />
                    ) : (
                      t('dates.submit')
                    )}
                  </button>
                </div>
              )}
            </div>
          );
        }
        
        // New Step 5.5: Age Compliance Blocking Screen (for under 12 only)
        case 5.5: {
          return (
            <div style={styles.stepContent}>
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <span style={{ fontSize: 48 }}>🌸</span>
              </div>
              <h2 style={{ ...styles.stepTitle, textAlign: 'center' }}>{t('dates.ageComplianceUnder12Title')}</h2>
              <div style={{ 
                padding: 24, 
                background: 'rgba(74, 93, 74, 0.08)', 
                borderRadius: 12, 
                marginTop: 24,
                marginBottom: 24
              }}>
                <p style={{ fontSize: 15, color: '#2D3A2D', margin: 0, lineHeight: 1.6, textAlign: 'center' }}>
                  {t('dates.ageComplianceUnder12Text')}
                </p>
              </div>
              <div style={{ 
                padding: 16, 
                background: 'rgba(74, 93, 74, 0.05)', 
                borderRadius: 8,
                textAlign: 'center'
              }}>
                <p style={{ fontSize: 13, color: '#5A6B5A', margin: 0 }}>
                  ✓ Your information has been received
                </p>
              </div>
            </div>
          );
        }

        case 6:
          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('insurance.checkTitle')}</h2>
              <p style={styles.stepSubtitle}>{t('insurance.checkSubtitle')}</p>
              <div style={styles.optionCards}>
                <button style={{ ...styles.optionCard, ...(formData.wantInsuranceCheck === true ? styles.optionCardActive : {}) }} onClick={() => updateForm('wantInsuranceCheck', true)}>
                  <span style={styles.optionEmoji}>✓</span><span style={styles.optionText}>{t('insurance.yes')}</span>
                </button>
                <button style={{ ...styles.optionCard, ...(formData.wantInsuranceCheck === false ? styles.optionCardActive : {}) }} onClick={() => updateForm('wantInsuranceCheck', false)}>
                  <span style={styles.optionEmoji}>→</span><span style={styles.optionText}>{t('insurance.no')}</span>
                </button>
              </div>
              <NavigationButtons
                canContinue={formData.wantInsuranceCheck !== null}
                onNext={() => {
                  setStep(formData.wantInsuranceCheck ? 7 : 10);
                }}
              />
            </div>
          );

        case 7:
          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('insurance.detailsTitle')}</h2>
              <p style={styles.stepSubtitle}>{t('insurance.detailsSubtitle')}</p>
              <InsuranceLogos />
              <div style={styles.inputGroup}>
                <label style={styles.label}>{t('insurance.provider')}</label>
                <select
                  style={styles.select}
                  value={formData.insuranceProvider}
                  onChange={(e) => {
                    const value = e.target.value;
                    updateForm('insuranceProvider', value);
                    if (value) {
                      setShowCoverageDetails(true);
                    }
                  }}
                >
                  <option value="">{t('insurance.providerPlaceholder')}</option>
                  {insuranceProviders.map(provider => (
                    <option key={provider.value} value={provider.value}>{provider.label} {provider.type ? `(${provider.type})` : ''}</option>
                  ))}
                </select>
              </div>
              {formData.insuranceProvider === 'other' && (
                <div style={styles.inputGroup}>
                  <label style={styles.label}>{t('insurance.other')}</label>
                  <input style={styles.input} type="text" value={formData.otherInsurance} onChange={(e) => updateForm('otherInsurance', e.target.value)} placeholder={t('insurance.otherPlaceholder')} />
                </div>
              )}

              {formData.insuranceProvider && <CoverageDropdown />}

              <NavigationButtons
                canContinue={true}
                onNext={() => {
                  setStep(8);
                }}
              />
              <button style={styles.skipLink} onClick={() => setStep(10)}>{t('insurance.skip')}</button>
            </div>
          );

        case 8: // Upload & Verification
          const isMandatory = formData.wantInsuranceCheck === true;
          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('verification.title')}</h2>
              <p style={styles.stepSubtitle}>{t('verification.subtitle')}</p>
              <div style={styles.inputGroup}>
                <label style={styles.label}>{t('verification.memberId')}</label>
                <input style={styles.input} type="text" value={formData.memberId} onChange={(e) => updateForm('memberId', e.target.value)} placeholder={t('verification.memberIdPlaceholder')} />
              </div>
              <div style={styles.andOrDivider}>
                <div style={styles.dividerLine}></div>
                <span style={styles.andOrText}>{t('verification.orDivider')}</span>
                <div style={styles.dividerLine}></div>
              </div>
              <div style={styles.uploadArea}>
                <div style={styles.uploadBox}>
                  <input type="file" accept="image/*" id="front-upload" style={{ display: 'none' }}
                    onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        updateForm('insuranceFront', e.target.files[0].name);
                        updateForm('insuranceFrontBase64', await convertToBase64(e.target.files[0]));
                      }
                    }}
                  />
                  <label htmlFor="front-upload" style={styles.uploadLabel}>
                    <span style={styles.uploadIcon}>{formData.insuranceFront ? '✓' : '📄'}</span>
                    <span>{formData.insuranceFront || t('verification.frontCard')}</span>
                    <span style={styles.uploadHint}>{t('verification.uploadClick')}</span>
                  </label>
                </div>
                <div style={styles.uploadBox}>
                  <input type="file" accept="image/*" id="back-upload" style={{ display: 'none' }}
                    onChange={async (e) => {
                      if (e.target.files?.[0]) {
                        updateForm('insuranceBack', e.target.files[0].name);
                        updateForm('insuranceBackBase64', await convertToBase64(e.target.files[0]));
                      }
                    }}
                  />
                  <label htmlFor="back-upload" style={styles.uploadLabel}>
                    <span style={styles.uploadIcon}>{formData.insuranceBack ? '✓' : '📄'}</span>
                    <span>{formData.insuranceBack || t('verification.backCard')}</span>
                    <span style={styles.uploadHint}>{t('verification.uploadClick')}</span>
                  </label>
                </div>
              </div>
              <NavigationButtons
                canContinue={!isMandatory || (formData.memberId || formData.insuranceFront)}
                onNext={async () => {
                  setStep(9);
                  simulateVerification();
                }}
              />
            </div>
          );

        case 9:
          if (isVerifying) {
            return (
              <div style={styles.stepContent}>
                <div style={styles.verifyingBox}>
                  <div style={styles.spinner}></div>
                  <h2 style={styles.stepTitle}>{t('verifying.title')}</h2>
                  <p style={styles.verifyingText}>{t('verifying.subtitle')}</p>
                </div>
              </div>
            );
          }
          if (verificationStatus === 'verified') {
            return (
              <div style={styles.stepContent}>
                <div style={styles.successBox}>
                  <span style={styles.successIcon}>🎉</span>
                  <h2 style={styles.stepTitle}>{t('success.title')}</h2>
                  <p style={styles.successText}>{t('success.subtitle')}</p>
                  <div style={styles.benefitsList}>
                    <h4 style={styles.benefitsTitle}>{t('success.benefitsTitle')}</h4>
                    <div style={styles.benefitsGrid}>
                      <div style={styles.benefitItem}><span style={styles.benefitCheck}>✓</span><div><span style={styles.benefitName}>{t('success.benefit1')}</span></div></div>
                      <div style={styles.benefitItem}><span style={styles.benefitCheck}>✓</span><div><span style={styles.benefitName}>{t('success.benefit2')}</span></div></div>
                      <div style={styles.benefitItem}><span style={styles.benefitCheck}>✓</span><div><span style={styles.benefitName}>{t('success.benefit3')}</span></div></div>
                      <div style={styles.benefitItem}><span style={styles.benefitCheck}>✓</span><div><span style={styles.benefitName}>{t('success.benefit4')}</span></div></div>
                    </div>
                  </div>
                </div>
                <NavigationButtons
                  onNext={() => {
                    setStep(10);
                  }}
                />
              </div>
            );
          }
          return null;

        case 10: {
          const currentServices = services[formData.supportType || 'birth'];

          const handleBackFromServices = () => {
            if (formData.wantInsuranceCheck === false) {
              setStep(6);
            } else if (verificationStatus === 'verified') {
              setStep(9);
            } else {
              setStep(7);
            }
          };

          const getServiceTranslation = (service) => {
             const map = {
               'Prenatal Visits': t('services.prenatal'),
               'Labor & Delivery Support': t('services.labor'),
               'Postpartum Care': t('services.postpartum'),
               'Lactation Support': t('services.lactation'),
               'Emotional Support': t('services.emotionalSupport'),
               'Nutrition Guidance': t('services.nutrition'),
               'Postpartum Recovery Support': t('services.postpartumRecovery'),
               'Newborn Care Education': t('services.newbornCare'),
               'Sleep Support': t('services.sleepSupport'),
               'Return To Work Planning': t('services.returnToWork'),
               'Emotional Support During Loss': t('services.emotionalLoss'),
               'Hospital Accompaniment': t('services.hospitalAccompaniment'),
               'Grief Counseling Referrals': t('services.griefCounseling'),
               'Return To Work Support': t('services.returnToWorkSupport'),
               'Pre-procedure Support': t('services.preProcedure'),
               'Procedure Accompaniment': t('services.procedureAccompaniment'),
               'Post-procedure Care': t('services.postProcedureCare'),
               'Recovery Planning': t('services.recovery'),
             };
             return map[service] || service;
          };

          return (
            <div style={styles.stepContent}>
              <h2 style={styles.stepTitle}>{t('services.title')}</h2>
              <p style={styles.stepSubtitle}>{t('services.subtitle')}</p>
              <div style={styles.checkboxGrid}>
                {currentServices.map(service => (
                  <button key={service} style={{ ...styles.checkboxButton, ...(formData.selectedServices.includes(service) ? styles.checkboxActive : {}) }} onClick={() => toggleService(service)}>
                    <span style={styles.checkbox}>{formData.selectedServices.includes(service) ? '✓' : ''}</span>
                    {getServiceTranslation(service)}
                  </button>
                ))}
              </div>
              <div style={{ ...styles.inputGroup, marginTop: 24 }}>
                <label style={styles.label}>{t('services.preferences')}</label>
                <textarea style={{ ...styles.input, minHeight: 100 }} value={formData.doulaPreferences} onChange={(e) => updateForm('doulaPreferences', e.target.value)} placeholder={t('services.preferencesPlaceholder')} />
              </div>
              <NavigationButtons
                canContinue={formData.selectedServices.length > 0}
                onNext={handleSubmit}
                nextLabel={t('services.submit')}
                onBack={handleBackFromServices}
                isLoading={isSubmitting} // Use submitting state here
              />
            </div>
          );
        }
      }
    };

    return (
      <div style={styles.container}>
        <style>{`
          @import url('https://fonts.cdnfonts.com/css/general-sans');
          @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
          @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        `}</style>
        <header style={styles.header}>
          <div style={styles.logo}>
            <img
              src="/raya-logo-black.png"
              alt="Raya Health"
              style={styles.logoImage}
            />
          </div>
          {/* Language Selector */}
          <select 
            style={styles.languageDropdown}
            value={i18n.language}
            onChange={(e) => changeLanguage(e.target.value)}
          >
            <option value="en">🇺🇸 English</option>
            <option value="es">🇪🇸 Spanish</option>
            <option value="fa">🇮🇷 Farsi</option>
            <option value="prs">🇦🇫 Dari</option>
          </select>
        </header>
        <main style={styles.main}>
          {step < totalSteps && <ProgressBar />}
          <div style={styles.card}>
            {welcomeMessage && (
              <div style={{
                padding: '20px 24px',
                background: 'linear-gradient(135deg, #E6F4EA 0%, #C8E6C9 100%)', // Gradient for more visual appeal
                color: '#1E4620',
                borderRadius: 16,
                marginBottom: 28,
                fontSize: 16,
                border: '2px solid #A5D6A7',
                display: 'flex', 
                flexDirection: 'column',
                alignItems: 'center', 
                gap: 12,
                boxShadow: '0 4px 16px rgba(45,58,45,0.15)',
                animation: 'fadeIn 0.4s ease',
                textAlign: 'center'
              }}>
                <span style={{ fontSize: 32 }}>👋</span>
                <span style={{ fontWeight: 700, fontSize: 18 }}>{welcomeMessage}</span>
                <span style={{ fontSize: 13, color: '#2E7D32', fontWeight: 500 }}>Your information has been loaded below.</span>
              </div>
            )}
            {renderStep()}
          </div>
        </main>
      </div>
    );
  }

  const styles = {
    container: { minHeight: '100vh', background: 'linear-gradient(180deg, #E8EFE6 0%, #C5D9BE 50%, #9EC981 100%)', fontFamily: '"General Sans", -apple-system, sans-serif' },
    header: { padding: '20px 32px', borderBottom: '1px solid rgba(0,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
    logo: { display: 'flex', alignItems: 'center', gap: 10 },
    logoImage: { height: 32, filter: 'invert(1)' },
    languageDropdown: {
      padding: '10px 16px',
      fontSize: 14,
      fontWeight: 500,
      border: '1px solid rgba(255,255,255,0.3)',
      borderRadius: 8,
      background: 'rgba(255,255,255,0.2)',
      backdropFilter: 'blur(10px)',
      color: '#2D3A2D',
      cursor: 'pointer',
      outline: 'none',
      transition: 'all 0.2s'
    },
    main: { maxWidth: 640, margin: '0 auto', padding: '32px 24px' },
    progressContainer: { marginBottom: 24, display: 'flex', alignItems: 'center', gap: 16 },
    progressTrack: { flex: 1, height: 6, background: 'rgba(45,58,45,0.15)', borderRadius: 3, overflow: 'hidden' },
    progressFill: { height: '100%', background: 'linear-gradient(90deg, #4A5D4A, #2D3A2D)', borderRadius: 3, transition: 'width 0.4s ease' },
    progressText: { fontSize: 13, color: '#5A6B5A', whiteSpace: 'nowrap' },
    card: { background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(10px)', borderRadius: 20, padding: 40, boxShadow: '0 4px 24px rgba(45,58,45,0.08)', animation: 'fadeIn 0.4s ease', position: 'relative' },
    stepContent: { animation: 'fadeIn 0.3s ease' },
    stepTitle: { fontFamily: 'Georgia, serif', fontSize: 28, fontWeight: 400, color: '#2D3A2D', marginBottom: 8, marginTop: 0 },
    stepSubtitle: { fontSize: 15, color: '#5A6B5A', marginBottom: 28, lineHeight: 1.5 },
    inputGroup: { marginBottom: 20 },
    label: { display: 'block', fontSize: 13, fontWeight: 600, color: '#3D4D3D', marginBottom: 8 },
    input: { width: '100%', padding: '14px 16px', fontSize: 16, border: '1px solid #C5D4C2', borderRadius: 8, background: '#FFFFFF', color: '#2D3A2D', outline: 'none', boxSizing: 'border-box' },
    inputError: { border: '1px solid #D93025' },
    errorText: { fontSize: 12, color: '#D93025', marginTop: 4 },
    inputHint: { fontSize: 12, color: '#5A6B5A', marginTop: 6 },
    mapInputWrapper: { position: 'relative' },
    mapInput: { paddingLeft: 16 },
    select: { width: '100%', padding: '14px 16px', fontSize: 16, border: '1px solid #C5D4C2', borderRadius: 8, background: '#FFFFFF', color: '#2D3A2D', cursor: 'pointer' },
    row: { display: 'flex', gap: 12 },
    dateInputRow: { display: 'flex', alignItems: 'center', gap: 8 },
    dateInput: { flex: 1, padding: '14px 12px', fontSize: 16, border: '1px solid #C5D4C2', borderRadius: 8, background: '#FFFFFF', color: '#2D3A2D', textAlign: 'center' },
    dateSeparator: { fontSize: 20, color: '#5A6B5A' },
    dateFieldWrapper: { position: 'relative' },
    dateIcon: { position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)', width: 28, height: 28, borderRadius: 8, border: '1px solid #E8DDD8', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#D4A59A', background: '#FFFFFF', pointerEvents: 'none' },
    supportTypeCards: { display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 },
    supportCard: { padding: 20, border: '1px solid #C5D4C2', borderRadius: 12, background: '#FFFFFF', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 16, textAlign: 'left' },
    supportCardActive: { border: '1px solid #4A5D4A', background: 'rgba(74,93,74,0.08)', boxShadow: '0 0 0 1px #4A5D4A' },
    supportIcon: { fontSize: 32, flexShrink: 0 },
    supportTitle: { fontSize: 16, fontWeight: 600, color: '#2D3A2D', display: 'block' },
    supportDesc: { fontSize: 13, color: '#5A6B5A', display: 'block', marginTop: 4 },
    optionCards: { display: 'flex', gap: 16, marginBottom: 24 },
    optionCard: { flex: 1, padding: 24, border: '1px solid #C5D4C2', borderRadius: 12, background: '#FFFFFF', cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 },
    optionCardActive: { border: '1px solid #4A5D4A', background: 'rgba(74,93,74,0.08)', boxShadow: '0 0 0 1px #4A5D4A' },
    optionEmoji: { fontSize: 28 },
    optionText: { fontSize: 15, fontWeight: 500, color: '#2D3A2D' },
    checkboxLabel: { display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer', marginTop: 16 },
    checkboxInput: { display: 'none' },
    checkboxCustom: { width: 24, height: 24, borderRadius: 6, border: '2px solid #4A5D4A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#4A5D4A', background: '#FFFFFF' },
    checkboxText: { fontSize: 15, color: '#2D3A2D' },
    navButtons: { display: 'flex', justifyContent: 'space-between', marginTop: 32, gap: 16 },
    backButton: { padding: '14px 28px', fontSize: 15, fontWeight: 600, border: '1px solid #C5D4C2', borderRadius: 8, background: 'transparent', color: '#3D4D3D', cursor: 'pointer' },
    nextButton: { padding: '14px 32px', fontSize: 15, fontWeight: 600, border: 'none', borderRadius: 8, background: '#2D3A2D', color: '#FFFFFF', cursor: 'pointer', marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', gap: 8 },
    submitButton: { width: '100%', padding: '16px 32px', fontSize: 16, fontWeight: 600, border: 'none', borderRadius: 8, background: '#2D3A2D', color: '#FFFFFF', cursor: 'pointer' },
    buttonSpinner: { width: 16, height: 16, borderRadius: '50%', border: '2px solid rgba(255,255,255,0.5)', borderTopColor: '#FFFFFF', animation: 'spin 0.8s linear infinite' },
    logoSection: { marginBottom: 24, padding: 16, background: 'rgba(74,93,74,0.06)', borderRadius: 12 },
    logoLabel: { fontSize: 13, color: '#3D4D3D', marginBottom: 12, textAlign: 'center' },
    logoGrid: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 },
    logoItem: { padding: '8px 14px', background: '#FFFFFF', borderRadius: 8, fontSize: 12, fontWeight: 600, color: '#3D4D3D', border: '1px solid #C5D4C2' },
    uploadArea: { display: 'flex', gap: 16 },
    uploadBox: { flex: 1 },
    uploadLabel: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, padding: 32, border: '2px dashed #4A5D4A', borderRadius: 12, background: 'rgba(74,93,74,0.04)', cursor: 'pointer', textAlign: 'center' },
    uploadIcon: { fontSize: 36 },
    uploadHint: { fontSize: 12, color: '#5A6B5A' },
    coverageToggle: { width: '100%', padding: '12px 16px', border: '1px solid #C5D4C2', borderRadius: 8, background: '#FFFFFF', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 14, color: '#3D4D3D' },
    coverageDetails: { marginTop: 12, padding: 20, background: 'rgba(74,93,74,0.06)', borderRadius: 12 },
    coverageTitle: { fontSize: 15, fontWeight: 600, color: '#2D3A2D', marginTop: 0, marginBottom: 8 },
    coverageDesc: { fontSize: 13, color: '#5A6B5A', marginBottom: 16 },
    coverageList: { display: 'flex', flexDirection: 'column', gap: 12 },
    coverageItem: { display: 'flex', gap: 10 },
    coverageCheck: { color: '#4A5D4A', fontWeight: 700, flexShrink: 0 },
    coverageItemName: { display: 'block', fontSize: 14, fontWeight: 600, color: '#2D3A2D' },
    coverageItemDesc: { display: 'block', fontSize: 13, color: '#5A6B5A' },
    coverageNote: { fontSize: 12, color: '#5A6B5A', marginTop: 16, marginBottom: 0, fontStyle: 'italic' },
    skipLink: { display: 'block', margin: '16px auto 0', padding: '10px 20px', border: 'none', background: 'transparent', color: '#5A6B5A', fontSize: 14, cursor: 'pointer', textDecoration: 'underline' },
    checkboxGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 },
    checkboxButton: { display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px', border: '1px solid #C5D4C2', borderRadius: 8, background: '#FFFFFF', cursor: 'pointer', fontSize: 14, color: '#2D3A2D', textAlign: 'left' },
    checkboxActive: { borderColor: '#4A5D4A', background: 'rgba(74,93,74,0.08)' },
    checkbox: { width: 22, height: 22, borderRadius: 6, border: '2px solid #4A5D4A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700, color: '#4A5D4A' },
    verifyingBox: { textAlign: 'center', padding: '32px 0' },
    spinner: { width: 56, height: 56, border: '4px solid #C5D4C2', borderTopColor: '#4A5D4A', borderRadius: '50%', animation: 'spin 1s linear infinite', margin: '0 auto 24px' },
    verifyingText: { fontSize: 15, color: '#5A6B5A', marginBottom: 24 },
    successBox: { textAlign: 'center', padding: '24px 0' },
    successIcon: { fontSize: 56, display: 'block', marginBottom: 16 },
    successText: { fontSize: 18, color: '#2D3A2D', marginBottom: 24 },
    benefitsList: { background: 'rgba(74,93,74,0.08)', borderRadius: 12, padding: 24, textAlign: 'left' },
    benefitsTitle: { fontSize: 14, fontWeight: 600, color: '#3D4D3D', marginBottom: 16, marginTop: 0 },
    benefitsGrid: { display: 'flex', flexDirection: 'column', gap: 12 },
    benefitItem: { display: 'flex', gap: 12 },
    benefitCheck: { color: '#4A5D4A', fontWeight: 700, flexShrink: 0 },
    benefitName: { display: 'block', fontSize: 14, fontWeight: 600, color: '#2D3A2D' },
    benefitDesc: { display: 'block', fontSize: 13, color: '#5A6B5A' },
    andOrDivider: { display: 'flex', alignItems: 'center', gap: 16, margin: '8px 0 20px 0' },
    radioGroup: { display: 'flex', flexDirection: 'column', gap: 12 },
    radioLabel: { display: 'flex', alignItems: 'center', gap: 12, fontSize: 15, color: '#2D3A2D', cursor: 'pointer' },
    radioInput: { width: 20, height: 20, accentColor: '#4A5D4A', cursor: 'pointer' },
    andOrText: { fontSize: 18, fontWeight: 700, color: '#3D4D3D', whiteSpace: 'nowrap' },
    dividerLine: { flex: 1, height: 1, background: '#C5D4C2' },
    primaryButton: { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, padding: '18px 24px', fontSize: 16, fontWeight: 600, border: 'none', borderRadius: 8, background: '#2D3A2D', color: '#FFFFFF', cursor: 'pointer', width: '100%' },
    doulaGrid: { display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 },
    doulaCard: { padding: 20, border: '1px solid #C5D4C2', borderRadius: 12, background: '#FFFFFF', cursor: 'pointer', textAlign: 'center', position: 'relative' },
    doulaCardSelected: { border: '1px solid #4A5D4A', background: 'rgba(74,93,74,0.08)', boxShadow: '0 0 0 1px #4A5D4A' },
    rankBadge: { position: 'absolute', top: -10, right: -10, width: 28, height: 28, background: '#2D3A2D', color: '#FFFFFF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 700 },
    doulaPhoto: { fontSize: 40, display: 'block', marginBottom: 12 },
    doulaName: { fontSize: 15, fontWeight: 600, color: '#2D3A2D', marginBottom: 8, marginTop: 0 },
    doulaDetail: { fontSize: 12, color: '#5A6B5A', margin: '4px 0' },
    showMoreButton: { display: 'block', margin: '16px auto 0', padding: '10px 20px', border: 'none', background: 'transparent', color: '#4A5D4A', fontSize: 14, fontWeight: 600, cursor: 'pointer' },
    notAFitButton: { display: 'block', margin: '16px auto 0', padding: '10px 20px', border: '1px solid #C5D4C2', borderRadius: 8, background: 'transparent', color: '#5A6B5A', fontSize: 13, cursor: 'pointer' },
    notAFitMessage: { marginTop: 20, padding: 20, background: 'rgba(74,93,74,0.08)', borderRadius: 12, textAlign: 'center' },
    rankingItem: { display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px', background: '#FFFFFF', border: '1px solid #C5D4C2', borderRadius: 8, marginBottom: 8 },
    rankNumber: { width: 28, height: 28, background: '#4A5D4A', color: '#FFFFFF', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, fontWeight: 600 },
    rankButton: { width: 28, height: 28, border: '1px solid #C5D4C2', borderRadius: 6, background: '#FFFFFF', cursor: 'pointer', fontSize: 12 },
    iframeContainer: { marginBottom: 24 },
    overlay: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(45, 58, 45, 0.9)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', zIndex: 100, borderRadius: 20 },
    clearLink: { fontSize: 12, color: '#4A5D4A', background: 'transparent', border: 'none', cursor: 'pointer', textDecoration: 'underline', padding: 0 },
  };
