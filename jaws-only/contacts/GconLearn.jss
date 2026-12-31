; Google Contacts for JAWS 1.4.11-dev.4 - Interactive Learning Center & Safe Simulated Practice Mode
; 7 dedicated Google Contacts lessons (Lessons 11-17) using fictional contacts.
; Strict ownership isolation: never modifies real contacts, never sends mail or invites.
; Preserves existing Version 1 Gmail & Calendar completion progress in GmailForJAWS.ini.

const
	gconLearnSection = "Learning"

prototype string function GconLearnStepHint(int lesson, int stepNum)
prototype int function GconLearnIsOwned()

globals
	int gbGconLearnActive,
	handle ghGconLearnFocus,
	handle ghGconLearnBrowser,
	int giGconLearnTabID,
	string gsGconLearnDocPath,
	string gsGconLearnWinTitle,
	int giGconLearnLesson,
	int giGconLearnStep,
	int gbGconLearnEscWarned,
	int gbGconLearnWelcomeScheduled

int function GconLearnBitForLesson(int lesson)
if lesson == 1 return 1 endIf
if lesson == 2 return 2 endIf
if lesson == 3 return 4 endIf
if lesson == 4 return 8 endIf
if lesson == 5 return 16 endIf
if lesson == 6 return 32 endIf
if lesson == 7 return 64 endIf
return 0
EndFunction

int function GconLearnIsLessonComplete(int lesson)
var int mask = IniReadInteger(gconLearnSection, "ContactsCompletedMask", 0, gconIniFile)
var int bit = GconLearnBitForLesson(lesson)
if !bit return false endIf
return (mask & bit) != 0
EndFunction

int function GconLearnCompletedCount()
var int i = 1
var int count = 0
while i <= 7
	if GconLearnIsLessonComplete(i) count = count + 1 endIf
	i = i + 1
endWhile
return count
EndFunction

void function GconLearnMarkLessonComplete(int lesson)
var int mask = IniReadInteger(gconLearnSection, "ContactsCompletedMask", 0, gconIniFile)
var int bit = GconLearnBitForLesson(lesson)
if bit
	mask = mask | bit
	IniWriteInteger(gconLearnSection, "ContactsCompletedMask", mask, gconIniFile, true)
endIf
EndFunction

void function GconLearnSaveProgress(int lesson, int stepNum)
IniWriteInteger(gconLearnSection, "ContactsLesson", lesson, gconIniFile, false)
IniWriteInteger(gconLearnSection, "ContactsStep", stepNum, gconIniFile, true)
EndFunction

void function GconLearnResetProgress()
IniWriteInteger(gconLearnSection, "ContactsCompletedMask", 0, gconIniFile, false)
IniWriteInteger(gconLearnSection, "ContactsLesson", 0, gconIniFile, false)
IniWriteInteger(gconLearnSection, "ContactsStep", 0, gconIniFile, true)
EndFunction

string function GconLearnLessonTitle(int lesson)
if lesson == 1 return "Contacts Lesson 1: Getting Started and Reading Details" endIf
if lesson == 2 return "Contacts Lesson 2: Creating Contacts (Outlook Tab Order)" endIf
if lesson == 3 return "Contacts Lesson 3: Editing Contacts and Unsaved Changes" endIf
if lesson == 4 return "Contacts Lesson 4: Finding People and Duplicate Names" endIf
if lesson == 5 return "Contacts Lesson 5: Organizing Labels and Multi-Select" endIf
if lesson == 6 return "Contacts Lesson 6: Duplicates, Deleting, and Undo" endIf
if lesson == 7 return "Contacts Lesson 7: Using Contacts with Gmail and Calendar" endIf
return "Contacts Lesson"
EndFunction

int function GconLearnLessonTotalSteps(int lesson)
if lesson == 1 return 4 endIf
if lesson == 2 return 5 endIf
if lesson == 3 return 4 endIf
if lesson == 4 return 4 endIf
if lesson == 5 return 4 endIf
if lesson == 6 return 4 endIf
if lesson == 7 return 4 endIf
return 0
EndFunction

void function GconLearnStop(optional int announcePause)
var int wasActive = gbGconLearnActive
gbGconLearnActive = false
ghGconLearnFocus = Null()
ghGconLearnBrowser = Null()
giGconLearnTabID = 0
gsGconLearnDocPath = cscNull
gsGconLearnWinTitle = cscNull
gbGconLearnEscWarned = false
if wasActive && announcePause
	GconLearnSaveProgress(giGconLearnLesson, giGconLearnStep)
	StopSpeech()
	Say("Contacts safe practice paused. Your progress is saved. Press Alt+Shift+F2 in Google Contacts to resume.", ot_screen_message)
endIf
EndFunction

int function GconLearnIsActive()
return gbGconLearnActive
EndFunction

int function GconLearnSpeakHintIfActive()
if !gbGconLearnActive return false endIf
if !GconLearnIsOwned() return true endIf
StopSpeech()
Say(GconLearnStepHint(giGconLearnLesson, giGconLearnStep), ot_screen_message)
return true
EndFunction

int function GconLearnIsOwned()
if !gbGconLearnActive return false endIf
if gbGconSuspended || InHJDialog() || UserBufferIsActive() || !GconInContacts()
	GconLearnStop(true)
	return false
endIf
var handle curFocus = GetFocus()
var handle curBrowser = GetAppMainWindow(curFocus)
if !ghGconLearnFocus || !ghGconLearnBrowser || curFocus != ghGconLearnFocus || curBrowser != ghGconLearnBrowser
	GconLearnStop(true)
	return false
endIf
; Tab-level and account-level isolation within the same browser window:
var int curTab = GetTabID()
if giGconLearnTabID && curTab && curTab != giGconLearnTabID
	GconLearnStop(true)
	return false
endIf
var string curPath = GetDocumentPath()
var string curTitle = GetWindowName(curBrowser)
if (gsGconLearnDocPath && curPath != gsGconLearnDocPath) || (gsGconLearnWinTitle && curTitle != gsGconLearnWinTitle)
	GconLearnStop(true)
	return false
endIf
return true
EndFunction

void function GconLearnCheckContextGuard()
if !gbGconLearnActive return endIf
GconLearnIsOwned()
EndFunction

string function GconLearnExpectedAction(int lesson, int stepNum)
if lesson == 1
	if stepNum == 1 return "down" endIf
	if stepNum == 2 return "enter" endIf
	if stepNum == 3 return "field_2" endIf
	if stepNum == 4 return "escape" endIf
elif lesson == 2
	if stepNum == 1 return "new_contact" endIf
	if stepNum == 2 return "tab" endIf
	if stepNum == 3 return "field_2" endIf
	if stepNum == 4 return "field_3" endIf
	if stepNum == 5 return "save_contact" endIf
elif lesson == 3
	if stepNum == 1 return "edit_contact" endIf
	if stepNum == 2 return "field_4" endIf
	if stepNum == 3 return "tab_mode" endIf
	if stepNum == 4 return "escape" endIf
elif lesson == 4
	if stepNum == 1 return "search" endIf
	if stepNum == 2 return "down" endIf
	if stepNum == 3 return "enter" endIf
	if stepNum == 4 return "field_4" endIf
elif lesson == 5
	if stepNum == 1 return "views_labels" endIf
	if stepNum == 2 return "select" endIf
	if stepNum == 3 return "status" endIf
	if stepNum == 4 return "import_export" endIf
elif lesson == 6
	if stepNum == 1 return "merge_fix" endIf
	if stepNum == 2 return "delete" endIf
	if stepNum == 3 return "undo" endIf
	if stepNum == 4 return "views_labels" endIf
elif lesson == 7
	if stepNum == 1 return "email_contact" endIf
	if stepNum == 2 return "schedule_contact" endIf
	if stepNum == 3 return "help_center" endIf
	if stepNum == 4 return "toggle_standalone" endIf
endIf
return cscNull
EndFunction

string function GconLearnStepPrompt(int lesson, int stepNum)
var string pfx = "Contacts practice, " + GconLearnLessonTitle(lesson) + ", step " + IntToString(stepNum) + " of " + IntToString(GconLearnLessonTotalSteps(lesson)) + ". "
if lesson == 1
	if stepNum == 1 return pfx + "Your simulated address book has 6 fictional contacts and never touches your real Contacts. Press Down Arrow to move to Elena Rostova." endIf
	if stepNum == 2 return pfx + "Press Enter to open Elena Rostova in the simulated Contact Details reader." endIf
	if stepNum == 3 return pfx + "Read Elena's email addresses directly with Alt+2." endIf
	if stepNum == 4 return pfx + "Close Contact Details and return to your exact list row with Escape." endIf
elif lesson == 2
	if stepNum == 1 return pfx + "Start a simulated new contact (nothing real will be saved). Press Ctrl+N." endIf
	if stepNum == 2 return pfx + "Use streamlined Outlook Tab to advance from First name to Last name. Press Tab." endIf
	if stepNum == 3 return pfx + "Jump directly to the Email field with Alt+2." endIf
	if stepNum == 4 return pfx + "Jump directly to the Phone field with Alt+3." endIf
	if stepNum == 5 return pfx + "Save the fictional contact safely in simulation with Ctrl+S." endIf
elif lesson == 3
	if stepNum == 1 return pfx + "Open fictional contact Jordan Patel for editing with Ctrl+Shift+E." endIf
	if stepNum == 2 return pfx + "Jump directly to the Company field with Alt+4." endIf
	if stepNum == 3 return pfx + "Practice toggling between Streamlined Outlook Tab Order and Full Native Tab Order with Alt+Shift+T." endIf
	if stepNum == 4 return pfx + "Cancel editing with Escape to see how unsaved changes are protected." endIf
elif lesson == 4
	if stepNum == 1 return pfx + "Focus simulated Google Contacts Search with Ctrl+E." endIf
	if stepNum == 2 return pfx + "Search returned two contacts named Alex Rivera: one at Northwind Health, one at Contoso Design. Press Down Arrow to inspect the second Alex Rivera." endIf
	if stepNum == 3 return pfx + "Press Enter to open the verified Alex Rivera at Contoso Design." endIf
	if stepNum == 4 return pfx + "Confirm company and job title with Alt+4." endIf
elif lesson == 5
	if stepNum == 1 return pfx + "Open the Views and Labels chooser with Alt+Shift+V." endIf
	if stepNum == 2 return pfx + "Select the focused practice contact with Ctrl+Space." endIf
	if stepNum == 3 return pfx + "Check your view, position, and selection count with Alt+Shift+S." endIf
	if stepNum == 4 return pfx + "Practice opening the Import, Export, and Print menu with Alt+Shift+I." endIf
elif lesson == 6
	if stepNum == 1 return pfx + "Open Merge and fix to review a fictional duplicate suggestion with Alt+Shift+M." endIf
	if stepNum == 2 return pfx + "Practice confirmed deletion on a fictional contact with Delete or Ctrl+D (real contacts are never deleted)." endIf
	if stepNum == 3 return pfx + "Undo the simulated deletion with Alt+Shift+U." endIf
	if stepNum == 4 return pfx + "Open Views and Labels (Alt+Shift+V) to see how you reach Trash and recovery." endIf
elif lesson == 7
	if stepNum == 1 return pfx + "Practice starting a Gmail draft to fictional contact Priya Nair (never sends mail). Press Alt+Shift+W." endIf
	if stepNum == 2 return pfx + "Practice starting a draft Google Calendar meeting with Priya Nair (never sends invitations). Press Alt+Shift+K." endIf
	if stepNum == 3 return pfx + "Learn where to reach the 12-chapter Semantic HTML Help Center with Alt+Shift+F1." endIf
	if stepNum == 4 return pfx + "Practice temporary suspend and resume with Alt+Shift+L (will not disable real scripts during practice)." endIf
endIf
return pfx + "Press Alt+Shift+F2 for training controls."
EndFunction

string function GconLearnStepHint(int lesson, int stepNum)
var string exp = GconLearnExpectedAction(lesson, stepNum)
if exp == "down" return "Hint: Press Down Arrow." endIf
if exp == "enter" return "Hint: Press Enter to open Contact Details." endIf
if exp == "escape" return "Hint: Press Escape to close and return." endIf
if exp == "field_2" return "Hint: Press Alt+2 for Email." endIf
if exp == "field_3" return "Hint: Press Alt+3 for Phone." endIf
if exp == "field_4" return "Hint: Press Alt+4 for Company and job title." endIf
if exp == "new_contact" return "Hint: Press Ctrl+N to create a new contact." endIf
if exp == "tab" return "Hint: Press Tab to step through streamlined Outlook fields." endIf
if exp == "save_contact" return "Hint: Press Ctrl+S or Ctrl+Enter to save." endIf
if exp == "edit_contact" return "Hint: Press Ctrl+Shift+E to edit the focused contact." endIf
if exp == "tab_mode" return "Hint: Press Alt+Shift+T to toggle streamlined vs full Tab order." endIf
if exp == "search" return "Hint: Press Ctrl+E to focus Google Contacts Search." endIf
if exp == "views_labels" return "Hint: Press Alt+Shift+V to open Views and Labels." endIf
if exp == "select" return "Hint: Press Ctrl+Space to select the focused contact." endIf
if exp == "status" return "Hint: Press Alt+Shift+S for list status and selection count." endIf
if exp == "import_export" return "Hint: Press Alt+Shift+I for Import, Export, and Print." endIf
if exp == "merge_fix" return "Hint: Press Alt+Shift+M for Merge and fix duplicate suggestions." endIf
if exp == "delete" return "Hint: Press Delete or Ctrl+D for confirmed deletion." endIf
if exp == "undo" return "Hint: Press Alt+Shift+U to Undo." endIf
if exp == "email_contact" return "Hint: Press Alt+Shift+W to compose a Gmail draft to this contact." endIf
if exp == "schedule_contact" return "Hint: Press Alt+Shift+K to schedule a draft Calendar appointment with this contact." endIf
if exp == "help_center" return "Hint: Press Alt+Shift+F1 for the 12-chapter Help Center." endIf
if exp == "toggle_standalone" return "Hint: Press Alt+Shift+L to suspend or resume scripts." endIf
return "Hint: Press Alt+Shift+F2 for Training Controls."
EndFunction

string function GconLearnStepSuccess(int lesson, int stepNum)
if lesson == 1
	if stepNum == 1 return "Correct! Focused on Elena Rostova, elena@example.org, 2 of 6." endIf
	if stepNum == 2 return "Correct! Opened Elena Rostova in simulated restricted Contact Details." endIf
	if stepNum == 3 return "Correct! Email: Work elena@example.org, Personal elena.home@example.org." endIf
	if stepNum == 4 return "Correct! Returned to exact row 2 of 6 in the practice list." endIf
elif lesson == 2
	if stepNum == 1 return "Correct! Opened simulated New Contact focused on First name." endIf
	if stepNum == 2 return "Correct! Streamlined Tab moved cleanly to Last name." endIf
	if stepNum == 3 return "Correct! Jumped directly to Email." endIf
	if stepNum == 4 return "Correct! Jumped directly to Phone." endIf
	if stepNum == 5 return "Correct! Simulated contact saved safely. No real contact was created." endIf
elif lesson == 3
	if stepNum == 1 return "Correct! Opened Jordan Patel in simulated Contact Editor." endIf
	if stepNum == 2 return "Correct! Jumped directly to Company: Accessibility Partners." endIf
	if stepNum == 3 return "Correct! Toggled between Streamlined Outlook Tab Order and Full Native Tab Order." endIf
	if stepNum == 4 return "Correct! Smart Escape offered Keep editing, Save changes, or Discard changes." endIf
elif lesson == 4
	if stepNum == 1 return "Correct! Focused Contacts Search and queried Alex Rivera." endIf
	if stepNum == 2 return "Correct! Moved to Alex Rivera, alex.design@example.org, Contoso Design, 2 of 2." endIf
	if stepNum == 3 return "Correct! Opened verified Alex Rivera at Contoso Design." endIf
	if stepNum == 4 return "Correct! Company and title: Contoso Design, Senior UX Designer." endIf
elif lesson == 5
	if stepNum == 1 return "Correct! Views and Labels listed Contacts, Frequent, Other contacts, Merge & fix, Trash, and Work Team." endIf
	if stepNum == 2 return "Correct! Selected practice contact. 1 selected." endIf
	if stepNum == 3 return "Correct! Status: Practice Contacts, 6 visible, position 2, 1 selected." endIf
	if stepNum == 4 return "Correct! Opened Import, Export, and Print choices safely in simulation." endIf
elif lesson == 6
	if stepNum == 1 return "Correct! Merge and fix showed 1 fictional duplicate pair for your review." endIf
	if stepNum == 2 return "Correct! Confirmed simulated delete to Trash. Your real contacts were never modified." endIf
	if stepNum == 3 return "Correct! Undid simulated deletion and restored the fictional contact." endIf
	if stepNum == 4 return "Correct! Views and Labels gives direct access to Trash for restoring deleted contacts." endIf
elif lesson == 7
	if stepNum == 1 return "Correct! Simulated Gmail Compose draft prepared for priya@example.org without sending." endIf
	if stepNum == 2 return "Correct! Simulated draft Calendar appointment prepared with priya@example.org without sending invitations." endIf
	if stepNum == 3 return "Correct! Alt+Shift+F1 opens the 12-chapter Semantic HTML Help Center anytime." endIf
	if stepNum == 4 return "Correct! Alt+Shift+L suspends or resumes Google Contacts scripts anytime." endIf
endIf
return "Correct!"
EndFunction

void function GconLearnAnnounceCurrent()
if !gbGconLearnActive return endIf
; Refresh settled document path and browser title now that DlgSelectItemInList has closed.
if GconInContacts()
	ghGconLearnFocus = GetFocus()
	ghGconLearnBrowser = GetAppMainWindow(ghGconLearnFocus)
	gsGconLearnDocPath = GetDocumentPath()
	gsGconLearnWinTitle = GetWindowName(ghGconLearnBrowser)
	var int annTab = GetTabID()
	if annTab giGconLearnTabID = annTab endIf
endIf
StopSpeech()
Say(GconLearnStepPrompt(giGconLearnLesson, giGconLearnStep) + " Press JAWS Key+F1 for a hint, or Alt+Shift+F2 for training controls.", ot_screen_message)
EndFunction

void function GconLearnStartLesson(int lesson, optional int startStep, optional handle originFocus, optional handle originBrowser)
if GconLearnLessonTotalSteps(lesson) <= 0 return endIf
if !originFocus
	if !GconInContacts()
		Say("Open Google Contacts first to start Contacts training.", ot_screen_message)
		return
	endIf
	originFocus = GetFocus()
	originBrowser = GetAppMainWindow(originFocus)
endIf
gbGconLearnActive = true
ghGconLearnFocus = originFocus
ghGconLearnBrowser = originBrowser
giGconLearnTabID = GetTabID()
gsGconLearnDocPath = GetDocumentPath()
gsGconLearnWinTitle = GetWindowName(originBrowser)
giGconLearnLesson = lesson
if startStep >= 1 && startStep <= GconLearnLessonTotalSteps(lesson)
	giGconLearnStep = startStep
else
	giGconLearnStep = 1
endIf
gbGconLearnEscWarned = false
GconLearnSaveProgress(giGconLearnLesson, giGconLearnStep)
ScheduleFunction("GconLearnAnnounceCurrent", 3)
EndFunction

void function GconLearnAdvance(string feedback)
var int total = GconLearnLessonTotalSteps(giGconLearnLesson)
if giGconLearnStep >= total
	var int doneLesson = giGconLearnLesson
	GconLearnMarkLessonComplete(doneLesson)
	GconLearnSaveProgress(0, 0)
	gbGconLearnActive = false
	ghGconLearnFocus = Null()
	ghGconLearnBrowser = Null()
	giGconLearnTabID = 0
	gsGconLearnDocPath = cscNull
	gsGconLearnWinTitle = cscNull
	var int doneCount = GconLearnCompletedCount()
	StopSpeech()
	Say(feedback + " Congratulations! You completed " + GconLearnLessonTitle(doneLesson) + ". Contacts progress: " + IntToString(doneCount) + " of 7 lessons complete. Press Alt+Shift+F2 to choose another lesson.", ot_screen_message)
	return
endIf
giGconLearnStep = giGconLearnStep + 1
gbGconLearnEscWarned = false
GconLearnSaveProgress(giGconLearnLesson, giGconLearnStep)
StopSpeech()
Say(feedback + " " + GconLearnStepPrompt(giGconLearnLesson, giGconLearnStep), ot_screen_message)
EndFunction

void function GconLearnHandleAction(string actionKey)
if !GconLearnIsOwned() return endIf
var string exp = GconLearnExpectedAction(giGconLearnLesson, giGconLearnStep)
if actionKey == exp
	gbGconLearnEscWarned = false
	GconLearnAdvance(GconLearnStepSuccess(giGconLearnLesson, giGconLearnStep))
	return
endIf
if actionKey == "escape"
	if gbGconLearnEscWarned
		GconLearnStop(true)
		return
	endIf
	gbGconLearnEscWarned = true
	StopSpeech()
	Say("Contacts safe practice is active. Press Escape again to pause and exit, or Alt+Shift+F2 for training controls. " + GconLearnStepHint(giGconLearnLesson, giGconLearnStep), ot_screen_message)
	return
endIf
gbGconLearnEscWarned = false
StopSpeech()
Say("Not quite for this step. Safe practice mode blocked any change to your real Google Contacts. " + GconLearnStepHint(giGconLearnLesson, giGconLearnStep), ot_screen_message)
EndFunction

void function GconLearnShowLessonChooser()
var handle originFocus = GetFocus()
var handle originBrowser = GetAppMainWindow(originFocus)
var int savedLesson = IniReadInteger(gconLearnSection, "ContactsLesson", 0, gconIniFile)
var int savedStep = IniReadInteger(gconLearnSection, "ContactsStep", 0, gconIniFile)
var int doneCount = GconLearnCompletedCount()
var string items = cscNull
var int i = 1
while i <= 7
	var string st = "[Not Started]"
	if GconLearnIsLessonComplete(i)
		st = "[Completed]"
	elif savedLesson == i && savedStep > 0
		st = "[In Progress - Step " + IntToString(savedStep) + "]"
	endIf
	if items items = items + "|" endIf
	items = items + GconLearnLessonTitle(i) + " " + st
	i = i + 1
endWhile
items = items + "|8. Open 12-Chapter Contacts Help Center"
items = items + "|9. Reset Contacts Training Progress (" + IntToString(doneCount) + " of 7 completed)"
var int choice = DlgSelectItemInList(items, "Google Contacts for JAWS " + gconVersion + " - Interactive Learning Center (" + IntToString(doneCount) + "/7 complete)", false)
if choice <= 0 return endIf
if choice >= 1 && choice <= 7
	var int startAt = 1
	if savedLesson == choice && savedStep > 1 && !GconLearnIsLessonComplete(choice)
		startAt = savedStep
	endIf
	GconLearnStartLesson(choice, startAt, originFocus, originBrowser)
elif choice == 8
	PerformScript GconHelpCenter()
elif choice == 9
	GconLearnResetProgress()
	Say("Contacts training progress reset. Your Gmail and Calendar progress was preserved.", ot_screen_message)
endIf
EndFunction

void function GconLearnShowControlsMenu()
var string items =
	"1. Repeat current step instructions|" +
	"2. Get a hint for this step|" +
	"3. Previous step|" +
	"4. Skip this step|" +
	"5. Pause and save progress|" +
	"6. Restart this lesson|" +
	"7. Return to Contacts Learning Center|" +
	"8. Exit training"
var int choice = DlgSelectItemInList(items, "Contacts Safe Practice Controls - " + GconLearnLessonTitle(giGconLearnLesson), false)
if choice <= 0 return endIf
if choice == 1
	StopSpeech()
	Say(GconLearnStepPrompt(giGconLearnLesson, giGconLearnStep), ot_screen_message)
elif choice == 2
	StopSpeech()
	Say(GconLearnStepHint(giGconLearnLesson, giGconLearnStep), ot_screen_message)
elif choice == 3
	if giGconLearnStep > 1
		giGconLearnStep = giGconLearnStep - 1
		GconLearnSaveProgress(giGconLearnLesson, giGconLearnStep)
	endIf
	StopSpeech()
	Say(GconLearnStepPrompt(giGconLearnLesson, giGconLearnStep), ot_screen_message)
elif choice == 4
	GconLearnAdvance("Step skipped.")
elif choice == 5
	GconLearnStop(true)
elif choice == 6
	GconLearnStartLesson(giGconLearnLesson, 1, ghGconLearnFocus, ghGconLearnBrowser)
elif choice == 7
	GconLearnStop(false)
	GconLearnShowLessonChooser()
elif choice == 8
	GconLearnStop(false)
	StopSpeech()
	Say("Exited Contacts safe practice mode.", ot_screen_message)
endIf
EndFunction

Script GconLearningCenter ()
if gbGconSuspended
	Say("Google Contacts scripts are suspended. Press Alt+Shift+L to resume before opening the Learning Center.", ot_screen_message)
	return
endIf
if gbGconLearnActive
	if GconLearnIsOwned()
		GconLearnShowControlsMenu()
		return
	endIf
endIf
GconLearnShowLessonChooser()
EndScript

void function GconLearnShowWelcome()
if gbGconSuspended || !GconInContacts() || InHJDialog() || UserBufferIsActive() || GconInEditor() || GconHasModalDialog()
	return
endIf
if IniReadInteger(gconLearnSection, "ContactsOnboardingDone", 0, gconIniFile) != 0
	return
endIf
var handle originFocus = GetFocus()
var handle originBrowser = GetAppMainWindow(originFocus)
IniWriteInteger(gconLearnSection, "ContactsOnboardingDone", 1, gconIniFile, true)
var string items =
	"1. Start Interactive Contacts Training (Lesson 1: Getting Started)|" +
	"2. Explore Contacts Lessons (Lessons 1 to 7)|" +
	"3. Open Contacts Keyboard Reference|" +
	"4. Skip and Start Using Google Contacts"
var int choice = DlgSelectItemInList(items, "Welcome to Google Contacts for JAWS " + gconVersion + " - Outlook-Style People", false)
if choice == 1
	GconLearnStartLesson(1, 1, originFocus, originBrowser)
elif choice == 2
	GconLearnShowLessonChooser()
elif choice == 3
	GconShowHtmlHelp("Google Contacts Keyboard Command Reference - Google Workspace for JAWS " + gconVersion, GconBuildHotKeyHelpHtml())
else
	Say("Welcome to Google Contacts for JAWS. Press Alt+Shift+F2 anytime for Interactive Contacts Training, Alt+Shift+F1 for the Help Center, or JAWS Key+H for keyboard commands.", ot_screen_message)
endIf
EndFunction

void function GconLearnCheckFirstRun()
if gbGconSuspended || gbGconLearnWelcomeScheduled return endIf
if IniReadInteger(gconLearnSection, "ContactsOnboardingDone", 0, gconIniFile) != 0
	gbGconLearnWelcomeScheduled = true
	return
endIf
gbGconLearnWelcomeScheduled = true
ScheduleFunction("GconLearnShowWelcome", 14)
EndFunction
