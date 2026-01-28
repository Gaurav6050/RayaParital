/**
 * Test Data Script for B2B Partnership Lead Flows
 * Run in Developer Console: Debug → Execute Anonymous
 * OR: sf apex run --file scripts/apex/CreateTestLeads.apex
 *
 * Creates 6 test Leads with different scenarios
 */

List<Lead> testLeads = new List<Lead>();

// 1. Hot Lead - Active engagement (for Flow 2 & 3 testing)
testLeads.add(
  new Lead(
    FirstName = 'Test',
    LastName = 'HotLead',
    Company = 'UC Davis Health',
    Status = 'Active Discussion',
    Rating = 'Hot',
    Email = 'hot.lead1@ucdavis.edu',
    Organization_Name__c = 'UC Davis Health System',
    Engagement_Type__c = 'Partnership',
    Priority_Level__c = 'High',
    Next_Interaction_Date__c = Date.today().addDays(3),
    Market_County__c = 'Sacramento'
  )
);

// 2. Warm Lead - Moderate interest
testLeads.add(
  new Lead(
    FirstName = 'Test',
    LastName = 'WarmLead',
    Company = 'Sutter Health',
    Status = 'Meeting Scheduled',
    Rating = 'Warm',
    Email = 'warm.lead1@sutterhealth.org',
    Organization_Name__c = 'Sutter Health Network',
    Engagement_Type__c = 'Research',
    Priority_Level__c = 'Medium',
    Market_County__c = 'Yolo'
  )
);

insert testLeads;
System.debug('✅ Created ' + testLeads.size() + ' test Leads');

// Output Lead IDs
for (Lead l : testLeads) {
  System.debug(
    'Lead: ' + l.LastName + ' | ID: ' + l.Id + ' | Rating: ' + l.Rating
  );
}
