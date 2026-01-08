@RestResource(urlMapping='/PatientIntake/v1/*')
global without sharing class PatientIntakeResource {

    // Define the data structure we expect from React
    global class POCRequest {
        public String firstName;
        public String lastName;
        public String email;
        public String phone;
    }

    @HttpPost
    global static String createPatient() {
        RestRequest req = RestContext.request;
        RestResponse res = RestContext.response;
        
        try {
            // 1. Deserialize the JSON body
            String requestBody = req.requestBody.toString();
            POCRequest data = (POCRequest)JSON.deserialize(requestBody, POCRequest.class);
            
            // 2. Get Person Account Record Type ID
            // NOTE: Ensure "PersonAccount" matches the API Name of your Record Type
            Id personAccountRecordTypeId = Schema.SObjectType.Account
                .getRecordTypeInfosByDeveloperName()
                .get('PersonAccount')
                .getRecordTypeId();

            // 3. Create the Account
            Account newPatient = new Account();
            newPatient.RecordTypeId = personAccountRecordTypeId;
            newPatient.FirstName = data.firstName;
            newPatient.LastName = data.lastName;
            newPatient.PersonEmail = data.email; 
            newPatient.Phone = data.phone;
            
            // CRITICAL: Guest users generally cannot 'own' records. 
            // Salesforce will assign a default owner, or you can hardcode a User ID here:
            // newPatient.OwnerId = '005...'; 

            upsert newPatient;

            return JSON.serialize(new Map<String, String>{
                'status' => 'success',
                'id' => newPatient.Id
            });

        } catch (Exception e) {
            res.statusCode = 500;
            return JSON.serialize(new Map<String, String>{
                'status' => 'error',
                'message' => e.getMessage()
            });
        }
    }
}