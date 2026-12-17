function installTriggersForSheets() {
  // Replace these with the IDs from your Google Sheet URLs
  const sheetIds = [
    '',
    ''
  ];

  // Clear existing triggers to avoid duplicate menus
  ScriptApp.getProjectTriggers().forEach(trigger => ScriptApp.deleteTrigger(trigger));

  // Create an installable onOpen trigger for each sheet
  sheetIds.forEach(id => {
    ScriptApp.newTrigger('buildButton')
      .forSpreadsheet(id)
      .onOpen()
      .create();
  });
}

function buildButton(e)
{
    const ui = SpreadsheetApp.getUi();
    ui.createMenu('Calendar')
      .addItem('Generate Calendar', 'runCreateCalendar')
      .addItem('Update Sheet Names', 'runUpdateSheetNames')
      .addItem('Clean Names', 'cleanNames')
      .addToUi();
}

function runCreateCalendar() {
  MightyfistCalendar.createCalendar();
}

function runUpdateSheetNames() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Get its file name
  const name = ss.getName();
  var sheetName = SpreadsheetApp.getActiveSheet().getName();
  
  if(name.indexOf("Instructor") != -1)
  {
      MightyfistCalendar.updateSheetNames("Instructor", sheetName);
  }
  else if(name.indexOf("Trainee") != -1)
  {
      MightyfistCalendar.updateSheetNames("Trainee", sheetName);
  }
  else
  {
    throw new Error('Unexpected file name "' + name + '": expected it to contain "Instructor" or "Trainee".');
  }
}

function cleanNames()
{
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  
  // Get its file name
  const name = ss.getName();
  var sheetName = SpreadsheetApp.getActiveSheet().getName();
  
  if(name.indexOf("Instructor") != -1)
  {
      MightyfistCalendar.removeLeadingAsterisks("Instructor");
  }
  else if(name.indexOf("Trainee") != -1)
  {
      MightyfistCalendar.removeLeadingAsterisks("Trainee");
  }
  else
  {
    throw new Error('Unexpected file name "' + name + '": expected it to contain "Instructor" or "Trainee".');
  }
}