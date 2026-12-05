# Mightyfist-Calender

An App Script solution to automate the confirmation and creation of the staff calender for Mightyfist Taekwondo using a python Discord bot and Google's Appscript.

| Command                                 | Result                                                |
| --------------------------------------- | ----------------------------------------------------- |
| !confirmSchedule                        | Confirms the schedule with the user's server nickname |
| !confirmCalendar                        | Confirms the calendar with the user's server nickname |
| !unavailable [days seperated by spaces] | Crosses out user for the listed days                  |

## IMPORTANT

To use the Discord bot the nickname of the users in the server must match the name used in the google sheets. Otherwise the scripts will not function as intented because the scripts look for the discord nickname in the sheet to confirm the user. To change your nickname on a server click on your profile in the list of users on the right sidebar. Then click on your display name (it should be the name in bold text and bigger font than your general username). This should open a larger menu for your profile. Click on your display name again and then change it to the name that will be on the schedules.

## Initial Set Up

Before using the scripts there are a few things that must be set up.

1. 4 Google Spreadsheets
   - An Instructor Schedule Sheet (must have Instructor in the name) - contains weekly schedule for instructors
   - A Trainee Schedule Sheet (must have Trainee in the name)- contains weekly shcedule for trainees
   - A Staff Calender Sheet - contains monthtly calendar for staff
   - A Color Sheet - contains colors used for instructors when confirming the calendar
2. The instructor and Trainee schedule sheet must have the following layout (merged cells and cells lengths do not matter. You can also extend the amount of cells, but they must have a background color as the way the scripts finds how big the table is, is by looking for when the background color is white.)

![layout of the schdule](./schedule-layout.png)

3. A Google Cloud Developer Account with a billing account set up (https://cloud.google.com/developers)
4. A Discord account/server to use the bot in

## Apps Script Set Up

### Calendar/Discord Endpoint

To start in Google Drive create a new project by clicking on the new button and selecting "New project". If "New project" is not an option go to "more". Under "more" there should be an option for "Google Apps Script", select that and it should create a new Apps Script project. Then you should name this project "Mightyfist Calendar".

In this new project we first need to set up some variables. This is done by going to the settings (gear icon) and scrolling down to "Script Properties". Under here we need to create 8 variables called

- calendarName
- calendarSheet
- colorName
- colorSheet
- instructorSchedule
- instructorSheet
- traineeSchedule
- traineeSheet

These variable names must match what is here in the list otherwise the scripts will not function.

From here the variables **calendarSheet**, **colorSheet**, **instructorSheet**, and **traineeSheet** must be filled in with the sheet id of the accompanying sheet (listed in 1 of Initial Set Up). The sheet id can be found by navigating to the sheet and looking at the url. It should have the form `https://docs.google.com/spreadsheets/d/[SheetID]/edit?gid=0#gid=0`. Copy the SheetID for each sheet and paste it into the corresponding variable.

The variables calendarName, colorName, instructorSchedule, and traineeSchedule do not have to be declared now as later we will implement a UI element to update these variables for you.

After these variables are set up, create two script files in the project (these files can be named whatever you want). Then copy the contents of the files discord_endpoints.js and generate-calendar.js located in the /Apps_Script/calendar folder to the two scripts you created in the Apps Script project. Now you should be able to test if the scripts works by going to the script you added the generate-calendar.js code to and navigating to the toolbar at the top. Here you should see createCalendar if you do not see this there should be a drop down menu next to the "Debug" button that allows you to change the function that is run. Once you see createCalendar click the "Run" button. This should create a small calendar in your calendar spreadsheet if everything was set up properly. **WHEN YOU CLICK RUN YOU MAY GET A MESSAGE ASKING FOR PERMISSION TO RUN THE PROJECT THIS IS EXPECTED AND ALLOW IT.**

Now we need to set up the ability for the discord bot and other scripts to access this project. To do this we need to go the blue "Deploy" button in the top right of the project. From here select "New deployment" and go to the gear icon next to "Select type" and choose "Web app". Then under "Configuration" add any description you want, set Execute as to Me, Who has acess to Anyone, and then Deploy. You Should get a pop up now containing Depolyment ID and URL these are not important now but we will come back to them later.

### UI Element

Now in the Instructor and Trainee spreadsheets we will add another button to the toolbar to help with the scripts and calendar generation. To do this create a new Apps Script project with whatever name you want. From here use the default script file Code.gs that Apps Script generates and paste the contents of the Code.js file in the github to the Code.gs file. Then locate the "installTriggersForSheets" and add the sheet ids for the Instructor schedule and Trainee schedule sheets. Now go to the "Libraries" section right under the "Files" section and click on the plus button. It will ask you for a script id, in our case we need the script id of the "Mightyfist Calendar" project. This can be located by opening the project and going to gear icon on the left tool bar. The script id should be under the general settings, copy the script id and then paste it in the textbox in our new project and click "Look up". This should show you two new sections which are "Version" and "Identifier" make sure the version is the most current version and the identifier is MightyfistCalendar. Now make sure you can see installTriggersForSheets in the top toolbar above the script. If you do not see this click the button next to "Debug" to list the functions you can call and select installTriggersForSheets then click "Run" in the toolbar. This should add a button called "Calendar" to the Instructor and Trainee Schedule spreadsheets that allows you generate the calendar and update sheet names when a new months schedule is created.

## Discord Bot Set Up

Start by navigating to https://cloud.google.com/ and either login to or create a Google Cloud account. After logging in click console in the top right. Then click on the three lines in the top left and select "Billing", in this tab create a new billing account and add a credit card. We need to do this because we will use the google cloud compute tool.

Next, in the console create a new project and give it a name. Now click on the three lines again and navigate to "Security". From here look for "Secret Manager" and we are going to create 2 secrets. One we will name **APPS_SCRIPT_ENDPOINT** and for the secret value we will use the link labeled "url" from the deployment with the script that contains our discord_endpoints.js. The other secret we will make is **DISCORD_TOKEN** which will hold the value of our discord bot's token which it uses to access Discord's API.

Now open the left side menu and look for "API & Services" section. From here click on the library tab and search for "Compute Engine API" and "Secret Manager API" and enable them.

Now we will begin to set up the program for the acutal bot. Start by click on the three lines again look for "Compute Engine". This should bring you to the "Overview" page and near the top you should shee a blue "Create instance" button. From here give the instance a name select the region "us-west1-b", leave zone as any, choose E2 for series, e2-micro for machine type, then click create. If the VM has started click on the three dots and stop the VM.

Now click on the VM's name and scroll down to the "API and identity management" section and look for the Service account email. Copy it and then navigate back to the "Secret Manager" section and do the following for both secrets we added before. Click on the name, go to the permissions tag, click on grant access, paste the Service account email, then under Assign Roles find Secret Manager and then Secret manager Secret Accessor.

Then go back to the Compute Engine section and locate your VM. Click on the name and then click on the edit button. From here scroll down to "Identity and API access" and change the service account to the one we just created. Then set "Access scopes" to be "Allow full access to all Cloud API's". Now you can save the changes.

From here start the VM and use google's ssh connection to access your VM. Now we are going to upload 2 files to the VM main.py and requirements.txt which will be used to set up the environment and run the bot on the VM. Once in the shell run the commands

```
python3 --version
```

These should give you something like

```
Python 3.13.5
```

Now we will install pip which is a manager for the libraries our discord bot uses so run the command.

```
sudo apt update && sudo apt install python3-pip python3-venv
```

It may prompt you for somethings just click Y and let the download continue. Now when you run `pip --version` you should get pip 25.1.1 from /usr/lib/python3/dist-packages/pip (python 3.13). Next we will create the virtual environment for our discord bot by running

```
python3 -m venv venv
source venv/bin/activate
```

Once this is done should see (venv) in front of the file path. Now we need to install the dependences so we run.

```
pip install -r requirements.txt
```

After all the dependencies are installed type "deactivate" in the terminal to exit the virutal environment. Now we run command to make it easier to access the terminal with the discord bot after we leave the ssh connection.

```
sudo apt-get install tmux
```

Now to run the discord bot type "tmux" into the terminal. This will open a new session in the termal that we will run the discord bot in. Make sure that you are in the same directory as the discord bot and the venv folder we just created by typing in ls and you should see the names of these files appear. Once you have checked you are in the right directory activate the venv and run the python file with

```
source venv/bin/activate
python3 main.py
```

From here you should be able to close the window with the ssh connection and the discord bot should stay running. If you ever need to stop the discord bot, connect back to the VM through the ssh connection google offers and follow these steps.

1. Type "tmux ls" into the terminal this lists the tmux sessions you have open.
2. Type "tmux a -t [id]" into the terminal to access that tmux session with your discord bot code running.
3. Press command C once in the terminal session to stop the discord bot.
4. Type "exit" until the ssh connection closes.
