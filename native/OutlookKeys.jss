; Added to the installed vendor Gmail source locally by Install-OutlookKeys.ps1.
; Native controls forward Chrome-owned chords to the Gmail extension.

void function GfjClearTrashSpeech()
if giGfjTrashSpeechSchedule
	UnScheduleFunction(giGfjTrashSpeechSchedule)
	giGfjTrashSpeechSchedule = 0
endIf
gbGfjTrashResultSpoken = false
EndFunction

void function GfjBeginTrashSpeech()
if StringLower(GetDomainName()) != "mail.google.com" return endIf
GfjClearTrashSpeech()
giGfjTrashSpeechSchedule = ScheduleFunction("GfjClearTrashSpeech", 28)
EndFunction

int function GfjFilterTrashSpeech()
if !giGfjTrashSpeechSchedule return false endIf
var object focused = FSUIAGetFocusedElement()
var string name = GetObjectName(SOURCE_CACHED_DATA)
if focused && focused.name
	name = focused.name
endIf
if StringLeft(name, 16) == "Message deleted." || StringContains(name, " messages deleted.")
	if !gbGfjTrashResultSpoken
		gbGfjTrashResultSpoken = true
		UnScheduleFunction(giGfjTrashSpeechSchedule)
		giGfjTrashSpeechSchedule = ScheduleFunction("GfjClearTrashSpeech", 18)
		Say(name, ot_screen_message)
	endIf
	return true
endIf
var int subtype = GetObjectSubtypeCode()
return subtype == wt_row || subtype == wt_checkBox || subtype == wt_document ||
	subtype == wt_extendedSelect_listbox || subtype == wt_listboxItem || subtype == wt_listItem ||
	name == "Conversations" || name == "Delete" || name == "Move to Trash"
EndFunction

void function GfjTrashSpeechKeyPressed(int key)
; Plain navigation cancels the filter. The Delete relay and toolbar Enter do not.
if !giGfjTrashSpeechSchedule return endIf
if key == 9 || key == 27 || (key >= 33 && key <= 40)
	GfjClearTrashSpeech()
endIf
EndFunction

void function GfjDispatchOutlookKey(string translated, string original, int allowInEditor)
var object focused = FSUIAGetFocusedElement()
if StringLower(GetDomainName()) != "mail.google.com"
	|| (!allowInEditor && (GetObjectSubtypeCode() == WT_EDIT ||
		(focused && (focused.ariaRole == "textbox" || focused.ariaRole == "combobox"))))
	TypeKey(original)
	return
endIf
TypeKey(translated)
EndFunction

Script GfjNewMessage ()
GfjDispatchOutlookKey("Control+Alt+Shift+C", "Control+N", true)
EndScript

Script GfjReply ()
GfjDispatchOutlookKey("Control+Alt+Shift+R", "Control+R", false)
EndScript

Script GfjReplyAll ()
GfjDispatchOutlookKey("Control+Alt+Shift+A", "Control+Shift+R", false)
EndScript

Script GfjForward ()
GfjDispatchOutlookKey("Control+Alt+Shift+F", "Control+F", false)
EndScript

void function GfjThreadKey(string translated, string original)
var object focused = FSUIAGetFocusedElement()
if StringLower(GetDomainName()) == "mail.google.com"
	&& (GetFocusedGMailThreadMessageID() || (focused && focused.ariaRole == "document"))
	GfjDispatchOutlookKey(translated, original, false)
else
	TypeKey(original)
endIf
EndFunction

Script GfjPreviousThreadMessage ()
GfjThreadKey("Control+Alt+Shift+B", "Alt+UpArrow")
EndScript

Script GfjNextThreadMessage ()
GfjThreadKey("Control+Alt+Shift+J", "Alt+DownArrow")
EndScript

Script GfjPassEscape ()
TypeKey("Escape")
EndScript

Script GfjTrash ()
var object focused = FSUIAGetFocusedElement()
if focused && (focused.ariaRole == "row" || focused.ariaRole == "option")
	GfjBeginTrashSpeech()
endIf
GfjDispatchOutlookKey("Control+Alt+Shift+D", "Control+D", false)
EndScript

Script GfjDeleteFocusedRow ()
var object focused = FSUIAGetFocusedElement()
if StringLower(GetDomainName()) == "mail.google.com"
	&& focused && (focused.ariaRole == "row" || focused.ariaRole == "option")
	GfjBeginTrashSpeech()
	TypeKey("Control+Alt+Shift+T")
else
	TypeKey("Delete")
endIf
EndScript

Script GfjArchive ()
GfjDispatchOutlookKey("Control+Alt+Shift+E", "Control+Shift+A", false)
EndScript

Script GfjMarkRead ()
GfjDispatchOutlookKey("Control+Alt+Shift+Q", "Control+Q", false)
EndScript

Script GfjMarkUnread ()
GfjDispatchOutlookKey("Control+Alt+Shift+U", "Control+U", false)
EndScript

Script GfjMove ()
GfjDispatchOutlookKey("Control+Alt+Shift+M", "Control+Shift+V", false)
EndScript

Script GfjSearch ()
GfjDispatchOutlookKey("Control+Alt+Shift+S", "Control+E", false)
EndScript

Script GfjInbox ()
GfjDispatchOutlookKey("Control+Alt+Shift+I", "Control+Shift+I", false)
EndScript

Script GfjCommandLayer ()
GfjDispatchOutlookKey("Control+Alt+Shift+G", "Control+Alt+Shift+G", true)
EndScript
