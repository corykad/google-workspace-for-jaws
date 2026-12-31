; Google Workspace for JAWS 1.4.11-dev.5 - First-Run Onboarding & Interactive Learning Center (Gmail)
; 100% native JAWS script-only Safe Simulated Practice Mode with strict ownership isolation.
; Never modifies real Gmail messages, never sends real mail, and stores zero email content in INI.

const
	gfjLearnIniSection = "Learning"

prototype string function GfjLearnStepHint(int lesson, int stepNum)
prototype int function GfjLearnIsOwned()

globals
	int gbGfjLearnActive,
	handle ghGfjLearnFocus,
	handle ghGfjLearnBrowser,
	int giGfjLearnLesson,
	int giGfjLearnStep,
	int giGfjLearnRow,
	int gbGfjLearnInReader,
	int gbGfjLearnInCompose,
	int gbGfjLearnInSearch,
	int gbGfjLearnSortRecent,
	int giGfjLearnSelectedMask,
	int gbGfjLearnUndoAvail,
	string gsGfjLearnUndoAction,
	int gbGfjLearnEscWarned,
	int gbGfjLearnWelcomeScheduled,
	int gbGfjWhatsNewScheduled,
	int gbGfjLearnPrevVpc,
	int gbGfjLearnVpcOverride

int function GfjLearnBitForLesson(int lesson)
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

int function GfjLearnIsLessonComplete(int lesson)
var int mask = IniReadInteger(gfjLearnIniSection, "CompletedMask", 0, gfjConfirmIni)
var int bit = GfjLearnBitForLesson(lesson)
if !bit return false endIf
return (mask & bit) != 0
EndFunction

int function GfjLearnCompletedCount()
var int i = 1
var int count = 0
while i <= 10
	if GfjLearnIsLessonComplete(i) count = count + 1 endIf
	i = i + 1
endWhile
return count
EndFunction

void function GfjLearnMarkLessonComplete(int lesson)
var int mask = IniReadInteger(gfjLearnIniSection, "CompletedMask", 0, gfjConfirmIni)
var int bit = GfjLearnBitForLesson(lesson)
if bit
	mask = mask | bit
	IniWriteInteger(gfjLearnIniSection, "CompletedMask", mask, gfjConfirmIni, true)
endIf
EndFunction

void function GfjLearnSaveProgress(int lesson, int stepNum)
IniWriteInteger(gfjLearnIniSection, "CurrentLesson", lesson, gfjConfirmIni, false)
IniWriteInteger(gfjLearnIniSection, "CurrentStep", stepNum, gfjConfirmIni, true)
EndFunction

void function GfjLearnResetProgress()
IniWriteInteger(gfjLearnIniSection, "CompletedMask", 0, gfjConfirmIni, false)
IniWriteInteger(gfjLearnIniSection, "CurrentLesson", 0, gfjConfirmIni, false)
IniWriteInteger(gfjLearnIniSection, "CurrentStep", 0, gfjConfirmIni, true)
EndFunction

string function GfjLearnLessonTitle(int lesson)
if lesson == 1 return "Lesson 1: Welcome and Getting Started" endIf
if lesson == 2 return "Lesson 2: Reading Email" endIf
if lesson == 3 return "Lesson 3: Writing and Sending Messages" endIf
if lesson == 4 return "Lesson 4: Replying and Conversations" endIf
if lesson == 5 return "Lesson 5: Searching Gmail" endIf
if lesson == 6 return "Lesson 6: Organizing Email" endIf
if lesson == 7 return "Lesson 7: Calendar Navigation (Calendar)" endIf
if lesson == 8 return "Lesson 8: Creating Appointments (Calendar)" endIf
if lesson == 9 return "Lesson 9: Advanced Appointments and Meetings (Calendar)" endIf
if lesson == 10 return "Lesson 10: Independent Productivity" endIf
return "Unknown Lesson"
EndFunction

int function GfjLearnLessonTotalSteps(int lesson)
if lesson == 1 return 4 endIf
if lesson == 2 return 6 endIf
if lesson == 3 return 5 endIf
if lesson == 4 return 5 endIf
if lesson == 5 return 5 endIf
if lesson == 6 return 5 endIf
if lesson == 10 return 4 endIf
return 0
EndFunction

string function GfjLearnSimRowText(int rowNum)
if rowNum == 1 return "1 of 7: Welcome to Google Workspace for JAWS, Training Team, Today 9:00 AM" endIf
if rowNum == 2 return "2 of 7: Unread, Q4 Accessibility Review Notes, Jordan Patel, Today 9:45 AM" endIf
if rowNum == 3 return "3 of 7: Budget Forecast 2027, Has attachment Q4-Budget.xlsx, Elena Rostova, Yesterday 3:15 PM" endIf
if rowNum == 4 return "4 of 7: Project Apollo Kickoff (3 messages), Marcus Chen and Jordan Patel, Dec 10" endIf
if rowNum == 5 return "5 of 7: Client Onboarding Checklist, Priya Nair, Dec 8" endIf
if rowNum == 6 return "6 of 7: Team Lunch Ideas, Samira Al-Mansoor, Dec 5" endIf
if rowNum == 7 return "7 of 7: Draft, Status Update for Accessibility Team, Dec 12" endIf
return "Practice inbox row"
EndFunction

void function GfjLearnStop(optional int announcePause)
var int wasActive = gbGfjLearnActive
gbGfjLearnActive = false
ghGfjLearnFocus = Null()
ghGfjLearnBrowser = Null()
gbGfjLearnEscWarned = false
if gbGfjLearnVpcOverride
	gbGfjLearnVpcOverride = false
	if !gbGfjLearnPrevVpc && IsVirtualPCCursor()
		SilentlyToggleVPC(0)
	endIf
endIf
if wasActive && announcePause
	GfjLearnSaveProgress(giGfjLearnLesson, giGfjLearnStep)
	StopSpeech()
	Say("Safe practice mode paused. Your progress is saved. Press Alt+Shift+F2 in Gmail to resume.", ot_screen_message)
endIf
EndFunction

int function GfjLearnIsActive()
return gbGfjLearnActive
EndFunction

int function GfjLearnSpeakHintIfActive()
if !gbGfjLearnActive return false endIf
if !GfjLearnIsOwned() return true endIf
StopSpeech()
Say(GfjLearnStepHint(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
return true
EndFunction

int function GfjLearnIsOwned()
if !gbGfjLearnActive return false endIf
if gbGfjSuspended || InHJDialog() || UserBufferIsActive() || !GfjInGmail()
	GfjLearnStop(true)
	return false
endIf
var handle curFocus = GetFocus()
var handle curBrowser = GetAppMainWindow(curFocus)
if !ghGfjLearnFocus || !ghGfjLearnBrowser || curFocus != ghGfjLearnFocus || curBrowser != ghGfjLearnBrowser
	GfjLearnStop(true)
	return false
endIf
return true
EndFunction

void function GfjLearnCheckContextGuard()
if !gbGfjLearnActive return endIf
GfjLearnIsOwned()
EndFunction

string function GfjLearnExpectedAction(int lesson, int stepNum)
if lesson == 1
	if stepNum == 1 return "status" endIf
	if stepNum == 2 return "down" endIf
	if stepNum == 3 return "enter" endIf
	if stepNum == 4 return "escape" endIf
elif lesson == 2
	if stepNum == 1 return "down" endIf
	if stepNum == 2 return "enter" endIf
	if stepNum == 3 return "hdr_from" endIf
	if stepNum == 4 return "hdr_subject" endIf
	if stepNum == 5 return "attachments" endIf
	if stepNum == 6 return "escape" endIf
elif lesson == 3
	if stepNum == 1 return "compose" endIf
	if stepNum == 2 return "hdr_cc" endIf
	if stepNum == 3 return "hdr_subject" endIf
	if stepNum == 4 return "attach" endIf
	if stepNum == 5 return "send" endIf
elif lesson == 4
	if stepNum == 1 return "thread_list" endIf
	if stepNum == 2 return "enter" endIf
	if stepNum == 3 return "thread_open" endIf
	if stepNum == 4 return "reply" endIf
	if stepNum == 5 return "escape" endIf
elif lesson == 5
	if stepNum == 1 return "search" endIf
	if stepNum == 2 return "search_sort" endIf
	if stepNum == 3 return "adv_search" endIf
	if stepNum == 4 return "thread_open" endIf
	if stepNum == 5 return "escape" endIf
elif lesson == 6
	if stepNum == 1 return "select" endIf
	if stepNum == 2 return "mark_unread" endIf
	if stepNum == 3 return "archive" endIf
	if stepNum == 4 return "undo" endIf
	if stepNum == 5 return "delete" endIf
elif lesson == 10
	if stepNum == 1 return "status" endIf
	if stepNum == 2 return "help_center" endIf
	if stepNum == 3 return "reader_mode" endIf
	if stepNum == 4 return "toggle_standalone" endIf
endIf
return cscNull
EndFunction

string function GfjLearnStepPrompt(int lesson, int stepNum)
var string pfx = "Practice mode, " + GfjLearnLessonTitle(lesson) + ", step " + IntToString(stepNum) + " of " + IntToString(GfjLearnLessonTotalSteps(lesson)) + ". "
if lesson == 1
	if stepNum == 1 return pfx + "Your simulated inbox has 7 practice messages and will not touch your real Gmail. Press Alt+Shift+S to hear your folder and status summary." endIf
	if stepNum == 2 return pfx + "Now press Down Arrow to move to the next practice message." endIf
	if stepNum == 3 return pfx + "Focused on: " + GfjLearnSimRowText(giGfjLearnRow) + ". Press Enter to open it in the simulated Improved Native Reader." endIf
	if stepNum == 4 return pfx + "You are reading the practice message body. Press Escape to close it and return to your exact inbox row." endIf
elif lesson == 2
	if stepNum == 1 return pfx + "Move to the practice email with an attachment. Press Down Arrow." endIf
	if stepNum == 2 return pfx + "Focused on: " + GfjLearnSimRowText(3) + ". Press Enter to open it." endIf
	if stepNum == 3 return pfx + "Read the From header without losing your place. Press Alt+1." endIf
	if stepNum == 4 return pfx + "Read the Subject header. Press Alt+5." endIf
	if stepNum == 5 return pfx + "Inspect the email's attachments. Press Alt+Shift+H." endIf
	if stepNum == 6 return pfx + "Close the practice message and return to the inbox. Press Escape." endIf
elif lesson == 3
	if stepNum == 1 return pfx + "Start a simulated new email (no real mail will be sent). Press Ctrl+N." endIf
	if stepNum == 2 return pfx + "In Compose, Alt+4 jumps directly to the Subject field. Press Alt+4 now." endIf
	if stepNum == 3 return pfx + "Jump directly to the Message Body field with Alt+5." endIf
	if stepNum == 4 return pfx + "Practice opening the attachment command in Compose. Press Alt+Shift+A." endIf
	if stepNum == 5 return pfx + "Practice sending safely in simulation. Press Ctrl+Enter." endIf
elif lesson == 4
	if stepNum == 1 return pfx + "Focused on Project Apollo Kickoff, a 3-message conversation. Press Right Arrow to inspect its messages in the Thread Chooser." endIf
	if stepNum == 2 return pfx + "Press Enter to open the conversation in the practice reader." endIf
	if stepNum == 3 return pfx + "Inside an open conversation, press Alt+Shift+T to open the Thread Chooser and switch messages." endIf
	if stepNum == 4 return pfx + "Start a simulated reply to the verified message. Press Ctrl+R." endIf
	if stepNum == 5 return pfx + "Press Escape to trigger the safe Keep, Save, or Discard draft prompt." endIf
elif lesson == 5
	if stepNum == 1 return pfx + "Focus the simulated Gmail search box. Press Ctrl+E." endIf
	if stepNum == 2 return pfx + "Simulated search for quarterly roadmap returned 2 conversations sorted by Most relevant. Press Alt+Shift+E to switch to Most recent." endIf
	if stepNum == 3 return pfx + "Practice opening Gmail's Advanced Search form for dates, senders, or attachments. Press Alt+Shift+O." endIf
	if stepNum == 4 return pfx + "In Project Apollo Kickoff, the newest reply does not match, so an older message matched. Press Alt+Shift+T to pick the matching older message." endIf
	if stepNum == 5 return pfx + "Press Escape to exit Search Results and return to your original Inbox row." endIf
elif lesson == 6
	if stepNum == 1 return pfx + "Focused on Team Lunch Ideas. Press Ctrl+Space to select this practice conversation without moving focus." endIf
	if stepNum == 2 return pfx + "Mark the selected practice email as unread. Press Ctrl+U." endIf
	if stepNum == 3 return pfx + "Archive the practice email (removes from Inbox, keeps in All Mail). Press Ctrl+Shift+A." endIf
	if stepNum == 4 return pfx + "Undo the simulated archive immediately. Press Alt+Shift+U." endIf
	if stepNum == 5 return pfx + "Delete the practice email to Trash safely in simulation. Press Delete or Ctrl+D." endIf
elif lesson == 10
	if stepNum == 1 return pfx + "Check your current workspace status anytime with Alt+Shift+S." endIf
	if stepNum == 2 return pfx + "Learn where to reach the 12-chapter Semantic HTML Help Center. Press Alt+Shift+F1." endIf
	if stepNum == 3 return pfx + "Practice toggling between the default Improved Native Reader and optional Results Viewer. Press Alt+Shift+R." endIf
	if stepNum == 4 return pfx + "Practice the temporary suspend and resume command (will not disable your real scripts during practice). Press Alt+Shift+L." endIf
endIf
return pfx + "Press Alt+Shift+F2 for training controls."
EndFunction

string function GfjLearnStepHint(int lesson, int stepNum)
var string exp = GfjLearnExpectedAction(lesson, stepNum)
if exp == "status" return "Hint: Press Alt+Shift+S to hear folder, row position, unread count, and selection status." endIf
if exp == "down" return "Hint: Press the Down Arrow key once to move to the next practice message." endIf
if exp == "enter" return "Hint: Press Enter to open the focused practice message." endIf
if exp == "escape" return "Hint: Press Escape to close the current view and return to where you started." endIf
if exp == "hdr_from" return "Hint: Press Alt+1 to read the From header (double-tap copies it in real Gmail)." endIf
if exp == "hdr_cc" return "Hint: In Compose, Alt+4 jumps to Subject." endIf
if exp == "hdr_subject"
	if lesson == 3 return "Hint: In Compose, Alt+5 jumps directly to Message Body." endIf
	return "Hint: In the Message Reader, Alt+5 reads the Subject header."
endIf
if exp == "attachments" return "Hint: Press Alt+Shift+H to list attachments in an open message." endIf
if exp == "compose" return "Hint: Press Ctrl+N to start a new practice message." endIf
if exp == "attach" return "Hint: Press Alt+Shift+A to attach a file in Compose." endIf
if exp == "send" return "Hint: Press Ctrl+Enter to confirm and send in simulation." endIf
if exp == "thread_list" return "Hint: Press Right Arrow on a multi-message row to open the Thread Chooser." endIf
if exp == "thread_open" return "Hint: Press Alt+Shift+T inside a conversation to open the Thread Chooser with message previews." endIf
if exp == "reply" return "Hint: Press Ctrl+R to reply to the verified message." endIf
if exp == "search" return "Hint: Press Ctrl+E to focus Gmail's Search mail box." endIf
if exp == "search_sort" return "Hint: Press Alt+Shift+E on Search Results to open the Sort menu and choose Most recent." endIf
if exp == "adv_search" return "Hint: Press Alt+Shift+O to open Advanced Search." endIf
if exp == "select" return "Hint: Press Ctrl+Space to toggle selection on the focused conversation." endIf
if exp == "mark_unread" return "Hint: Press Ctrl+U to mark the conversation unread." endIf
if exp == "archive" return "Hint: Press Ctrl+Shift+A to archive the conversation." endIf
if exp == "undo" return "Hint: Press Alt+Shift+U to undo the last simulated action." endIf
if exp == "delete" return "Hint: Press Delete or Ctrl+D to delete the practice message." endIf
if exp == "help_center" return "Hint: Press Alt+Shift+F1 to open the 12-chapter Help Center." endIf
if exp == "reader_mode" return "Hint: Press Alt+Shift+R to toggle reader mode." endIf
if exp == "toggle_standalone" return "Hint: Press Alt+Shift+L to suspend or resume enhancements." endIf
return "Hint: Press Alt+Shift+F2 to open the Training Controls menu."
EndFunction

string function GfjLearnStepSuccess(int lesson, int stepNum)
if lesson == 1
	if stepNum == 1 return "Correct! Simulated status: Inbox, row 1 of 7, 1 unread, none selected." endIf
	if stepNum == 2
		giGfjLearnRow = 2
		return "Correct! Moved to " + GfjLearnSimRowText(2) + "."
	endIf
	if stepNum == 3
		gbGfjLearnInReader = true
		return "Correct! Opened practice message in simulated Native Reader at body line 1: Hi team, please review the Q4 accessibility notes."
	endIf
	if stepNum == 4
		gbGfjLearnInReader = false
		return "Correct! Closed practice message and returned cleanly to row 2 of 7."
	endIf
elif lesson == 2
	if stepNum == 1
		giGfjLearnRow = 3
		return "Correct! Moved to Budget Forecast 2027 with attachment Q4-Budget.xlsx."
	endIf
	if stepNum == 2
		gbGfjLearnInReader = true
		return "Correct! Opened Budget Forecast 2027 at body line 1."
	endIf
	if stepNum == 3 return "Correct! From: Elena Rostova." endIf
	if stepNum == 4 return "Correct! Subject: Budget Forecast 2027." endIf
	if stepNum == 5 return "Correct! Simulated attachments list: 1 attachment, Q4-Budget.xlsx." endIf
	if stepNum == 6
		gbGfjLearnInReader = false
		return "Correct! Closed practice message and restored row 3."
	endIf
elif lesson == 3
	if stepNum == 1
		gbGfjLearnInCompose = true
		return "Correct! Opened simulated Compose with focus in the To field."
	endIf
	if stepNum == 2 return "Correct! Jumped directly to the simulated Subject field." endIf
	if stepNum == 3 return "Correct! Jumped directly to the simulated Message Body." endIf
	if stepNum == 4 return "Correct! Simulated attachment added: Notes.txt. Focus stays ready in Compose." endIf
	if stepNum == 5
		gbGfjLearnInCompose = false
		return "Correct! Simulated confirmation accepted and practice message sent safely. No real email was sent."
	endIf
elif lesson == 4
	if stepNum == 1 return "Correct! Thread Chooser shows 3 messages in Project Apollo Kickoff." endIf
	if stepNum == 2
		gbGfjLearnInReader = true
		return "Correct! Opened Project Apollo Kickoff in simulated reader."
	endIf
	if stepNum == 3 return "Correct! Switched to Message 1 of 3 from Marcus Chen via Thread Chooser." endIf
	if stepNum == 4
		gbGfjLearnInCompose = true
		return "Correct! Opened simulated inline reply to Marcus Chen."
	endIf
	if stepNum == 5
		gbGfjLearnInCompose = false
		gbGfjLearnInReader = false
		return "Correct! Simulated draft prompt offered Keep editing, Save draft, or Discard draft, keeping your writing safe."
	endIf
elif lesson == 5
	if stepNum == 1
		gbGfjLearnInSearch = true
		gbGfjLearnSortRecent = false
		return "Correct! Simulated search submitted for quarterly roadmap. 2 matching conversations found."
	endIf
	if stepNum == 2
		gbGfjLearnSortRecent = true
		return "Correct! Simulated Sort menu switched to Most recent. Newest matching conversations now appear first."
	endIf
	if stepNum == 3 return "Correct! Simulated Advanced Search form opened on the From field for targeted filtering." endIf
	if stepNum == 4 return "Correct! Thread Chooser highlighted Message 1 of 3 with preview: quarterly roadmap review, so you found the exact older match." endIf
	if stepNum == 5
		gbGfjLearnInSearch = false
		return "Correct! Exited Search Results and returned to your original Inbox row."
	endIf
elif lesson == 6
	if stepNum == 1
		giGfjLearnSelectedMask = 1
		return "Correct! Team Lunch Ideas selected. 1 selected."
	endIf
	if stepNum == 2 return "Correct! Marked Team Lunch Ideas unread in simulation." endIf
	if stepNum == 3
		gbGfjLearnUndoAvail = true
		gsGfjLearnUndoAction = "Archive"
		return "Correct! Archived Team Lunch Ideas in simulation. Undo is available."
	endIf
	if stepNum == 4
		gbGfjLearnUndoAvail = false
		return "Correct! Undid the simulated archive. Team Lunch Ideas is back in your practice Inbox."
	endIf
	if stepNum == 5
		giGfjLearnSelectedMask = 0
		return "Correct! Moved Team Lunch Ideas to simulated Trash. Your real Gmail was never modified."
	endIf
elif lesson == 10
	if stepNum == 1 return "Correct! Status commands orient you immediately without losing focus." endIf
	if stepNum == 2 return "Correct! Alt+Shift+F1 opens the 12-chapter Semantic HTML Help Center anytime." endIf
	if stepNum == 3 return "Correct! Alt+Shift+R toggles between the fast Native Reader and optional Results Viewer." endIf
	if stepNum == 4 return "Correct! Alt+Shift+L temporarily suspends or resumes scripts without restarting JAWS." endIf
endIf
return "Correct!"
EndFunction

void function GfjLearnSyncVpcForStep()
if !gbGfjLearnActive return endIf
var string exp = GfjLearnExpectedAction(giGfjLearnLesson, giGfjLearnStep)
if exp == "enter"
	if !IsVirtualPCCursor()
		gbGfjLearnVpcOverride = true
		SilentlyToggleVPC(1)
	endIf
elif gbGfjLearnVpcOverride
	gbGfjLearnVpcOverride = false
	if !gbGfjLearnPrevVpc && IsVirtualPCCursor()
		SilentlyToggleVPC(0)
	endIf
endIf
EndFunction

void function GfjLearnAnnounceCurrent()
if !gbGfjLearnActive return endIf
GfjLearnSyncVpcForStep()
StopSpeech()
Say(GfjLearnStepPrompt(giGfjLearnLesson, giGfjLearnStep) + " Press JAWS Key+F1 for a hint, or Alt+Shift+F2 for training controls.", ot_screen_message)
EndFunction

void function GfjLearnStartLesson(int lesson, optional int startStep, optional handle originFocus, optional handle originBrowser)
if lesson == 7 || lesson == 8 || lesson == 9
	StopSpeech()
	Say(GfjLearnLessonTitle(lesson) + " is practiced inside Google Calendar. Switch to Google Calendar and press Alt+Shift+F2 to start this interactive lesson, or open Help Center Chapter 4 for the Calendar guide.", ot_screen_message)
	return
endIf
if GfjLearnLessonTotalSteps(lesson) <= 0 return endIf
if !originFocus
	if !GfjInGmail()
		Say("Open Gmail first to start Gmail interactive training.", ot_screen_message)
		return
	endIf
	originFocus = GetFocus()
	originBrowser = GetAppMainWindow(originFocus)
endIf
gbGfjLearnActive = true
ghGfjLearnFocus = originFocus
ghGfjLearnBrowser = originBrowser
gbGfjLearnPrevVpc = IsVirtualPCCursor()
gbGfjLearnVpcOverride = false
giGfjLearnLesson = lesson
if startStep >= 1 && startStep <= GfjLearnLessonTotalSteps(lesson)
	giGfjLearnStep = startStep
else
	giGfjLearnStep = 1
endIf
giGfjLearnRow = 1
if lesson == 2 giGfjLearnRow = 2 endIf
if lesson == 4 giGfjLearnRow = 4 endIf
if lesson == 6 giGfjLearnRow = 6 endIf
gbGfjLearnInReader = false
gbGfjLearnInCompose = false
gbGfjLearnInSearch = false
gbGfjLearnSortRecent = false
giGfjLearnSelectedMask = 0
gbGfjLearnUndoAvail = false
gsGfjLearnUndoAction = cscNull
gbGfjLearnEscWarned = false
GfjLearnSaveProgress(giGfjLearnLesson, giGfjLearnStep)
ScheduleFunction("GfjLearnAnnounceCurrent", 3)
EndFunction

void function GfjLearnAdvance(string feedback)
var int total = GfjLearnLessonTotalSteps(giGfjLearnLesson)
if giGfjLearnStep >= total
	var int doneLesson = giGfjLearnLesson
	GfjLearnMarkLessonComplete(doneLesson)
	GfjLearnSaveProgress(0, 0)
	gbGfjLearnActive = false
	ghGfjLearnFocus = Null()
	ghGfjLearnBrowser = Null()
	if gbGfjLearnVpcOverride
		gbGfjLearnVpcOverride = false
		if !gbGfjLearnPrevVpc && IsVirtualPCCursor()
			SilentlyToggleVPC(0)
		endIf
	endIf
	var int doneCount = GfjLearnCompletedCount()
	StopSpeech()
	Say(feedback + " Congratulations! You completed " + GfjLearnLessonTitle(doneLesson) + ". Progress: " + IntToString(doneCount) + " of 10 lessons complete. Press Alt+Shift+F2 to choose your next lesson.", ot_screen_message)
	return
endIf
giGfjLearnStep = giGfjLearnStep + 1
gbGfjLearnEscWarned = false
GfjLearnSaveProgress(giGfjLearnLesson, giGfjLearnStep)
GfjLearnSyncVpcForStep()
StopSpeech()
Say(feedback + " " + GfjLearnStepPrompt(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
EndFunction

void function GfjLearnHandleAction(string actionKey)
if !GfjLearnIsOwned()
	return
endIf
var string exp = GfjLearnExpectedAction(giGfjLearnLesson, giGfjLearnStep)
if actionKey == exp
	gbGfjLearnEscWarned = false
	GfjLearnAdvance(GfjLearnStepSuccess(giGfjLearnLesson, giGfjLearnStep))
	return
endIf
if actionKey == "escape"
	if gbGfjLearnEscWarned
		GfjLearnStop(true)
		return
	endIf
	gbGfjLearnEscWarned = true
	StopSpeech()
	Say("Safe practice mode is active. Press Escape again to pause and exit training, or press Alt+Shift+F2 for training controls. " + GfjLearnStepHint(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
	return
endIf
gbGfjLearnEscWarned = false
StopSpeech()
Say("Not quite for this step. Safe practice mode blocked any change to your real Gmail. " + GfjLearnStepHint(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
EndFunction

void function GfjLearnShowQuickIntro()
var string body =
	"<h1>Quick Introduction for Experienced Users - Google Workspace for JAWS 1.4.11-dev.5</h1>" +
	"<h2>How Google Workspace for JAWS Works</h2>" +
	"<p>Google Workspace for JAWS brings Microsoft Outlook-style desktop productivity to Gmail and Google Calendar using pure native JAWS scripts. No browser extensions, companion apps, or separate email clients are required.</p>" +
	"<h2>Key Habits to Know Immediately</h2><ul>" +
	"<li><strong>Automatic Cursor Management</strong>: Virtual PC Cursor turns off automatically in Gmail lists and Calendar grids, and restricts strictly to the email body when you press Enter to read a message.</li>" +
	"<li><strong>Fast Gmail Essentials</strong>: Up/Down browse rows, Enter reads body line 1, Alt+1..5 read cached headers (double-tap copies), Ctrl+N composes, Ctrl+R replies, Ctrl+Enter sends with positive confirmation, Ctrl+E searches, Alt+Shift+E switches Sort to Most recent, Alt+Shift+T opens Thread Chooser, and Escape returns to your exact row.</li>" +
	"<li><strong>Fast Calendar Essentials</strong>: Alt+1..5 switch views, Up/Down browse events, Enter reads event details, Ctrl+N creates an appointment with streamlined Outlook Tab order (Title -> Start Date -> Start Time -> End Date -> End Time -> All Day -> Location -> Guests -> Description -> Save), Alt+0 opens Advanced Options, and Ctrl+S saves with confirmation.</li>" +
	"<li><strong>Help and Interactive Practice</strong>: Press <strong>Alt+Shift+F2</strong> anytime for the 10-lesson Safe Practice Learning Center, <strong>Alt+Shift+F1</strong> for the 12-chapter Help Center, <strong>JAWS Key+H</strong> for full keyboard commands, or <strong>JAWS Key+F1</strong> for context help.</li>" +
	"</ul><h2>Closing</h2><p>Press <strong>Escape</strong> to close this introduction and start using Gmail.</p>"
GfjShowHtmlHelp("Quick Introduction - Google Workspace for JAWS 1.4.11-dev.5", body)
EndFunction

void function GfjLearnShowLessonChooser()
var handle originFocus = GetFocus()
var handle originBrowser = GetAppMainWindow(originFocus)
var int savedLesson = IniReadInteger(gfjLearnIniSection, "CurrentLesson", 0, gfjConfirmIni)
var int savedStep = IniReadInteger(gfjLearnIniSection, "CurrentStep", 0, gfjConfirmIni)
var int doneCount = GfjLearnCompletedCount()
var string items = cscNull
var int i = 1
while i <= 10
	var string st = "[Not Started]"
	if GfjLearnIsLessonComplete(i)
		st = "[Completed]"
	elif savedLesson == i && savedStep > 0
		st = "[In Progress - Step " + IntToString(savedStep) + "]"
	endIf
	if items items = items + "|" endIf
	items = items + GfjLearnLessonTitle(i) + " " + st
	i = i + 1
endWhile
items = items + "|11. Quick Introduction for Experienced Users"
items = items + "|12. Open 12-Chapter Help Center"
items = items + "|13. Reset All Training Progress (" + IntToString(doneCount) + " of 10 completed)"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS 1.4.11-dev.5 - Interactive Learning Center (" + IntToString(doneCount) + "/10 complete)", false)
if choice <= 0
	return
endIf
if choice >= 1 && choice <= 10
	var int startAt = 1
	if savedLesson == choice && savedStep > 1 && !GfjLearnIsLessonComplete(choice)
		startAt = savedStep
	endIf
	GfjLearnStartLesson(choice, startAt, originFocus, originBrowser)
elif choice == 11
	GfjLearnShowQuickIntro()
elif choice == 12
	PerformScript GfjHelpCenter()
elif choice == 13
	GfjLearnResetProgress()
	Say("Training progress reset. All 10 lessons are ready to start fresh.", ot_screen_message)
endIf
EndFunction

void function GfjLearnShowControlsMenu()
var string items =
	"1. Repeat current step instructions|" +
	"2. Get a hint for this step|" +
	"3. Previous step|" +
	"4. Skip this step|" +
	"5. Pause and save progress|" +
	"6. Restart this lesson|" +
	"7. Return to Learning Center (Lesson Chooser)|" +
	"8. Exit training"
var int choice = DlgSelectItemInList(items, "Safe Practice Controls - " + GfjLearnLessonTitle(giGfjLearnLesson), false)
if choice <= 0
	return
endIf
if choice == 1
	StopSpeech()
	Say(GfjLearnStepPrompt(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
elif choice == 2
	StopSpeech()
	Say(GfjLearnStepHint(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
elif choice == 3
	if giGfjLearnStep > 1
		giGfjLearnStep = giGfjLearnStep - 1
		GfjLearnSaveProgress(giGfjLearnLesson, giGfjLearnStep)
		GfjLearnSyncVpcForStep()
	endIf
	StopSpeech()
	Say(GfjLearnStepPrompt(giGfjLearnLesson, giGfjLearnStep), ot_screen_message)
elif choice == 4
	GfjLearnAdvance("Step skipped.")
elif choice == 5
	GfjLearnStop(true)
elif choice == 6
	GfjLearnStartLesson(giGfjLearnLesson, 1, ghGfjLearnFocus, ghGfjLearnBrowser)
elif choice == 7
	GfjLearnStop(false)
	GfjLearnShowLessonChooser()
elif choice == 8
	GfjLearnStop(false)
	StopSpeech()
	Say("Exited safe practice mode. You are back in Gmail.", ot_screen_message)
endIf
EndFunction

Script GfjLearningCenter ()
if gbGfjSuspended
	Say("Google Workspace scripts are suspended. Press Alt+Shift+L to resume before opening the Learning Center.", ot_screen_message)
	return
endIf
if gbGfjLearnActive
	if GfjLearnIsOwned()
		GfjLearnShowControlsMenu()
		return
	endIf
endIf
GfjLearnShowLessonChooser()
EndScript

void function GfjLearnShowWelcome()
if gbGfjSuspended || !GfjInGmail() || InHJDialog() || UserBufferIsActive() || GfjInEditor() || GfjInInlineDraft()
	return
endIf
if IniReadInteger(gfjLearnIniSection, "OnboardingDone", 0, gfjConfirmIni) != 0
	return
endIf
var handle originFocus = GetFocus()
var handle originBrowser = GetAppMainWindow(originFocus)
IniWriteInteger(gfjLearnIniSection, "OnboardingDone", 1, gfjConfirmIni, true)
var string items =
	"1. Start Interactive Training (Lesson 1: Welcome and Getting Started)|" +
	"2. Quick Introduction for Experienced Users|" +
	"3. Explore Individual Lessons (Lessons 1 to 10)|" +
	"4. Skip Training and Start Using Gmail"
var int choice = DlgSelectItemInList(items, "Welcome to Google Workspace for JAWS 1.4.11-dev.5 - Outlook-Style Gmail & Calendar", false)
if choice == 1
	GfjLearnStartLesson(1, 1, originFocus, originBrowser)
elif choice == 2
	GfjLearnShowQuickIntro()
elif choice == 3
	GfjLearnShowLessonChooser()
else
	Say("Welcome to Google Workspace for JAWS. Press Alt+Shift+F2 anytime for Interactive Training, Alt+Shift+F1 for the Help Center, or JAWS Key+H for keyboard commands.", ot_screen_message)
endIf
EndFunction

void function GfjLearnCheckFirstRun()
if gbGfjSuspended || gbGfjLearnWelcomeScheduled return endIf
if IniReadInteger(gfjLearnIniSection, "OnboardingDone", 0, gfjConfirmIni) != 0
	gbGfjLearnWelcomeScheduled = true
	return
endIf
; Detect existing upgraders silently so they are never interrupted unexpectedly.
if IniReadString("Session", "LastWindowTitle", cscNull, gfjConfirmIni) != cscNull ||
	IniReadString("Confirmations", "ConfirmSend", cscNull, gfjConfirmIni) != cscNull ||
	IniReadString("Reader", "UseResultsViewer", cscNull, gfjConfirmIni) != cscNull ||
	IniReadString("Search", "SortMode", cscNull, gfjConfirmIni) != cscNull
	IniWriteInteger(gfjLearnIniSection, "OnboardingDone", 1, gfjConfirmIni, true)
	gbGfjLearnWelcomeScheduled = true
	return
endIf
gbGfjLearnWelcomeScheduled = true
ScheduleFunction("GfjLearnShowWelcome", 14)
EndFunction

void function GfjShowWhatsNewBugReportGuide()
var string body =
	"<h1>What's New in Google Workspace for JAWS</h1>" +
	"<h2>1. Update Channels: Stable (main) vs. Dev Snapshots (dev)</h2>" +
	"<p>You can now choose whether to stay on tested <strong>Stable</strong> releases or opt into early <strong>Dev Snapshots</strong> directly from JAWS.</p>" +
	"<ul>" +
	"<li><strong>Switch anytime:</strong> Press <strong>Control+Alt+Shift+G</strong> (Workspace Launcher) or <strong>Alt+Shift+F1</strong> (Help Center), open <strong>Check for Updates</strong>, and choose <strong>Switch update channel</strong>.</li>" +
	"<li><strong>Stable (main branch, default):</strong> Recommended for daily use; installs official tested releases only.</li>" +
	"<li><strong>Dev Snapshots (dev branch):</strong> Receives early prerelease snapshots with the latest fixes and improvements before they reach Stable.</li>" +
	"<li><strong>Switch back anytime:</strong> Switching from Dev Snapshots back to Stable lets you return to the latest Stable release cleanly, using either Setup.exe or the Zero-EXE Portable updater.</li>" +
	"</ul>" +
	"<h2>2. Privacy-Safe Bug Reporting &amp; Flight Recorder (Control+Alt+Shift+D)</h2>" +
	"<p>Send diagnostic bug reports directly to the developer whenever something freezes, lags, or behaves unexpectedly on your computer.</p>" +
	"<ul>" +
	"<li><strong>Send a Bug Report anytime:</strong> Press <strong>Control+Alt+Shift+D</strong> in Gmail, Calendar, Contacts, or Chat and pick any issue (or type a short note) to send a privacy-safe report right away (or press <strong>Control+Alt+Shift+G</strong> from anywhere and choose <strong>Diagnostics - Send Bug Report to Developer</strong>).</li>" +
	"<li><strong>Optional Flight Recorder:</strong> Double-tap <strong>Control+Alt+Shift+D</strong> to turn continuous Flight Recorder logging ON or OFF. It is OFF by default and only records timings and JAWS state changes to help catch intermittent bugs.</li>" +
	"<li><strong>Preview before sending:</strong> Add an optional 1-sentence note and preview the entire sanitized report in the JAWS Virtual Viewer (or copy it to your clipboard) before anything is uploaded.</li>" +
	"<li><strong>Get a short Report Code:</strong> After sending, JAWS announces a 4-character code (such as A7F3) and copies it to your clipboard so you can share that code with the developer.</li>" +
	"<li><strong>Zero private content:</strong> Reports never upload automatically and never include email subjects, message bodies, senders, recipients, chat messages, contact names, calendar titles, or account email addresses—only JAWS/browser version, settings, timings, and a sanitized UI skeleton.</li>" +
	"</ul>" +
	"<h2>3. Zero-EXE Portable Script-Only Auto-Updater (For Locked-Down Work PCs)</h2>" +
	"<p>Inside <strong>Check for Updates</strong> (<strong>Control+Alt+Shift+G</strong> or <strong>Alt+Shift+F1</strong>), choose <strong>Portable script-only update (No .exe)</strong> alongside the standard Setup.exe updater.</p>" +
	"<ul>" +
	"<li>Downloads <code>Portable.zip</code> directly and extracts updated JAWS scripts straight into your JAWS user settings folder using built-in Windows tools—<strong>zero .exe files, zero PowerShell, zero administrator rights</strong>.</li>" +
	"<li>Automatically restarts JAWS so the new scripts take effect right away.</li>" +
	"<li>Never overwrites <code>myExtensions.jss</code> or <code>default.jkm</code>, keeping Leasey and your personal scripts safe.</li>" +
	"</ul>" +
	"<h2>4. Recent Gmail, Calendar, Contacts &amp; Chat Fixes</h2>" +
	"<ul>" +
	"<li><strong>Rapid back-to-back Delete protection:</strong> Prevents focus jumps or accidentally deleting the wrong email when deleting multiple messages quickly in Gmail.</li>" +
	"<li><strong>Instant Escape on empty Compose:</strong> Pressing <strong>Escape</strong> on an accidental blank new message closes it immediately without a confirmation dialog.</li>" +
	"<li><strong>Spam &amp; Trash permanent delete preference:</strong> Adds a <strong>Delete forever and remember my choice</strong> option so you are not prompted every time.</li>" +
	"<li><strong>Labels sidebar &amp; Chrome Profile Switcher:</strong> Pressing <strong>Left Arrow</strong> from the message list smoothly opens the Labels sidebar without lag or dropping back to the list, and <strong>Control+Shift+M</strong> opens the Chrome Profile Switcher even while composing.</li>" +
	"<li><strong>Google Chat &amp; Spaces:</strong> Full native keyboard support across <code>chat.google.com</code> and embedded Gmail Chat, including <strong>Alt+1</strong> through <strong>Alt+0</strong> recent messages (double-tap to copy) and <strong>Alt+Shift+B</strong> Browse Spaces.</li>" +
	"</ul>" +
	"<p>Press <strong>Escape</strong> to close this guide and return to Gmail. You can re-read this anytime from <strong>Alt+Shift+F1</strong> (Help Center -&gt; What's New).</p>"
gsGfjPendingHelpTitle = "What's New in Google Workspace for JAWS"
gsGfjPendingHelpBody = body
if giGfjPendingHelpTimer
	UnScheduleFunction(giGfjPendingHelpTimer)
endIf
giGfjPendingHelpTimer = ScheduleFunction("GfjOpenPendingHtmlHelp", 4)
EndFunction

void function GfjShowWhatsNewBugReportNotice()
if gbGfjSuspended || !GfjInGmail() || InHJDialog() || UserBufferIsActive() || GfjInEditor() || GfjInInlineDraft()
	return
endIf
if IniReadInteger("WhatsNew", "WhatsNewNotice149", 0, gfjConfirmIni) != 0
	return
endIf
IniWriteInteger("WhatsNew", "WhatsNewNotice149", 1, gfjConfirmIni, true)
IniWriteInteger("WhatsNew", "BugReportNotice145", 1, gfjConfirmIni, true)
var string items =
	"1. Read What's New (Update Channels, Bug Reporting, Portable Updater & Fixes)|" +
	"2. Check for Updates / Switch Update Channel (Stable vs Dev)|" +
	"3. Turn ON Flight Recorder now (optional; off by default)|" +
	"4. Open Send Bug Report menu now|" +
	"5. Got it - close (do not show again)"
var int choice = DlgSelectItemInList(items, "What's New in Google Workspace for JAWS", false, 1)
if choice == 1
	GfjShowWhatsNewBugReportGuide()
elif choice == 2
	GfjCheckForUpdates()
elif choice == 3
	IniWriteInteger("Diagnostics", "FlightRecorder", 1, gfjConfirmIni, true)
	giGfjFrMode = 1
	Say("Flight recorder enabled. Press Control+Alt+Shift+D anytime to mark a bug or send a privacy-safe report. Double-tap Control+Alt+Shift+D to turn it off.", ot_screen_message)
elif choice == 4
	GfjSendBugReportDialog("Gmail", "1.4.11-dev.5", GfjFrSafeRoute(),
		"rv=" + IntToString(IniReadInteger("Reader", "UseResultsViewer", 0, gfjConfirmIni)) +
		" confirmSend=" + IntToString(IniReadInteger("Compose", "ConfirmSend", 0, gfjConfirmIni)) +
		" fr=" + IntToString(GfjFrActive()),
		GfjFrState())
else
	Say("Tip: Press Alt+Shift+F1 anytime to read What's New, switch update channels, or press Control+Alt+Shift+D to send a bug report.", ot_screen_message)
endIf
EndFunction

void function GfjCheckWhatsNewBugReportNotice()
if gbGfjSuspended || gbGfjWhatsNewScheduled return endIf
if IniReadInteger("WhatsNew", "WhatsNewNotice149", 0, gfjConfirmIni) != 0
	gbGfjWhatsNewScheduled = true
	return
endIf
if IniReadInteger(gfjLearnIniSection, "OnboardingDone", 0, gfjConfirmIni) == 0
	; Let brand-new users see the Welcome onboarding dialog first without stacking popups.
	return
endIf
gbGfjWhatsNewScheduled = true
ScheduleFunction("GfjShowWhatsNewBugReportNotice", 16)
EndFunction
