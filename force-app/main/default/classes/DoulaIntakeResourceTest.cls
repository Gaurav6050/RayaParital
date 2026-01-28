@isTest
private class DoulaIntakeResourceTest {
    
    /**
     * Test successful doula registration with all fields including files
     */
    @isTest
    static void testSuccessfulSubmission() {
        // Prepare test data with file uploads
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => 'jane.doe@test.com',
            'phone' => '(555) 123-4567',
            'pronouns' => new List<String>{'she/her/hers'},
            'pronounsOther' => '',
            'dob' => '01/15/1990',
            'websiteOrInstagram' => '@janedoula',
            'citiesServed' => 'Los Angeles County, Orange County',
            'ethnicity' => 'Hispanic',
            'yearsExperience' => '5 years',
            'certifications' => 'DONA certified birth doula, completed 16+ hours training',
            'certificationFile' => new Map<String, String>{
                'fileName' => 'certification.pdf',
                'base64Data' => EncodingUtil.base64Encode(Blob.valueOf('test certification content')),
                'contentType' => 'application/pdf'
            },
            'additionalCerts' => new List<String>{'Lactation Counselor/Consultant', 'Childbirth Educator'},
            'additionalCertsOther' => '',
            'specialties' => 'VBAC, first-time parents, LGBTQ+',
            'cprCertified' => true,
            'cprFile' => new Map<String, String>{
                'fileName' => 'cpr_cert.pdf',
                'base64Data' => EncodingUtil.base64Encode(Blob.valueOf('test CPR content')),
                'contentType' => 'application/pdf'
            },
            'hipaaTrained' => true,
            'hipaaFile' => new Map<String, String>{
                'fileName' => 'hipaa_training.pdf',
                'base64Data' => EncodingUtil.base64Encode(Blob.valueOf('test HIPAA content')),
                'contentType' => 'application/pdf'
            },
            'npiNumber' => '1234567890',
            'insuranceFile' => null,
            'inNetworkOrgs' => new List<String>{'Medi-Cal', 'Kaiser Permanente'},
            'inNetworkOrgsOther' => '',
            'mediCalApprovalFile' => null,
            'wantMediCalAssistance' => 'no',
            'familiesSupported' => '50+',
            'careTypes' => new List<String>{'Birth Support', 'Postpartum Support'},
            'languages' => 'English, Spanish',
            'engagementPreference' => 'Both in-person and virtual',
            'bio' => 'I am a passionate birth doula dedicated to supporting families through their journey.',
            'philosophy' => 'Every birth is unique and deserves personalized care.',
            'headshotFile' => new Map<String, String>{
                'fileName' => 'headshot.jpg',
                'base64Data' => EncodingUtil.base64Encode(Blob.valueOf('test image content')),
                'contentType' => 'image/jpeg'
            },
            'vaccinationComfort' => 'Yes, comfortable with all clients',
            'referralSource' => 'Social media',
            'referralSourceOther' => '',
            'finalComments' => 'Looking forward to joining the Raya network!'
        });
        
        // Set up REST context
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        // Execute the method
        Test.startTest();
        String response = DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        // Parse response
        Map<String, Object> responseMap = (Map<String, Object>)JSON.deserializeUntyped(response);
        
        // Assertions
        System.assertEquals('success', responseMap.get('status'), 'Expected success status');
        System.assertNotEquals(null, responseMap.get('contactId'), 'Expected contactId in response');
        System.assertNotEquals(null, responseMap.get('healthcareProviderId'), 'Expected healthcareProviderId in response');
        
        // Verify Contact was created
        List<Contact> contacts = [SELECT Id, FirstName, LastName, Email, Phone, Birthdate, Ethnicity__c, Pronouns__c FROM Contact WHERE Email = 'jane.doe@test.com'];
        System.assertEquals(1, contacts.size(), 'Expected one Contact to be created');
        System.assertEquals('Jane', contacts[0].FirstName);
        System.assertEquals('Doe', contacts[0].LastName);
        System.assertEquals('5551234567', contacts[0].Phone);
        System.assertEquals(Date.newInstance(1990, 1, 15), contacts[0].Birthdate);
        System.assertEquals('Hispanic', contacts[0].Ethnicity__c);
        System.assertEquals('she/her/hers', contacts[0].Pronouns__c);
        
        // Verify HealthcareProvider was created
        List<HealthcareProvider> providers = [
            SELECT Id, Name, Email__c, Phone_Number__c, PractitionerId, 
                   Years_of_Experience__c, Bio__c, NPI_Number__c, 
                   CPR_Certified__c, HIPAA_Certified__c,
                   Doula_Certifications_File__c, Uploaded_Copy_Of_CPR_Certification__c, Headshot_URL__c
            FROM HealthcareProvider 
            WHERE Email__c = 'jane.doe@test.com'
        ];
        System.assertEquals(1, providers.size(), 'Expected one HealthcareProvider to be created');
        System.assertEquals('Jane Doe', providers[0].Name);
        System.assertEquals('5551234567', providers[0].Phone_Number__c);
        System.assertEquals(contacts[0].Id, providers[0].PractitionerId, 'Provider should be linked to Contact');
        System.assertEquals('5 years', providers[0].Years_of_Experience__c);
        System.assertEquals('1234567890', providers[0].NPI_Number__c);
        System.assertEquals('Yes', providers[0].CPR_Certified__c);
        System.assertEquals('Yes', providers[0].HIPAA_Certified__c);
        
        // Verify file URLs are populated (ContentDocument links)
        System.assertNotEquals(null, providers[0].Doula_Certifications_File__c, 'Certification file URL should be set');
        System.assertNotEquals(null, providers[0].Uploaded_Copy_Of_CPR_Certification__c, 'CPR file URL should be set');
        System.assertNotEquals(null, providers[0].Headshot_URL__c, 'Headshot URL should be set');
        
        // Verify ContentDocuments were created with correct naming
        List<ContentDocument> docs = [SELECT Id, Title FROM ContentDocument WHERE Title LIKE 'Jane_Doe%'];
        System.assert(docs.size() >= 4, 'Expected at least 4 ContentDocuments to be created');
    }
    
    /**
     * Test submission without files (files are optional)
     */
    @isTest
    static void testSubmissionWithoutFiles() {
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'John',
            'lastName' => 'Smith',
            'email' => 'john.smith@test.com',
            'phone' => '(555) 999-8888',
            'certifications' => 'Initial certification',
            'bio' => 'Test bio',
            'cprCertified' => false,
            'hipaaTrained' => false
        });
        
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        String response = DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        Map<String, Object> responseMap = (Map<String, Object>)JSON.deserializeUntyped(response);
        System.assertEquals('success', responseMap.get('status'), 'Expected success status');
        
        // Verify records created without file URLs
        List<HealthcareProvider> providers = [
            SELECT Id, Doula_Certifications_File__c, CPR_Certified__c
            FROM HealthcareProvider 
            WHERE Email__c = 'john.smith@test.com'
        ];
        System.assertEquals(1, providers.size());
        System.assertEquals(null, providers[0].Doula_Certifications_File__c, 'File URL should be null when no file uploaded');
        System.assertEquals('No', providers[0].CPR_Certified__c);
    }
    
    /**
     * Test duplicate handling - same email should update existing records
     */
    @isTest
    static void testDuplicateHandling() {
        // Create initial record
        String requestBody1 = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => 'duplicate@test.com',
            'phone' => '(555) 111-1111',
            'certifications' => 'Initial certification',
            'bio' => 'Initial bio'
        });
        
        RestRequest req1 = new RestRequest();
        req1.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req1.httpMethod = 'POST';
        req1.requestBody = Blob.valueOf(requestBody1);
        RestContext.request = req1;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        DoulaIntakeResource.createDoulaRecord();
        
        // Submit again with same email but updated info
        String requestBody2 = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Smith', // Changed last name
            'email' => 'DUPLICATE@TEST.COM', // Different case
            'phone' => '(555) 222-2222', // Changed phone
            'certifications' => 'Updated certification',
            'bio' => 'Updated bio'
        });
        
        RestRequest req2 = new RestRequest();
        req2.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req2.httpMethod = 'POST';
        req2.requestBody = Blob.valueOf(requestBody2);
        RestContext.request = req2;
        RestContext.response = new RestResponse();
        
        DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        // Verify only one Contact exists (updated, not duplicated)
        List<Contact> contacts = [SELECT Id, LastName, Phone FROM Contact WHERE Email = 'duplicate@test.com'];
        System.assertEquals(1, contacts.size(), 'Should have only one Contact (updated)');
        System.assertEquals('Smith', contacts[0].LastName, 'Last name should be updated');
        System.assertEquals('5552222222', contacts[0].Phone, 'Phone should be updated');
        
        // Verify only one HealthcareProvider exists
        List<HealthcareProvider> providers = [SELECT Id, Bio__c FROM HealthcareProvider WHERE Email__c = 'duplicate@test.com'];
        System.assertEquals(1, providers.size(), 'Should have only one HealthcareProvider (updated)');
        System.assertEquals('Updated bio', providers[0].Bio__c, 'Bio should be updated');
    }
    
    /**
     * Test validation errors for missing required fields
     */
    @isTest
    static void testMissingRequiredFields() {
        // Missing email
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => '', // Missing email
            'phone' => '(555) 123-4567',
            'certifications' => 'DONA certified',
            'bio' => 'Test bio'
        });
        
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        String response = DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        Map<String, Object> responseMap = (Map<String, Object>)JSON.deserializeUntyped(response);
        System.assertEquals('error', responseMap.get('status'), 'Expected error status');
        System.assert(((String)responseMap.get('message')).contains('Email is required'), 'Expected email validation error');
    }
    
    /**
     * Test invalid email format validation
     */
    @isTest
    static void testInvalidEmailFormat() {
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => 'invalid-email-format', // Invalid email
            'phone' => '(555) 123-4567',
            'certifications' => 'DONA certified',
            'bio' => 'Test bio'
        });
        
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        String response = DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        Map<String, Object> responseMap = (Map<String, Object>)JSON.deserializeUntyped(response);
        System.assertEquals('error', responseMap.get('status'), 'Expected error status');
        System.assert(((String)responseMap.get('message')).contains('Invalid email format'), 'Expected email format error');
    }
    
    /**
     * Test care types mapping
     */
    @isTest
    static void testCareTypesMapping() {
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => 'caretype@test.com',
            'phone' => '(555) 123-4567',
            'certifications' => 'Full spectrum doula',
            'bio' => 'Test bio',
            'careTypes' => new List<String>{'Birth Support', 'Postpartum Support', 'Full Spectrum'}
        });
        
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        List<HealthcareProvider> providers = [SELECT Id, Doula_Care_Type__c FROM HealthcareProvider WHERE Email__c = 'caretype@test.com'];
        System.assertEquals(1, providers.size());
        // Should contain mapped values
        System.assert(providers[0].Doula_Care_Type__c.contains('Birth Doula') || 
                     providers[0].Doula_Care_Type__c.contains('Postpartum Doula') ||
                     providers[0].Doula_Care_Type__c.contains('Full Spectrum'), 
                     'Care types should be mapped correctly');
    }
    
    /**
     * Test pronouns with "Other" option
     */
    @isTest
    static void testPronounsWithOther() {
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Alex',
            'lastName' => 'Smith',
            'email' => 'pronouns@test.com',
            'phone' => '(555) 123-4567',
            'pronouns' => new List<String>{'they/them', 'Other'},
            'pronounsOther' => 'xe/xem',
            'certifications' => 'DONA certified',
            'bio' => 'Test bio'
        });
        
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        List<Contact> contacts = [SELECT Id, Pronouns__c FROM Contact WHERE Email = 'pronouns@test.com'];
        System.assertEquals(1, contacts.size());
        System.assertEquals('they/them; xe/xem', contacts[0].Pronouns__c, 'Pronouns should include custom value');
    }
    
    /**
     * Test Medi-Cal assistance mapping
     */
    @isTest
    static void testMediCalAssistanceMapping() {
        String requestBody = JSON.serialize(new Map<String, Object>{
            'firstName' => 'Jane',
            'lastName' => 'Doe',
            'email' => 'medical@test.com',
            'phone' => '(555) 123-4567',
            'certifications' => 'DONA certified',
            'bio' => 'Test bio',
            'wantMediCalAssistance' => 'learn_more'
        });
        
        RestRequest req = new RestRequest();
        req.requestUri = '/services/apexrest/DoulaIntake/v1/';
        req.httpMethod = 'POST';
        req.requestBody = Blob.valueOf(requestBody);
        RestContext.request = req;
        RestContext.response = new RestResponse();
        
        Test.startTest();
        DoulaIntakeResource.createDoulaRecord();
        Test.stopTest();
        
        List<HealthcareProvider> providers = [SELECT Id, Needs_Medi_Cal_Assistance__c FROM HealthcareProvider WHERE Email__c = 'medical@test.com'];
        System.assertEquals(1, providers.size());
        System.assertEquals('I want to learn more about the process', providers[0].Needs_Medi_Cal_Assistance__c);
    }
}
