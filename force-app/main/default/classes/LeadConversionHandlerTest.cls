/**
 * LeadConversionHandlerTest - Test class for LeadConversionHandler
 *
 * Tests B2B Partnership Lead conversion logic including:
 * - Business Account creation from Organization_Name__c
 * - Field mapping (Engagement Type, Priority, Relationship Origin)
 * - AccountContactRelation creation
 * - Edge cases (no org, existing account, duplicates, bulk)
 *
 * @author Auto-generated for B2B Partnership Management
 * @version 1.0
 */
@isTest
private class LeadConversionHandlerTest {
  /**
   * Test data setup - create test Leads
   */
  @testSetup
  static void setupTestData() {
    // Create test Leads with various scenarios
    List<Lead> testLeads = new List<Lead>();

    // Lead 1: Full data with Organization
    testLeads.add(
      new Lead(
        FirstName = 'John',
        LastName = 'Smith',
        Company = 'Mayo Clinic Partnership',
        Organization_Name__c = 'Mayo Clinic Partnership',
        Engagement_Type__c = 'Partnership',
        Priority_Level__c = 'High',
        Relationship_Origin__c = 'Warm Intro',
        Account_Type_CRM__c = 'Academic Health System',
        Market_County__c = 'Rochester',
        Status = 'New'
      )
    );

    // Lead 2: Different org
    testLeads.add(
      new Lead(
        FirstName = 'Jane',
        LastName = 'Doe',
        Company = 'Stanford Health',
        Organization_Name__c = 'Stanford Health',
        Engagement_Type__c = 'Research',
        Priority_Level__c = 'Medium',
        Relationship_Origin__c = 'Conference',
        Status = 'New'
      )
    );

    // Lead 3: No Organization Name
    testLeads.add(
      new Lead(
        FirstName = 'Bob',
        LastName = 'Wilson',
        Company = 'Test Company',
        Status = 'New'
      )
    );

    // Lead 4: Same org as Lead 1 (test duplicate handling)
    testLeads.add(
      new Lead(
        FirstName = 'Alice',
        LastName = 'Johnson',
        Company = 'Mayo Clinic Partnership',
        Organization_Name__c = 'Mayo Clinic Partnership',
        Engagement_Type__c = 'Funding',
        Priority_Level__c = 'Low',
        Status = 'New'
      )
    );

    insert testLeads;
  }

  /**
   * Test single Lead conversion with full data
   */
  @isTest
  static void testSingleLeadConversion() {
    // Get test Lead
    Lead testLead = [
      SELECT Id, Organization_Name__c
      FROM Lead
      WHERE LastName = 'Smith'
      LIMIT 1
    ];

    Test.startTest();

    // Convert Lead using standard conversion
    Database.LeadConvert lc = new Database.LeadConvert();
    lc.setLeadId(testLead.Id);
    lc.setConvertedStatus('Closed - Converted');
    lc.setDoNotCreateOpportunity(true);

    Database.LeadConvertResult result = Database.convertLead(lc);

    Test.stopTest();

    // Verify conversion succeeded
    System.assert(result.isSuccess(), 'Lead conversion should succeed');

    // Verify Business Account was created
    List<Account> businessAccounts = [
      SELECT
        Id,
        Name,
        Partner_Engagement_Type__c,
        Partner_Priority__c,
        Partner_Relationship_Origin__c
      FROM Account
      WHERE Name = 'Mayo Clinic Partnership' AND IsPersonAccount = FALSE
    ];
    System.assertEquals(
      1,
      businessAccounts.size(),
      'Business Account should be created'
    );
    System.assertEquals(
      'Partnership',
      businessAccounts[0].Partner_Engagement_Type__c,
      'Engagement Type should be mapped'
    );
    System.assertEquals(
      'High',
      businessAccounts[0].Partner_Priority__c,
      'Priority should be mapped'
    );
    System.assertEquals(
      'Warm Intro',
      businessAccounts[0].Partner_Relationship_Origin__c,
      'Relationship Origin should be mapped'
    );

    // Verify ACR was created
    List<AccountContactRelation> acrs = [
      SELECT Id, ContactId, AccountId, Roles
      FROM AccountContactRelation
      WHERE AccountId = :businessAccounts[0].Id
    ];
    System.assertEquals(1, acrs.size(), 'ACR should be created');
    System.assertEquals(
      'Primary POC',
      acrs[0].Roles,
      'ACR role should be Primary POC'
    );
  }

  /**
   * Test Lead conversion without Organization Name
   */
  @isTest
  static void testConversionWithoutOrgName() {
    // Get test Lead without org
    Lead testLead = [SELECT Id FROM Lead WHERE LastName = 'Wilson' LIMIT 1];

    // Count existing Business Accounts
    Integer beforeCount = [
      SELECT COUNT()
      FROM Account
      WHERE IsPersonAccount = FALSE
    ];

    Test.startTest();

    Database.LeadConvert lc = new Database.LeadConvert();
    lc.setLeadId(testLead.Id);
    lc.setConvertedStatus('Closed - Converted');
    lc.setDoNotCreateOpportunity(true);

    Database.LeadConvertResult result = Database.convertLead(lc);

    Test.stopTest();

    System.assert(result.isSuccess(), 'Lead conversion should succeed');

    // Verify NO new Business Account was created (only Person Account)
    Integer afterCount = [
      SELECT COUNT()
      FROM Account
      WHERE IsPersonAccount = FALSE
    ];
    System.assertEquals(
      beforeCount,
      afterCount,
      'No Business Account should be created for Lead without org'
    );
  }

  /**
   * Test multiple Leads with same Organization
   */
  @isTest
  static void testMultipleLeadsSameOrg() {
    // Get both Leads with same org
    List<Lead> testLeads = [
      SELECT Id
      FROM Lead
      WHERE Organization_Name__c = 'Mayo Clinic Partnership'
    ];
    System.assertEquals(
      2,
      testLeads.size(),
      'Should have 2 Leads with same org'
    );

    Test.startTest();

    // Convert both Leads
    List<Database.LeadConvert> conversions = new List<Database.LeadConvert>();
    for (Lead l : testLeads) {
      Database.LeadConvert lc = new Database.LeadConvert();
      lc.setLeadId(l.Id);
      lc.setConvertedStatus('Closed - Converted');
      lc.setDoNotCreateOpportunity(true);
      conversions.add(lc);
    }

    List<Database.LeadConvertResult> results = Database.convertLead(
      conversions
    );

    Test.stopTest();

    // Verify all conversions succeeded
    for (Database.LeadConvertResult result : results) {
      System.assert(result.isSuccess(), 'All conversions should succeed');
    }

    // Verify only ONE Business Account exists
    List<Account> businessAccounts = [
      SELECT Id
      FROM Account
      WHERE Name = 'Mayo Clinic Partnership' AND IsPersonAccount = FALSE
    ];
    System.assertEquals(
      1,
      businessAccounts.size(),
      'Only one Business Account should exist'
    );

    // Verify TWO ACRs link to the same Business Account
    List<AccountContactRelation> acrs = [
      SELECT Id
      FROM AccountContactRelation
      WHERE AccountId = :businessAccounts[0].Id
    ];
    System.assertEquals(
      2,
      acrs.size(),
      'Two ACRs should link to the Business Account'
    );
  }

  /**
   * Test conversion with existing Business Account
   */
  @isTest
  static void testConversionWithExistingAccount() {
    // Create Business Account first
    Account existingAccount = new Account(
      Name = 'Stanford Health',
      Partner_Engagement_Type__c = 'Networking'
    );
    insert existingAccount;

    // Get Lead with matching org
    Lead testLead = [
      SELECT Id
      FROM Lead
      WHERE Organization_Name__c = 'Stanford Health'
      LIMIT 1
    ];

    Test.startTest();

    Database.LeadConvert lc = new Database.LeadConvert();
    lc.setLeadId(testLead.Id);
    lc.setConvertedStatus('Closed - Converted');
    lc.setDoNotCreateOpportunity(true);

    Database.LeadConvertResult result = Database.convertLead(lc);

    Test.stopTest();

    System.assert(result.isSuccess(), 'Lead conversion should succeed');

    // Verify existing Account was used (check only one exists)
    List<Account> businessAccounts = [
      SELECT Id, Partner_Engagement_Type__c
      FROM Account
      WHERE Name = 'Stanford Health' AND IsPersonAccount = FALSE
    ];
    System.assertEquals(
      1,
      businessAccounts.size(),
      'Should reuse existing Business Account'
    );

    // Verify ACR was created linking to existing Account
    List<AccountContactRelation> acrs = [
      SELECT Id
      FROM AccountContactRelation
      WHERE AccountId = :existingAccount.Id
    ];
    System.assertEquals(
      1,
      acrs.size(),
      'ACR should link to existing Business Account'
    );
  }

  /**
   * Test bulk conversion (governor limits)
   */
  @isTest
  static void testBulkConversion() {
    // Create 50 test Leads
    List<Lead> bulkLeads = new List<Lead>();
    for (Integer i = 0; i < 50; i++) {
      bulkLeads.add(
        new Lead(
          FirstName = 'Bulk',
          LastName = 'Test' + i,
          Company = 'Bulk Org ' + i,
          Organization_Name__c = 'Bulk Org ' + i,
          Engagement_Type__c = 'Partnership',
          Priority_Level__c = 'Medium',
          Status = 'New'
        )
      );
    }
    insert bulkLeads;

    Test.startTest();

    // Convert all Leads
    List<Database.LeadConvert> conversions = new List<Database.LeadConvert>();
    for (Lead l : bulkLeads) {
      Database.LeadConvert lc = new Database.LeadConvert();
      lc.setLeadId(l.Id);
      lc.setConvertedStatus('Closed - Converted');
      lc.setDoNotCreateOpportunity(true);
      conversions.add(lc);
    }

    List<Database.LeadConvertResult> results = Database.convertLead(
      conversions
    );

    Test.stopTest();

    // Verify all conversions succeeded
    Integer successCount = 0;
    for (Database.LeadConvertResult result : results) {
      if (result.isSuccess()) {
        successCount++;
      }
    }
    System.assertEquals(50, successCount, 'All 50 conversions should succeed');

    // Verify 50 Business Accounts created
    Integer businessAccountCount = [
      SELECT COUNT()
      FROM Account
      WHERE Name LIKE 'Bulk Org %' AND IsPersonAccount = FALSE
    ];
    System.assertEquals(
      50,
      businessAccountCount,
      '50 Business Accounts should be created'
    );
  }

  /**
   * Test field mapping to Description
   */
  @isTest
  static void testFieldMappingToDescription() {
    // Create Lead with all fields
    Lead testLead = new Lead(
      FirstName = 'Field',
      LastName = 'Mapping',
      Company = 'Field Mapping Org',
      Organization_Name__c = 'Field Mapping Org',
      Strategic_Alignment__c = 'Test strategic alignment',
      Proposed_Collaboration__c = 'Test collaboration',
      CRM_Notes__c = 'Test notes',
      Status = 'New'
    );
    insert testLead;

    Test.startTest();

    Database.LeadConvert lc = new Database.LeadConvert();
    lc.setLeadId(testLead.Id);
    lc.setConvertedStatus('Closed - Converted');
    lc.setDoNotCreateOpportunity(true);

    Database.LeadConvertResult result = Database.convertLead(lc);

    Test.stopTest();

    System.assert(result.isSuccess(), 'Lead conversion should succeed');

    // Verify Description contains consolidated fields
    Account businessAccount = [
      SELECT Description
      FROM Account
      WHERE Name = 'Field Mapping Org' AND IsPersonAccount = FALSE
      LIMIT 1
    ];

    System.assertNotEquals(
      null,
      businessAccount.Description,
      'Description should be populated'
    );
    System.assert(
      businessAccount.Description.contains('Strategic Alignment:'),
      'Description should contain Strategic Alignment'
    );
    System.assert(
      businessAccount.Description.contains('Notes:'),
      'Description should contain Notes'
    );
  }

  /**
   * Test recursion prevention
   */
  @isTest
  static void testRecursionPrevention() {
    // Set recursion flag
    LeadConversionHandler.isRunning = true;

    // Get test Lead
    Lead testLead = [SELECT Id FROM Lead WHERE LastName = 'Smith' LIMIT 1];

    Test.startTest();

    // This should skip processing due to recursion guard
    LeadConversionHandler.handlePostConversion(new Set<Id>{ testLead.Id });

    Test.stopTest();

    // Reset flag
    LeadConversionHandler.isRunning = false;

    // Verify no Business Account was created (handler was skipped)
    Integer count = [
      SELECT COUNT()
      FROM Account
      WHERE Name = 'Mayo Clinic Partnership' AND IsPersonAccount = FALSE
    ];
    System.assertEquals(
      0,
      count,
      'No Business Account should be created when recursion guard is active'
    );
  }
}
