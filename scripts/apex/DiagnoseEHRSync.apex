Id accId = '001WF00000k9NuAYAU';
System.debug('--- DIAGNOSTIC START ---');
System.debug('Target Account: ' + accId);

// 1. Check Account current state
Account a = [
  SELECT Id, Name, EHR_Sync_Status__c, CreatedDate, LastModifiedDate
  FROM Account
  WHERE Id = :accId
];
System.debug('Account State: ' + a);

// 2. Check for Integration Logs
List<EHR_Integration_Log__c> logs = [
  SELECT Id, Name, Status__c, Error_Message__c, CreatedDate
  FROM EHR_Integration_Log__c
  WHERE Account_Id__c = :accId
  ORDER BY CreatedDate DESC
];
if (logs.isEmpty()) {
  System.debug(
    'RESULT: No Integration Logs found. The sync method likely did NOT run.'
  );
} else {
  for (EHR_Integration_Log__c log : logs) {
    System.debug(
      'Log: ' +
        log.Name +
        ' | Status: ' +
        log.Status__c +
        ' | Msg: ' +
        log.Error_Message__c
    );
  }
}

// 3. Check recent Async Jobs (Future)
List<AsyncApexJob> jobs = [
  SELECT Id, Status, JobType, CreatedDate, MethodName, ExtendedStatus
  FROM AsyncApexJob
  WHERE JobType = 'Future' AND CreatedDate = TODAY
  ORDER BY CreatedDate DESC
  LIMIT 5
];
for (AsyncApexJob job : jobs) {
  System.debug('Async Job: ' + job.Status + ' | Msg: ' + job.ExtendedStatus);
}
System.debug('--- DIAGNOSTIC END ---');
