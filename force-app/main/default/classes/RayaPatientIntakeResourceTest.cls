@IsTest
private class RayaPatientIntakeResourceTest {

    @IsTest
    static void testSubmitIntakeSuccess() {
        // Prepare Test Data
        RayaPatientIntakeResource.IntakeData data = new RayaPatientIntakeResource.IntakeData();
        data.firstName = 'Test';
        data.lastName = 'Patient';
        data.email = 'test@example.com';
        data.phone = '555-123-4567';
        data.contactPreference = 'Email';
        data.supportType = 'Birth';
        data.address = '123 Main St';
        data.city = 'Test City';
        data.state = 'CA';
        data.zip = '90000';
        data.deliveryLocation = 'General Hospital';
        data.deliveryUnknown = false;
        data.dob = '1990-01-01';
        data.babyDueDate = '2024-12-01';
        data.wantInsuranceCheck = true;
        data.insuranceProvider = 'Medi-Cal';
        data.memberId = '123456789';
        data.insuranceFront = 'http://example.com/front.jpg';
        data.insuranceBack = 'http://example.com/back.jpg';
        data.selectedServices = new List<String>{'Prenatal visits', 'Labor support'};
        data.doulaPreferences = 'Kind and experienced';
        data.acknowledgedNoVerification = false;
        
        data.rankedDoulas = new List<RayaPatientIntakeResource.DoulaInfo>();
        RayaPatientIntakeResource.DoulaInfo d1 = new RayaPatientIntakeResource.DoulaInfo();
        d1.id = '001000000000AAA'; // Fake ID for testing logic
        d1.name = 'Doula Jane';
        data.rankedDoulas.add(d1);
        
        Test.startTest();
        RayaPatientIntakeResource.ResponseWrapper response = RayaPatientIntakeResource.submitIntake(data);
        Test.stopTest();
        
        // Assertions
        System.assert(response.success, 'Response should be successful: ' + response.message);
        System.assertNotEquals(null, response.patientId, 'Patient ID should be returned');
        
        Account acc = [SELECT Id, FirstName, PersonEmail, Support_Type__c, Selected_Services__c FROM Account WHERE Id = :response.patientId];
        System.assertEquals('Test', acc.FirstName);
        System.assertEquals('Birth', acc.Support_Type__c);
        System.assertEquals('Prenatal visits;Labor support', acc.Selected_Services__c);
        
        List<MemberPlan> plans = [SELECT Id, Payer_Name__c FROM MemberPlan];
        System.assertEquals(1, plans.size());
        System.assertEquals('Medi-Cal', plans[0].Payer_Name__c);
        
        List<Matching_Candidate__c> candidates = [SELECT Id, Batch_Number__c FROM Matching_Candidate__c];
        System.assertEquals(1, candidates.size());
        System.assertEquals(1, candidates[0].Batch_Number__c);
    }
}
