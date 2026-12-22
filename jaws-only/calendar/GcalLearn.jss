; Google Workspace for JAWS 1.2.2 - First-Run Onboarding & Interactive Learning Center (Google Calendar)
; 100% native JAWS script-only Safe Simulated Practice Mode with strict ownership isolation.
; Never modifies real Calendar events, never sends invitations, and stores zero event content in INI.

const
	gcalLearnIni = "GmailForJAWS.ini",
	gcalLearnSection = "Learning"

prototype string function GcalLearnStepHint(int lesson, int stepNum)
prototype int function GcalLearnIsOwned()

globals
	int gbGcalLearnActive,
	handle ghGcalLearnFocus,
	handle ghGcalLearnBrowser,
	int giGcalLearnLesson,
	int giGcalLearnStep,
	int gbGcalLearnInEditor,
	int gbGcalLearnAllDay,
	int gbGcalLearnEscWarned,
	int gbGcalLearnWelcomeScheduled

int function GcalLearnBitForLesson(int lesson)
if lesson == 1 return 1 endIf
if lesson == 2 return 2 endIf
if lesson == 3 return 4 endIf
if lesson == 4 return 8 endIf
if lesson == 5 return 16 endIf
if lesson == 6 return 32 endIf
if lesson == 7 return 64 endIf
if lesson == 8 return 128 endIf
if lesson == 9 return 256 endIf
if lesson == 10 return 512 endIf
return 0
EndFunction

int function GcalLearnIsLessonComplete(int lesson)
var int mask = IniReadInteger(gcalLearnSection, "CompletedMask", 0, gcalLearnIni)
var int bit = GcalLearnBitForLesson(lesson)
if !bit return false endIf
return (mask & bit) != 0
EndFunction

int function GcalLearnCompletedCount()
var int i = 1
var int count = 0
while i <= 10
	if GcalLearnIsLessonComplete(i) count = count + 1 endIf
	i = i + 1
endWhile
return count
EndFunction

void function GcalLearnMarkLessonComplete(int lesson)
var int mask = IniReadInteger(gcalLearnSection, "CompletedMask", 0, gcalLearnIni)
var int bit = GcalLearnBitForLesson(lesson)
if bit
	mask = mask | bit
	IniWriteInteger(gcalLearnSection, "CompletedMask", mask, gcalLearnIni, true)
endIf
EndFunction

void function GcalLearnSaveProgress(int lesson, int stepNum)
IniWriteInteger(gcalLearnSection, "CurrentLesson", lesson, gcalLearnIni, false)
IniWriteInteger(gcalLearnSection, "CurrentStep", stepNum, gcalLearnIni, true)
EndFunction

void function GcalLearnResetProgress()
IniWriteInteger(gcalLearnSection, "CompletedMask", 0, gcalLearnIni, false)
IniWriteInteger(gcalLearnSection, "CurrentLesson", 0, gcalLearnIni, false)
IniWriteInteger(gcalLearnSection, "CurrentStep", 0, gcalLearnIni, true)
EndFunction

string function GcalLearnLessonTitle(int lesson)
if lesson == 1 return "Lesson 1: Welcome and Getting Started (Gmail)" endIf
if lesson == 2 return "Lesson 2: Reading Email (Gmail)" endIf
if lesson == 3 return "Lesson 3: Writing and Sending Messages (Gmail)" endIf
if lesson == 4 return "Lesson 4: Replying and Conversations (Gmail)" endIf
if lesson == 5 return "Lesson 5: Searching Gmail (Gmail)" endIf
if lesson == 6 return "Lesson 6: Organizing Email (Gmail)" endIf
if lesson == 7 return "Lesson 7: Calendar Navigation" endIf
if lesson == 8 return "Lesson 8: Creating Appointments" endIf
if lesson == 9 return "Lesson 9: Advanced Appointments and Meetings" endIf
if lesson == 10 return "Lesson 10: Independent Productivity" endIf
return "Unknown Lesson"
EndFunction

int function GcalLearnLessonTotalSteps(int lesson)
if lesson == 7 return 5 endIf
if lesson == 8 return 5 endIf
if lesson == 9 return 5 endIf
if lesson == 10 return 4 endIf
return 0
EndFunction

void function GcalLearnStop(optional int announcePause)
var int wasActive = gbGcalLearnActive
gbGcalLearnActive = false
ghGcalLearnFocus = Null()
ghGcalLearnBrowser = Null()
gbGcalLearnEscWarned = false
if wasActive && announcePause
	GcalLearnSaveProgress(giGcalLearnLesson, giGcalLearnStep)
	StopSpeech()
	Say("Safe practice mode paused. Your progress is saved. Press Alt+Shift+F2 in Google Calendar to resume.", ot_screen_message)
endIf
EndFunction

int function GcalLearnIsActive()
return gbGcalLearnActive
EndFunction

int function GcalLearnSpeakHintIfActive()
if !gbGcalLearnActive return false endIf
if !GcalLearnIsOwned() return true endIf
StopSpeech()
Say(GcalLearnStepHint(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
return true
EndFunction

int function GcalLearnIsOwned()
if !gbGcalLearnActive return false endIf
if gbGcalSuspended || InHJDialog() || UserBufferIsActive() || !GcalInCalendar()
	GcalLearnStop(true)
	return false
endIf
var handle curFocus = GetFocus()
var handle curBrowser = GetAppMainWindow(curFocus)
if !ghGcalLearnFocus || !ghGcalLearnBrowser || curFocus != ghGcalLearnFocus || curBrowser != ghGcalLearnBrowser
	GcalLearnStop(true)
	return false
endIf
return true
EndFunction

void function GcalLearnCheckContextGuard()
if !gbGcalLearnActive return endIf
GcalLearnIsOwned()
EndFunction

string function GcalLearnExpectedAction(int lesson, int stepNum)
if lesson == 7
	if stepNum == 1 return "view_schedule" endIf
	if stepNum == 2 return "view_day" endIf
	if stepNum == 3 return "next_period" endIf
	if stepNum == 4 return "today" endIf
	if stepNum == 5 return "briefing" endIf
elif lesson == 8
	if stepNum == 1 return "new_event" endIf
	if stepNum == 2 return "tab" endIf
	if stepNum == 3 return "field_end_date" endIf
	if stepNum == 4 return "field_all_day" endIf
	if stepNum == 5 return "save" endIf
elif lesson == 9
	if stepNum == 1 return "edit_event" endIf
	if stepNum == 2 return "adv_options" endIf
	if stepNum == 3 return "tab_mode" endIf
	if stepNum == 4 return "escape" endIf
	if stepNum == 5 return "rsvp" endIf
elif lesson == 10
	if stepNum == 1 return "briefing" endIf
	if stepNum == 2 return "help_center" endIf
	if stepNum == 3 return "calendars" endIf
	if stepNum == 4 return "toggle_standalone" endIf
endIf
return cscNull
EndFunction

string function GcalLearnStepPrompt(int lesson, int stepNum)
var string pfx = "Practice mode, " + GcalLearnLessonTitle(lesson) + ", step " + IntToString(stepNum) + " of " + IntToString(GcalLearnLessonTotalSteps(lesson)) + ". "
if lesson == 7
	if stepNum == 1 return pfx + "Your simulated calendar has 5 practice events and will never modify your real calendar. Switch to Schedule view by pressing Alt+5." endIf
	if stepNum == 2 return pfx + "Switch to Day view by pressing Alt+1." endIf
	if stepNum == 3 return pfx + "Move forward to the next day by pressing Ctrl+Right Arrow." endIf
	if stepNum == 4 return pfx + "Jump back to Today by pressing Alt+Home or Ctrl+Shift+T." endIf
	if stepNum == 5 return pfx + "Hear a concise Schedule Briefing of your practice events. Press Alt+Shift+D." endIf
elif lesson == 8
	if stepNum == 1 return pfx + "Create a simulated new appointment (nothing real will be saved). Press Ctrl+N." endIf
	if stepNum == 2 return pfx + "Use Outlook-style streamlined Tab to move from Title to Start Date. Press Tab." endIf
	if stepNum == 3 return pfx + "Jump directly to the End Date field with Alt+8." endIf
	if stepNum == 4 return pfx + "Jump to the All Day checkbox with Alt+9 (when checked, streamlined Tab skips Start and End Time)." endIf
	if stepNum == 5 return pfx + "Save the practice appointment safely in simulation. Press Ctrl+S or Ctrl+Enter." endIf
elif lesson == 9
	if stepNum == 1 return pfx + "Focused on practice event Weekly Team Sync. Press Ctrl+Shift+E to open it for editing." endIf
	if stepNum == 2 return pfx + "Open Advanced Options for Recurrence, Google Meet, Notifications, and Color. Press Alt+0 or Alt+Shift+O." endIf
	if stepNum == 3 return pfx + "Practice toggling between Streamlined Outlook Tab Order and Full Native Tab Order. Press Alt+Shift+T." endIf
	if stepNum == 4 return pfx + "Cancel editing safely. Press Escape." endIf
	if stepNum == 5 return pfx + "Focused on practice invitation Quarterly Planning Review from Jordan Patel. Press Alt+Shift+R to practice RSVP." endIf
elif lesson == 10
	if stepNum == 1 return pfx + "Hear your schedule summary anytime with Alt+Shift+D." endIf
	if stepNum == 2 return pfx + "Learn where to reach the 12-chapter Semantic HTML Help Center. Press Alt+Shift+F1." endIf
	if stepNum == 3 return pfx + "Practice opening the calendar visibility chooser. Press Alt+Shift+C." endIf
	if stepNum == 4 return pfx + "Practice the temporary suspend and resume command (will not disable your real scripts during practice). Press Alt+Shift+L." endIf
endIf
return pfx + "Press Alt+Shift+F2 for training controls."
EndFunction

string function GcalLearnStepHint(int lesson, int stepNum)
var string exp = GcalLearnExpectedAction(lesson, stepNum)
if exp == "view_schedule" return "Hint: Press Alt+5 on the Calendar grid to switch to Schedule view." endIf
if exp == "view_day" return "Hint: Press Alt+1 to switch to Day view." endIf
if exp == "next_period" return "Hint: Press Ctrl+Right Arrow to move to the next day, week, or month." endIf
if exp == "today" return "Hint: Press Alt+Home or Ctrl+Shift+T to jump directly to Today." endIf
if exp == "briefing" return "Hint: Press Alt+Shift+D to hear a Schedule Briefing." endIf
if exp == "new_event" return "Hint: Press Ctrl+N to open a new simulated appointment on the Title field." endIf
if exp == "tab" return "Hint: Press Tab to move through Title, Start Date, Start Time, End Date, End Time, All Day, Location, Guests, Description, Save." endIf
if exp == "field_end_date" return "Hint: Inside the appointment editor, Alt+8 jumps directly to End Date." endIf
if exp == "field_all_day" return "Hint: Inside the appointment editor, Alt+9 jumps directly to the All Day checkbox." endIf
if exp == "save" return "Hint: Press Ctrl+S or Ctrl+Enter to save the practice appointment." endIf
if exp == "edit_event" return "Hint: Press Ctrl+Shift+E to edit the focused practice appointment." endIf
if exp == "adv_options" return "Hint: Press Alt+0 or Alt+Shift+O for Advanced Options." endIf
if exp == "tab_mode" return "Hint: Press Alt+Shift+T to toggle Streamlined versus Full Native Tab order." endIf
if exp == "escape" return "Hint: Press Escape to cancel or close cleanly." endIf
if exp == "rsvp" return "Hint: Press Alt+Shift+R to respond Yes, No, or Maybe to an invitation." endIf
if exp == "help_center" return "Hint: Press Alt+Shift+F1 to open the 12-chapter Help Center." endIf
if exp == "calendars" return "Hint: Press Alt+Shift+C to show or hide calendars." endIf
if exp == "toggle_standalone" return "Hint: Press Alt+Shift+L to suspend or resume enhancements." endIf
return "Hint: Press Alt+Shift+F2 for Training Controls."
EndFunction

string function GcalLearnStepSuccess(int lesson, int stepNum)
if lesson == 7
	if stepNum == 1 return "Correct! Simulated Schedule view: 5 practice events including Daily Accessibility Standup at 9:00 AM and Company Accessibility Day all day." endIf
	if stepNum == 2 return "Correct! Switched to simulated Day view." endIf
	if stepNum == 3 return "Correct! Moved forward one day to Tomorrow." endIf
	if stepNum == 4 return "Correct! Returned to Today." endIf
	if stepNum == 5 return "Correct! Simulated Briefing: 5 events today, next is Daily Accessibility Standup at 9:00 AM in Conference Room B." endIf
elif lesson == 8
	if stepNum == 1
		gbGcalLearnInEditor = true
		gbGcalLearnAllDay = false
		return "Correct! Opened simulated Appointment Editor with focus on Title."
	endIf
	if stepNum == 2 return "Correct! Streamlined Tab moved cleanly to Start Date, skipping clutter." endIf
	if stepNum == 3 return "Correct! Jumped directly to End Date." endIf
	if stepNum == 4
		gbGcalLearnAllDay = true
		return "Correct! Focused All Day checkbox. When checked, streamlined Tab skips Start and End Time automatically."
	endIf
	if stepNum == 5
		gbGcalLearnInEditor = false
		return "Correct! Simulated appointment saved with positive confirmation. No real calendar event was created."
	endIf
elif lesson == 9
	if stepNum == 1
		gbGcalLearnInEditor = true
		return "Correct! Opened Weekly Team Sync in simulated Appointment Editor."
	endIf
	if stepNum == 2 return "Correct! Simulated Advanced Options listed Recurrence, Google Meet, Calendar, Notifications, Availability, Visibility, Time Zone, and Color." endIf
	if stepNum == 3 return "Correct! Toggled between Streamlined Outlook Tab Order and Full Native Tab Order." endIf
	if stepNum == 4
		gbGcalLearnInEditor = false
		return "Correct! Canceled cleanly with smart Escape and returned to your calendar."
	endIf
	if stepNum == 5 return "Correct! Simulated RSVP menu offered Yes, No, and Maybe. No real invitation response was sent." endIf
elif lesson == 10
	if stepNum == 1 return "Correct! Schedule Briefing orients you immediately." endIf
	if stepNum == 2 return "Correct! Alt+Shift+F1 opens the 12-chapter Semantic HTML Help Center anytime." endIf
	if stepNum == 3 return "Correct! Alt+Shift+C toggles which calendars are visible." endIf
	if stepNum == 4 return "Correct! Alt+Shift+L temporarily suspends or resumes scripts without restarting JAWS." endIf
endIf
return "Correct!"
EndFunction

void function GcalLearnAnnounceCurrent()
if !gbGcalLearnActive return endIf
StopSpeech()
Say(GcalLearnStepPrompt(giGcalLearnLesson, giGcalLearnStep) + " Press JAWS Key+F1 for a hint, or Alt+Shift+F2 for training controls.", ot_screen_message)
EndFunction

void function GcalLearnStartLesson(int lesson, optional int startStep, optional handle originFocus, optional handle originBrowser)
if lesson >= 1 && lesson <= 6
	StopSpeech()
	Say(GcalLearnLessonTitle(lesson) + " is practiced inside Gmail. Switch to Gmail and press Alt+Shift+F2 to start this interactive lesson.", ot_screen_message)
	return
endIf
if GcalLearnLessonTotalSteps(lesson) <= 0 return endIf
if !originFocus
	if !GcalInCalendar()
		Say("Open Google Calendar first to start Calendar interactive training.", ot_screen_message)
		return
	endIf
	originFocus = GetFocus()
	originBrowser = GetAppMainWindow(originFocus)
endIf
gbGcalLearnActive = true
ghGcalLearnFocus = originFocus
ghGcalLearnBrowser = originBrowser
giGcalLearnLesson = lesson
if startStep >= 1 && startStep <= GcalLearnLessonTotalSteps(lesson)
	giGcalLearnStep = startStep
else
	giGcalLearnStep = 1
endIf
gbGcalLearnInEditor = false
gbGcalLearnAllDay = false
gbGcalLearnEscWarned = false
GcalLearnSaveProgress(giGcalLearnLesson, giGcalLearnStep)
ScheduleFunction("GcalLearnAnnounceCurrent", 3)
EndFunction

void function GcalLearnAdvance(string feedback)
var int total = GcalLearnLessonTotalSteps(giGcalLearnLesson)
if giGcalLearnStep >= total
	var int doneLesson = giGcalLearnLesson
	GcalLearnMarkLessonComplete(doneLesson)
	GcalLearnSaveProgress(0, 0)
	gbGcalLearnActive = false
	ghGcalLearnFocus = Null()
	ghGcalLearnBrowser = Null()
	var int doneCount = GcalLearnCompletedCount()
	StopSpeech()
	Say(feedback + " Congratulations! You completed " + GcalLearnLessonTitle(doneLesson) + ". Progress: " + IntToString(doneCount) + " of 10 lessons complete. Press Alt+Shift+F2 to choose your next lesson.", ot_screen_message)
	return
endIf
giGcalLearnStep = giGcalLearnStep + 1
gbGcalLearnEscWarned = false
GcalLearnSaveProgress(giGcalLearnLesson, giGcalLearnStep)
StopSpeech()
Say(feedback + " " + GcalLearnStepPrompt(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
EndFunction

void function GcalLearnHandleAction(string actionKey)
if !GcalLearnIsOwned()
	return
endIf
var string exp = GcalLearnExpectedAction(giGcalLearnLesson, giGcalLearnStep)
if actionKey == exp
	gbGcalLearnEscWarned = false
	GcalLearnAdvance(GcalLearnStepSuccess(giGcalLearnLesson, giGcalLearnStep))
	return
endIf
if actionKey == "escape"
	if gbGcalLearnEscWarned
		GcalLearnStop(true)
		return
	endIf
	gbGcalLearnEscWarned = true
	StopSpeech()
	Say("Safe practice mode is active. Press Escape again to pause and exit training, or press Alt+Shift+F2 for training controls. " + GcalLearnStepHint(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
	return
endIf
gbGcalLearnEscWarned = false
StopSpeech()
Say("Not quite for this step. Safe practice mode blocked any change to your real calendar. " + GcalLearnStepHint(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
EndFunction

void function GcalLearnShowQuickIntro()
var string body =
	"<h1>Quick Introduction for Experienced Users - Google Workspace for JAWS " + gcalVersion + "</h1>" +
	"<h2>Outlook-Style Google Calendar</h2><ul>" +
	"<li><strong>Views and Periods</strong>: Alt+1..5 switch Day, Week, Month, 4-Day, and Schedule views. Ctrl+Left/Right move periods, Alt+Home jumps to Today, Ctrl+G opens Go to Date, and Alt+Shift+D announces a Schedule Briefing.</li>" +
	"<li><strong>Streamlined Appointment Editor</strong>: Press Ctrl+N for a new appointment. Tab moves cleanly through Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save. Use Alt+1..9 for direct field jumps, Alt+0 for Advanced Options, Alt+Shift+T for Full Native Tab Order, Ctrl+S to save, and Escape to close safely.</li>" +
	"<li><strong>Interactive Training and Help</strong>: Press <strong>Alt+Shift+F2</strong> for the 10-lesson Safe Practice Learning Center, <strong>Alt+Shift+F1</strong> for the 12-chapter Help Center, or <strong>JAWS Key+H</strong> for full keyboard commands.</li>" +
	"</ul><h2>Closing</h2><p>Press <strong>Escape</strong> to close this introduction and return to Google Calendar.</p>"
GcalShowHtmlHelp("Quick Introduction - Google Calendar for JAWS " + gcalVersion, body)
EndFunction

void function GcalLearnShowLessonChooser()
var handle originFocus = GetFocus()
var handle originBrowser = GetAppMainWindow(originFocus)
var int savedLesson = IniReadInteger(gcalLearnSection, "CurrentLesson", 0, gcalLearnIni)
var int savedStep = IniReadInteger(gcalLearnSection, "CurrentStep", 0, gcalLearnIni)
var int doneCount = GcalLearnCompletedCount()
var string items = cscNull
var int i = 1
while i <= 10
	var string st = "[Not Started]"
	if GcalLearnIsLessonComplete(i)
		st = "[Completed]"
	elif savedLesson == i && savedStep > 0
		st = "[In Progress - Step " + IntToString(savedStep) + "]"
	endIf
	if items items = items + "|" endIf
	items = items + GcalLearnLessonTitle(i) + " " + st
	i = i + 1
endWhile
items = items + "|11. Quick Introduction for Experienced Users"
items = items + "|12. Open 12-Chapter Help Center"
items = items + "|13. Reset All Training Progress (" + IntToString(doneCount) + " of 10 completed)"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS " + gcalVersion + " - Interactive Learning Center (" + IntToString(doneCount) + "/10 complete)", false)
if choice <= 0
	return
endIf
if choice >= 1 && choice <= 10
	var int startAt = 1
	if savedLesson == choice && savedStep > 1 && !GcalLearnIsLessonComplete(choice)
		startAt = savedStep
	endIf
	GcalLearnStartLesson(choice, startAt, originFocus, originBrowser)
elif choice == 11
	GcalLearnShowQuickIntro()
elif choice == 12
	PerformScript GcalHelpCenter()
elif choice == 13
	GcalLearnResetProgress()
	Say("Training progress reset. All 10 lessons are ready to start fresh.", ot_screen_message)
endIf
EndFunction

void function GcalLearnShowControlsMenu()
var string items =
	"1. Repeat current step instructions|" +
	"2. Get a hint for this step|" +
	"3. Previous step|" +
	"4. Skip this step|" +
	"5. Pause and save progress|" +
	"6. Restart this lesson|" +
	"7. Return to Learning Center (Lesson Chooser)|" +
	"8. Exit training"
var int choice = DlgSelectItemInList(items, "Safe Practice Controls - " + GcalLearnLessonTitle(giGcalLearnLesson), false)
if choice <= 0
	return
endIf
if choice == 1
	StopSpeech()
	Say(GcalLearnStepPrompt(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
elif choice == 2
	StopSpeech()
	Say(GcalLearnStepHint(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
elif choice == 3
	if giGcalLearnStep > 1
		giGcalLearnStep = giGcalLearnStep - 1
		GcalLearnSaveProgress(giGcalLearnLesson, giGcalLearnStep)
	endIf
	StopSpeech()
	Say(GcalLearnStepPrompt(giGcalLearnLesson, giGcalLearnStep), ot_screen_message)
elif choice == 4
	GcalLearnAdvance("Step skipped.")
elif choice == 5
	GcalLearnStop(true)
elif choice == 6
	GcalLearnStartLesson(giGcalLearnLesson, 1, ghGcalLearnFocus, ghGcalLearnBrowser)
elif choice == 7
	GcalLearnStop(false)
	GcalLearnShowLessonChooser()
elif choice == 8
	GcalLearnStop(false)
	StopSpeech()
	Say("Exited safe practice mode. You are back in Google Calendar.", ot_screen_message)
endIf
EndFunction

Script GcalLearningCenter ()
if gbGcalSuspended
	Say("Google Calendar scripts are suspended. Press Alt+Shift+L to resume before opening the Learning Center.", ot_screen_message)
	return
endIf
if gbGcalLearnActive
	if GcalLearnIsOwned()
		GcalLearnShowControlsMenu()
		return
	endIf
endIf
GcalLearnShowLessonChooser()
EndScript

void function GcalLearnShowWelcome()
if gbGcalSuspended || !GcalInCalendar() || InHJDialog() || UserBufferIsActive() || GcalInEditor() || GcalHasModalDialog()
	return
endIf
if IniReadInteger(gcalLearnSection, "OnboardingDone", 0, gcalLearnIni) != 0
	return
endIf
var handle originFocus = GetFocus()
var handle originBrowser = GetAppMainWindow(originFocus)
IniWriteInteger(gcalLearnSection, "OnboardingDone", 1, gcalLearnIni, true)
var string items =
	"1. Start Interactive Calendar Training (Lesson 7: Calendar Navigation)|" +
	"2. Quick Introduction for Experienced Users|" +
	"3. Explore Individual Lessons (Lessons 1 to 10)|" +
	"4. Skip Training and Start Using Google Calendar"
var int choice = DlgSelectItemInList(items, "Welcome to Google Workspace for JAWS " + gcalVersion + " - Outlook-Style Calendar", false)
if choice == 1
	GcalLearnStartLesson(7, 1, originFocus, originBrowser)
elif choice == 2
	GcalLearnShowQuickIntro()
elif choice == 3
	GcalLearnShowLessonChooser()
else
	Say("Welcome to Google Calendar for JAWS. Press Alt+Shift+F2 anytime for Interactive Training, Alt+Shift+F1 for the Help Center, or JAWS Key+H for keyboard commands.", ot_screen_message)
endIf
EndFunction

void function GcalLearnCheckFirstRun()
if gbGcalSuspended || gbGcalLearnWelcomeScheduled return endIf
if IniReadInteger(gcalLearnSection, "OnboardingDone", 0, gcalLearnIni) != 0
	gbGcalLearnWelcomeScheduled = true
	return
endIf
if IniReadString("Session", "LastWindowTitle", cscNull, gcalLearnIni) != cscNull ||
	IniReadString("Confirmations", "ConfirmSend", cscNull, gcalLearnIni) != cscNull ||
	IniReadString("Reader", "UseResultsViewer", cscNull, gcalLearnIni) != cscNull ||
	IniReadString("Search", "SortMode", cscNull, gcalLearnIni) != cscNull
	IniWriteInteger(gcalLearnSection, "OnboardingDone", 1, gcalLearnIni, true)
	gbGcalLearnWelcomeScheduled = true
	return
endIf
gbGcalLearnWelcomeScheduled = true
ScheduleFunction("GcalLearnShowWelcome", 14)
EndFunction
