@RestResource(urlMapping='/DoulaIntake/v1/*')
global without sharing class DoulaIntakeResource {

    /**
     * Wrapper class for file data
     */
    global class FileData {
        public String fileName;
        public String base64Data;
        public String contentType;
    }

    /**
     * Request wrapper class for doula certification form data
     */
    global class DoulaIntakeRequest {
        // Basic Info
        public String firstName;
        public String lastName;
        public String email;
        public String phone;
        public List<String> pronouns;
        public String pronounsOther;
        public String dob; // MM/DD/YYYY format
        
        // Location & Background
        public String websiteOrInstagram;
        public String citiesServed;
        public String ethnicity;
        
        // Professional Qualifications
        public String yearsExperience;
        public String certifications;
        public FileData certificationFile;
        public List<String> additionalCerts;
        public String additionalCertsOther;
        public List<FileData> additionalCertFiles; // Multiple files for additional certifications
        public String specialties;
        
        // Credentials
        public Boolean cprCertified;
        public FileData cprFile;
        public Boolean hipaaTrained;
        public FileData hipaaFile;
        
        // Business & Insurance
        public String npiNumber;
        public List<FileData> insuranceFiles; // Changed to List for multiple insurance files
        public List<String> inNetworkOrgs;
        public String inNetworkOrgsOther;
        public FileData mediCalApprovalFile;
        public String wantMediCalAssistance;
        
        // Service Approach
        public String familiesSupported;
        public List<String> careTypes; // In Person Labor/Birth, Virtual Labor/Birth, Postpartum, etc.
        public String careTypesOther; // For "Other" option
        public String languages;
        public List<String> engagementPreferences; // Changed to List - In person, At their residence, Virtually, At the hospital
        public Boolean inPersonLaborSupport; // NEW: Will support IN-PERSON during labor + delivery
        public String bio;
        public String philosophy;
        
        // Availability
        public List<String> availableMonths; // NEW: January, February, ..., December
        
        // Final Details
        public FileData headshotFile;
        public String vaccinationComfort; // Yes, No, Other
        public String vaccinationComfortOther; // NEW: For "Other" option
        public String referralSource;
        public String referralSourceOther;
        public String finalComments;
        
        // Hospital and Birthing Facilities
        public List<String> hospitalFacilities; // List of hospitals/birthing centers where services are provided
        public String hospitalFacilitiesOther; // For "Other" option - custom facility name
    }

    /**
     * Response wrapper class
     */
    global class DoulaIntakeResponse {
        public String status;
        public String message;
        public String contactId;
        public String healthcareProviderId;
    }

    @HttpPost
    global static String createDoulaRecord() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        
        try {
            // 1. Deserialize JSON body
            String requestBody = req.requestBody.toString();
            DoulaIntakeRequest data = (DoulaIntakeRequest)JSON.deserialize(requestBody, DoulaIntakeRequest.class);
            
            // 2. Server-side validation
            List<String> validationErrors = validateRequest(data);
            if (!validationErrors.isEmpty()) {
                res.statusCode = 400;
                return JSON.serialize(new Map<String, Object>{
                    'status' => 'error',
                    'message' => 'Validation failed: ' + String.join(validationErrors, '; ')
                });
            }
            
            // 3. Create or update Contact (deduplicate by email)
            Contact contactRecord = upsertContact(data);
            
            // 4. Create or update HealthcareProvider (link to Contact)
            HealthcareProvider providerRecord = upsertHealthcareProvider(data, contactRecord.Id);
            
            // 5. Upload files and link to HealthcareProvider
            uploadAndLinkFiles(data, providerRecord);
            
            // 6. Return success response
            return JSON.serialize(new Map<String, Object>{
                'status' => 'success',
                'message' => 'Doula registration submitted successfully',
                'contactId' => contactRecord.Id,
                'healthcareProviderId' => providerRecord.Id
            });
            
        } catch (Exception e) {
            res.statusCode = 500;
            return JSON.serialize(new Map<String, Object>{
                'status' => 'error',
                'message' => e.getMessage()
            });
        }
    }

    /**
     * Validate required fields
     */
    private static List<String> validateRequest(DoulaIntakeRequest data) {
        List<String> errors = new List<String>();
        
        if (String.isBlank(data.firstName)) {
            errors.add('First name is required');
        }
        if (String.isBlank(data.lastName)) {
            errors.add('Last name is required');
        }
        if (String.isBlank(data.email)) {
            errors.add('Email is required');
        } else if (!isValidEmail(data.email)) {
            errors.add('Invalid email format');
        }
        if (String.isBlank(data.phone)) {
            errors.add('Phone number is required');
        }
        if (String.isBlank(data.certifications)) {
            errors.add('Certifications are required');
        }
        if (String.isBlank(data.bio)) {
            errors.add('Bio is required');
        }
        
        return errors;
    }

    /**
     * Validate email format
     */
    private static Boolean isValidEmail(String email) {
        String emailRegex = '^[a-zA-Z0-9._|\\\\%#~`=?&/$^*!}{+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,4}$';
        Pattern emailPattern = Pattern.compile(emailRegex);
        Matcher emailMatcher = emailPattern.matcher(email);
        return emailMatcher.matches();
    }

    /**
     * Create or update Contact record (deduplicate by email)
     */
    private static Contact upsertContact(DoulaIntakeRequest data) {
        String normalizedEmail = data.email.toLowerCase().trim();
        
        // Check for existing Contact by email
        List<Contact> existingContacts = [
            SELECT Id, Email, FirstName, LastName 
            FROM Contact 
            WHERE Email = :normalizedEmail 
            LIMIT 1
        ];
        
        Contact contactRecord;
        if (!existingContacts.isEmpty()) {
            contactRecord = existingContacts[0];
        } else {
            contactRecord = new Contact();
        }
        
        // Map fields
        contactRecord.FirstName = data.firstName;
        contactRecord.LastName = data.lastName;
        contactRecord.Email = normalizedEmail;
        contactRecord.Phone = cleanPhoneNumber(data.phone);
        contactRecord.Birthdate = parseDate(data.dob);
        
        // Map custom fields
        contactRecord.Ethnicity__c = data.ethnicity;
        contactRecord.Pronouns__c = formatPronouns(data.pronouns, data.pronounsOther);
        
        upsert contactRecord;
        return contactRecord;
    }

    /**
     * Create or update HealthcareProvider record (link to Contact, deduplicate by email)
     */
    private static HealthcareProvider upsertHealthcareProvider(DoulaIntakeRequest data, Id contactId) {
        String normalizedEmail = data.email.toLowerCase().trim();
        
        // Check for existing HealthcareProvider by email
        List<HealthcareProvider> existingProviders = [
            SELECT Id, Email__c, Name 
            FROM HealthcareProvider 
            WHERE Email__c = :normalizedEmail 
            LIMIT 1
        ];
        
        HealthcareProvider providerRecord;
        if (!existingProviders.isEmpty()) {
            providerRecord = existingProviders[0];
        } else {
            providerRecord = new HealthcareProvider();
        }
        
        // Basic Info
        providerRecord.Name = data.firstName + ' ' + data.lastName;
        providerRecord.Email__c = normalizedEmail;
        providerRecord.Phone_Number__c = cleanPhoneNumber(data.phone);
        providerRecord.PractitionerId = contactId;
        
        // Location & Background
        providerRecord.Website_Social__c = data.websiteOrInstagram;
        providerRecord.Counties_Served__c = data.citiesServed;
        
        // Professional Qualifications
        providerRecord.Years_of_Experience__c = data.yearsExperience;
        providerRecord.Certifications_List__c = data.certifications;
        providerRecord.Additional_Certs__c = formatListToString(data.additionalCerts, data.additionalCertsOther);
        providerRecord.Specialties__c = data.specialties;
        providerRecord.Population_Experience__c = data.specialties;
        
        // Credentials - CPR
        providerRecord.CPR_Certified__c = data.cprCertified == true ? 'Yes' : 'No';
        
        // Credentials - HIPAA
        providerRecord.HIPAA_Certified__c = data.hipaaTrained == true ? 'Yes' : 'No';
        
        // Business & Insurance
        providerRecord.NPI_Number__c = data.npiNumber;
        providerRecord.In_Network_Plans__c = formatListToString(data.inNetworkOrgs, data.inNetworkOrgsOther);
        providerRecord.Needs_Medi_Cal_Assistance__c = mapMediCalAssistance(data.wantMediCalAssistance);
        
        // Service Approach
        providerRecord.Families_Supported__c = data.familiesSupported;
        providerRecord.Doula_Care_Type__c = formatCareTypesWithOther(data.careTypes, data.careTypesOther);
        providerRecord.Languages_Spoken__c = data.languages;
        providerRecord.Engagement_Preference__c = formatEngagementPreferences(data.engagementPreferences);
        providerRecord.In_Person_Labor_Support__c = data.inPersonLaborSupport == true; // Checkbox field
        providerRecord.Bio__c = data.bio;
        providerRecord.Philosophy__c = data.philosophy;
        
        // Availability - Availability_Months__c is the Multi-Select Picklist
        providerRecord.Availability_Months__c = formatAvailableMonths(data.availableMonths);
        
        // Final Details
        providerRecord.Vaccination_Comfort__c = formatVaccinationComfort(data.vaccinationComfort, data.vaccinationComfortOther);
        providerRecord.Referred_By__c = formatReferralSource(data.referralSource, data.referralSourceOther);
        providerRecord.Provider_Comments__c = data.finalComments;
        
        // Hospital and Birthing Facilities
        providerRecord.Hospital_Facilities__c = formatListToString(data.hospitalFacilities, data.hospitalFacilitiesOther);
        
        upsert providerRecord;
        return providerRecord;
    }

    /**
     * Upload files as ContentDocument and link to HealthcareProvider
     * File naming convention: FirstName_LastName_DocumentType
     */
    private static void uploadAndLinkFiles(DoulaIntakeRequest data, HealthcareProvider provider) {
        String baseName = data.firstName + '_' + data.lastName;
        List<ContentVersion> contentVersions = new List<ContentVersion>();
        Map<String, String> fileTypeToFieldMap = new Map<String, String>();
        
        // Prepare file uploads with descriptive names
        if (data.certificationFile != null && String.isNotBlank(data.certificationFile.base64Data)) {
            ContentVersion cv = createContentVersion(
                baseName + '_Doula_Certification',
                data.certificationFile,
                provider.Id
            );
            contentVersions.add(cv);
            fileTypeToFieldMap.put(baseName + '_Doula_Certification', 'Doula_Certifications_File__c');
        }
        
        if (data.cprFile != null && String.isNotBlank(data.cprFile.base64Data)) {
            ContentVersion cv = createContentVersion(
                baseName + '_CPR_Certification',
                data.cprFile,
                provider.Id
            );
            contentVersions.add(cv);
            fileTypeToFieldMap.put(baseName + '_CPR_Certification', 'Uploaded_Copy_Of_CPR_Certification__c');
        }
        
        if (data.hipaaFile != null && String.isNotBlank(data.hipaaFile.base64Data)) {
            ContentVersion cv = createContentVersion(
                baseName + '_HIPAA_Training',
                data.hipaaFile,
                provider.Id
            );
            contentVersions.add(cv);
            fileTypeToFieldMap.put(baseName + '_HIPAA_Training', 'Uploaded_Copy_Of_HIPAA_Certification__c');
        }
        
        // Handle multiple insurance files
        if (data.insuranceFiles != null && !data.insuranceFiles.isEmpty()) {
            Integer fileIndex = 1;
            for (FileData insuranceFile : data.insuranceFiles) {
                if (insuranceFile != null && String.isNotBlank(insuranceFile.base64Data)) {
                    String fileTitle = baseName + '_Insurance_' + fileIndex;
                    ContentVersion cv = createContentVersion(
                        fileTitle,
                        insuranceFile,
                        provider.Id
                    );
                    contentVersions.add(cv);
                    fileTypeToFieldMap.put(fileTitle, 'Insurance_File__c');
                    fileIndex++;
                }
            }
        }
        
        if (data.mediCalApprovalFile != null && String.isNotBlank(data.mediCalApprovalFile.base64Data)) {
            ContentVersion cv = createContentVersion(
                baseName + '_MediCal_Approval_Letter',
                data.mediCalApprovalFile,
                provider.Id
            );
            contentVersions.add(cv);
            fileTypeToFieldMap.put(baseName + '_MediCal_Approval_Letter', 'MediCal_Approval_Letter__c');
        }
        
        if (data.headshotFile != null && String.isNotBlank(data.headshotFile.base64Data)) {
            ContentVersion cv = createContentVersion(
                baseName + '_Headshot',
                data.headshotFile,
                provider.Id
            );
            contentVersions.add(cv);
            fileTypeToFieldMap.put(baseName + '_Headshot', 'Headshot_URL__c');
        }
        
        // Handle multiple additional certification files
        List<String> additionalCertUrls = new List<String>();
        if (data.additionalCertFiles != null && !data.additionalCertFiles.isEmpty()) {
            Integer fileIndex = 1;
            for (FileData additionalFile : data.additionalCertFiles) {
                if (additionalFile != null && String.isNotBlank(additionalFile.base64Data)) {
                    String fileTitle = baseName + '_Additional_Cert_' + fileIndex;
                    ContentVersion cv = createContentVersion(
                        fileTitle,
                        additionalFile,
                        provider.Id
                    );
                    contentVersions.add(cv);
                    fileTypeToFieldMap.put(fileTitle, 'Additional_Certs_File__c'); // Will be comma-separated URLs
                    fileIndex++;
                }
            }
        }
        
        // Insert all ContentVersions
        if (!contentVersions.isEmpty()) {
            insert contentVersions;
            
            // Query to get ContentDocumentIds
            Set<Id> cvIds = new Set<Id>();
            for (ContentVersion cv : contentVersions) {
                cvIds.add(cv.Id);
            }
            
            List<ContentVersion> insertedCVs = [
                SELECT Id, ContentDocumentId, Title, PathOnClient
                FROM ContentVersion
                WHERE Id IN :cvIds
            ];
            
            Map<String, Id> titleToDocIdMap = new Map<String, Id>();
            
            for (ContentVersion cv : insertedCVs) {
                String titleWithoutExt = cv.Title;
                titleToDocIdMap.put(titleWithoutExt, cv.ContentDocumentId);
            }
            
            // Try to create ContentDocumentLinks - may fail for guest users
            // This is wrapped in try-catch because guest users may not have permission
            try {
                List<ContentDocumentLink> cdLinks = new List<ContentDocumentLink>();
                for (ContentVersion cv : insertedCVs) {
                    ContentDocumentLink cdl = new ContentDocumentLink();
                    cdl.ContentDocumentId = cv.ContentDocumentId;
                    cdl.LinkedEntityId = provider.Id;
                    cdl.ShareType = 'V'; // Viewer permission
                    cdl.Visibility = 'AllUsers';
                    cdLinks.add(cdl);
                }
                insert cdLinks;
            } catch (Exception e) {
                // Guest users may not have permission to create ContentDocumentLinks
                // Files are still uploaded and will be accessible by document name
                System.debug('Could not link files to HealthcareProvider: ' + e.getMessage());
            }
            
            // Update HealthcareProvider with ContentDocument URLs
            String baseUrl = URL.getOrgDomainUrl().toExternalForm();
            HealthcareProvider providerToUpdate = new HealthcareProvider(Id = provider.Id);
            List<String> additionalCertUrlList = new List<String>();
            List<String> insuranceUrlList = new List<String>();
            
            for (String title : titleToDocIdMap.keySet()) {
                Id docId = titleToDocIdMap.get(title);
                String fileUrl = baseUrl + '/sfc/servlet.shepherd/document/download/' + docId;
                
                // Map to the appropriate field based on title
                if (title.contains('_Doula_Certification') && !title.contains('_Additional_Cert')) {
                    providerToUpdate.Doula_Certifications_File__c = fileUrl;
                } else if (title.contains('_CPR_Certification')) {
                    providerToUpdate.Uploaded_Copy_Of_CPR_Certification__c = fileUrl;
                } else if (title.contains('_HIPAA_Training')) {
                    providerToUpdate.Uploaded_Copy_Of_HIPAA_Certification__c = fileUrl;
                } else if (title.contains('_Insurance_')) {
                    // Collect all insurance URLs (new multi-file format)
                    insuranceUrlList.add(fileUrl);
                } else if (title.contains('_Liability_Insurance')) {
                    // Backward compatibility with old single-file format
                    insuranceUrlList.add(fileUrl);
                } else if (title.contains('_MediCal_Approval_Letter')) {
                    providerToUpdate.MediCal_Approval_Letter__c = fileUrl;
                } else if (title.contains('_Headshot')) {
                    providerToUpdate.Headshot_URL__c = fileUrl;
                } else if (title.contains('_Additional_Cert_')) {
                    // Collect all additional cert URLs
                    additionalCertUrlList.add(fileUrl);
                }
            }
            
            // Store all additional cert URLs as comma-separated string
            if (!additionalCertUrlList.isEmpty()) {
                providerToUpdate.Additional_Certs_File__c = String.join(additionalCertUrlList, ', ');
            }
            
            // Store all insurance URLs as comma-separated string
            if (!insuranceUrlList.isEmpty()) {
                providerToUpdate.Insurance_File__c = String.join(insuranceUrlList, ', ');
            }
            
            update providerToUpdate;
        }
    }
    
    /**
     * Create a ContentVersion record from FileData
     * Uses FirstPublishLocationId to automatically link to the record
     */
    private static ContentVersion createContentVersion(String title, FileData fileData, Id linkedEntityId) {
        ContentVersion cv = new ContentVersion();
        cv.Title = title;
        
        // Get file extension from original filename or content type
        String extension = getFileExtension(fileData.fileName, fileData.contentType);
        cv.PathOnClient = title + extension;

        // SANITIZE BASE64: Strip "data:image/png;base64," header if present
        String base64 = fileData.base64Data;
        if (String.isNotBlank(base64) && base64.contains(',')) {
            base64 = base64.substringAfterLast(',');
        }
        cv.VersionData = EncodingUtil.base64Decode(base64);
        
        // REMOVED: cv.FirstPublishLocationId = linkedEntityId;
        // Reason: We explicitly create ContentDocumentLinks later. Setting it here 
        // creates an implicit link which causes a "Duplicate Value" error when we 
        // try to insert the explicit link. It also mitigates guest user permission issues.
        // cv.FirstPublishLocationId = linkedEntityId; 
        
        return cv;
    }
    
    /**
     * Get file extension from filename or content type
     */
    private static String getFileExtension(String fileName, String contentType) {
        // Try to get from filename first
        if (String.isNotBlank(fileName) && fileName.contains('.')) {
            return fileName.substring(fileName.lastIndexOf('.'));
        }
        
        // Fallback to content type mapping
        Map<String, String> contentTypeMap = new Map<String, String>{
            'image/jpeg' => '.jpg',
            'image/jpg' => '.jpg',
            'image/png' => '.png',
            'image/gif' => '.gif',
            'application/pdf' => '.pdf',
            'application/msword' => '.doc',
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => '.docx'
        };
        
        if (String.isNotBlank(contentType) && contentTypeMap.containsKey(contentType)) {
            return contentTypeMap.get(contentType);
        }
        
        return '.pdf'; // Default extension
    }

    /**
     * Parse date from MM/DD/YYYY to Date object
     */
    private static Date parseDate(String dateStr) {
        if (String.isBlank(dateStr)) return null;
        
        try {
            List<String> parts = dateStr.split('/');
            if (parts.size() != 3) return null;
            
            Integer month = Integer.valueOf(parts[0].trim());
            Integer day = Integer.valueOf(parts[1].trim());
            Integer year = Integer.valueOf(parts[2].trim());
            
            return Date.newInstance(year, month, day);
        } catch (Exception e) {
            return null;
        }
    }

    /**
     * Clean phone number to digits only
     */
    private static String cleanPhoneNumber(String phone) {
        if (String.isBlank(phone)) return null;
        return phone.replaceAll('[^0-9]', '');
    }

    /**
     * Format pronouns array to semicolon-separated string
     */
    private static String formatPronouns(List<String> pronouns, String pronounsOther) {
        if (pronouns == null || pronouns.isEmpty()) return null;
        
        List<String> result = new List<String>();
        for (String p : pronouns) {
            if (p == 'Other' && String.isNotBlank(pronounsOther)) {
                result.add(pronounsOther);
            } else if (p != 'Other') {
                result.add(p);
            }
        }
        return String.join(result, '; ');
    }

    /**
     * Format list to semicolon-separated string with "Other" handling
     */
    private static String formatListToString(List<String> items, String otherValue) {
        if (items == null || items.isEmpty()) return null;
        
        List<String> result = new List<String>();
        for (String item : items) {
            if (item == 'Other' && String.isNotBlank(otherValue)) {
                result.add(otherValue);
            } else if (item != 'Other') {
                result.add(item);
            }
        }
        return String.join(result, '; ');
    }

    /**
     * Format care types for multiselect picklist (semicolon-separated)
     */
    private static String formatCareTypes(List<String> careTypes) {
        if (careTypes == null || careTypes.isEmpty()) return null;
        
        // Map form values to picklist values
        Map<String, String> careTypeMapping = new Map<String, String>{
            'Birth Support' => 'Birth Doula',
            'Postpartum Support' => 'Postpartum Doula',
            'Pregnancy Loss Support' => 'Full Spectrum',
            'Abortion Support' => 'Full Spectrum',
            'Full Spectrum' => 'Full Spectrum'
        };
        
        Set<String> mappedTypes = new Set<String>();
        for (String ct : careTypes) {
            String mapped = careTypeMapping.get(ct);
            if (mapped != null) {
                mappedTypes.add(mapped);
            }
        }
        
        return String.join(new List<String>(mappedTypes), ';');
    }

    /**
     * Map Medi-Cal assistance value
     */
    private static String mapMediCalAssistance(String value) {
        if (String.isBlank(value)) return null;
        
        Map<String, String> mapping = new Map<String, String>{
            'yes' => 'Yes',
            'no' => 'No',
            'learn_more' => 'I want to learn more about the process'
        };
        
        return mapping.get(value.toLowerCase());
    }

    /**
     * Format referral source with "Other" handling
     */
    private static String formatReferralSource(String source, String otherValue) {
        if (String.isBlank(source)) return null;
        
        if (source == 'Other' && String.isNotBlank(otherValue)) {
            return otherValue;
        }
        return source;
    }

    /**
     * Format care types with Other option for multiselect picklist
     */
    private static String formatCareTypesWithOther(List<String> careTypes, String otherValue) {
        if (careTypes == null || careTypes.isEmpty()) return null;
        
        List<String> result = new List<String>();
        for (String ct : careTypes) {
            if (ct == 'Other' && String.isNotBlank(otherValue)) {
                result.add(otherValue);
            } else if (ct != 'Other') {
                result.add(ct);
            }
        }
        return String.join(result, ';');
    }

    /**
     * Format engagement preferences list to semicolon-separated string
     */
    private static String formatEngagementPreferences(List<String> preferences) {
        if (preferences == null || preferences.isEmpty()) return null;
        return String.join(preferences, ';');
    }

    /**
     * Format vaccination comfort with Other option
     */
    private static String formatVaccinationComfort(String comfort, String otherValue) {
        if (String.isBlank(comfort)) return null;
        
        if (comfort == 'Other' && String.isNotBlank(otherValue)) {
            return otherValue;
        }
        return comfort;
    }

    /**
     * Format available months for Multi-Select Picklist
     * Maps full month names to abbreviated picklist values
     */
    private static String formatAvailableMonths(List<String> months) {
        if (months == null || months.isEmpty()) return null;
        
        // Map full month names to picklist API values
        Map<String, String> monthMapping = new Map<String, String>{
            'January' => 'Jan',
            'February' => 'Feb',
            'March' => 'Mar',
            'April' => 'Apr',
            'May' => 'May',
            'June' => 'Jun',
            'July' => 'Jul',
            'August' => 'Aug',
            'September' => 'Sep',
            'October' => 'Oct',
            'November' => 'Nov',
            'December' => 'Dec'
        };
        
        List<String> result = new List<String>();
        for (String month : months) {
            String mapped = monthMapping.get(month);
            if (mapped != null) {
                result.add(mapped);
            } else {
                // If already abbreviated or unknown, use as-is
                result.add(month);
            }
        }
        return String.join(result, ';');
    }
}
