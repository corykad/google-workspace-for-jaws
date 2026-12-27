; Google Chat & Spaces for JAWS 2.0.2 - Help Center, HotKeyHelp, Context Help, and Launcher.

Script HotKeyHelp ()
if gbGchatSuspended
	PerformScript HotKeyHelp()
	return
endIf
gbGchatHelpPrevVpc = IsVirtualPCCursor()
gbGchatHelpViewerActive = true
UserBufferClear()
UserBufferAddText("GOOGLE CHAT & SPACES FOR JAWS " + gchatVersion + " - HOT KEY HELP")
UserBufferAddText("================================================")
UserBufferAddText("CONVERSATION LIST (MSN / AIM STYLE)")
UserBufferAddText("  Up / Down / Home / End  Move through your Direct Messages and Spaces")
UserBufferAddText("  Enter                   Open conversation and jump to Message Input")
UserBufferAddText("  Escape                  Return from conversation straight back to the list")
UserBufferAddText("  Delete / Applications   Open conversation options (Delete, Leave space, Mute, Unread, Pin)")
UserBufferAddText("  Alt+Shift+O             Open Chat/Space options menu (works inside open chat too)")
UserBufferAddText("  Alt+Shift+A             Attach / Upload a file in the active conversation")
UserBufferAddText("  Ctrl+N                  Start a new Direct Message or Create a Space")
UserBufferAddText("")
UserBufferAddText("READING RECENT MESSAGES (NEVER LEAVES COMPOSE BOX)")
UserBufferAddText("  Alt+1 through Alt+9   Read 1st (newest) through 9th recent message")
UserBufferAddText("  Alt+0                 Read 10th recent message")
UserBufferAddText("  Double-tap Alt+1..0   Copy that message to the clipboard")
UserBufferAddText("  Alt+Shift+V           Inspect last read message in Virtual Viewer")
UserBufferAddText("  Alt+Shift+H           Open full recent Message History in Virtual Viewer")
UserBufferAddText("  Alt+Shift+M           Toggle auto-speak of incoming messages ON/OFF")
UserBufferAddText("")
UserBufferAddText("SWITCHING CHATS & SPACES (UNIFIED & CLEAR)")
UserBufferAddText("  Ctrl+K or Alt+Shift+C Unified Chats & Spaces Switcher (Unread first)")
UserBufferAddText("  Ctrl+Shift+U          Jump directly to the next Unread chat or space")
UserBufferAddText("  Alt+Shift+D           Direct Messages picker")
UserBufferAddText("  Alt+Shift+S           Spaces picker")
UserBufferAddText("  Alt+Shift+B           Browse, search, and join Spaces (Down/Up arrows + Enter to join)")
UserBufferAddText("  Ctrl+N                Start a new Direct Message, Create a Space, or Browse Spaces")
UserBufferAddText("  Alt+M                 Jump straight to the Message Input box")
UserBufferAddText("  Ctrl+E                Search Google Chat")
UserBufferAddText("  Escape                Close viewer/dialog or return to Message Input")
UserBufferAddText("")
UserBufferAddText("STATUS, DIAGNOSTICS & LAUNCHER")
UserBufferAddText("  Alt+Shift+W           Speak active Chat/Space name, count, and auto-speak")
UserBufferAddText("  Ctrl+Alt+Shift+G      Open Google Workspace Launcher")
UserBufferAddText("  Ctrl+Alt+Shift+D      Flight Recorder bug snapshot (double-tap: toggle)")
UserBufferAddText("  Alt+Shift+L           Pause or resume Google Chat scripts")
UserBufferAddText("  Ctrl+Shift+F12        Speak version and live diagnostic status")
UserBufferAddText("  JAWSKey+H / F1        Hot Key Help / Context-sensitive Help")
UserBufferAddText("")
UserBufferAddText("Press Escape to close and return to Google Chat.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndScript

Script ScreenSensitiveHelp ()
if gbGchatSuspended
	PerformScript ScreenSensitiveHelp()
	return
endIf
var string kind = GchatActiveKind()
var string title = GchatActiveTitle()
gbGchatHelpPrevVpc = IsVirtualPCCursor()
gbGchatHelpViewerActive = true
UserBufferClear()
UserBufferAddText("GOOGLE CHAT CONTEXT HELP")
UserBufferAddText("================================================")
UserBufferAddText("You are in Google Chat (" + kind + ": " + title + ").")
UserBufferAddText("")
UserBufferAddText("Press Alt+1 through Alt+9 (and Alt+0) to hear the 10 newest messages without leaving the compose box (double-tap copies).")
UserBufferAddText("Press Ctrl+K or Alt+Shift+C for the unified Chats and Spaces switcher (clearly labeled Direct vs Space, with Unread first).")
UserBufferAddText("Press Alt+Shift+B to browse, search, and join Spaces (type to search, Down Arrow to browse results, Enter to join or preview).")
UserBufferAddText("Press Ctrl+Shift+U to jump to the next unread conversation.")
UserBufferAddText("Press Alt+M to focus the Message Input box, or Alt+Shift+H to read recent history.")
UserBufferAddText("Press Alt+Shift+M to toggle automatic speaking of new incoming messages.")
UserBufferAddText("Press JAWSKey+H for the complete shortcut list.")
UserBufferAddText("")
UserBufferAddText("Press Escape to close and return to Google Chat.")
UserBufferActivate()
JAWSTopOfFile()
SayLine()
EndScript

void function GchatShowLauncher()
var string items =
	"1. Gmail (M)" + LIST_ITEM_SEPARATOR +
	"2. Google Calendar (C)" + LIST_ITEM_SEPARATOR +
	"3. Google Drive (D)" + LIST_ITEM_SEPARATOR +
	"4. Google Contacts (O)" + LIST_ITEM_SEPARATOR +
	"5. Google Tasks (T)" + LIST_ITEM_SEPARATOR +
	"6. Google Chat (H)" + LIST_ITEM_SEPARATOR +
	"7. Flight Recorder (toggle continuous logging)" + LIST_ITEM_SEPARATOR +
	"8. Help Center"
var int choice = DlgSelectItemInList(items, "Google Workspace for JAWS " + gchatVersion + " - Launcher", false, 6)
if choice == 1
	Run("https://mail.google.com/mail/u/0/")
elif choice == 2
	Run("https://calendar.google.com/calendar/u/0/r")
elif choice == 3
	Run("https://drive.google.com/drive/u/0/my-drive")
elif choice == 4
	Run("https://contacts.google.com/")
elif choice == 5
	Run("https://tasks.google.com/")
elif choice == 6
	Run("https://chat.google.com/")
elif choice == 7
	var int frOn = (IniReadInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile) != 0)
	if frOn
		IniWriteInteger("Diagnostics", "FlightRecorder", 0, gchatIniFile, true)
		giGchatFrMode = 2
		Say("Flight recorder off.", ot_screen_message)
	else
		IniWriteInteger("Diagnostics", "FlightRecorder", 1, gchatIniFile, true)
		giGchatFrMode = 1
		Say("Flight recorder on.", ot_screen_message)
	endIf
elif choice == 8
	GchatShowHelpCenter()
endIf
EndFunction

void function GchatShowHelpCenter()
var string items =
	"1. Complete Hot Key Help" + LIST_ITEM_SEPARATOR +
	"2. Context Help for this view" + LIST_ITEM_SEPARATOR +
	"3. Unified Chats and Spaces Switcher" + LIST_ITEM_SEPARATOR +
	"4. Browse, Search, and Join Spaces" + LIST_ITEM_SEPARATOR +
	"5. Toggle Auto-Speak Incoming Messages"
var int choice = DlgSelectItemInList(items, "Google Chat for JAWS " + gchatVersion + " - Help Center", false, 1)
if choice == 1
	PerformScript HotKeyHelp()
elif choice == 2
	PerformScript ScreenSensitiveHelp()
elif choice == 3
	PerformScript GchatSwitcher()
elif choice == 4
	PerformScript GchatBrowseSpaces()
elif choice == 5
	PerformScript GchatToggleAutoSpeak()
endIf
EndFunction
